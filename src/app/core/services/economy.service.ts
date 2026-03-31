import { Injectable, inject } from '@angular/core';
import { PlayerStore } from '../stores/player.store';
import { BuildingStore } from '../stores/building.store';
import { TenantStore } from '../stores/tenant.store';
import { TimeService } from '../engine/time.service';
import { GameLoopService } from '../engine/game-loop.service';
import { EventService } from './event.service';
import { DEFAULT_COSTS } from '../models/economy.model';
import { FloorUpgrade } from '../models/floor.model';
import { GameEventType } from '../models/game-event.model';

@Injectable({ providedIn: 'root' })
export class EconomyService {
  private readonly playerStore = inject(PlayerStore);
  private readonly buildingStore = inject(BuildingStore);
  private readonly tenantStore = inject(TenantStore);
  private readonly timeService = inject(TimeService);
  private readonly gameLoop = inject(GameLoopService);
  private readonly eventService = inject(EventService);

  readonly COSTS = DEFAULT_COSTS;

  private lastRentDay = 0;
  private lastMaintenanceDay = 0;

  constructor() {
    this.gameLoop.onTick$.subscribe(() => {
      const day = this.timeService.gameDay();

      // Collect rent every 30 days (in-game month)
      if (day > 0 && day % 30 === 0 && day !== this.lastRentDay) {
        this.lastRentDay = day;
        this.collectRent();
      }

      // Degrade floor condition daily
      if (day !== this.lastMaintenanceDay && day > 1) {
        this.lastMaintenanceDay = day;
        this.degradeFloors();
      }
    });
  }

  collectRent(): void {
    const tenants = this.tenantStore.allTenants();
    let totalRent = 0;
    let paidCount = 0;

    for (const tenant of tenants) {
      const floor = this.buildingStore.getFloor(tenant.floorId);
      if (!floor) continue;

      if (Math.random() <= tenant.rentPaymentReliability) {
        const satisfactionBonus = tenant.satisfaction > 80 ? 1.15 : 1;
        const conditionPenalty = floor.condition < 30 ? 0.7 : 1;
        const rent = Math.round(floor.rentPrice * satisfactionBonus * conditionPenalty);
        totalRent += rent;
        paidCount++;
      }
    }

    if (totalRent > 0) {
      this.playerStore.addMoney(totalRent);
      this.playerStore.incrementStat('totalRentCollected', totalRent);
      this.eventService.addEvent(
        GameEventType.RENT_COLLECTED,
        `Aluguel coletado: $${totalRent.toLocaleString()} (${paidCount}/${tenants.length} inquilinos)`,
        this.timeService.gameDay(),
        { amount: totalRent }
      );
    }
  }

  getFloorCost(buildingId: string): number {
    const building = this.buildingStore.getBuilding(buildingId);
    if (!building) return this.COSTS.newFloor;
    return Math.round(this.COSTS.newFloor * (1 + building.floors.length * 0.1));
  }

  getUpgradeCost(upgrade: FloorUpgrade): number {
    return this.COSTS.floorUpgrade[upgrade];
  }

  canAfford(cost: number): boolean {
    return this.playerStore.canAfford(cost);
  }

  purchase(cost: number): boolean {
    return this.playerStore.subtractMoney(cost);
  }

  private degradeFloors(): void {
    const floors = this.buildingStore.getAllFloors();
    for (const floor of floors) {
      if (floor.tenantId && floor.condition > 0) {
        // Floors degrade 0.5-1.5 per day
        const degradation = 0.5 + Math.random();
        this.buildingStore.degradeFloorCondition(floor.id, degradation);
      }
    }
  }
}
