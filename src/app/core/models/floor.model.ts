export enum FloorUpgrade {
  AIR_CONDITIONING = 'air_conditioning',
  FURNITURE_PREMIUM = 'furniture_premium',
  SOUNDPROOFING = 'soundproofing',
  SMART_HOME = 'smart_home',
}

export interface Floor {
  id: string;
  buildingId: string;
  level: number;
  tenantId: string | null;
  rentPrice: number;
  condition: number;
  upgrades: FloorUpgrade[];
}

export const BASE_RENT_PRICE = 800;

export const UPGRADE_LABELS: Record<FloorUpgrade, string> = {
  [FloorUpgrade.AIR_CONDITIONING]: '❄️ Ar Condicionado',
  [FloorUpgrade.FURNITURE_PREMIUM]: '🛋️ Mobília Premium',
  [FloorUpgrade.SOUNDPROOFING]: '🔇 Isolamento Acústico',
  [FloorUpgrade.SMART_HOME]: '🏠 Smart Home',
};

export const UPGRADE_RENT_BONUS: Record<FloorUpgrade, number> = {
  [FloorUpgrade.AIR_CONDITIONING]: 150,
  [FloorUpgrade.FURNITURE_PREMIUM]: 250,
  [FloorUpgrade.SOUNDPROOFING]: 200,
  [FloorUpgrade.SMART_HOME]: 400,
};
