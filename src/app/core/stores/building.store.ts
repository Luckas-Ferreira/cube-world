import { Injectable, signal, computed } from '@angular/core';
import { Building, BuildingStyle, BUILDING_NAMES } from '../models/building.model';
import { Floor, BASE_RENT_PRICE, UPGRADE_RENT_BONUS } from '../models/floor.model';

let buildingIdCounter = 0;
let floorIdCounter = 0;

@Injectable({ providedIn: 'root' })
export class BuildingStore {
  readonly buildings = signal<Building[]>([]);

  readonly totalBuildings = computed(() => this.buildings().length);

  readonly totalFloors = computed(() =>
    this.buildings().reduce((sum, b) => sum + b.floors.length, 0)
  );

  readonly totalOccupiedFloors = computed(() =>
    this.buildings().reduce(
      (sum, b) => sum + b.floors.filter(f => f.tenantId !== null).length,
      0
    )
  );

  getBuilding(id: string): Building | undefined {
    return this.buildings().find(b => b.id === id);
  }

  getFloor(floorId: string): Floor | undefined {
    for (const building of this.buildings()) {
      const floor = building.floors.find(f => f.id === floorId);
      if (floor) return floor;
    }
    return undefined;
  }

  getAllFloors(): Floor[] {
    return this.buildings().flatMap(b => b.floors);
  }

  createBuilding(position: { x: number; y: number }): Building {
    const id = `building-${++buildingIdCounter}`;
    const nameIndex = (buildingIdCounter - 1) % BUILDING_NAMES.length;
    const styles = Object.values(BuildingStyle);
    const style = styles[Math.floor(Math.random() * styles.length)];

    const building: Building = {
      id,
      name: BUILDING_NAMES[nameIndex],
      position,
      floors: [],
      maxFloors: 10,
      style,
      createdAt: Date.now(),
    };

    this.buildings.update(list => [...list, building]);
    return building;
  }

  addFloor(buildingId: string): Floor | null {
    const building = this.getBuilding(buildingId);
    if (!building || building.floors.length >= building.maxFloors) return null;

    const floor: Floor = {
      id: `floor-${++floorIdCounter}`,
      buildingId,
      level: building.floors.length,
      tenantId: null,
      rentPrice: BASE_RENT_PRICE + (building.floors.length * 100),
      condition: 100,
      upgrades: [],
    };

    this.buildings.update(list =>
      list.map(b => b.id === buildingId
        ? { ...b, floors: [...b.floors, floor] }
        : b
      )
    );

    return floor;
  }

  assignTenantToFloor(floorId: string, tenantId: string): void {
    this.buildings.update(list =>
      list.map(b => ({
        ...b,
        floors: b.floors.map(f =>
          f.id === floorId ? { ...f, tenantId } : f
        ),
      }))
    );
  }

  removeTenantFromFloor(floorId: string): void {
    this.buildings.update(list =>
      list.map(b => ({
        ...b,
        floors: b.floors.map(f =>
          f.id === floorId ? { ...f, tenantId: null } : f
        ),
      }))
    );
  }

  degradeFloorCondition(floorId: string, amount: number): void {
    this.buildings.update(list =>
      list.map(b => ({
        ...b,
        floors: b.floors.map(f =>
          f.id === floorId
            ? { ...f, condition: Math.max(0, f.condition - amount) }
            : f
        ),
      }))
    );
  }

  repairFloor(floorId: string): void {
    this.buildings.update(list =>
      list.map(b => ({
        ...b,
        floors: b.floors.map(f =>
          f.id === floorId ? { ...f, condition: 100 } : f
        ),
      }))
    );
  }

  reset(): void {
    this.buildings.set([]);
    buildingIdCounter = 0;
    floorIdCounter = 0;
  }
}
