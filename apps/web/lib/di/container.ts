/**
 * Dependency Injection Container
 * 
 * Wires together all layers following Clean Architecture.
 * Presentation layer uses this to get application services.
 */

import { DomainEventBus } from '@/lib/domain/events/domain-event';
import { LessonRepository } from '@/lib/domain/repositories/lesson-repository';
import { LessonService } from '@/lib/application/services/lesson-service';
import { IcpLessonRepository } from '@/lib/infrastructure/repositories/lesson-repository.impl';
import { platformFactory, PlatformFactory } from '@teacher-platform/platform-abstraction';

/**
 * Service container interface
 */
export interface Container {
  lessonRepository: LessonRepository;
  eventBus: DomainEventBus;
  platformFactory: PlatformFactory;
  lessonService: LessonService;
}

/**
 * Create container with all dependencies wired
 */
export function createContainer(): Container {
  // Domain Layer
  const eventBus = new DomainEventBus();
  
  // Infrastructure Layer (implements domain ports)
  const lessonRepository = new IcpLessonRepository();
  
  // Platform abstraction
  const platforms = platformFactory;
  
  // Application Layer (orchestrates use cases)
  const lessonService = new LessonService(
    lessonRepository,
    eventBus,
    platforms
  );

  return {
    lessonRepository,
    eventBus,
    platformFactory: platforms,
    lessonService,
  };
}

/**
 * Singleton container instance
 */
let container: Container | null = null;

/**
 * Get container instance (creates if needed)
 */
export function getContainer(): Container {
  if (!container) {
    container = createContainer();
  }
  return container;
}

/**
 * Reset container (useful for testing)
 */
export function resetContainer(): void {
  container = null;
}

/**
 * React hook to access container
 */
export function useDI(): Container {
  return getContainer();
}
