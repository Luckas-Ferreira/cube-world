import { Component, input, computed, inject } from '@angular/core';
import { Building, BUILDING_STYLE_COLORS } from '../../../core/models/building.model';
import { Tenant } from '../../../core/models/tenant.model';
import { ConstructionService } from '../../../core/services/construction.service';
import { EconomyService } from '../../../core/services/economy.service';
import { TimeService } from '../../../core/engine/time.service';
import { TenantStore } from '../../../core/stores/tenant.store';
import { FloorComponent } from '../floor/floor';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';

export type ZoomLevel = 'city' | 'building' | 'room';

@Component({
  selector: 'app-building',
  imports: [FloorComponent, CurrencyPipe],
  template: `
    <!-- ZOOMED IN: Interior view with rooms -->
    @if (zoomLevel() === 'room' || zoomLevel() === 'building') {
      <div class="building building--interior"
           [class.building--night]="timeService.isNight()"
           [style.--building-color]="styleColors().primary"
           [style.--building-color-dark]="styleColors().secondary"
           [style.--building-color-accent]="styleColors().accent">

        <!-- Roof -->
        <div class="building__roof"></div>

        <!-- Floors grow upward: first floor at bottom -->
        <div class="building__floors">
          @for (floor of building().floors; track floor.id; let i = $index) {
            <app-floor
              [floor]="floor"
              [tenant]="getTenant(floor.tenantId)"
              [isNight]="timeService.isNight()"
              [style.animation-delay.ms]="i * 80"
            />
          }
        </div>

        @if (building().floors.length === 0) {
          <div class="building__empty">
            <span>🏗️</span>
            <span>Construa andares!</span>
          </div>
        }

        <!-- Base with door & add button -->
        <div class="building__base">
          <div class="building__entrance">
            <div class="building__main-door">
              <div class="building__main-door-window"></div>
              <div class="building__main-door-handle"></div>
            </div>
          </div>
          <div class="building__info">
            <span class="building__name">{{ building().name }}</span>
            <span class="building__floor-count">{{ building().floors.length }}/{{ building().maxFloors }}</span>
          </div>
          <button class="building__add-btn"
                  (click)="onAddFloor()"
                  [disabled]="!canAddFloor()"
                  [title]="addFloorTooltip()">
            <span>+ Andar</span>
            <span class="building__add-cost">{{ floorCost() | currency }}</span>
          </button>
        </div>
      </div>
    }

    <!-- ZOOMED OUT: External building block -->
    @if (zoomLevel() === 'city') {
      <div class="ext-building"
           [class.ext-building--night]="timeService.isNight()"
           [style.--building-color]="styleColors().primary"
           [style.--building-color-dark]="styleColors().secondary"
           [style.--building-color-accent]="styleColors().accent"
           [style.height.px]="exteriorHeight()">

        <!-- Roof ornament -->
        <div class="ext-building__roof"></div>

        <!-- Building body with windows -->
        <div class="ext-building__body">
          @for (floor of building().floors; track floor.id) {
            <div class="ext-building__floor-row">
              <div class="ext-building__window"
                   [class.ext-building__window--lit]="isWindowLit(floor.tenantId)"
                   [class.ext-building__window--night]="timeService.isNight()"></div>
              <div class="ext-building__window"
                   [class.ext-building__window--lit]="isWindowLit(floor.tenantId)"
                   [class.ext-building__window--night]="timeService.isNight()"></div>
              <div class="ext-building__window"
                   [class.ext-building__window--lit]="isWindowLit(floor.tenantId)"
                   [class.ext-building__window--night]="timeService.isNight()"></div>
            </div>
          }
        </div>

        <!-- Ground floor -->
        <div class="ext-building__ground">
          <div class="ext-building__door"></div>
        </div>

        <!-- Add floor clickable -->
        <button class="ext-building__add"
                (click)="onAddFloor()"
                [disabled]="!canAddFloor()">+</button>
      </div>
    }
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    /* ========================
       INTERIOR VIEW (zoomed in)
       ======================== */
    .building--interior {
      display: flex;
      flex-direction: column-reverse;
      width: 240px;
      background: var(--building-color-dark, #3580d4);
      border-left: 4px solid #2c2a26;
      border-right: 4px solid #2c2a26;
      position: relative;
      transition: all 0.3s ease;
    }

    /* Base / Ground entrance */
    .building__base {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: var(--building-color-dark, #3580d4);
      border-top: 4px solid #2c2a26;
      order: -1;
      position: relative;
    }

    .building__base::after {
      content: '';
      position: absolute;
      top: -4px;
      left: -4px;
      right: -4px;
      height: 12px;
      background: #544d44;
      border: 4px solid #2c2a26;
      border-radius: 2px;
      z-index: 2;
    }

    .building__entrance {
      display: flex;
      align-items: flex-end;
      z-index: 3;
    }

    .building__main-door {
      width: 24px;
      height: 36px;
      background: #544d44;
      border: 3px solid #2c2a26;
      border-bottom: none;
      position: relative;
    }

    .building__info {
      flex: 1;
      min-width: 0;
      z-index: 3;
    }

    .building__name {
      display: block;
      font-size: 14px;
      font-weight: 800;
      color: rgba(255,255,255,0.9);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .building__floor-count {
      font-size: 10px;
      color: rgba(255,255,255,0.6);
      font-weight: 600;
    }

    .building__add-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      padding: 6px 12px;
      background: #544d44;
      border: 3px solid #2c2a26;
      border-radius: 6px;
      color: white;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.2s ease;
      z-index: 3;
    }

    .building__add-btn:hover:not(:disabled) {
      transform: scale(1.05) translateY(-2px);
      background: #6a6156;
    }

    .building__add-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .building__add-cost {
      font-size: 9px;
      opacity: 0.9;
    }

    /* Floors container */
    .building__floors {
      display: flex;
      flex-direction: column-reverse;
      background: var(--building-color, #4a9eff);
    }

    .building__empty {
      padding: 30px 20px;
      text-align: center;
      font-size: 13px;
      color: rgba(255,255,255,0.7);
      font-weight: 700;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      background: var(--building-color, #4a9eff);
    }

    .building__empty span:first-child {
      font-size: 24px;
      opacity: 0.7;
    }

    /* Roof */
    .building__roof {
      position: relative;
      height: 16px;
      background: #544d44;
      border: 4px solid #2c2a26;
      border-radius: 2px;
      margin-left: -4px;
      margin-right: -4px;
      z-index: 3;
    }

    /* ========================
       EXTERIOR VIEW (zoomed out)
       ======================== */
    .ext-building {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      width: 96px;
      min-height: 40px;
      position: relative;
      transition: all 0.3s ease;
      justify-content: flex-end;
    }

    .ext-building * {
      box-sizing: border-box;
    }

    .ext-building:hover {
      transform: translateY(-4px);
    }

    .ext-building__roof {
      position: relative;
      height: 12px;
      background: #544d44;
      border: 3px solid #2c2a26;
      border-radius: 2px;
      margin-left: -4px;
      margin-right: -4px;
      z-index: 3;
    }

    .ext-building__body {
      flex: 1;
      background: var(--building-color, #d4a373);
      border-left: 3px solid #2c2a26;
      border-right: 3px solid #2c2a26;
      display: flex;
      flex-direction: column-reverse;
      position: relative;
      z-index: 1;
    }

    .ext-building__floor-row {
      height: 32px;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      gap: 10px;
      padding-top: 4px;
      position: relative;
    }

    /* The thick band between floors */
    .ext-building__floor-row::after {
      content: '';
      position: absolute;
      bottom: -3px;
      left: -4px;
      right: -4px;
      height: 12px;
      background: #544d44;
      border: 3px solid #2c2a26;
      border-radius: 2px;
      z-index: 2;
    }

    .ext-building__window {
      width: 14px;
      height: 16px;
      background: #517ca6;
      border: 2px solid #2c2a26;
      border-radius: 1px;
      position: relative;
      z-index: 1;
    }

    .ext-building__window--night {
      background: #1e293b;
    }

    .ext-building__window--lit.ext-building__window--night {
      background: #fbbf24;
    }

    /* Window Reflection */
    .ext-building__window::before {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: rgba(255,255,255,0.4);
    }

    /* Window Sill */
    .ext-building__window::after {
      content: '';
      position: absolute;
      bottom: -6px;
      left: -4px;
      right: -4px;
      height: 6px;
      background: #f0eeea;
      border: 2px solid #2c2a26;
      border-radius: 1px;
      z-index: 2;
    }

    .ext-building__ground {
      height: 28px;
      background: var(--building-color-dark, #a37a52);
      border: 3px solid #2c2a26;
      border-top: none;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      position: relative;
      z-index: 3;
    }

    .ext-building__door {
      width: 20px;
      height: 20px;
      background: #544d44;
      border: 3px solid #2c2a26;
      border-bottom: none;
      border-radius: 2px 2px 0 0;
    }

    .ext-building__add {
      position: absolute;
      top: -16px;
      right: -12px;
      width: 24px;
      height: 24px;
      background: #544d44;
      border: 3px solid #2c2a26;
      border-radius: 50%;
      color: white;
      font-size: 14px;
      font-weight: 900;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: all 0.2s ease;
      z-index: 10;
    }

    .ext-building:hover .ext-building__add {
      opacity: 1;
    }

    .ext-building__add:disabled {
      opacity: 0 !important;
    }
  `],
})
export class BuildingComponent {
  readonly building = input.required<Building>();
  readonly zoomLevel = input<ZoomLevel>('room');

  protected readonly timeService = inject(TimeService);
  private readonly constructionService = inject(ConstructionService);
  private readonly economyService = inject(EconomyService);
  private readonly tenantStore = inject(TenantStore);

  readonly styleColors = computed(() => {
    return BUILDING_STYLE_COLORS[this.building().style];
  });

  readonly canAddFloor = computed(() => {
    return this.constructionService.canBuildFloor(this.building().id);
  });

  readonly floorCost = computed(() => {
    return this.economyService.getFloorCost(this.building().id);
  });

  readonly addFloorTooltip = computed(() => {
    if (this.building().floors.length >= this.building().maxFloors) {
      return 'Máximo de andares atingido';
    }
    if (!this.canAddFloor()) {
      return `Dinheiro insuficiente (necessário: $${this.floorCost().toLocaleString()})`;
    }
    return `Adicionar andar ($${this.floorCost().toLocaleString()})`;
  });

  readonly exteriorHeight = computed(() => {
    // 40px base height: ground(28) + roof(12)
    // 32px each floor row height
    return Math.max(40, 40 + (this.building().floors.length * 32));
  });

  getTenant(tenantId: string | null): Tenant | null {
    if (!tenantId) return null;
    return this.tenantStore.getTenantById(tenantId) || null;
  }

  isWindowLit(tenantId: string | null): boolean {
    if (!tenantId) return false;
    const tenant = this.tenantStore.getTenantById(tenantId);
    if (!tenant) return false;
    return tenant.state !== 'sleeping' && tenant.state !== 'working';
  }

  onAddFloor(): void {
    this.constructionService.addFloor(this.building().id);
  }
}
