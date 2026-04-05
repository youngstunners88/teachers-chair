/**
 * Domain Layer
 * 
 * Core business logic with no external dependencies.
 * Follows Clean Architecture principles.
 */

// Entities (Aggregate Roots)
export { Lesson, type LessonProps, type CreateLessonData, type LessonStatus } from './entities/lesson';

// Value Objects
export { LessonId } from './value-objects/lesson-id';
export { TimeSlot, type TimeSlotData } from './value-objects/time-slot';

// Repository Interfaces (Ports)
export { 
  type LessonRepository, 
  type LessonFilter,
  RepositoryError 
} from './repositories/lesson-repository';

// Domain Events
export { 
  type DomainEvent, 
  type DomainEventHandler,
  DomainEventBus,
  domainEventBus 
} from './events/domain-event';
