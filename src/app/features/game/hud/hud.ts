import { Component, inject, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { GameLoopService } from '../../../core/engine/game-loop.service';
import { GameManagerService } from '../../../core/engine/game-manager.service';
import { TimeService } from '../../../core/engine/time.service';
import { PlayerStore } from '../../../core/stores/player.store';
import { GameStore } from '../../../core/stores/game.store';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';

@Component({
  selector: 'app-hud',
  imports: [CurrencyPipe, DecimalPipe],
  template: `
    <div class="hud">
      <!-- Money -->
      <div class="hud__section hud__money">
        <span class="hud__money-icon">💰</span>
        <span class="hud__money-value">{{ playerStore.money() | currency }}</span>
      </div>

      <!-- Time -->
      <div class="hud__section hud__time">
        <span class="hud__time-icon" [class.hud__time-icon--night]="timeService.isNight()">
          {{ timeService.isNight() ? '🌙' : '☀️' }}
        </span>
        <span class="hud__time-value">{{ timeService.formattedTime() }}</span>
        <span class="hud__time-day">{{ timeService.dayLabel() }} · Dia {{ timeService.gameDay() }}</span>
      </div>

      <!-- Speed Controls -->
      <div class="hud__section hud__controls">
        <button class="hud__btn"
                (click)="gameManager.togglePause()"
                [class.hud__btn--active]="gameLoop.isPaused()">
          {{ gameLoop.isPaused() ? '▶️' : '⏸️' }}
        </button>

        @for (speed of speeds; track speed) {
          <button class="hud__btn hud__btn--speed"
                  [class.hud__btn--active]="gameLoop.speed() === speed"
                  (click)="gameManager.setSpeed(speed)">
            {{ speed }}x
          </button>
        }
      </div>

      <!-- Stats -->
      <div class="hud__section hud__stats">
        <div class="hud__stat" title="Prédios">
          🏢 {{ store.overview().totalBuildings }}
        </div>
        <div class="hud__stat" title="Inquilinos">
          👥 {{ store.overview().totalTenants }}
        </div>
        <div class="hud__stat" title="Satisfação média">
          {{ satisfactionEmoji() }} {{ store.overview().averageSatisfaction | number:'1.0-0' }}%
        </div>
        <div class="hud__stat hud__stat--fps" title="FPS">
          {{ gameLoop.fps() }} FPS
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hud {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 8px 16px;
      background: rgba(10, 10, 26, 0.9);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(255,255,255,0.08);
      flex-wrap: wrap;
      z-index: 100;
    }

    .hud__section {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 8px;
      background: rgba(255,255,255,0.04);
    }

    /* Money */
    .hud__money {
      background: linear-gradient(135deg, rgba(74, 222, 128, 0.15), rgba(74, 222, 128, 0.05));
      border: 1px solid rgba(74, 222, 128, 0.2);
    }

    .hud__money-icon {
      font-size: 16px;
    }

    .hud__money-value {
      font-size: 14px;
      font-weight: 700;
      color: #4ade80;
      font-family: 'JetBrains Mono', 'Fira Code', monospace;
    }

    /* Time */
    .hud__time {
      gap: 8px;
    }

    .hud__time-icon {
      font-size: 16px;
      transition: all 0.5s ease;
    }

    .hud__time-icon--night {
      filter: hue-rotate(180deg);
    }

    .hud__time-value {
      font-size: 13px;
      font-weight: 600;
      color: var(--color-text);
      font-family: 'JetBrains Mono', 'Fira Code', monospace;
    }

    .hud__time-day {
      font-size: 10px;
      color: var(--color-text-muted);
    }

    /* Controls */
    .hud__controls {
      gap: 4px;
    }

    .hud__btn {
      padding: 4px 8px;
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 6px;
      color: var(--color-text);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .hud__btn:hover {
      background: rgba(255,255,255,0.15);
    }

    .hud__btn--active {
      background: var(--color-accent-1);
      border-color: var(--color-accent-1);
      color: white;
      box-shadow: 0 0 8px rgba(233, 69, 96, 0.4);
    }

    /* Stats */
    .hud__stats {
      gap: 12px;
      margin-left: auto;
    }

    .hud__stat {
      font-size: 11px;
      color: var(--color-text-muted);
      white-space: nowrap;
    }

    .hud__stat--fps {
      font-size: 9px;
      opacity: 0.5;
      font-family: monospace;
    }

    @media (max-width: 768px) {
      .hud {
        padding: 6px 8px;
        gap: 4px;
      }

      .hud__section {
        padding: 3px 8px;
      }

      .hud__stats {
        display: none;
      }

      .hud__time-day {
        display: none;
      }
    }
  `],
})
export class HudComponent {
  protected readonly playerStore = inject(PlayerStore);
  protected readonly timeService = inject(TimeService);
  protected readonly gameLoop = inject(GameLoopService);
  protected readonly gameManager = inject(GameManagerService);
  protected readonly store = inject(GameStore);

  readonly speeds = [1, 2, 5, 10];

  readonly satisfactionEmoji = computed(() => {
    const avg = this.store.overview().averageSatisfaction;
    if (avg > 70) return '😊';
    if (avg > 40) return '😐';
    return '😤';
  });
}
