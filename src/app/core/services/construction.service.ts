import { Injectable, inject } from '@angular/core';
import { BuildingStore } from '../stores/building.store';
import { TenantStore } from '../stores/tenant.store';
import { EconomyService } from './economy.service';
import { EventService } from './event.service';
import { TimeService } from '../engine/time.service';
import { GameEventType } from '../models/game-event.model';
import { Building, BuildingStyle } from '../models/building.model';
import { Floor } from '../models/floor.model';

@Injectable({ providedIn: 'root' })
export class ConstructionService {
  private readonly buildingStore = inject(BuildingStore);
  private readonly tenantStore = inject(TenantStore);
  private readonly economyService = inject(EconomyService);
  private readonly eventService = inject(EventService);
  private readonly timeService = inject(TimeService);

  buildNewBuilding(position: { x: number; y: number }): Building | null {
    const cost = this.economyService.COSTS.newBuilding;
    if (!this.economyService.purchase(cost)) return null;

    const building = this.buildingStore.createBuilding(position);

    this.eventService.addEvent(
      GameEventType.BUILDING_CONSTRUCTED,
      `Novo prédio construído: ${building.name}!`,
      this.timeService.gameDay(),
      { buildingId: building.id, amount: cost }
    );

    return building;
  }

  addFloor(buildingId: string): Floor | null {
    const building = this.buildingStore.getBuilding(buildingId);
    if (!building) return null;
    if (building.floors.length >= building.maxFloors) return null;

    const cost = this.economyService.getFloorCost(buildingId);
    if (!this.economyService.purchase(cost)) return null;

    const floor = this.buildingStore.addFloor(buildingId);
    if (!floor) return null;

    // Auto-assign a random tenant
    const tenant = this.tenantStore.createRandomTenant(
      floor.id,
      buildingId,
      this.timeService.gameDay()
    );
    this.buildingStore.assignTenantToFloor(floor.id, tenant.id);

    this.eventService.addEvent(
      GameEventType.FLOOR_ADDED,
      `Novo andar adicionado em ${building.name} (Andar ${floor.level + 1})`,
      this.timeService.gameDay(),
      { buildingId, amount: cost }
    );

    this.eventService.addEvent(
      GameEventType.TENANT_MOVED_IN,
      `${tenant.name} mudou-se para ${building.name}, Andar ${floor.level + 1}`,
      this.timeService.gameDay(),
      { buildingId, tenantIds: [tenant.id] }
    );

    return floor;
  }

  canBuildFloor(buildingId: string): boolean {
    const building = this.buildingStore.getBuilding(buildingId);
    if (!building || building.floors.length >= building.maxFloors) return false;
    return this.economyService.canAfford(this.economyService.getFloorCost(buildingId));
  }

  canBuildBuilding(): boolean {
    return this.economyService.canAfford(this.economyService.COSTS.newBuilding);
  }
}
