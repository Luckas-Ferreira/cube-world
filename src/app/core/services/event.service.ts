import { Injectable, signal, computed } from '@angular/core';
import { GameEvent, GameEventType, EVENT_TYPE_ICONS } from '../models/game-event.model';

let eventIdCounter = 0;

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly MAX_EVENTS = 100;

  readonly events = signal<GameEvent[]>([]);
  readonly recentEvents = computed(() => this.events().slice(-20));
  readonly latestEvent = computed(() => {
    const evts = this.events();
    return evts.length > 0 ? evts[evts.length - 1] : null;
  });

  addEvent(
    type: GameEventType,
    description: string,
    gameTime: number,
    extra?: Partial<Pick<GameEvent, 'tenantIds' | 'buildingId' | 'amount'>>
  ): GameEvent {
    const event: GameEvent = {
      id: `event-${++eventIdCounter}`,
      type,
      description,
      timestamp: gameTime,
      icon: EVENT_TYPE_ICONS[type],
      ...extra,
    };

    this.events.update(list => {
      const updated = [...list, event];
      // Keep only last MAX_EVENTS
      if (updated.length > this.MAX_EVENTS) {
        return updated.slice(-this.MAX_EVENTS);
      }
      return updated;
    });

    return event;
  }

  clearEvents(): void {
    this.events.set([]);
    eventIdCounter = 0;
  }
}
