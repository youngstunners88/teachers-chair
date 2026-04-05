/**
 * Lesson Repository Port
 * 
 * Re-export from domain for use in application layer.
 * This is the interface the application layer depends on.
 */

export { 
  type LessonRepository, 
  type LessonFilter,
  RepositoryError 
} from '@/lib/domain/repositories/lesson-repository';
