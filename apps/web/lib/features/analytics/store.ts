/**
 * Avatar Analytics
 * Track and analyze avatar usage and interactions
 * 
 * Features:
 * - Interaction tracking
 * - Usage statistics
 * - Language preference analytics
 * - Popular questions analysis
 * - Student engagement metrics
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface AvatarInteraction {
  /** Unique interaction ID */
  id: string;
  /** Teacher/Avatar ID */
  avatarId: string;
  /** Student ID (anonymous if not logged in) */
  studentId?: string;
  /** Type of interaction */
  type: 'chat' | 'voice' | 'video';
  /** Student's message/question */
  studentMessage: string;
  /** Avatar's response */
  avatarResponse: string;
  /** Language used */
  language: string;
  /** Timestamp */
  timestamp: string;
  /** Duration of interaction (seconds) */
  duration: number;
  /** Whether student was satisfied (thumbs up/down) */
  satisfaction?: 'positive' | 'negative' | null;
  /** Topics discussed (extracted from conversation) */
  topics: string[];
  /** Whether response was helpful */
  wasHelpful: boolean;
}

export interface DailyStats {
  date: string;
  totalInteractions: number;
  uniqueStudents: number;
  averageDuration: number;
  satisfactionRate: number;
  topLanguages: { language: string; count: number }[];
  topTopics: { topic: string; count: number }[];
}

export interface AvatarAnalytics {
  // Lifetime stats
  totalInteractions: number;
  totalStudents: number;
  averageSessionDuration: number;
  overallSatisfactionRate: number;
  
  // Time-based stats
  dailyStats: DailyStats[];
  
  // Language breakdown
  languageStats: Record<string, number>;
  
  // Topic analysis
  topicStats: Record<string, number>;
  
  // Recent interactions
  recentInteractions: AvatarInteraction[];
  
  // Peak usage times
  peakUsageHours: { hour: number; count: number }[];
}

interface AnalyticsState extends AvatarAnalytics {
  // Actions
  trackInteraction: (interaction: Omit<AvatarInteraction, 'id' | 'timestamp'>) => void;
  recordSatisfaction: (interactionId: string, satisfaction: 'positive' | 'negative') => void;
  getStatsForPeriod: (startDate: Date, endDate: Date) => DailyStats[];
  getTopQuestions: (limit?: number) => { question: string; count: number }[];
  exportReport: () => string;
  clearAnalytics: () => void;
}

// Generate unique ID
const generateId = () => `int_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Extract topics from message (simple keyword extraction)
function extractTopics(message: string): string[] {
  const topics: string[] = [];
  const topicKeywords: Record<string, string[]> = {
    math: ['math', 'mathematics', 'algebra', 'calculus', 'equation', 'formula', 'number'],
    science: ['science', 'physics', 'chemistry', 'biology', 'experiment', 'lab'],
    history: ['history', 'historical', 'war', 'ancient', 'civilization', 'century'],
    language: ['grammar', 'vocabulary', 'sentence', 'verb', 'noun', 'essay', 'writing'],
    homework: ['homework', 'assignment', 'project', 'due', 'deadline'],
    exam: ['exam', 'test', 'quiz', 'study', 'prepare', 'revision'],
    schedule: ['schedule', 'timetable', 'class', 'lesson', 'when', 'what time'],
  };

  const lowerMessage = message.toLowerCase();
  
  Object.entries(topicKeywords).forEach(([topic, keywords]) => {
    if (keywords.some(kw => lowerMessage.includes(kw))) {
      topics.push(topic);
    }
  });

  return topics.length > 0 ? topics : ['general'];
}

// Create analytics store
export const useAvatarAnalytics = create<AnalyticsState>()(
  persist(
    (set, get) => ({
      // Initial state
      totalInteractions: 0,
      totalStudents: 0,
      averageSessionDuration: 0,
      overallSatisfactionRate: 0,
      dailyStats: [],
      languageStats: {},
      topicStats: {},
      recentInteractions: [],
      peakUsageHours: Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 })),

      // Track new interaction
      trackInteraction: (interaction) => {
        const newInteraction: AvatarInteraction = {
          ...interaction,
          id: generateId(),
          timestamp: new Date().toISOString(),
          topics: extractTopics(interaction.studentMessage),
        };

        set((state) => {
          // Update totals
          const newTotalInteractions = state.totalInteractions + 1;
          
          // Calculate new average duration
          const newAvgDuration = 
            (state.averageSessionDuration * state.totalInteractions + interaction.duration) / 
            newTotalInteractions;

          // Update language stats
          const newLanguageStats = {
            ...state.languageStats,
            [interaction.language]: (state.languageStats[interaction.language] || 0) + 1,
          };

          // Update topic stats
          const newTopicStats = { ...state.topicStats };
          newInteraction.topics.forEach(topic => {
            newTopicStats[topic] = (newTopicStats[topic] || 0) + 1;
          });

          // Update peak usage
          const hour = new Date().getHours();
          const newPeakUsage = [...state.peakUsageHours];
          newPeakUsage[hour] = { ...newPeakUsage[hour], count: newPeakUsage[hour].count + 1 };

          // Update daily stats
          const today = new Date().toISOString().split('T')[0];
          const existingDailyIndex = state.dailyStats.findIndex(d => d.date === today);
          let newDailyStats = [...state.dailyStats];
          
          if (existingDailyIndex >= 0) {
            const existing = newDailyStats[existingDailyIndex];
            newDailyStats[existingDailyIndex] = {
              ...existing,
              totalInteractions: existing.totalInteractions + 1,
              uniqueStudents: interaction.studentId 
                ? new Set([...Array(existing.uniqueStudents).fill(''), interaction.studentId]).size
                : existing.uniqueStudents,
              averageDuration: 
                (existing.averageDuration * existing.totalInteractions + interaction.duration) / 
                (existing.totalInteractions + 1),
              topLanguages: Object.entries(newLanguageStats)
                .map(([lang, count]) => ({ language: lang, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5),
              topTopics: Object.entries(newTopicStats)
                .map(([topic, count]) => ({ topic, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5),
            };
          } else {
            newDailyStats.push({
              date: today,
              totalInteractions: 1,
              uniqueStudents: interaction.studentId ? 1 : 0,
              averageDuration: interaction.duration,
              satisfactionRate: 0,
              topLanguages: [{ language: interaction.language, count: 1 }],
              topTopics: newInteraction.topics.map(t => ({ topic: t, count: 1 })),
            });
          }

          // Keep only last 30 days
          newDailyStats = newDailyStats.slice(-30);

          // Update recent interactions (keep last 100)
          const newRecentInteractions = [newInteraction, ...state.recentInteractions].slice(0, 100);

          return {
            totalInteractions: newTotalInteractions,
            averageSessionDuration: newAvgDuration,
            languageStats: newLanguageStats,
            topicStats: newTopicStats,
            peakUsageHours: newPeakUsage,
            dailyStats: newDailyStats,
            recentInteractions: newRecentInteractions,
          };
        });
      },

      // Record satisfaction feedback
      recordSatisfaction: (interactionId, satisfaction) => {
        set((state) => {
          const interactionIndex = state.recentInteractions.findIndex(i => i.id === interactionId);
          if (interactionIndex < 0) return state;

          const newInteractions = [...state.recentInteractions];
          newInteractions[interactionIndex] = {
            ...newInteractions[interactionIndex],
            satisfaction,
          };

          // Recalculate overall satisfaction
          const ratedInteractions = newInteractions.filter(i => i.satisfaction);
          const positiveCount = ratedInteractions.filter(i => i.satisfaction === 'positive').length;
          const newSatisfactionRate = ratedInteractions.length > 0
            ? (positiveCount / ratedInteractions.length) * 100
            : 0;

          return {
            recentInteractions: newInteractions,
            overallSatisfactionRate: newSatisfactionRate,
          };
        });
      },

      // Get stats for a date range
      getStatsForPeriod: (startDate, endDate) => {
        const state = get();
        return state.dailyStats.filter(d => {
          const date = new Date(d.date);
          return date >= startDate && date <= endDate;
        });
      },

      // Get most common questions
      getTopQuestions: (limit = 10) => {
        const state = get();
        const questionCounts: Record<string, number> = {};
        
        state.recentInteractions.forEach(i => {
          const normalized = i.studentMessage.toLowerCase().trim();
          questionCounts[normalized] = (questionCounts[normalized] || 0) + 1;
        });

        return Object.entries(questionCounts)
          .map(([question, count]) => ({ question, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, limit);
      },

      // Export analytics report
      exportReport: () => {
        const state = get();
        const report = {
          generatedAt: new Date().toISOString(),
          summary: {
            totalInteractions: state.totalInteractions,
            averageSessionDuration: Math.round(state.averageSessionDuration),
            overallSatisfactionRate: Math.round(state.overallSatisfactionRate),
            topLanguages: Object.entries(state.languageStats)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5),
            topTopics: Object.entries(state.topicStats)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5),
            peakHours: state.peakUsageHours
              .sort((a, b) => b.count - a.count)
              .slice(0, 5),
          },
          dailyBreakdown: state.dailyStats,
          recentInteractions: state.recentInteractions.slice(0, 50),
        };

        return JSON.stringify(report, null, 2);
      },

      // Clear all analytics
      clearAnalytics: () => {
        set({
          totalInteractions: 0,
          totalStudents: 0,
          averageSessionDuration: 0,
          overallSatisfactionRate: 0,
          dailyStats: [],
          languageStats: {},
          topicStats: {},
          recentInteractions: [],
          peakUsageHours: Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 })),
        });
      },
    }),
    {
      name: 'avatar-analytics',
    }
  )
);

// Hook for using analytics
export function useAvatarAnalyticsData() {
  const store = useAvatarAnalytics();

  return {
    // State
    totalInteractions: store.totalInteractions,
    averageDuration: store.averageSessionDuration,
    satisfactionRate: store.overallSatisfactionRate,
    dailyStats: store.dailyStats,
    languageStats: store.languageStats,
    topicStats: store.topicStats,
    recentInteractions: store.recentInteractions,
    peakHours: store.peakUsageHours,

    // Actions
    trackInteraction: store.trackInteraction,
    recordSatisfaction: store.recordSatisfaction,
    getStatsForPeriod: store.getStatsForPeriod,
    getTopQuestions: store.getTopQuestions,
    exportReport: store.exportReport,
    clearAnalytics: store.clearAnalytics,

    // Computed
    topLanguages: Object.entries(store.languageStats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    topTopics: Object.entries(store.topicStats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    peakHour: store.peakUsageHours.reduce((max, curr) => 
      curr.count > max.count ? curr : max
    , store.peakUsageHours[0]),
  };
}

export default useAvatarAnalytics;
