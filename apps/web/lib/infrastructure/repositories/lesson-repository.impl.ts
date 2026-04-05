/**
 * Lesson Repository Implementation
 * 
 * Infrastructure layer adapter that implements the LessonRepository port.
 * Uses ICP canister for persistence.
 */

import { Lesson } from '@/lib/domain/entities/lesson';
import { LessonId } from '@/lib/domain/value-objects/lesson-id';
import { TimeSlot } from '@/lib/domain/value-objects/time-slot';
import { 
  LessonRepository, 
  LessonFilter, 
  RepositoryError 
} from '@/lib/domain/repositories/lesson-repository';
import { AgentCanister } from '@/lib/icp/agent-client';

/**
 * ICP-based Lesson Repository Implementation
 */
export class IcpLessonRepository implements LessonRepository {
  private canister: AgentCanister;

  constructor() {
    // Use anonymous client for queries, authenticated for mutations
    this.canister = AgentCanister.createAnonymous();
  }

  async findById(id: LessonId): Promise<Lesson | null> {
    try {
      // In a real implementation, this would call the canister
      // For now, we'll simulate with local storage or mock
      const data = await this.fetchFromCanister('getLesson', { lessonId: id.value });
      
      if (!data) {
        return null;
      }

      return this.mapToEntity(data);
    } catch (error) {
      throw new RepositoryError(
        `Failed to find lesson: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'UNKNOWN'
      );
    }
  }

  async findAll(filter?: LessonFilter): Promise<Lesson[]> {
    try {
      const data = await this.fetchFromCanister('listLessons', { filter });
      
      if (!Array.isArray(data)) {
        return [];
      }

      return data.map(item => this.mapToEntity(item));
    } catch (error) {
      console.error('Failed to fetch lessons:', error);
      return [];
    }
  }

  async findUpcomingByTeacher(teacherId: string, limit?: number): Promise<Lesson[]> {
    const allLessons = await this.findAll({ 
      teacherId,
      status: 'scheduled',
    });

    // Filter to future lessons
    const upcoming = allLessons.filter(l => l.isUpcoming());

    // Sort by start time
    upcoming.sort((a, b) => a.timeSlot.startTime.getTime() - b.timeSlot.startTime.getTime());

    return limit ? upcoming.slice(0, limit) : upcoming;
  }

  async findByStatus(status: LessonFilter['status']): Promise<Lesson[]> {
    return this.findAll({ status });
  }

  async save(lesson: Lesson): Promise<void> {
    try {
      // In production: call canister to save lesson
      // await this.callCanister('saveLesson', lesson.toJSON());
      
      // For now: simulate with localStorage
      const lessons = this.getLocalLessons();
      const index = lessons.findIndex(l => l.id === lesson.id.value);
      
      const lessonData = lesson.toJSON();
      
      if (index >= 0) {
        lessons[index] = lessonData;
      } else {
        lessons.push(lessonData);
      }
      
      this.saveLocalLessons(lessons);
    } catch (error) {
      throw new RepositoryError(
        `Failed to save lesson: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'UNKNOWN'
      );
    }
  }

  async delete(id: LessonId): Promise<void> {
    try {
      const lessons = this.getLocalLessons();
      const filtered = lessons.filter(l => l.id !== id.value);
      this.saveLocalLessons(filtered);
    } catch (error) {
      throw new RepositoryError(
        `Failed to delete lesson: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'UNKNOWN'
      );
    }
  }

  async exists(id: LessonId): Promise<boolean> {
    const lesson = await this.findById(id);
    return lesson !== null;
  }

  async count(filter?: LessonFilter): Promise<number> {
    const lessons = await this.findAll(filter);
    return lessons.length;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Private Helpers
  // ═══════════════════════════════════════════════════════════════════════════════

  private async fetchFromCanister(method: string, args: unknown): Promise<unknown> {
    // In production: actual canister call
    // return await this.canister.call(method, args);
    
    // For development: localStorage fallback
    return null;
  }

  private mapToEntity(data: unknown): Lesson {
    // Type assertion for mapping
    const lessonData = data as {
      id: string;
      teacherId: string;
      title: string;
      description?: string;
      subject: string;
      gradeLevel: string;
      timeSlot: { startTime: Date; endTime: Date; timezone: string };
      status: 'draft' | 'scheduled' | 'live' | 'completed' | 'cancelled';
      maxStudents?: number;
      isPublic: boolean;
      liveSessionId?: string;
      recordingUrl?: string;
      tags: string[];
      createdAt: Date;
      updatedAt: Date;
    };

    return Lesson.reconstitute({
      id: LessonId.create(lessonData.id),
      teacherId: lessonData.teacherId,
      title: lessonData.title,
      description: lessonData.description,
      subject: lessonData.subject,
      gradeLevel: lessonData.gradeLevel,
      timeSlot: TimeSlot.create({
        startTime: new Date(lessonData.timeSlot.startTime),
        endTime: new Date(lessonData.timeSlot.endTime),
        timezone: lessonData.timeSlot.timezone,
      }),
      status: lessonData.status,
      maxStudents: lessonData.maxStudents,
      isPublic: lessonData.isPublic,
      liveSessionId: lessonData.liveSessionId,
      recordingUrl: lessonData.recordingUrl,
      tags: lessonData.tags,
      createdAt: new Date(lessonData.createdAt),
      updatedAt: new Date(lessonData.updatedAt),
    });
  }

  private getLocalLessons(): unknown[] {
    if (typeof window === 'undefined') return [];
    
    const data = localStorage.getItem('lessons');
    return data ? JSON.parse(data) : [];
  }

  private saveLocalLessons(lessons: unknown[]): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem('lessons', JSON.stringify(lessons));
  }
}
