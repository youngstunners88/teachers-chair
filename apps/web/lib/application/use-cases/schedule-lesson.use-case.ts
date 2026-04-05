/**
 * Schedule Lesson Use Case
 * 
 * Transitions a lesson from draft to scheduled status.
 */

import { LessonId } from '@/lib/domain/value-objects/lesson-id';
import { LessonRepository } from '@/lib/domain/repositories/lesson-repository';
import { DomainEventBus } from '@/lib/domain/events/domain-event';
import { ILivePlatform } from '@teacher-platform/platform-abstraction';

export interface ScheduleLessonInput {
  lessonId: string;
  platformId: string;
  useLivePlatform: boolean;
}

export interface ScheduleLessonOutput {
  success: boolean;
  joinUrl?: string;
  hostUrl?: string;
  error?: string;
}

export class ScheduleLessonUseCase {
  constructor(
    private lessonRepository: LessonRepository,
    private eventBus: DomainEventBus,
    private platformFactory: { getLivePlatform: (id: string) => ILivePlatform }
  ) {}

  async execute(input: ScheduleLessonInput): Promise<ScheduleLessonOutput> {
    try {
      // 1. Find lesson
      const lessonId = LessonId.create(input.lessonId);
      const lesson = await this.lessonRepository.findById(lessonId);

      if (!lesson) {
        return { success: false, error: 'Lesson not found' };
      }

      // 2. If using live platform, create session
      let joinUrl: string | undefined;
      let hostUrl: string | undefined;

      if (input.useLivePlatform) {
        const platform = this.platformFactory.getLivePlatform(input.platformId);
        
        // Ensure platform is authenticated
        if (!platform.isAuthenticated()) {
          await platform.authenticate();
        }

        // Schedule session on platform
        const session = await platform.scheduleSession({
          title: lesson.title,
          description: lesson.description,
          scheduledAt: lesson.timeSlot.startTime,
          duration: lesson.timeSlot.durationMinutes,
          settings: {
            enableRecording: true,
            enableChat: true,
          },
        });

        joinUrl = session.joinUrl;
        hostUrl = session.hostUrl;
      }

      // 3. Schedule lesson (domain logic)
      lesson.schedule();

      // 4. Persist changes
      await this.lessonRepository.save(lesson);

      // 5. Publish events
      const events = lesson.getDomainEvents();
      await this.eventBus.publishAll(events);
      lesson.clearDomainEvents();

      return {
        success: true,
        joinUrl,
        hostUrl,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to schedule lesson',
      };
    }
  }
}
