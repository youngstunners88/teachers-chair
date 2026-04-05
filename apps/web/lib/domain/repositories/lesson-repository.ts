/**
 * Lesson Repository Interface (Port)
 * 
 * This is part of the domain layer - it defines the contract
 * for lesson persistence without specifying implementation details.
 * 
 * The actual implementation (adapter) will be in the infrastructure layer.
 * This follows the Ports and Adapters pattern (Hexagonal Architecture).
 */

import { Lesson } from '../entities/lesson';
import { LessonId } from '../value-objects/lesson-id';

export interface LessonFilter {
  teacherId?: string;
  subject?: string;
  gradeLevel?: string;
  status?: 'draft' | 'scheduled' | 'live' | 'completed' | 'cancelled';
  from?: Date;
  to?: Date;
  tags?: string[];
  isPublic?: boolean;
}

export interface LessonRepository {
  /**
   * Find a lesson by ID
   */
  findById(id: LessonId): Promise<Lesson | null>;

  /**
   * Find all lessons matching filter
   */
  findAll(filter?: LessonFilter): Promise<Lesson[]>;

  /**
   * Find upcoming lessons for a teacher
   */
  findUpcomingByTeacher(teacherId: string, limit?: number): Promise<Lesson[]>;

  /**
   * Find lessons by status
   */
  findByStatus(status: LessonFilter['status']): Promise<Lesson[]>;

  /**
   * Save a lesson (create or update)
   */
  save(lesson: Lesson): Promise<void>;

  /**
   * Delete a lesson
   */
  delete(id: LessonId): Promise<void>;

  /**
   * Check if a lesson exists
   */
  exists(id: LessonId): Promise<boolean>;

  /**
   * Count lessons matching filter
   */
  count(filter?: LessonFilter): Promise<number>;
}

/**
 * Repository error
 */
export class RepositoryError extends Error {
  constructor(
    message: string,
    public code: 'NOT_FOUND' | 'DUPLICATE' | 'CONCURRENCY' | 'UNKNOWN'
  ) {
    super(message);
    this.name = 'RepositoryError';
  }
}
