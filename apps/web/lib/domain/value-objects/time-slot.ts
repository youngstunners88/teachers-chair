/**
 * Time Slot Value Object
 * 
 * Represents a specific time period for scheduling.
 * Immutable and validates its own state.
 */

export interface TimeSlotData {
  startTime: Date;
  endTime: Date;
  timezone: string;
}

export class TimeSlot {
  private constructor(
    private readonly _startTime: Date,
    private readonly _endTime: Date,
    private readonly _timezone: string
  ) {
    if (_startTime >= _endTime) {
      throw new Error('Start time must be before end time');
    }
    
    if (!_timezone || _timezone.trim().length === 0) {
      throw new Error('Timezone is required');
    }
  }

  static create(data: TimeSlotData): TimeSlot {
    return new TimeSlot(
      new Date(data.startTime),
      new Date(data.endTime),
      data.timezone
    );
  }

  static createFromDuration(
    startTime: Date,
    durationMinutes: number,
    timezone: string
  ): TimeSlot {
    const endTime = new Date(startTime.getTime() + durationMinutes * 60000);
    return new TimeSlot(startTime, endTime, timezone);
  }

  get startTime(): Date {
    return new Date(this._startTime);
  }

  get endTime(): Date {
    return new Date(this._endTime);
  }

  get timezone(): string {
    return this._timezone;
  }

  get durationMinutes(): number {
    return (this._endTime.getTime() - this._startTime.getTime()) / 60000;
  }

  /**
   * Check if this time slot overlaps with another
   */
  overlaps(other: TimeSlot): boolean {
    return this._startTime < other._endTime && this._endTime > other._startTime;
  }

  /**
   * Check if a given time is within this slot
   */
  contains(date: Date): boolean {
    return date >= this._startTime && date <= this._endTime;
  }

  /**
   * Check if this slot is in the future
   */
  isFuture(): boolean {
    return this._startTime > new Date();
  }

  /**
   * Check if this slot is currently active
   */
  isCurrent(): boolean {
    const now = new Date();
    return now >= this._startTime && now <= this._endTime;
  }

  /**
   * Check if this slot has passed
   */
  isPast(): boolean {
    return this._endTime < new Date();
  }

  equals(other: TimeSlot): boolean {
    return this._startTime.getTime() === other._startTime.getTime() &&
           this._endTime.getTime() === other._endTime.getTime() &&
           this._timezone === other._timezone;
  }

  toString(): string {
    return `${this._startTime.toISOString()} - ${this._endTime.toISOString()} (${this._timezone})`;
  }

  toJSON(): TimeSlotData {
    return {
      startTime: this._startTime,
      endTime: this._endTime,
      timezone: this._timezone,
    };
  }
}
