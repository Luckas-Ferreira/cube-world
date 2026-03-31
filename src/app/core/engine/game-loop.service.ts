import { Injectable, signal } from '@angular/core';
import { Subject, animationFrames, takeUntil, map, share, filter, pairwise } from 'rxjs';

export interface GameTick {
  deltaTime: number;
  totalTime: number;
  gameTime: number;
  frameCount: number;
}

@Injectable({ providedIn: 'root' })
export class GameLoopService {
  private readonly destroy$ = new Subject<void>();

  readonly isRunning = signal(false);
  readonly isPaused = signal(false);
  readonly speed = signal(1);
  readonly fps = signal(0);
  readonly currentTick = signal<GameTick>({
    deltaTime: 0,
    totalTime: 0,
    gameTime: 0,
    frameCount: 0,
  });

  private readonly tick$ = new Subject<GameTick>();
  readonly onTick$ = this.tick$.asObservable();

  private frameCount = 0;
  private lastFpsUpdate = 0;
  private accumulatedGameTime = 0;

  start(): void {
    if (this.isRunning()) return;

    this.isRunning.set(true);
    this.isPaused.set(false);
    this.frameCount = 0;
    this.lastFpsUpdate = 0;
    this.accumulatedGameTime = 0;

    animationFrames().pipe(
      takeUntil(this.destroy$),
      // Use pairwise to get delta between consecutive frames
      pairwise(),
      filter(() => !this.isPaused()),
      map(([prev, curr]) => {
        this.frameCount++;

        if (curr.timestamp - this.lastFpsUpdate >= 1000) {
          this.fps.set(this.frameCount);
          this.frameCount = 0;
          this.lastFpsUpdate = curr.timestamp;
        }

        // Delta = difference between this frame and previous frame (NOT total elapsed)
        const rawDelta = curr.elapsed - prev.elapsed;
        // Clamp to prevent huge jumps (e.g. tab switch)
        const clampedDelta = Math.min(rawDelta, 100);
        const scaledDelta = clampedDelta * this.speed();
        this.accumulatedGameTime += scaledDelta;

        const tick: GameTick = {
          deltaTime: scaledDelta,
          totalTime: curr.timestamp,
          gameTime: this.accumulatedGameTime,
          frameCount: this.frameCount,
        };

        return tick;
      }),
      share(),
    ).subscribe(tick => {
      this.currentTick.set(tick);
      this.tick$.next(tick);
    });
  }

  pause(): void {
    this.isPaused.set(true);
  }

  resume(): void {
    this.isPaused.set(false);
  }

  togglePause(): void {
    this.isPaused.update(p => !p);
  }

  setSpeed(multiplier: number): void {
    this.speed.set(Math.max(0.5, Math.min(10, multiplier)));
  }

  stop(): void {
    this.isRunning.set(false);
    this.destroy$.next();
  }
}
