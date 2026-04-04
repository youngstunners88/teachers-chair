// lib/state/slices/agentSlice.ts
// Agent state slice

import { StateCreator } from 'zustand';

export interface Message {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface Session {
  id: string;
  agentId: string;
  messages: Message[];
  createdAt: number;
  lastActiveAt: number;
}

export interface AgentSlice {
  // State
  activeAgent: string | null;
  sessions: Record<string, Session>;
  messages: Message[];
  isProcessing: boolean;
  
  // Actions
  setActiveAgent: (agentId: string | null) => void;
  createSession: (agentId: string) => string;
  addMessage: (sessionId: string, message: Message) => void;
  setProcessing: (processing: boolean) => void;
  clearMessages: () => void;
}

export const createAgentSlice: StateCreator<AgentSlice> = (set, get) => ({
  // Initial state
  activeAgent: null,
  sessions: {},
  messages: [],
  isProcessing: false,
  
  // Actions
  setActiveAgent: (agentId) => set({ activeAgent: agentId }),
  
  createSession: (agentId) => {
    const id = `${agentId}-${Date.now()}`;
    const session: Session = {
      id,
      agentId,
      messages: [],
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    };
    
    set((state) => ({
      sessions: { ...state.sessions, [id]: session },
      activeAgent: agentId,
    }));
    
    return id;
  },
  
  addMessage: (sessionId, message) => {
    set((state) => {
      const session = state.sessions[sessionId];
      if (!session) return state;
      
      return {
        sessions: {
          ...state.sessions,
          [sessionId]: {
            ...session,
            messages: [...session.messages, message],
            lastActiveAt: Date.now(),
          },
        },
        messages: [...state.messages, message],
      };
    });
  },
  
  setProcessing: (processing) => set({ isProcessing: processing }),
  
  clearMessages: () => set({ messages: [] }),
});
