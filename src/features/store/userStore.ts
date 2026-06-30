import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { asyncStorage } from './asyncStorage';

export type SubscriptionTier = 'FREE' | 'PREMIUM' | 'ULTRA';
export type ViewMode = 'ACTION' | 'AMBIENT' | 'SLEEP';

export interface UserProfile {
  id: string;
  name: string;
  icon: string;
}

interface UserState {
  subscriptionTier: SubscriptionTier;
  isTrial: boolean;
  activeProfileId: string;
  userProfiles: UserProfile[];
  viewMode: ViewMode;
  keepAwakeInAmbient: boolean;
  pixelShiftEnabled: boolean;
  pixelShiftInterval: number;
  pixelShiftMaxShift: number;
  gridColumnsPortrait?: number;
  gridRowsPortrait?: number;
  gridColumnsLandscape?: number;
  gridRowsLandscape?: number;
  setSubscription: (tier: SubscriptionTier, isTrial: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  setActiveProfile: (profileId: string) => void;
  addUserProfile: (name: string, icon: string) => { success: boolean; error?: string };
  removeUserProfile: (id: string) => { success: boolean; error?: string };
  setKeepAwakeInAmbient: (value: boolean) => void;
  setPixelShiftEnabled: (value: boolean) => void;
  setPixelShiftInterval: (value: number) => void;
  setPixelShiftMaxShift: (value: number) => void;
  renameUserProfile: (id: string, name: string) => { success: boolean; error?: string };
  setGridColumnsPortrait: (val: number) => void;
  setGridRowsPortrait: (val: number) => void;
  setGridColumnsLandscape: (val: number) => void;
  setGridRowsLandscape: (val: number) => void;
}

const DEFAULT_PROFILES: UserProfile[] = [
  { id: 'profile-ambient', name: 'Mesa / Trabalho', icon: 'monitor' },
];

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      subscriptionTier: 'FREE',
      isTrial: false,
      activeProfileId: 'profile-ambient',
      userProfiles: DEFAULT_PROFILES,
      viewMode: 'AMBIENT',
      keepAwakeInAmbient: false,
      pixelShiftEnabled: true,
      pixelShiftInterval: 60000,
      pixelShiftMaxShift: 4,
      gridColumnsPortrait: 4,
      gridRowsPortrait: 4,
      gridColumnsLandscape: 8,
      gridRowsLandscape: 4,

      setSubscription: (tier, isTrial) => set({ subscriptionTier: tier, isTrial }),
      setKeepAwakeInAmbient: (value) => set({ keepAwakeInAmbient: value }),
      setPixelShiftEnabled: (value) => set({ pixelShiftEnabled: value }),
      setPixelShiftInterval: (value) => set({ pixelShiftInterval: value }),
      setPixelShiftMaxShift: (value) => set({ pixelShiftMaxShift: value }),
      setGridColumnsPortrait: (val) => set({ gridColumnsPortrait: val }),
      setGridRowsPortrait: (val) => set({ gridRowsPortrait: val }),
      setGridColumnsLandscape: (val) => set({ gridColumnsLandscape: val }),
      setGridRowsLandscape: (val) => set({ gridRowsLandscape: val }),
      
      renameUserProfile: (id, name) => {
        const { userProfiles } = get();
        const exists = userProfiles.some((p) => p.name.toLowerCase() === name.toLowerCase() && p.id !== id);
        if (exists) {
          return { success: false, error: 'Já existe um perfil com este nome.' };
        }
        
        set({
          userProfiles: userProfiles.map((p) => (p.id === id ? { ...p, name } : p)),
        });
        return { success: true };
      },
      
      setViewMode: (mode) => {
        const tier = get().subscriptionTier;
        // Restrição do SPEC.md: Apenas Ambient Mode no Tier Free.
        // Action Mode e Sleep Mode exigem Premium/Ultra.
        if (tier === 'FREE' && mode !== 'AMBIENT') {
          console.warn('Action e Sleep modes requerem assinatura Premium ou Ultra.');
          return;
        }
        set({ viewMode: mode });
      },

      setActiveProfile: (profileId) => {
        const exists = get().userProfiles.some((p) => p.id === profileId);
        if (exists) {
          set({ activeProfileId: profileId });
        }
      },

      addUserProfile: (name, icon) => {
        const { subscriptionTier, userProfiles } = get();
        
        // Restrições de perfis de layout por Tier do SPEC.md:
        // Free: limite de 1 perfil
        // Premium: limite de até 3 perfis
        // Ultra: perfis ilimitados
        if (subscriptionTier === 'FREE' && userProfiles.length >= 1) {
          return { success: false, error: 'O plano gratuito suporta apenas 1 perfil de layout. Faça upgrade para adicionar mais!' };
        }
        if (subscriptionTier === 'PREMIUM' && userProfiles.length >= 3) {
          return { success: false, error: 'O plano Premium suporta até 3 perfis de layout. Faça upgrade para o Ultra para layouts ilimitados!' };
        }

        const newProfile: UserProfile = {
          id: `profile-${Date.now()}`,
          name,
          icon,
        };

        set({
          userProfiles: [...userProfiles, newProfile],
          activeProfileId: newProfile.id, // Muda automaticamente para o novo perfil
        });

        return { success: true };
      },

      removeUserProfile: (id) => {
        // Impedir a exclusão do último perfil
        const { userProfiles, activeProfileId } = get();
        if (userProfiles.length <= 1) {
          return { success: false, error: 'Você precisa manter pelo menos 1 perfil de layout.' };
        }

        const filtered = userProfiles.filter((p) => p.id !== id);
        let nextActive = activeProfileId;
        
        // Se deletou o perfil ativo, muda para o primeiro da lista restante
        if (activeProfileId === id) {
          nextActive = filtered[0].id;
        }

        set({
          userProfiles: filtered,
          activeProfileId: nextActive,
        });

        return { success: true };
      },
    }),
    {
      name: 'multidash-user-store',
      storage: createJSONStorage(() => asyncStorage),
    }
  )
);
