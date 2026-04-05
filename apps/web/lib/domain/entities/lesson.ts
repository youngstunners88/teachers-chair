/**
 * Lesson Entity
 * 
 * Aggregate root for the Lesson domain.
 * Contains business logic and invariants for lessons.
 */

import { LessonId } from '../value-objects/lesson-id';
import { TimeSlot } from '../value-objects/time-slot';
import { DomainEvent } from '../events/domain-event';

export type LessonStatus = 'draft' | 'scheduled' | 'live' | 'completed' | 'cancelled';

export interface LessonProps {
  id: LessonId;
  teacherId: string;
  title: string;
  description?: string;
  subject: string;
  gradeLevel: string;
  timeSlot: TimeSlot;
  status: LessonStatus;
  maxStudents?: number;
  isPublic: boolean;
  liveSessionId?: string;
  recordingUrl?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateLessonData {
  teacherId: string;
  title: string;
  description?: string;
  subject: string;
  gradeLevel: string;
  timeSlot: TimeSlot;
  maxStudents?: number;
  isPublic?: boolean;
  tags?: string[];
}

export class Lesson {
  private _domainEvents: DomainEvent[] = [];

  private constructor(private props: LessonProps) {}

  /**
   * Factory method to create a new lesson
   */
  static create(data: CreateLessonData): Lesson {
    const now = new Date();
    
    // Business rule: Lessons must be scheduled at least 5 minutes in advance
    const minScheduleTime = new Date(now.getTime() + 5 * 60000);
    if (data.timeSlot.startTime < minScheduleTime) {
      throw new Error('Lessons must be scheduled at least 5 minutes in advance');
    }

    // Business rule: Max students must be positive if provided
    if (data.maxStudents !== undefined && data.maxStudents < 1) {
      throw new Error('Max students must be at least 1');
    }

    // Business rule: Title required and max length
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Lesson title is required');
    }
    if (data.title.length > 200) {
      throw new Error('Lesson title must be 200 characters or less');
    }

    const lesson = new Lesson({
      id: LessonId.generate(),
      teacherId: data.teacherId,
      title: data.title.trim(),
      description: data.description?.trim(),
      subject: data.subject,
      gradeLevel: data.gradeLevel,
      timeSlot: data.timeSlot,
      status: 'draft',
      maxStudents: data.maxStudents,
      isPublic: data.isPublic ?? false,
      tags: data.tags?.map(t => t.trim().toLowerCase()) || [],
      createdAt: now,
      updatedAt: now,
    });

    // Raise domain event
    lesson.raiseEvent({
      type: 'LessonCreated',
      payload: {
        lessonId: lesson.id.value,
        teacherId: lesson.teacherId,
        title: lesson.title,
      },
      timestamp: now,
    });

    return lesson;
  }

  /**
   * Reconstitute from persistence
   */
  static reconstitute(props: LessonProps): Lesson {
    return new Lesson(props);
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Getters
  // ═══════════════════════════════════════════════════════════════════════════════

  get id(): LessonId {
    return this.props.id;
  }

  get teacherId(): string {
    return this.props.teacherId;
  }

  get title(): string {
    return this.props.title;
  }

  get description(): string | undefined {
    return this.props.description;
  }

  get subject(): string {
    return this.props.subject;
  }

  get gradeLevel(): string {
    return this.props.gradeLevel;
  }

  get timeSlot(): TimeSlot {
    return this.props.timeSlot;
  }

  get status(): LessonStatus {
    return this.props.status;
  }

  get maxStudents(): number | undefined {
    return this.props.maxStudents;
  }

  get isPublic(): boolean {
    return this.props.isPublic;
  }

  get liveSessionId(): string | undefined {
    return this.props.liveSessionId;
  }

  get recordingUrl(): string | undefined {
    return this.props.recordingUrl;
  }

  get tags(): string[] {
    return [...this.props.tags];
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Business Logic / Domain Operations
  // ═══════════════════════════════════════════════════════════════════════════════

  /**
   * Schedule the lesson
   */
  schedule(): void {
    if (this.props.status !== 'draft') {
      throw new Error(`Cannot schedule lesson in ${this.props.status} status`);
    }

    if (this.props.timeSlot.isPast()) {
      throw new Error('Cannot schedule lesson in the past');
    }

    this.props.status = 'scheduled';
    this.props.updatedAt = new Date();

    this.raiseEvent({
      type: 'LessonScheduled',
      payload: {
        lessonId: this.id.value,
        scheduledAt: this.timeSlot.startTime,
      },
      timestamp: new Date(),
    });
  }

  /**
   * Start the live session
   */
  startLiveSession(sessionId: string): void {
    if (this.props.status !== 'scheduled') {
      throw new Error(`Cannot start live session from ${this.props.status} status`);
    }

    this.props.status = 'live';
    this.props.liveSessionId = sessionId;
    this.props.updatedAt = new Date();

    this.raiseEvent({
      type: 'LessonStarted',
      payload: {
        lessonId: this.id.value,
        sessionId,
      },
      timestamp: new Date(),
    });
  }

  /**
   * Complete the lesson
   */
  complete(): void {
    if (this.props.status !== 'live') {
      throw new Error(`Cannot complete lesson in ${this.props.status} status`);
    }

    this.props.status = 'completed';
    this.props.updatedAt = new Date();

    this.raiseEvent({
      type: 'LessonCompleted',
      payload: {
        lessonId: this.id.value,
      },
      timestamp: new Date(),
    });
  }

  /**
   * Cancel the lesson
   */
  cancel(reason?: string): void {
    if (this.props.status === 'completed' || this.props.status === 'cancelled') {
      throw new Error(`Cannot cancel lesson in ${this.props.status} status`);
    }

    this.props.status = 'cancelled';
    this.props.updatedAt = new Date();

    this.raiseEvent({
      type: 'LessonCancelled',
      payload: {
        lessonId: this.id.value,
        reason,
      },
      timestamp: new Date(),
    });
  }

  /**
   * Update lesson details
   */
  update(data: {
    title?: string;
    description?: string;
    timeSlot?: TimeSlot;
    maxStudents?: number;
    isPublic?: boolean;
    tags?: string[];
  }): void {
    if (this.props.status === 'completed' || this.props.status === 'cancelled') {
      throw new Error(`Cannot update lesson in ${this.props.status} status`);
    }

    if (data.title !== undefined) {
      if (data.title.trim().length === 0) {
        throw new Error('Title cannot be empty');
      }
      if (data.title.length > 200) {
        throw new Error('Title must be 200 characters or less');
      }
      this.props.title = data.title.trim();
    }

    if (data.description !== undefined) {
      this.props.description = data.description.trim();
    }

    if (data.timeSlot !== undefined) {
      // Business rule: Cannot reschedule if lesson is live
      if (this.props.status === 'live') {
        throw new Error('Cannot reschedule a live lesson');
      }
      this.props.timeSlot = data.timeSlot;
    }

    if (data.maxStudents !== undefined) {
      if (data.maxStudents < 1) {
        throw new Error('Max students must be at least 1');
      }
      this.props.maxStudents = data.maxStudents;
    }

    if (data.isPublic !== undefined) {
      this.props.isPublic = data.isPublic;
    }

    if (data.tags !== undefined) {
      this.props.tags = data.tags.map(t => t.trim().toLowerCase());
    }

    this.props.updatedAt = new Date();

    this.raiseEvent({
      type: 'LessonUpdated',
      payload: {
        lessonId: this.id.value,
        changes: Object.keys(data),
      },
      timestamp: new Date(),
    });
  }

  /**
   * Set recording URL after lesson completes
   */
  setRecording(url: string): void {
    if (this.props.status !== 'completed') {
      throw new Error('Can only set recording for completed lessons');
    }
    this.props.recordingUrl = url;
    this.props.updatedAt = new Date();
  }

  /**
   * Check if lesson can be edited
   */
  canEdit(): boolean {
    return this.props.status !== 'completed' && this.props.status !== 'cancelled';
  }

  /**
   * Check if lesson is upcoming
   */
  isUpcoming(): boolean {
    return this.props.status === 'scheduled' && this.props.timeSlot.isFuture();
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Domain Events
  // ═══════════════════════════════════════════════════════════════════════════════

  private raiseEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  getDomainEvents(): DomainEvent[] {
    return [...this._domainEvents];
  }

  clearDomainEvents(): void {
    this._domainEvents = [];
  }

  // ═══════════════════════════════════════════════════════════════════════════════
  // Serialization
  // ═══════════════════════════════════════════════════════════════════════════════

  toJSON(): LessonProps {
    return {
      ...this.props,
      id: this.props.id,
      timeSlot: this.props.timeSlot.toJSON(),
    };
  }
}
