/**
 * Application Layer
 * 
 * Orchestrates use cases and coordinates domain logic.
 * Depends on domain layer, infrastructure depends on this layer's interfaces.
 */

// Ports (interfaces that infrastructure implements)
export { 
  type LessonRepository, 
  type LessonFilter,
  RepositoryError 
} from './ports/lesson-repository.port';

// Use Cases
export { 
  CreateLessonUseCase, 
  type CreateLessonInput, 
  type CreateLessonOutput 
} from './use-cases/create-lesson.use-case';

export { 
  ScheduleLessonUseCase, 
  type ScheduleLessonInput, 
  type ScheduleLessonOutput 
} from './use-cases/schedule-lesson.use-case';

// Application Services
export { 
  LessonService, 
  type CreateLessonRequest, 
  type ScheduleLessonRequest, 
  type LessonResponse 
} from './services/lesson-service';
