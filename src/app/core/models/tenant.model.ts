export enum TenantMood {
  HAPPY = 'happy',
  NEUTRAL = 'neutral',
  ANNOYED = 'annoyed',
  ANGRY = 'angry',
  SAD = 'sad',
  EXCITED = 'excited',
}

export enum TenantState {
  SLEEPING = 'sleeping',
  AT_HOME = 'at_home',
  WORKING = 'working',
  VISITING_NEIGHBOR = 'visiting_neighbor',
  ARGUING = 'arguing',
  LEAVING = 'leaving',
  ARRIVING = 'arriving',
  SOCIALIZING = 'socializing',
}

export enum IncomeLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export enum RelationshipLevel {
  STRANGER = 'stranger',
  ACQUAINTANCE = 'acquaintance',
  FRIEND = 'friend',
  BEST_FRIEND = 'best_friend',
  ENEMY = 'enemy',
}

export interface TenantAvatar {
  bodyColor: string;
  eyeStyle: number;
  accessory: string | null;
}

export interface TenantSchedule {
  wakeUpHour: number;
  workStartHour: number;
  workEndHour: number;
  sleepHour: number;
}

export interface Tenant {
  id: string;
  name: string;
  avatar: TenantAvatar;
  floorId: string;
  buildingId: string;
  mood: TenantMood;
  satisfaction: number;
  state: TenantState;
  schedule: TenantSchedule;
  rentPaymentReliability: number;
  incomeLevel: IncomeLevel;
  relationships: Record<string, RelationshipLevel>;
  moveInDay: number;
}

// Random name pools for generating tenants
export const TENANT_FIRST_NAMES = [
  'Ana', 'Bruno', 'Carla', 'Diego', 'Elena', 'Felipe', 'Gabi', 'Hugo',
  'Iris', 'João', 'Karina', 'Lucas', 'Maria', 'Nicolas', 'Olívia',
  'Pedro', 'Raquel', 'Sofia', 'Thiago', 'Valentina', 'Yuri', 'Zara',
  'Arthur', 'Beatriz', 'Caio', 'Dani', 'Enzo', 'Fernanda', 'Gustavo',
  'Helena', 'Igor', 'Julia', 'Leo', 'Manu', 'Nina', 'Otávio',
];

export const TENANT_LAST_NAMES = [
  'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira',
  'Almeida', 'Nascimento', 'Lima', 'Araújo', 'Melo', 'Barbosa',
  'Ribeiro', 'Martins', 'Carvalho', 'Gomes', 'Rocha', 'Dias',
  'Moura', 'Costa', 'Pinto', 'Correia', 'Lopes', 'Vieira',
];

export const AVATAR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  '#F8C471', '#82E0AA', '#F1948A', '#AED6F1', '#D7BDE2',
  '#A3E4D7', '#FAD7A0', '#A9CCE3', '#D5F5E3', '#FADBD8',
];

export const MOOD_EMOJIS: Record<TenantMood, string> = {
  [TenantMood.HAPPY]: '😊',
  [TenantMood.NEUTRAL]: '😐',
  [TenantMood.ANNOYED]: '😤',
  [TenantMood.ANGRY]: '😡',
  [TenantMood.SAD]: '😢',
  [TenantMood.EXCITED]: '🤩',
};

export const STATE_LABELS: Record<TenantState, string> = {
  [TenantState.SLEEPING]: '💤 Dormindo',
  [TenantState.AT_HOME]: '🏠 Em Casa',
  [TenantState.WORKING]: '💼 Trabalhando',
  [TenantState.VISITING_NEIGHBOR]: '🚶 Visitando',
  [TenantState.ARGUING]: '💢 Discutindo',
  [TenantState.LEAVING]: '🚪 Saindo',
  [TenantState.ARRIVING]: '🏃 Chegando',
  [TenantState.SOCIALIZING]: '🎉 Socializando',
};
