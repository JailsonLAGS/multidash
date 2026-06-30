import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { asyncStorage } from './asyncStorage';
import { WidgetType, WidgetConfig } from '@/types/widget';
import { ViewMode } from '@/constants/theme';
import { useUserStore } from './userStore';

export const getWidgetMinDimensions = (type: WidgetType, variantId: string): { minW: number; minH: number } => {
  switch (type) {
    case 'MAP_SPEEDO':
      return { minW: 2, minH: 2 };
    case 'CALENDAR':
      return { minW: 1, minH: 1 };
    case 'WEATHER':
      return variantId === 'weather-forecast' ? { minW: 2, minH: 2 } : { minW: 2, minH: 1 };
    case 'MEDIA':
      return variantId === 'media-compact' ? { minW: 2, minH: 1 } : { minW: 4, minH: 2 };
    case 'LAUNCHER':
      return variantId === 'launcher-grid-2x2' ? { minW: 2, minH: 2 } : { minW: 4, minH: 1 };
    case 'TASKS':
      return variantId === 'tasks-postit' ? { minW: 2, minH: 2 } : { minW: 2, minH: 1 };
    case 'FOCUS':
      return variantId === 'focus-pomodoro' ? { minW: 2, minH: 2 } : { minW: 2, minH: 1 };
    case 'SLEEP':
      return variantId === 'sleep-breathing' ? { minW: 4, minH: 4 } : { minW: 4, minH: 2 };
    default:
      return { minW: 1, minH: 1 };
  }
};

export { WidgetType, WidgetConfig };

interface WidgetState {
  layouts: Record<ViewMode, WidgetConfig[]>;
  isEditingLayout: boolean;
  setEditingLayout: (isEditing: boolean) => void;
  isPageScrollEnabled: boolean;
  setPageScrollEnabled: (enabled: boolean) => void;
  addWidget: (
    widget: Omit<WidgetConfig, 'id'> & { isCustomPosition?: boolean },
    subscriptionTier: 'FREE' | 'PREMIUM' | 'ULTRA'
  ) => { success: boolean; error?: string };
  removeWidget: (id: string) => void;
  updateWidgetPosition: (id: string, x: number, y: number, page: number) => void;
  updateWidgetSettings: (id: string, settings: Record<string, any>) => void;
  resizeWidget: (id: string, w: number, h: number, x?: number, y?: number) => void;
  getWidgetsByProfileAndPage: (profileId: string, page: number) => WidgetConfig[];
  getPagesCount: (profileId: string) => number;
  addPage: (profileId: string, subscriptionTier: 'FREE' | 'PREMIUM' | 'ULTRA') => { success: boolean; error?: string };
}

const DEFAULT_LAYOUTS: Record<ViewMode, WidgetConfig[]> = {
  AMBIENT: [
    // Relógio
    {
      id: 'widget-clock-ambient',
      profileId: 'profile-ambient',
      page: 0,
      type: 'CLOCK',
      variantId: 'clock-digital-retro',
      x: 0,
      y: 0,
      w: 2,
      h: 2,
      requiredTier: 'FREE',
      allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
      settings: { style: 'digital', color: '#6366F1' },
    },
    // Clima
    {
      id: 'widget-weather-ambient',
      profileId: 'profile-ambient',
      page: 0,
      type: 'WEATHER',
      variantId: 'weather-summary',
      x: 2,
      y: 0,
      w: 2,
      h: 2,
      requiredTier: 'FREE',
      allowedModes: ['AMBIENT'],
    },
    // Mídia
    {
      id: 'widget-media-ambient',
      profileId: 'profile-ambient',
      page: 0,
      type: 'MEDIA',
      variantId: 'media-compact',
      x: 0,
      y: 2,
      w: 4,
      h: 2,
      requiredTier: 'FREE',
      allowedModes: ['ACTION', 'AMBIENT'],
    },
  ],
  ACTION: [
    // Velocímetro e Mapa Gigante
    {
      id: 'widget-speedo-action',
      profileId: 'profile-ambient',
      page: 0,
      type: 'MAP_SPEEDO',
      variantId: 'speedo-map-combo',
      x: 0,
      y: 0,
      w: 4,
      h: 3,
      requiredTier: 'FREE',
      allowedModes: ['ACTION', 'AMBIENT'],
    },
    // Controle de Mídia Massivo
    {
      id: 'widget-media-action',
      profileId: 'profile-ambient',
      page: 0,
      type: 'MEDIA',
      variantId: 'media-expanded',
      x: 0,
      y: 3,
      w: 4,
      h: 2,
      requiredTier: 'FREE',
      allowedModes: ['ACTION', 'AMBIENT'],
    },
  ],
  SLEEP: [
    // Relógio Gigante Minimalista
    {
      id: 'widget-clock-sleep',
      profileId: 'profile-ambient',
      page: 0,
      type: 'CLOCK',
      variantId: 'clock-digital-stacked',
      x: 0,
      y: 0,
      w: 4,
      h: 2,
      requiredTier: 'FREE',
      allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
      settings: { style: 'digital', color: '#EF4444' },
    },
  ],
};

// Removeu-se o algoritmo de colisão automática

export const useWidgetStore = create<WidgetState>()(
  persist(
    (set, get) => ({
      layouts: DEFAULT_LAYOUTS,
      isEditingLayout: false,
      isPageScrollEnabled: true,

      setEditingLayout: (isEditing) => set({ isEditingLayout: isEditing }),
      setPageScrollEnabled: (enabled) => set({ isPageScrollEnabled: enabled }),

      addWidget: (newWidgetData, subscriptionTier) => {
        const activeMode = useUserStore.getState().viewMode;
        const { layouts } = get();
        const modeWidgets = layouts[activeMode] || [];

        if (subscriptionTier === 'FREE' && newWidgetData.page > 0) {
          return { success: false, error: 'O plano gratuito limita a apenas 1 página. Faça upgrade para páginas ilimitadas.' };
        }

        const newWidget: WidgetConfig = {
          id: `widget-${Date.now()}`,
          profileId: newWidgetData.profileId,
          page: newWidgetData.page,
          type: newWidgetData.type,
          variantId: newWidgetData.variantId,
          x: newWidgetData.x,
          y: newWidgetData.y,
          w: newWidgetData.w,
          h: newWidgetData.h,
          requiredTier: newWidgetData.requiredTier,
          allowedModes: newWidgetData.allowedModes,
          settings: newWidgetData.settings || {},
        };

        if (!newWidgetData.isCustomPosition) {
          // Encontra uma coordenada Y livre para colocar o novo widget se não for posição customizada
          const activeWidgets = modeWidgets.filter(
            (w) => w.profileId === newWidgetData.profileId && w.page === newWidgetData.page && !w.settings?.dummy
          );
          const maxY = activeWidgets.reduce((max, w) => Math.max(max, w.y + w.h), 0);
          newWidget.y = maxY;
          newWidget.x = 0;
        }

        set({
          layouts: {
            ...layouts,
            [activeMode]: [...modeWidgets, newWidget]
          }
        });
        return { success: true };
      },

      removeWidget: (id) => {
        const activeMode = useUserStore.getState().viewMode;
        const { layouts } = get();
        const modeWidgets = layouts[activeMode] || [];
        set({
          layouts: {
            ...layouts,
            [activeMode]: modeWidgets.filter((w) => w.id !== id)
          }
        });
      },

      updateWidgetPosition: (id, x, y, page) => {
        const activeMode = useUserStore.getState().viewMode;
        const { layouts } = get();
        const modeWidgets = layouts[activeMode] || [];
        const widget = modeWidgets.find((w) => w.id === id);
        if (!widget) return;

        const updatedWidgets = modeWidgets.map((w) =>
          w.id === id ? { ...w, x, y, page } : w
        );

        set({
          layouts: {
            ...layouts,
            [activeMode]: updatedWidgets
          }
        });
      },

      updateWidgetSettings: (id, settings) => {
        const activeMode = useUserStore.getState().viewMode;
        const { layouts } = get();
        const modeWidgets = layouts[activeMode] || [];
        set({
          layouts: {
            ...layouts,
            [activeMode]: modeWidgets.map((w) =>
              w.id === id ? { ...w, settings: { ...w.settings, ...settings } } : w
            )
          }
        });
      },

      resizeWidget: (id, w, h, x, y) => {
        const activeMode = useUserStore.getState().viewMode;
        const { layouts } = get();
        const modeWidgets = layouts[activeMode] || [];
        
        const updatedWidgets = modeWidgets.map((widget) => {
          if (widget.id === id) {
            const { minW, minH } = getWidgetMinDimensions(widget.type, widget.variantId);
            // Garante dimensões válidas de grid (máximo de 4 colunas) e respeita tamanhos mínimos
            const finalW = Math.max(minW, Math.min(4, w));
            const finalH = Math.max(minH, Math.min(8, h));
            const finalX = x !== undefined ? Math.max(0, Math.min(4 - finalW, x)) : widget.x;
            const finalY = y !== undefined ? Math.max(0, y) : widget.y;
            return { ...widget, w: finalW, h: finalH, x: finalX, y: finalY };
          }
          return widget;
        });

        set({
          layouts: {
            ...layouts,
            [activeMode]: updatedWidgets
          }
        });
      },

      getWidgetsByProfileAndPage: (profileId, page) => {
        const activeMode = useUserStore.getState().viewMode;
        const modeWidgets = get().layouts[activeMode] || [];
        return modeWidgets.filter(
          (w) => w.profileId === profileId && w.page === page
        );
      },

      getPagesCount: (profileId) => {
        const activeMode = useUserStore.getState().viewMode;
        const modeWidgets = get().layouts[activeMode] || [];
        const profileWidgets = modeWidgets.filter((w) => w.profileId === profileId);
        if (profileWidgets.length === 0) return 1;
        const maxPage = Math.max(...profileWidgets.map((w) => w.page));
        return maxPage + 1;
      },

      addPage: (profileId, subscriptionTier) => {
        const activeMode = useUserStore.getState().viewMode;
        const pagesCount = get().getPagesCount(profileId);

        if (subscriptionTier === 'FREE' && pagesCount >= 1) {
          return { success: false, error: 'O plano gratuito é limitado a 1 página. Faça upgrade para ter páginas ilimitadas!' };
        }

        const dummyWidget: WidgetConfig = {
          id: `widget-dummy-${Date.now()}`,
          profileId,
          page: pagesCount,
          type: 'CLOCK',
          variantId: 'clock-digital-retro',
          x: 0,
          y: 0,
          w: 2,
          h: 2,
          requiredTier: 'FREE',
          allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
          settings: { style: 'digital', dummy: true },
        };

        const { layouts } = get();
        const modeWidgets = layouts[activeMode] || [];

        set({
          layouts: {
            ...layouts,
            [activeMode]: [...modeWidgets, dummyWidget]
          }
        });
        return { success: true };
      },
    }),
    {
      name: 'multidash-widget-store',
      storage: createJSONStorage(() => asyncStorage),
    }
  )
);
