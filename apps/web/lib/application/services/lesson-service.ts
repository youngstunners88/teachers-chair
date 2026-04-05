/**
 * Lesson Application Service
 * 
 * Provides a unified API for lesson operations.
 * Orchestrates use cases and handles cross-cutting concerns.
 */

import { LessonRepository } from '@/lib/domain/repositories/lesson-repository';
import { DomainEventBus } from '@/lib/domain/events/domain-event';
import { Lesson } from '@/lib/domain/entities/lesson';
import { LessonId } from '@/lib/domain/value-objects/lesson-id';
import { CreateLessonUseCase } from '../use-cases/create-lesson.use-case';
import { ScheduleLessonUseCase } from '../use-cases/schedule-lesson.use-case';
import { PlatformFactory } from '@teacher-platform/platform-abstraction';

export interface CreateLessonRequest {
  teacherId: string;
  title: string;
  description?: string;
  subject: string;
  gradeLevel: string;
  startTime: Date;
  durationMinutes: number;
  timezone: string;
  maxStudents?: number;
  isPublic?: boolean;
  tags?: string[];
}

export interface ScheduleLessonRequest {
  lessonId: string;
  platformId: string;
}

export interface LessonResponse {
  id: string;
  teacherId: string;
  title: string;
  description?: string;
  subject: string;
  gradeLevel: string;
  startTime: Date;
  endTime: Date;
  timezone: string;
  status: string;
  maxStudents?: number;
  isPublic: boolean;
  joinUrl?: string;
  recordingUrl?: string;
  tags: string[];
}

/**
 * Lesson Application Service
 * 
 * This is the primary interface the presentation layer uses
 * to interact with lesson functionality.
 */
export class LessonService {
  private createLessonUseCase: CreateLessonUseCase;
  private scheduleLessonUseCase: ScheduleLessonUseCase;

  constructor(
    private lessonRepository: LessonRepository,
    private eventBus: DomainEventBus,
    private platformFactory: PlatformFactory
  ) {
    this.createLessonUseCase = new CreateLessonUseCase(lessonRepository, eventBus);
    this.scheduleLessonUseCase = new ScheduleLessonUseCase(
      lessonRepository, 
      eventBus,
      platformFactory
    );
  }

  /**
   * Create a new lesson
   */
  async createLesson(request: CreateLessonRequest): Promise<{ 
    success: boolean; 
    lessonId?: string; 
    error?: string 
  }> {
    return this.createLessonUseCase.execute(request);
  }

  /**
   * Schedule a lesson and optionally create live session
   */
  async scheduleLesson(request: ScheduleLessonRequest): Promise<{
    success: boolean;
    joinUrl?: string;
    hostUrl?: string;
    error?: string;
  }> {
    return this.scheduleLessonUseCase.execute({
      ...request,
      useLivePlatform: true,
    });
  }

  /**
   * Get lesson by ID
   */
  async getLesson(lessonId: string): Promise<LessonResponse | null> {
    const lesson = await this.lessonRepository.findById(LessonId.create(lessonId));
    
    if (!lesson) {
      return null;
    }

    return this.mapToResponse(lesson);
  }

  /**
   * Get lessons for a teacher
   */
  async getTeacherLessons(teacherId: string): Promise<LessonResponse[]> {
    const lessons = await this.lessonRepository.findAll({ teacherId });
    return lessons.map(l => this.mapToResponse(l));
  }

  /**
   * Get upcoming lessons
   */
  async getUpcomingLessons(teacherId: string, limit?: number): Promise<LessonResponse[]> {
    const lessons = await this.lessonRepository.findUpcomingByTeacher(teacherId, limit);
    return lessons.map(l => this.mapToResponse(l));
  }

  /**
   * Cancel a lesson
   */
  async cancelLesson(lessonId: string, reason?: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      const lesson = await this.lessonRepository.findById(LessonId.create(lessonId));
      
      if (!lesson) {
        return { success: false, error: 'Lesson not found' };
      }

      lesson.cancel(reason);
      await this.lessonRepository.save(lesson);

      const events = lesson.getDomainEvents();
      await this.eventBus.publishAll(events);
      lesson.clearDomainEvents();

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to cancel lesson',
      };
    }
  }

  /**
   * Update lesson details
   */
  async updateLesson(
    lessonId: string, 
    data: {
      title?: string;
      description?: string;
      maxStudents?: number;
      isPublic?: boolean;
      tags?: string[];
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const lesson = await this.lessonRepository.findById(LessonId.create(lessonId));
      
      if (!lesson) {
        return { success: false, error: 'Lesson not found' };
      }

      lesson.update(data);
      await this.lessonRepository.save(lesson);

      const events = lesson.getDomainEvents();
      await this.eventBus.publishAll(events);
      lesson.clearDomainEvents();

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update lesson',
      };
    }
  }

  /**
   * Map Lesson entity to response DTO
   */
  private mapToResponse(lesson: Lesson): LessonResponse {
    return {
      id: lesson.id.value,
      teacherId: lesson.teacherId,
      title: lesson.title,
      description: lesson.description,
      subject: lesson.subject,
      gradeLevel: lesson.gradeLevel,
      startTime: lesson.timeSlot.startTime,
      endTime: lesson.timeSlot.endTime,
      timezone: lesson.timeSlot.timezone,
      status: lesson.status,
      maxStudents: lesson.maxStudents,
      isPublic: lesson.isPublic,
      joinUrl: lesson.liveSessionId ? undefined : undefined, // Would need platform lookup
      recordingUrl: lesson.recordingUrl,
      tags: lesson.tags,
    };
  }
}
