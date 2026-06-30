import { ViewMode } from '@/constants/theme';

export type WidgetType =
  | 'MAP_SPEEDO'
  | 'MEDIA'
  | 'WEATHER'
  | 'LAUNCHER'
  | 'CLOCK'
  | 'CALENDAR'
  | 'TASKS'
  | 'FOCUS'
  | 'SLEEP';

export interface WidgetConfig {
  id: string;
  profileId: string;
  page: number; // Página do carrossel (começa em 0)
  type: WidgetType;
  variantId: string; // ID da variante de estilo selecionada
  x: number; // Posição X da grade (colunas de 0 a 3)
  y: number; // Posição Y da grade (linhas)
  w: number; // Largura em colunas (1 a 4)
  h: number; // Altura em linhas
  requiredTier: 'FREE' | 'PREMIUM' | 'ULTRA';
  allowedModes: ViewMode[];
  settings?: Record<string, any>;
}

export type WidgetCategoryGroup = 'NAVIGATION' | 'MEDIA' | 'WEATHER' | 'PRODUCTIVITY' | 'SLEEP';

export interface WidgetVariant {
  id: string;
  name: string; // Nome do estilo
  description: string;
  minW: number;
  minH: number;
  defaultW: number;
  defaultH: number;
  requiredTier: 'FREE' | 'PREMIUM' | 'ULTRA';
  allowedModes: ViewMode[];
  settings?: Record<string, any>;
}

export interface WidgetCategory {
  id: WidgetType;
  name: string;
  group: WidgetCategoryGroup;
  description: string;
  variants: WidgetVariant[];
}
