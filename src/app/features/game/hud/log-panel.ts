import { Component, inject, computed } from '@angular/core';
import { EventService } from '../../../core/services/event.service';
import { GameEvent } from '../../../core/models/game-event.model';

@Component({
  selector: 'app-log-panel',
  template: `
    <div class="log-panel">
      <div class="log-panel__header">
        <span class="log-panel__title">📋 Eventos</span>
        <span class="log-panel__count">{{ eventService.events().length }}</span>
      </div>

      <div class="log-panel__events">
        @for (event of reversedEvents(); track event.id) {
          <div class="log-event"
               [class]="'log-event log-event--' + event.type">
            <span class="log-event__icon">{{ event.icon }}</span>
            <div class="log-event__content">
              <span class="log-event__text">{{ event.description }}</span>
              @if (event.amount) {
                <span class="log-event__amount"
                      [class.log-event__amount--positive]="event.type === 'rent_collected'">
                  {{ event.type === 'rent_collected' ? '+' : '-' }}\${{ event.amount.toLocaleString() }}
                </span>
              }
            </div>
            <span class="log-event__time">Dia {{ event.timestamp }}</span>
          </div>
        } @empty {
          <div class="log-panel__empty">
            <span>Nenhum evento ainda...</span>
            <span class="log-panel__empty-hint">Construa andares para começar!</span>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .log-panel {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: rgba(10, 10, 26, 0.6);
      border-left: 1px solid rgba(255,255,255,0.06);
    }

    .log-panel__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }

    .log-panel__title {
      font-size: 12px;
      font-weight: 700;
      color: var(--color-text);
    }

    .log-panel__count {
      font-size: 9px;
      background: rgba(255,255,255,0.1);
      padding: 2px 6px;
      border-radius: 8px;
      color: var(--color-text-muted);
    }

    .log-panel__events {
      flex: 1;
      overflow-y: auto;
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      scrollbar-width: thin;
      scrollbar-color: rgba(255,255,255,0.1) transparent;
    }

    .log-event {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 8px;
      background: rgba(255,255,255,0.03);
      animation: event-slide-in 0.3s ease-out;
      transition: background 0.2s ease;
    }

    .log-event:hover {
      background: rgba(255,255,255,0.06);
    }

    .log-event--rent_collected {
      border-left: 2px solid #4ade80;
    }

    .log-event--argument {
      border-left: 2px solid #ef4444;
    }

    .log-event--party {
      border-left: 2px solid #fbbf24;
    }

    .log-event--building_constructed,
    .log-event--floor_added {
      border-left: 2px solid #4a9eff;
    }

    .log-event--tenant_moved_in {
      border-left: 2px solid #a78bfa;
    }

    .log-event--complaint {
      border-left: 2px solid #f59e0b;
    }

    .log-event__icon {
      font-size: 14px;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .log-event__content {
      flex: 1;
      min-width: 0;
    }

    .log-event__text {
      font-size: 10px;
      color: var(--color-text);
      line-height: 1.4;
      display: block;
    }

    .log-event__amount {
      font-size: 10px;
      font-weight: 700;
      color: var(--color-danger);
      margin-top: 2px;
      display: inline-block;
    }

    .log-event__amount--positive {
      color: var(--color-success);
    }

    .log-event__time {
      font-size: 8px;
      color: var(--color-text-muted);
      white-space: nowrap;
      flex-shrink: 0;
    }

    .log-panel__empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      gap: 8px;
      color: var(--color-text-muted);
      font-size: 12px;
      padding: 24px;
      text-align: center;
    }

    .log-panel__empty-hint {
      font-size: 10px;
      opacity: 0.6;
    }

    @keyframes event-slide-in {
      from {
        transform: translateX(10px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `],
})
export class LogPanelComponent {
  protected readonly eventService = inject(EventService);

  readonly reversedEvents = computed(() => {
    return [...this.eventService.recentEvents()].reverse();
  });
}
