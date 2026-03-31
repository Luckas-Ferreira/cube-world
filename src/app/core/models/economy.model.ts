import { FloorUpgrade } from './floor.model';

export interface GameCosts {
  newBuilding: number;
  newFloor: number;
  floorUpgrade: Record<FloorUpgrade, number>;
  maintenance: number;
  repair: number;
}

export const DEFAULT_COSTS: GameCosts = {
  newBuilding: 50_000,
  newFloor: 10_000,
  floorUpgrade: {
    [FloorUpgrade.AIR_CONDITIONING]: 3_000,
    [FloorUpgrade.FURNITURE_PREMIUM]: 5_000,
    [FloorUpgrade.SOUNDPROOFING]: 4_000,
    [FloorUpgrade.SMART_HOME]: 8_000,
  },
  maintenance: 500,
  repair: 2_000,
};

export interface PlayerStats {
  totalRentCollected: number;
  totalBuildingsBuilt: number;
  totalFloorsBuilt: number;
  totalTenantsServed: number;
  daysSurvived: number;
}
