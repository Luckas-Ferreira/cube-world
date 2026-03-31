import { Injectable, inject, signal } from '@angular/core';
import { GameLoopService } from './game-loop.service';
import { TimeService } from './time.service';

export type GamePhase = 'menu' | 'playing' | 'paused' | 'gameover';

@Injectable({ providedIn: 'root' })
export class GameManagerService {
  private readonly gameLoop = inject(GameLoopService);
  private readonly timeService = inject(TimeService);

  readonly phase = signal<GamePhase>('menu');
  readonly isInitialized = signal(false);

  startNewGame(): void {
    this.timeService.reset();
    this.phase.set('playing');
    this.isInitialized.set(true);
    this.gameLoop.start();
  }

  pauseGame(): void {
    this.gameLoop.pause();
    this.phase.set('paused');
  }

  resumeGame(): void {
    this.gameLoop.resume();
    this.phase.set('playing');
  }

  togglePause(): void {
    if (this.phase() === 'playing') {
      this.pauseGame();
    } else if (this.phase() === 'paused') {
      this.resumeGame();
    }
  }

  setSpeed(speed: number): void {
    this.gameLoop.setSpeed(speed);
  }

  stopGame(): void {
    this.gameLoop.stop();
    this.phase.set('menu');
    this.isInitialized.set(false);
  }
}
