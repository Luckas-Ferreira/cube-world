import { Component, inject, computed, signal, HostListener } from '@angular/core';
import { BuildingStore } from '../../../core/stores/building.store';
import { ConstructionService } from '../../../core/services/construction.service';
import { EconomyService } from '../../../core/services/economy.service';
import { TimeService } from '../../../core/engine/time.service';
import { BuildingComponent, ZoomLevel } from '../building/building';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';

@Component({
  selector: 'app-game-board',
  imports: [BuildingComponent, CurrencyPipe],
  template: `
    <div class="game-board"
         [class.game-board--night]="timeService.isNight()"
         [class.game-board--morning]="timeService.timeOfDay() === 'morning'"
         [class.game-board--afternoon]="timeService.timeOfDay() === 'afternoon'"
         [class.game-board--evening]="timeService.timeOfDay() === 'evening'"
         (wheel)="onWheel($event)">

      <!-- Sky background -->
      <div class="game-board__sky">
        @if (timeService.isNight()) {
          <div class="game-board__stars">
            @for (star of stars; track $index) {
              <div class="star"
                   [style.left.%]="star.x"
                   [style.top.%]="star.y"
                   [style.animation-delay.s]="star.delay"
                   [style.width.px]="star.size"
                   [style.height.px]="star.size">
              </div>
            }
          </div>
        }
      </div>

      <!-- Zoom controls -->
      <div class="game-board__zoom-controls">
        <button class="zoom-btn" (click)="zoomIn()" [disabled]="zoomStep() >= maxZoom">
          <span>🔍+</span>
        </button>
        <div class="zoom-level">
          <div class="zoom-level__bar">
            <div class="zoom-level__fill" [style.width.%]="zoomPercent()"></div>
          </div>
          <span class="zoom-level__label">{{ zoomLevelLabel() }}</span>
        </div>
        <button class="zoom-btn" (click)="zoomOut()" [disabled]="zoomStep() <= minZoom">
          <span>🔍-</span>
        </button>
      </div>

      <!-- Buildings area with zoom transform -->
      <div class="game-board__city" #cityContainer
           (mousedown)="onMouseDown($event, cityContainer)"
           (mousemove)="onMouseMove($event, cityContainer)"
           (mouseup)="onMouseUp()"
           (mouseleave)="onMouseLeave()">
        <div class="game-board__buildings"
             [style.zoom]="zoomScale()">

          @for (building of buildingStore.buildings(); track building.id) {
            <app-building
              [building]="building"
              [zoomLevel]="currentZoomLevel()"
            />
          }

          <!-- Add Building Button -->
          <button class="game-board__add-building"
                  [class.game-board__add-building--small]="currentZoomLevel() === 'city'"
                  (click)="onAddBuilding()"
                  [disabled]="!canAddBuilding()"
                  [title]="addBuildingTooltip()">
            <div class="game-board__add-building-icon">
              {{ currentZoomLevel() === 'city' ? '+' : '🏗️' }}
            </div>
            @if (currentZoomLevel() !== 'city') {
              <span class="game-board__add-building-label">Novo Prédio</span>
              <span class="game-board__add-building-cost">{{ economyService.COSTS.newBuilding | currency }}</span>
            }
          </button>
        </div>
      </div>

      <!-- Road -->
      <div class="game-board__road">
        <div class="game-board__road-line"></div>
        <div class="game-board__road-marking">
          @for (mark of roadMarkings; track $index) {
            <div class="game-board__road-mark"></div>
          }
        </div>
        <div class="game-board__road-line"></div>
      </div>

      <!-- Ground -->
      <div class="game-board__ground"></div>
    </div>
  `,
  styles: [`
    :host {
      display: flex;
      flex: 1;
      min-height: 0;
      user-select: none; /* Prevents selecting text when dragging */
      -webkit-user-select: none;
    }

    .game-board {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      position: relative;
      overflow: hidden;
      min-height: 0;
      background: linear-gradient(
        180deg,
        #87CEEB 0%,
        #5DADE2 50%,
        #85C1E9 100%
      );
      transition: background 2s ease;
    }

    .game-board--night {
      background: linear-gradient(
        180deg,
        #020215 0%,
        #0a0a2a 30%,
        #0a0525 60%,
        #050a18 100%
      );
    }

    .game-board--morning {
      background: linear-gradient(
        180deg,
        #FFB347 0%,
        #FF6B6B 20%,
        #C06C84 40%,
        #6C5B7B 60%,
        #87CEEB 100%
      );
    }

    .game-board--afternoon {
      background: linear-gradient(
        180deg,
        #4A90D9 0%,
        #5DADE2 30%,
        #85C1E9 60%,
        #AED6F1 100%
      );
    }

    .game-board--evening {
      background: linear-gradient(
        180deg,
        #2C3E50 0%,
        #E74C3C 25%,
        #F39C12 45%,
        #8E44AD 70%,
        #1a1030 100%
      );
    }

    /* Sky */
    .game-board__sky {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 0;
    }

    .game-board__stars {
      position: absolute;
      inset: 0;
    }

    .star {
      position: absolute;
      background: white;
      border-radius: 50%;
      animation: star-twinkle 3s ease-in-out infinite;
    }

    /* Zoom Controls */
    .game-board__zoom-controls {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 20;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      background: rgba(10, 10, 26, 0.8);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      padding: 6px;
    }

    .zoom-btn {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 6px;
      color: var(--color-text);
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .zoom-btn:hover:not(:disabled) {
      background: rgba(255,255,255,0.15);
    }

    .zoom-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .zoom-level {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 4px 0;
    }

    .zoom-level__bar {
      width: 4px;
      height: 50px;
      background: rgba(255,255,255,0.1);
      border-radius: 2px;
      overflow: hidden;
      display: flex;
      flex-direction: column-reverse;
    }

    .zoom-level__fill {
      background: var(--color-accent-1);
      border-radius: 2px;
      transition: width 0.2s ease;
    }

    .zoom-level__label {
      font-size: 7px;
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* City area */
    .game-board__city {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 16px 24px 0;
      position: relative;
      z-index: 1;
      overflow: auto;
      min-height: 0;
      cursor: grab;
      scrollbar-width: none; /* optional: hide scrollbar for clean look */
    }

    .game-board__city::-webkit-scrollbar {
      display: none;
    }

    .game-board__city:active {
      cursor: grabbing;
    }

    .game-board__buildings {
      display: flex;
      align-items: flex-end;
      margin-top: auto;
      gap: 16px;
      padding-bottom: 0;
    }

    /* Add Building Button */
    .game-board__add-building {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-width: 120px;
      min-height: 120px;
      padding: 20px;
      background: rgba(0,0,0,0.3);
      border: 2px dashed rgba(255,255,255,0.4);
      border-radius: 8px;
      color: rgba(255,255,255,0.9);
      backdrop-filter: blur(4px);
      cursor: pointer;
      transition: all 0.3s ease;
      align-self: flex-end;
    }

    .game-board__add-building--small {
      min-width: 96px;
      min-height: 96px;
      padding: 16px;
      gap: 0;
    }

    .game-board__add-building:hover:not(:disabled) {
      background: rgba(255,255,255,0.06);
      border-color: var(--color-accent-1);
      color: var(--color-text);
    }

    .game-board__add-building:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .game-board__add-building-icon {
      font-size: 28px;
    }

    .game-board__add-building--small .game-board__add-building-icon {
      font-size: 64px;
    }

    .game-board__add-building-label {
      font-size: 11px;
      font-weight: 600;
    }

    .game-board__add-building-cost {
      font-size: 9px;
      opacity: 0.7;
    }

    /* Road */
    .game-board__road {
      height: 32px;
      background: #2a2a3a;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 4px 0;
      position: relative;
      z-index: 1;
      flex-shrink: 0;
    }

    .game-board__road-line {
      height: 2px;
      background: rgba(255,255,255,0.15);
    }

    .game-board__road-marking {
      display: flex;
      justify-content: center;
      gap: 24px;
    }

    .game-board__road-mark {
      width: 24px;
      height: 2px;
      background: rgba(255, 200, 50, 0.5);
    }

    /* Ground */
    .game-board__ground {
      height: 24px;
      background: linear-gradient(180deg, #1a3a1a, #0a2a0a);
      flex-shrink: 0;
      position: relative;
      z-index: 1;
    }

    @keyframes star-twinkle {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 1; }
    }

    @media (max-width: 768px) {
      .game-board__city {
        padding: 8px 12px 0;
      }

      .game-board__buildings {
        gap: 10px;
      }

      .game-board__zoom-controls {
        top: 8px;
        left: 8px;
      }
    }
  `],
})
export class GameBoardComponent {
  protected readonly buildingStore = inject(BuildingStore);
  protected readonly timeService = inject(TimeService);
  protected readonly economyService = inject(EconomyService);
  private readonly constructionService = inject(ConstructionService);

  readonly stars = Array.from({ length: 40 }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 60,
    delay: Math.random() * 5,
    size: 1 + Math.random() * 2,
  }));

  readonly roadMarkings = Array.from({ length: 20 });

  // Zoom system: 0 = city (far), 10 = room (close)
  readonly minZoom = 0;
  readonly maxZoom = 10;
  readonly zoomStep = signal(10); // Start at max zoom to see rooms

  readonly zoomScale = computed(() => {
    // Map zoom step to CSS scale: 0→0.8, 10→2.5
    const step = this.zoomStep();
    return 0.8 + (step / this.maxZoom) * 2;
  });

  readonly zoomPercent = computed(() => {
    return (this.zoomStep() / this.maxZoom) * 100;
  });

  readonly currentZoomLevel = computed((): ZoomLevel => {
    const step = this.zoomStep();
    if (step <= 2) return 'city';
    if (step <= 5) return 'building';
    return 'room';
  });

  readonly zoomLevelLabel = computed(() => {
    const level = this.currentZoomLevel();
    if (level === 'city') return 'Cidade';
    if (level === 'building') return 'Prédio';
    return 'Quartos';
  });

  readonly canAddBuilding = computed(() => {
    return this.constructionService.canBuildBuilding();
  });

  readonly addBuildingTooltip = computed(() => {
    if (!this.canAddBuilding()) {
      return `Dinheiro insuficiente (necessário: $${this.economyService.COSTS.newBuilding.toLocaleString()})`;
    }
    return `Construir novo prédio ($${this.economyService.COSTS.newBuilding.toLocaleString()})`;
  });

  private buildingCount = 0;

  // --- Panning state ---
  private isDragging = false;
  private startX = 0;
  private startY = 0;
  private scrollLeft = 0;
  private scrollTop = 0;

  onMouseDown(event: MouseEvent, container: HTMLElement): void {
    if (event.button !== 0) return; // Only left click
    this.isDragging = true;
    this.startX = event.pageX - container.offsetLeft;
    this.startY = event.pageY - container.offsetTop;
    this.scrollLeft = container.scrollLeft;
    this.scrollTop = container.scrollTop;
  }

  onMouseMove(event: MouseEvent, container: HTMLElement): void {
    if (!this.isDragging) return;
    event.preventDefault(); // Prevent text selection/highlighting during drag
    
    // Some browsers scale the values inside the zoomed element. 
    // Calculating the mouse move delta over the physical screen:
    const x = event.pageX - container.offsetLeft;
    const y = event.pageY - container.offsetTop;
    const walkX = (x - this.startX);
    const walkY = (y - this.startY);
    
    container.scrollLeft = this.scrollLeft - walkX;
    container.scrollTop = this.scrollTop - walkY;
  }

  onMouseUp(): void {
    this.isDragging = false;
  }

  onMouseLeave(): void {
    this.isDragging = false;
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
    if (event.deltaY < 0) {
      this.zoomIn();
    } else {
      this.zoomOut();
    }
  }

  zoomIn(): void {
    this.zoomStep.update(s => Math.min(this.maxZoom, s + 1));
  }

  zoomOut(): void {
    this.zoomStep.update(s => Math.max(this.minZoom, s - 1));
  }

  onAddBuilding(): void {
    const x = this.buildingCount * 300;
    this.buildingCount++;
    this.constructionService.buildNewBuilding({ x, y: 0 });
  }
}
