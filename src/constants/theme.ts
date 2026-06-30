/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';
import { Platform } from 'react-native';

// Cores premium exatas definidas nas seções 2 e 3 do DESIGN.md
export const Colors = {
  action: {
    bg: '#09090B',
    border: '#27272A',
    borderActive: '#3F3F46',
    text: '#FFFFFF',
    textSecondary: '#F4F4F5',
    accent: '#EF4444',
  },
  ambient: {
    bg: '#09090B', // Fundo de Mesh Gradients tem como base o Zinc-950
    gradientColors: ['#09090B', '#1E1B4B', '#311042'] as [string, string, string],
    cardBg: 'rgba(24, 24, 27, 0.65)',
    cardBorder: 'rgba(255, 255, 255, 0.08)',
    text: '#FAFAFA',
    textSecondary: '#A1A1AA',
    accent: '#6366F1',
    accentSecondary: '#EC4899',
  },
  sleep: {
    bg: '#000000',
    text: '#661A00', // Vermelho utilitário atenuado 40% (opção 1)
    textAlt: '#8B1A10', // Vermelho utilitário atenuado 40% (opção 2)
    amber: '#78350F', // Âmbar escurecido
    border: 'transparent',
  },
} as const;

export type ViewMode = 'ACTION' | 'AMBIENT' | 'SLEEP';

// Regras matemáticas e geométricas do Bento Grid
export const BentoGridConfig = {
  gap: 12,
  marginPortrait: 16,
  marginLandscape: 24,
  columnsPortrait: 4,
  columnsLandscape: 8, // ou 12 conforme tamanho da tela/tablet
  borderRadiusOuter: 24,
  getInnerBorderRadius: (padding: number) => 24 - padding,
} as const;

// Curvas de animação exatas com physics properties para o react-native-reanimated
export const SpringPresets = {
  // Escala do widget quando selecionado e arrastado
  dragStart: {
    mass: 0.5,
    damping: 12,
    stiffness: 200,
  },
  // Mola amortecida física para reposicionamento dos blocos vizinhos
  gridNeighbor: {
    mass: 0.8,
    damping: 15,
    stiffness: 120,
    overshootClamping: false,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },
  // Toque micro-interação press scale
  tapPress: {
    damping: 10,
    stiffness: 200,
  },
  // Escala do badge de exclusão ao entrar/sair do Jiggle Mode
  deleteBadge: {
    damping: 12,
    stiffness: 160,
  },
} as const;

// Transições de Fade em Sleep Mode (mínimo de 1.5 segundos)
export const SleepModeTransitions = {
  duration: 1500,
} as const;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    rounded: 'normal',
    mono: 'monospace',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
