import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  ArrowLeft, 
  Trash2, 
  Edit2, 
  Plus, 
  Sparkles, 
  ShieldAlert, 
  Tv, 
  Eye, 
  Check,
  LayoutGrid
} from 'lucide-react-native';
import { useUserStore, SubscriptionTier } from '../features/store/userStore';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const viewMode = useUserStore((state) => state.viewMode);
  const subscriptionTier = useUserStore((state) => state.subscriptionTier);
  const setSubscription = useUserStore((state) => state.setSubscription);
  const userProfiles = useUserStore((state) => state.userProfiles);
  const activeProfileId = useUserStore((state) => state.activeProfileId);
  const setActiveProfile = useUserStore((state) => state.setActiveProfile);
  const addUserProfile = useUserStore((state) => state.addUserProfile);
  const removeUserProfile = useUserStore((state) => state.removeUserProfile);
  const renameUserProfile = useUserStore((state) => state.renameUserProfile);

  const gridColumnsPortrait = useUserStore((state) => state.gridColumnsPortrait ?? 4);
  const gridRowsPortrait = useUserStore((state) => state.gridRowsPortrait ?? 4);
  const gridColumnsLandscape = useUserStore((state) => state.gridColumnsLandscape ?? 8);
  const gridRowsLandscape = useUserStore((state) => state.gridRowsLandscape ?? 4);
  const setGridColumnsPortrait = useUserStore((state) => state.setGridColumnsPortrait);
  const setGridRowsPortrait = useUserStore((state) => state.setGridRowsPortrait);
  const setGridColumnsLandscape = useUserStore((state) => state.setGridColumnsLandscape);
  const setGridRowsLandscape = useUserStore((state) => state.setGridRowsLandscape);

  const keepAwakeInAmbient = useUserStore((state) => state.keepAwakeInAmbient);
  const setKeepAwakeInAmbient = useUserStore((state) => state.setKeepAwakeInAmbient);
  
  const pixelShiftEnabled = useUserStore((state) => state.pixelShiftEnabled);
  const setPixelShiftEnabled = useUserStore((state) => state.setPixelShiftEnabled);
  
  const pixelShiftInterval = useUserStore((state) => state.pixelShiftInterval);
  const setPixelShiftInterval = useUserStore((state) => state.setPixelShiftInterval);
  
  const pixelShiftMaxShift = useUserStore((state) => state.pixelShiftMaxShift);
  const setPixelShiftMaxShift = useUserStore((state) => state.setPixelShiftMaxShift);

  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  // Colors based on current viewMode
  const theme = (() => {
    if (viewMode === 'SLEEP') {
      return {
        bg: 'bg-black',
        text: 'text-red-500',
        textMuted: 'text-red-950/70',
        cardBg: 'bg-zinc-950 border border-red-950/40',
        accentColor: '#EF4444',
        accentBg: 'bg-red-950/20 border-red-900/40',
        primaryBtn: 'bg-red-600',
      };
    }
    if (viewMode === 'ACTION') {
      return {
        bg: 'bg-black',
        text: 'text-white',
        textMuted: 'text-zinc-500',
        cardBg: 'bg-zinc-900 border border-zinc-800',
        accentColor: '#FFFFFF',
        accentBg: 'bg-zinc-850 border-zinc-800',
        primaryBtn: 'bg-zinc-200 text-black',
      };
    }
    // Ambient Mode (Slate/Indigo)
    return {
      bg: 'bg-slate-950',
      text: 'text-slate-200',
      textMuted: 'text-slate-500',
      cardBg: 'bg-slate-900 border border-slate-800',
      accentColor: '#6366F1',
      accentBg: 'bg-slate-850 border-slate-700',
      primaryBtn: 'bg-indigo-600',
    };
  })();

  const handleCreateProfile = () => {
    Alert.prompt(
      'Novo Perfil',
      'Digite o nome do novo layout:',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Criar',
          onPress: (text?: string) => {
            if (!text || !text.trim()) return;
            const res = addUserProfile(text.trim(), 'layers');
            if (!res.success) {
              Alert.alert('Limite Excedido', res.error);
            }
          },
        },
      ]
    );
  };

  const handleRenameProfile = (id: string) => {
    if (!editName.trim()) return;
    const res = renameUserProfile(id, editName.trim());
    if (res.success) {
      setEditingProfileId(null);
      setEditName('');
    } else {
      Alert.alert('Erro', res.error);
    }
  };

  const handleDeleteProfile = (id: string, name: string) => {
    Alert.alert(
      'Excluir Perfil',
      `Tem certeza que deseja excluir o perfil "${name}"? Todos os seus widgets serão perdidos.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            const res = removeUserProfile(id);
            if (!res.success) {
              Alert.alert('Erro', res.error);
            }
          },
        },
      ]
    );
  };

  const simulateUpgrade = (tier: SubscriptionTier) => {
    setSubscription(tier, false);
    Alert.alert('Simulação de Assinatura', `Seu plano foi alterado para ${tier}!`);
  };

  return (
    <View style={{ flex: 1, paddingTop: Math.max(insets.top, 12), paddingBottom: Math.max(insets.bottom, 12) }} className={`${theme.bg} px-4`}>
      {/* HEADER */}
      <View className="flex-row items-center justify-between py-4 border-b border-white/5 mb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-row items-center gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-full"
        >
          <ArrowLeft size={16} color={theme.accentColor} />
        </TouchableOpacity>
        <Text className="text-white font-extrabold text-base">Configurações Gerais</Text>
        <View className="w-8" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* ASSINATURA */}
        <View className={`${theme.cardBg} rounded-2xl p-4 mb-4`}>
          <View className="flex-row items-center gap-2 mb-3">
            <Sparkles size={18} color="#F59E0B" />
            <Text className="text-white font-black text-sm uppercase tracking-wider">Assinatura & Plano</Text>
          </View>
          
          <View className="bg-slate-950 p-3 rounded-xl border border-white/5 flex-row justify-between items-center mb-4">
            <View>
              <Text className="text-white/60 text-[10px] uppercase font-bold tracking-wider">Plano Atual</Text>
              <Text className="text-white text-base font-black tracking-wide mt-0.5">
                MULTIDASH {subscriptionTier} {subscriptionTier === 'FREE' ? '⚡' : '✨'}
              </Text>
            </View>
            <View className={`px-2.5 py-1 rounded-full ${subscriptionTier === 'FREE' ? 'bg-slate-800' : subscriptionTier === 'PREMIUM' ? 'bg-indigo-900/60 border border-indigo-500/30' : 'bg-amber-950/60 border border-amber-500/30'}`}>
              <Text className="text-white text-[10px] font-black tracking-wide">{subscriptionTier}</Text>
            </View>
          </View>

          <Text className="text-white/40 text-[10px] font-bold uppercase tracking-wider mb-2">Simular Outros Tiers (Para Testes)</Text>
          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={() => simulateUpgrade('FREE')}
              className={`flex-1 py-2 rounded-xl border items-center ${subscriptionTier === 'FREE' ? 'bg-slate-800 border-slate-600' : 'bg-slate-900 border-slate-800'}`}
            >
              <Text className="text-white text-xs font-bold">Free</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => simulateUpgrade('PREMIUM')}
              className={`flex-1 py-2 rounded-xl border items-center ${subscriptionTier === 'PREMIUM' ? 'bg-slate-800 border-slate-600' : 'bg-slate-900 border-slate-800'}`}
            >
              <Text className="text-white text-xs font-bold">Premium</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => simulateUpgrade('ULTRA')}
              className={`flex-1 py-2 rounded-xl border items-center ${subscriptionTier === 'ULTRA' ? 'bg-slate-800 border-slate-600' : 'bg-slate-900 border-slate-800'}`}
            >
              <Text className="text-white text-xs font-bold">Ultra</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* GERENCIAMENTO DE PERFIS */}
        <View className={`${theme.cardBg} rounded-2xl p-4 mb-4`}>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <Eye size={18} color={theme.accentColor} />
              <Text className="text-white font-black text-sm uppercase tracking-wider">Perfis de Layout</Text>
            </View>
            <TouchableOpacity
              onPress={handleCreateProfile}
              className="bg-indigo-600/20 border border-indigo-500/30 px-3 py-1 rounded-full flex-row items-center gap-1"
            >
              <Plus size={11} color="#6366F1" />
              <Text className="text-indigo-400 text-[10px] font-black">Criar</Text>
            </TouchableOpacity>
          </View>

          {userProfiles.map((profile) => (
            <View key={profile.id} className="bg-slate-950 p-3 rounded-xl border border-white/5 flex-row justify-between items-center mb-2">
              {editingProfileId === profile.id ? (
                <View className="flex-1 flex-row gap-2 items-center">
                  <TextInput
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Nome do perfil"
                    placeholderTextColor="#475569"
                    className="flex-1 text-white bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-xs"
                    autoFocus
                  />
                  <TouchableOpacity
                    onPress={() => handleRenameProfile(profile.id)}
                    className="bg-green-600 p-1.5 rounded-lg"
                  >
                    <Check size={14} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setEditingProfileId(null)}
                    className="bg-slate-800 p-1.5 rounded-lg"
                  >
                    <Text className="text-white text-[10px] font-bold">X</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <TouchableOpacity
                    onPress={() => setActiveProfile(profile.id)}
                    className="flex-row items-center gap-2 flex-1"
                  >
                    <View className={`w-2 h-2 rounded-full ${activeProfileId === profile.id ? 'bg-indigo-500' : 'bg-slate-800'}`} />
                    <Text className={`text-xs font-bold ${activeProfileId === profile.id ? 'text-white font-extrabold' : 'text-white/60'}`}>
                      {profile.name}
                    </Text>
                  </TouchableOpacity>

                  <View className="flex-row gap-1">
                    <TouchableOpacity
                      onPress={() => {
                        setEditingProfileId(profile.id);
                        setEditName(profile.name);
                      }}
                      className="p-1.5 rounded-lg bg-slate-900 border border-slate-800"
                    >
                      <Edit2 size={12} color="#94A3B8" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDeleteProfile(profile.id, profile.name)}
                      className="p-1.5 rounded-lg bg-slate-900 border border-slate-800"
                    >
                      <Trash2 size={12} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          ))}
        </View>

        {/* TAMANHO DA GRADE */}
        <View className={`${theme.cardBg} rounded-2xl p-4 mb-4`}>
          <View className="flex-row items-center gap-2 mb-4">
            <LayoutGrid size={18} color={theme.accentColor} />
            <Text className="text-white font-black text-sm uppercase tracking-wider">Tamanho da Grade</Text>
          </View>

          {/* Portrait Grid Size Config */}
          <View className="mb-4">
            <Text className="text-white/60 text-[10px] uppercase font-bold tracking-wider mb-2">Modo Retrato (Portrait)</Text>
            <View className="flex-row gap-3 bg-slate-950 p-3 rounded-xl border border-white/5 items-center justify-between">
              <View className="flex-row gap-4 items-center">
                <View>
                  <Text className="text-white/40 text-[9px] uppercase font-bold">Colunas</Text>
                  <Text className="text-white text-sm font-extrabold mt-0.5">{gridColumnsPortrait}</Text>
                </View>
                <View className="flex-row gap-1 bg-slate-900 border border-slate-800 p-0.5 rounded-lg">
                  <TouchableOpacity
                    onPress={() => setGridColumnsPortrait(Math.max(2, gridColumnsPortrait - 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setGridColumnsPortrait(Math.min(6, gridColumnsPortrait + 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View className="flex-row gap-4 items-center">
                <View>
                  <Text className="text-white/40 text-[9px] uppercase font-bold">Linhas</Text>
                  <Text className="text-white text-sm font-extrabold mt-0.5">{gridRowsPortrait}</Text>
                </View>
                <View className="flex-row gap-1 bg-slate-900 border border-slate-800 p-0.5 rounded-lg">
                  <TouchableOpacity
                    onPress={() => setGridRowsPortrait(Math.max(2, gridRowsPortrait - 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setGridRowsPortrait(Math.min(8, gridRowsPortrait + 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Landscape Grid Size Config */}
          <View>
            <Text className="text-white/60 text-[10px] uppercase font-bold tracking-wider mb-2">Modo Paisagem (Landscape)</Text>
            <View className="flex-row gap-3 bg-slate-950 p-3 rounded-xl border border-white/5 items-center justify-between">
              <View className="flex-row gap-4 items-center">
                <View>
                  <Text className="text-white/40 text-[9px] uppercase font-bold">Colunas</Text>
                  <Text className="text-white text-sm font-extrabold mt-0.5">{gridColumnsLandscape}</Text>
                </View>
                <View className="flex-row gap-1 bg-slate-900 border border-slate-800 p-0.5 rounded-lg">
                  <TouchableOpacity
                    onPress={() => setGridColumnsLandscape(Math.max(4, gridColumnsLandscape - 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setGridColumnsLandscape(Math.min(12, gridColumnsLandscape + 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View className="flex-row gap-4 items-center">
                <View>
                  <Text className="text-white/40 text-[9px] uppercase font-bold">Linhas</Text>
                  <Text className="text-white text-sm font-extrabold mt-0.5">{gridRowsLandscape}</Text>
                </View>
                <View className="flex-row gap-1 bg-slate-900 border border-slate-800 p-0.5 rounded-lg">
                  <TouchableOpacity
                    onPress={() => setGridRowsLandscape(Math.max(2, gridRowsLandscape - 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">-</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setGridRowsLandscape(Math.min(8, gridRowsLandscape + 1))}
                    className="w-7 h-7 bg-slate-800/80 items-center justify-center rounded-md border border-slate-700"
                  >
                    <Text className="text-white font-bold text-xs">+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* PREVENÇÃO DE BURN-IN */}
        <View className={`${theme.cardBg} rounded-2xl p-4 mb-4`}>
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-2">
              <Tv size={18} color="#EF4444" />
              <Text className="text-white font-black text-sm uppercase tracking-wider">Anti Burn-In (Pixel Shift)</Text>
            </View>
            <Switch
              value={pixelShiftEnabled}
              onValueChange={setPixelShiftEnabled}
              trackColor={{ false: '#334155', true: theme.accentColor }}
              thumbColor={pixelShiftEnabled ? '#FFFFFF' : '#94A3B8'}
            />
          </View>

          {pixelShiftEnabled && (
            <View className="gap-4">
              <View>
                <Text className="text-white/60 text-[10px] uppercase font-bold tracking-wider mb-2">Frequência de Deslocamento</Text>
                <View className="flex-row gap-2">
                  {[30000, 60000, 120000, 300000].map((val) => {
                    const label = val === 30000 ? '30s' : val === 60000 ? '1 min' : val === 120000 ? '2 min' : '5 min';
                    return (
                      <TouchableOpacity
                        key={val}
                        onPress={() => setPixelShiftInterval(val)}
                        className={`flex-1 py-1.5 rounded-lg border items-center ${pixelShiftInterval === val ? 'bg-indigo-600/30 border-indigo-500' : 'bg-slate-950 border-white/5'}`}
                      >
                        <Text className={`text-[10px] font-bold ${pixelShiftInterval === val ? 'text-white' : 'text-white/50'}`}>{label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View>
                <Text className="text-white/60 text-[10px] uppercase font-bold tracking-wider mb-2">Deslocamento Máximo (Pixels)</Text>
                <View className="flex-row gap-2">
                  {[2, 4, 6, 8].map((val) => {
                    return (
                      <TouchableOpacity
                        key={val}
                        onPress={() => setPixelShiftMaxShift(val)}
                        className={`flex-1 py-1.5 rounded-lg border items-center ${pixelShiftMaxShift === val ? 'bg-indigo-600/30 border-indigo-500' : 'bg-slate-950 border-white/5'}`}
                      >
                        <Text className={`text-[10px] font-bold ${pixelShiftMaxShift === val ? 'text-white' : 'text-white/50'}`}>{val}px</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          )}
        </View>

        {/* OUTRAS CONFIGURAÇÕES */}
        <View className={`${theme.cardBg} rounded-2xl p-4 mb-4`}>
          <View className="flex-row items-center gap-2 mb-4">
            <ShieldAlert size={18} color={theme.accentColor} />
            <Text className="text-white font-black text-sm uppercase tracking-wider">Tela & Energia</Text>
          </View>

          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-4">
              <Text className="text-white text-xs font-bold">Manter Tela Ligada no Modo Ambient</Text>
              <Text className="text-white/40 text-[9px] mt-0.5">Impede a tela de desligar quando estiver em modo de mesa/estático.</Text>
            </View>
            <Switch
              value={keepAwakeInAmbient}
              onValueChange={setKeepAwakeInAmbient}
              trackColor={{ false: '#334155', true: theme.accentColor }}
              thumbColor={keepAwakeInAmbient ? '#FFFFFF' : '#94A3B8'}
            />
          </View>
        </View>

        {/* FOOTER */}
        <View className="items-center py-6">
          <Text className="text-white/30 text-[9px] uppercase font-extrabold tracking-widest">Universal Dashboard - V1.0.0</Text>
          <Text className="text-white/20 text-[8px] font-bold mt-1">Salvo no Secure Storage do Dispositivo</Text>
        </View>
      </ScrollView>
    </View>
  );
}
