import { Injectable, inject, signal, computed } from '@angular/core';
import { GameLoopService } from './game-loop.service';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

@Injectable({ providedIn: 'root' })
export class TimeService {
  private readonly gameLoop = inject(GameLoopService);

  // 1 game hour = 6 seconds real time at 1x speed (~2.4 min per day)
  private readonly MS_PER_GAME_HOUR = 6000;

  readonly gameHour = signal(8);
  readonly gameMinute = signal(0);
  readonly gameDay = signal(1);
  readonly gameWeek = signal(1);
  readonly gameMonth = signal(1);

  readonly isNight = computed(() => {
    const h = this.gameHour();
    return h >= 21 || h < 6;
  });

  readonly timeOfDay = computed((): TimeOfDay => {
    const h = this.gameHour();
    if (h >= 6 && h < 12) return 'morning';
    if (h >= 12 && h < 18) return 'afternoon';
    if (h >= 18 && h < 21) return 'evening';
    return 'night';
  });

  readonly formattedTime = computed(() => {
    const h = this.gameHour().toString().padStart(2, '0');
    const m = this.gameMinute().toString().padStart(2, '0');
    return `${h}:${m}`;
  });

  readonly dayLabel = computed(() => {
    const dayOfWeek = ((this.gameDay() - 1) % 7);
    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    return days[dayOfWeek];
  });

  readonly isWeekend = computed(() => {
    const dayOfWeek = ((this.gameDay() - 1) % 7);
    return dayOfWeek >= 5;
  });

  private accumulatedMs = 0;

  constructor() {
    this.gameLoop.onTick$.subscribe(tick => {
      this.accumulatedMs += tick.deltaTime;

      // Advance minutes proportionally
      const minutesPerMs = 60 / this.MS_PER_GAME_HOUR;

      while (this.accumulatedMs >= this.MS_PER_GAME_HOUR / 60) {
        this.accumulatedMs -= this.MS_PER_GAME_HOUR / 60;
        this.advanceMinute();
      }
    });
  }

  private advanceMinute(): void {
    const nextMinute = this.gameMinute() + 1;

    if (nextMinute >= 60) {
      this.gameMinute.set(0);
      this.advanceHour();
    } else {
      this.gameMinute.set(nextMinute);
    }
  }

  private advanceHour(): void {
    const nextHour = (this.gameHour() + 1) % 24;
    this.gameHour.set(nextHour);

    if (nextHour === 0) {
      this.advanceDay();
    }
  }

  private advanceDay(): void {
    this.gameDay.update(d => d + 1);

    if (this.gameDay() % 7 === 1) {
      this.gameWeek.update(w => w + 1);
    }

    if (this.gameDay() % 30 === 1 && this.gameDay() > 1) {
      this.gameMonth.update(m => m + 1);
    }
  }

  /** Reset to initial game time */
  reset(): void {
    this.gameHour.set(8);
    this.gameMinute.set(0);
    this.gameDay.set(1);
    this.gameWeek.set(1);
    this.gameMonth.set(1);
    this.accumulatedMs = 0;
  }
}
