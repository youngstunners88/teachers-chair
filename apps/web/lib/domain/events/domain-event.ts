/**
 * Domain Event Base Interface
 * 
 * Domain events represent significant business occurrences.
 * They are used for decoupled communication within the domain.
 */

export interface DomainEvent {
  /** Event type identifier */
  type: string;
  /** Event payload */
  payload: Record<string, unknown>;
  /** When the event occurred */
  timestamp: Date;
}

/**
 * Domain Event Handler interface
 */
export interface DomainEventHandler<T extends DomainEvent = DomainEvent> {
  handle(event: T): Promise<void>;
}

/**
 * Domain Event Bus
 * 
 * Mediator for publishing and subscribing to domain events.
 */
export class DomainEventBus {
  private handlers = new Map<string, DomainEventHandler[]>();

  /**
   * Subscribe to an event type
   */
  subscribe<T extends DomainEvent>(
    eventType: T['type'],
    handler: DomainEventHandler<T>
  ): () => void {
    const handlers = this.handlers.get(eventType) || [];
    handlers.push(handler as DomainEventHandler);
    this.handlers.set(eventType, handlers);

    // Return unsubscribe function
    return () => {
      const currentHandlers = this.handlers.get(eventType) || [];
      const index = currentHandlers.indexOf(handler as DomainEventHandler);
      if (index > -1) {
        currentHandlers.splice(index, 1);
      }
    };
  }

  /**
   * Publish an event
   */
  async publish(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) || [];
    
    await Promise.all(
      handlers.map(async (handler) => {
        try {
          await handler.handle(event);
        } catch (error) {
          console.error(`Error handling event ${event.type}:`, error);
        }
      })
    );
  }

  /**
   * Publish multiple events
   */
  async publishAll(events: DomainEvent[]): Promise<void> {
    await Promise.all(events.map(event => this.publish(event)));
  }
}

// Singleton instance
export const domainEventBus = new DomainEventBus();
