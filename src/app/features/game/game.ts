import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { GameManagerService } from '../../core/engine/game-manager.service';
import { GameLoopService } from '../../core/engine/game-loop.service';
import { TimeService } from '../../core/engine/time.service';
import { GameStore } from '../../core/stores/game.store';
import { TenantAIService } from '../../core/services/tenant-ai.service';
import { EconomyService } from '../../core/services/economy.service';
import { ConstructionService } from '../../core/services/construction.service';
import { EventService } from '../../core/services/event.service';
import { HudComponent } from './hud/hud';
import { LogPanelComponent } from './hud/log-panel';
import { GameBoardComponent } from './game-board/game-board';

@Component({
  selector: 'app-game',
  imports: [HudComponent, LogPanelComponent, GameBoardComponent],
  template: `
    <div class="game-layout">
      <app-hud />

      <div class="game-layout__main">
        <app-game-board />
        <div class="game-layout__sidebar">
          <app-log-panel />
        </div>
      </div>
    </div>
  `,
  styles: [`
    .game-layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      width: 100vw;
      overflow: hidden;
      background: var(--color-bg-primary);
    }

    .game-layout__main {
      flex: 1;
      display: flex;
      min-height: 0;
    }

    .game-layout__sidebar {
      width: 280px;
      flex-shrink: 0;
      overflow: hidden;
    }

    @media (max-width: 768px) {
      .game-layout__sidebar {
        display: none;
      }
    }
  `],
})
export class GameComponent implements OnInit, OnDestroy {
  private readonly gameManager = inject(GameManagerService);

  // Inject services to ensure they are instantiated and their constructors run
  private readonly _tenantAI = inject(TenantAIService);
  private readonly _economy = inject(EconomyService);
  private readonly _construction = inject(ConstructionService);
  private readonly _events = inject(EventService);
  private readonly _store = inject(GameStore);

  ngOnInit(): void {
    // Reset state and start the game
    this._store.resetAll();
    this._events.clearEvents();
    this.gameManager.startNewGame();
  }

  ngOnDestroy(): void {
    this.gameManager.stopGame();
  }
}
