/**
 * Lesson ID Value Object
 * 
 * Immutable, unique identifier for lessons.
 * Follows Value Object pattern (identity-free, equality by value).
 */

export class LessonId {
  private constructor(private readonly _value: string) {
    if (!_value || _value.trim().length === 0) {
      throw new Error('LessonId cannot be empty');
    }
    if (!/^[a-zA-Z0-9-_]+$/.test(_value)) {
      throw new Error('LessonId must be alphanumeric with hyphens/underscores only');
    }
  }

  static create(value: string): LessonId {
    return new LessonId(value);
  }

  static generate(): LessonId {
    const id = `lesson-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    return new LessonId(id);
  }

  get value(): string {
    return this._value;
  }

  equals(other: LessonId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
