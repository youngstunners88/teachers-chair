/**
 * Create Lesson Use Case
 * 
 * Application layer orchestration for creating a new lesson.
 * Coordinates domain logic and persistence.
 */

import { Lesson } from '@/lib/domain/entities/lesson';
import { TimeSlot } from '@/lib/domain/value-objects/time-slot';
import { LessonRepository } from '@/lib/domain/repositories/lesson-repository';
import { DomainEventBus } from '@/lib/domain/events/domain-event';

export interface CreateLessonInput {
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

export interface CreateLessonOutput {
  success: boolean;
  lessonId?: string;
  error?: string;
}

export class CreateLessonUseCase {
  constructor(
    private lessonRepository: LessonRepository,
    private eventBus: DomainEventBus
  ) {}

  async execute(input: CreateLessonInput): Promise<CreateLessonOutput> {
    try {
      // 1. Create Time Slot value object
      const timeSlot = TimeSlot.createFromDuration(
        input.startTime,
        input.durationMinutes,
        input.timezone
      );

      // 2. Create Lesson entity (domain logic enforces invariants)
      const lesson = Lesson.create({
        teacherId: input.teacherId,
        title: input.title,
        description: input.description,
        subject: input.subject,
        gradeLevel: input.gradeLevel,
        timeSlot,
        maxStudents: input.maxStudents,
        isPublic: input.isPublic,
        tags: input.tags,
      });

      // 3. Persist lesson
      await this.lessonRepository.save(lesson);

      // 4. Publish domain events
      const events = lesson.getDomainEvents();
      await this.eventBus.publishAll(events);
      lesson.clearDomainEvents();

      return {
        success: true,
        lessonId: lesson.id.value,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create lesson',
      };
    }
  }
}
