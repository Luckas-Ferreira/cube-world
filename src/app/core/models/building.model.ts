import { Floor } from './floor.model';

export enum BuildingStyle {
  RESIDENTIAL = 'residential',
  MODERN = 'modern',
  CLASSIC = 'classic',
  LUXURY = 'luxury',
}

export interface Building {
  id: string;
  name: string;
  position: { x: number; y: number };
  floors: Floor[];
  maxFloors: number;
  style: BuildingStyle;
  createdAt: number;
}

export const BUILDING_NAMES = [
  'Torre Aurora', 'Edifício Sol', 'Residencial Estrela', 'Torre Luna',
  'Edifício Horizonte', 'Residencial Vitória', 'Torre Cristal',
  'Edifício Oceano', 'Residencial Jardim', 'Torre Olimpo',
  'Edifício Phoenix', 'Residencial Monte', 'Torre Safira',
  'Edifício Coral', 'Residencial Pérola', 'Torre Esmeralda',
];

export const BUILDING_STYLE_COLORS: Record<BuildingStyle, { primary: string; secondary: string; accent: string }> = {
  [BuildingStyle.RESIDENTIAL]: { primary: '#4a9eff', secondary: '#3580d4', accent: '#6ab4ff' },
  [BuildingStyle.MODERN]: { primary: '#7c3aed', secondary: '#6429c7', accent: '#9b5fff' },
  [BuildingStyle.CLASSIC]: { primary: '#d97706', secondary: '#b56305', accent: '#f59e0b' },
  [BuildingStyle.LUXURY]: { primary: '#e94560', secondary: '#c4374f', accent: '#ff6b83' },
};
