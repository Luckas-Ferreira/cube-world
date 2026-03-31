export enum GameEventType {
  RENT_COLLECTED = 'rent_collected',
  TENANT_MOVED_IN = 'tenant_moved_in',
  TENANT_MOVED_OUT = 'tenant_moved_out',
  ARGUMENT = 'argument',
  FRIENDSHIP = 'friendship',
  BUILDING_CONSTRUCTED = 'building_constructed',
  FLOOR_ADDED = 'floor_added',
  FLOOR_UPGRADED = 'floor_upgraded',
  MAINTENANCE_NEEDED = 'maintenance_needed',
  PARTY = 'party',
  COMPLAINT = 'complaint',
  NEW_DAY = 'new_day',
}

export interface GameEvent {
  id: string;
  type: GameEventType;
  description: string;
  timestamp: number; // game time
  tenantIds?: string[];
  buildingId?: string;
  amount?: number; // for financial events
  icon: string;
}

export const EVENT_TYPE_ICONS: Record<GameEventType, string> = {
  [GameEventType.RENT_COLLECTED]: '💰',
  [GameEventType.TENANT_MOVED_IN]: '📦',
  [GameEventType.TENANT_MOVED_OUT]: '🚚',
  [GameEventType.ARGUMENT]: '💢',
  [GameEventType.FRIENDSHIP]: '🤝',
  [GameEventType.BUILDING_CONSTRUCTED]: '🏗️',
  [GameEventType.FLOOR_ADDED]: '🧱',
  [GameEventType.FLOOR_UPGRADED]: '⬆️',
  [GameEventType.MAINTENANCE_NEEDED]: '🔧',
  [GameEventType.PARTY]: '🎉',
  [GameEventType.COMPLAINT]: '📢',
  [GameEventType.NEW_DAY]: '🌅',
};
