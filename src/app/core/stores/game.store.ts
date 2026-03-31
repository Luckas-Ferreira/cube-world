import { Injectable, inject, computed } from '@angular/core';
import { PlayerStore } from './player.store';
import { BuildingStore } from './building.store';
import { TenantStore } from './tenant.store';

@Injectable({ providedIn: 'root' })
export class GameStore {
  readonly playerStore = inject(PlayerStore);
  readonly buildingStore = inject(BuildingStore);
  readonly tenantStore = inject(TenantStore);

  // Computed summary signals
  readonly overview = computed(() => ({
    money: this.playerStore.money(),
    totalBuildings: this.buildingStore.totalBuildings(),
    totalFloors: this.buildingStore.totalFloors(),
    occupiedFloors: this.buildingStore.totalOccupiedFloors(),
    totalTenants: this.tenantStore.totalTenants(),
    averageSatisfaction: this.tenantStore.averageSatisfaction(),
    happyTenants: this.tenantStore.happyTenants(),
    unhappyTenants: this.tenantStore.unhappyTenants(),
  }));

  readonly occupancyRate = computed(() => {
    const total = this.buildingStore.totalFloors();
    if (total === 0) return 0;
    return (this.buildingStore.totalOccupiedFloors() / total) * 100;
  });

  resetAll(): void {
    this.playerStore.reset();
    this.buildingStore.reset();
    this.tenantStore.reset();
  }
}
