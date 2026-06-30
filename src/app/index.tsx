import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useKeepAwake, activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { 
  Settings, 
  Plus, 
  Layers, 
  Activity, 
  Monitor, 
  Moon, 
  Check,
  Pencil
} from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  runOnJS,
  SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUserStore, ViewMode } from '../features/store/userStore';
import { useWidgetStore, WidgetConfig } from '../features/store/widgetStore';
import { DashboardGrid } from '../features/dashboard/components/DashboardGrid';
import { WidgetGalleryPicker } from '../features/dashboard/components/WidgetGalleryPicker';
import { WidgetConfigModal } from '../features/dashboard/components/WidgetConfigModal';

const { width: screenWidth } = Dimensions.get('window');

// Componente animado para deformação tridimensional de página (DESIGN.md Seção 3.2.C)
interface AnimatedPageProps {
  pageIndex: number;
  scrollOffset: SharedValue<number>;
  screenWidth: number;
  children: React.ReactNode;
}

const AnimatedPage: React.FC<AnimatedPageProps> = ({
  pageIndex,
  scrollOffset,
  screenWidth,
  children,
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    const relativePosition = (scrollOffset.value - pageIndex * screenWidth) / screenWidth;

    const scale = interpolate(
      relativePosition,
      [-1, 0, 1],
      [0.90, 1, 0.90],
      Extrapolation.CLAMP
    );

    const rotateY = interpolate(
      relativePosition,
      [-1, 0, 1],
      [30, 0, -30],
      Extrapolation.CLAMP
    );

    const opacity = interpolate(
      relativePosition,
      [-1, -0.5, 0, 0.5, 1],
      [0.4, 0.8, 1, 0.8, 0.4],
      Extrapolation.CLAMP
    );

    return {
      width: screenWidth,
      flex: 1,
      transform: [
        { scale },
        { perspective: 1000 },
        { rotateY: `${rotateY}deg` },
      ],
      opacity,
    };
  });

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
};

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keepAwakeInAmbient = useUserStore((state) => state.keepAwakeInAmbient);
  const viewMode = useUserStore((state) => state.viewMode);
  const setViewMode = useUserStore((state) => state.setViewMode);
  const subscriptionTier = useUserStore((state) => state.subscriptionTier);
  const setSubscription = useUserStore((state) => state.setSubscription);
  const activeProfileId = useUserStore((state) => state.activeProfileId);
  const setActiveProfile = useUserStore((state) => state.setActiveProfile);
  const userProfiles = useUserStore((state) => state.userProfiles);
  const addUserProfile = useUserStore((state) => state.addUserProfile);

  const isEditingLayout = useWidgetStore((state) => state.isEditingLayout);
  const isPageScrollEnabled = useWidgetStore((state) => state.isPageScrollEnabled);
  const setEditingLayout = useWidgetStore((state) => state.setEditingLayout);
  const getPagesCount = useWidgetStore((state) => state.getPagesCount);
  const addPage = useWidgetStore((state) => state.addPage);

  const [activePage, setActivePage] = useState(0);
  const [selectorVisible, setSelectorVisible] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  
  // Customização de Widgets
  const [editingWidget, setEditingWidget] = useState<WidgetConfig | null>(null);
  const [configModalVisible, setConfigModalVisible] = useState(false);
  const [targetGridSlot, setTargetGridSlot] = useState<{ x: number; y: number; maxW: number; maxH: number } | null>(null);

  const scrollViewRef = useRef<any>(null);

  const checkForOverlaps = (profileId: string): boolean => {
    const layouts = useWidgetStore.getState().layouts;
    const modeWidgets = layouts[viewMode] || [];
    
    // Filtra widgets do perfil ativo (ignora os widgets dummy de novas páginas vazias)
    const profileWidgets = modeWidgets.filter(
      (w) => w.profileId === profileId && !w.settings?.dummy
    );

    // Agrupa por página para verificar colisões por página
    const pages = Array.from(new Set(profileWidgets.map((w) => w.page)));

    for (const pageNum of pages) {
      const pageWidgets = profileWidgets.filter((w) => w.page === pageNum);
      for (let i = 0; i < pageWidgets.length; i++) {
        for (let j = i + 1; j < pageWidgets.length; j++) {
          const w1 = pageWidgets[i];
          const w2 = pageWidgets[j];

          const overlapX = Math.max(0, Math.min(w1.x + w1.w, w2.x + w2.w) - Math.max(w1.x, w2.x));
          const overlapY = Math.max(0, Math.min(w1.y + w1.h, w2.y + w2.h) - Math.max(w1.y, w2.y));
          if (overlapX > 0 && overlapY > 0) {
            return true;
          }
        }
      }
    }
    return false;
  };

  // Keep screen awake para Action, Sleep Mode e Ambient Mode (se habilitado)
  useEffect(() => {
    if (viewMode === 'ACTION' || viewMode === 'SLEEP' || (viewMode === 'AMBIENT' && keepAwakeInAmbient)) {
      activateKeepAwakeAsync();
    } else {
      deactivateKeepAwake();
    }
  }, [viewMode, keepAwakeInAmbient]);

  // Quantidade de páginas do carrossel para o perfil ativo
  const pagesCount = getPagesCount(activeProfileId);

  // Se o perfil mudar ou páginas mudarem, reseta a página ativa
  useEffect(() => {
    setActivePage(0);
    scrollViewRef.current?.scrollTo({ x: 0, animated: false });
  }, [activeProfileId]);

  // Shared value do scroll e handler animado (DESIGN.md Seção 3.2.C)
  const scrollOffset = useSharedValue(0);

  const updateActivePage = (offsetX: number) => {
    const pageIndex = Math.round(offsetX / screenWidth);
    if (activePage !== pageIndex) {
      setActivePage(pageIndex);
    }
  };

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollOffset.value = event.contentOffset.x;
      runOnJS(updateActivePage)(event.contentOffset.x);
    },
  });

  // Cores do tema global baseadas no Modo (Redesign Minimalista Moderno)
  const theme = (() => {
    if (viewMode === 'SLEEP') {
      return {
        bg: 'bg-black',
        text: 'text-red-500',
        textColor: '#EF4444',
        barStyle: 'light-content' as const,
        headerBg: 'bg-black border-b border-red-950/40',
        footerBg: 'bg-black border-t border-red-950/20',
      };
    }
    if (viewMode === 'ACTION') {
      return {
        bg: 'bg-black',
        text: 'text-white',
        textColor: '#FFFFFF',
        barStyle: 'light-content' as const,
        headerBg: 'bg-black border-b border-zinc-800',
        footerBg: 'bg-black border-t border-zinc-900',
      };
    }
    // Ambient Mode (Minimalist Slate/Indigo)
    return {
      bg: 'bg-slate-950',
      text: 'text-slate-200',
      textColor: '#6366F1', // Accent color
      barStyle: 'light-content' as const,
      headerBg: 'bg-slate-950 border-b border-slate-900',
      footerBg: 'bg-slate-950 border-t border-slate-900',
    };
  })();

  const handleAddNewPage = () => {
    const res = addPage(activeProfileId, subscriptionTier);
    if (res.success) {
      Alert.alert('Sucesso', 'Nova página adicionada! Deslize para a direita para ver.');
    } else {
      Alert.alert('Limite Atingido', res.error);
    }
  };

  const handleCreateProfile = () => {
    Alert.prompt(
      'Novo Perfil',
      'Digite o nome para o novo layout de dashboard:',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Criar',
          onPress: (text?: string) => {
            if (!text || !text.trim()) return;
            const res = addUserProfile(text.trim(), 'layers');
            if (res.success) {
              setProfileModalVisible(false);
              Alert.alert('Sucesso', `Perfil "${text}" criado!`);
            } else {
              Alert.alert('Upgrade Requerido', res.error);
            }
          },
        },
      ]
    );
  };

  const toggleViewMode = (mode: ViewMode) => {
    if (subscriptionTier === 'FREE' && mode !== 'AMBIENT') {
      Alert.alert(
        'Recurso Premium',
        'Action Mode e Sleep Mode requerem uma assinatura Premium ou Ultra.',
        [
          { text: 'Voltar', style: 'cancel' },
          {
            text: 'Simular Upgrade',
            onPress: () => {
              setSubscription('PREMIUM', true);
              Alert.alert('Upgrade', 'Você agora é Premium (Simulado)!');
            }
          }
        ]
      );
      return;
    }
    setViewMode(mode);
  };

  const cycleViewMode = () => {
    const modes: ViewMode[] = ['AMBIENT', 'ACTION', 'SLEEP'];
    const currentIndex = modes.indexOf(viewMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    const nextMode = modes[nextIndex];
    toggleViewMode(nextMode);
  };

  return (
    <View style={{ paddingBottom: Math.max(insets.bottom, 8) }} className={`flex-1 ${theme.bg}`}>
      <StatusBar barStyle={theme.barStyle} backgroundColor="#000" />
      
      {/* HEADER PRINCIPAL */}
      <View style={{ paddingTop: Math.max(insets.top, 12) }} className={theme.headerBg}>
        <View className="px-4 py-3 flex-row items-center justify-between">
          <View className="flex-col">
            <Text className={`text-sm font-black tracking-wider ${theme.text}`}>
              MULTIDASH
            </Text>
            <Text className="text-[9px] text-white/50 font-bold uppercase tracking-widest mt-0.5">
              Plano: {subscriptionTier} {subscriptionTier === 'FREE' && '⚡'}
            </Text>
          </View>

          {/* Seletor de Perfil Ativo */}
          <TouchableOpacity
            onPress={() => setProfileModalVisible(true)}
            className="flex-row items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full"
          >
            <Layers size={13} color={viewMode === 'SLEEP' ? '#EF4444' : viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1'} />
            <Text className="text-white text-xs font-bold">
              {userProfiles.find((p) => p.id === activeProfileId)?.name || 'Perfil'}
            </Text>
          </TouchableOpacity>

          <View className="flex-row items-center gap-2">
            {/* Seletor de Modo de Visualização (Discreto no Header) */}
            <TouchableOpacity
              onPress={cycleViewMode}
              className="p-2 rounded-full bg-slate-900 border border-slate-800"
            >
              {viewMode === 'AMBIENT' ? (
                <Monitor size={15} color="#6366F1" />
              ) : viewMode === 'ACTION' ? (
                <Activity size={15} color="#FFFFFF" />
              ) : (
                <Moon size={15} color="#EF4444" />
              )}
            </TouchableOpacity>

            {/* Botão de Edição de Layout */}
            <TouchableOpacity
              onPress={() => {
                if (isEditingLayout) {
                  // Validar se há sobreposição ao sair do modo de edição
                  if (checkForOverlaps(activeProfileId)) {
                    Alert.alert(
                      'Ajuste Necessário',
                      'Existem widgets sobrepostos. Por favor, reposicione ou redimensione-os para evitar sobreposições antes de salvar o layout.'
                    );
                    return;
                  }
                }
                setEditingLayout(!isEditingLayout);
              }}
              className={`p-2 rounded-full ${isEditingLayout ? 'bg-indigo-600' : 'bg-slate-900 border border-slate-800'}`}
            >
              <Pencil size={15} color={isEditingLayout ? '#fff' : '#94A3B8'} />
            </TouchableOpacity>

            {/* Botão de Configurações Gerais */}
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              className="p-2 rounded-full bg-slate-900 border border-slate-800"
            >
              <Settings size={15} color="#94A3B8" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* PAINEL DE EDIÇÃO RAPIDA */}
      {isEditingLayout && (
        <View className="bg-slate-900/90 border-b border-slate-800 px-4 py-2 flex-row gap-3 items-center justify-between">
          <Text className="text-white/80 text-xs font-bold">Modo Edição de Layout</Text>
          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={handleAddNewPage}
              className="bg-slate-850 px-3 py-1.5 rounded-lg border border-slate-700"
            >
              <Text className="text-white text-[11px] font-bold">+ Página</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectorVisible(true)}
              className="bg-indigo-600 px-3 py-1.5 rounded-lg"
            >
              <Text className="text-white text-[11px] font-extrabold">+ Widget</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* CARROSSEL DE GRADES (MAIN VIEW) */}
      <Animated.ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        className="flex-1"
        scrollEnabled={isPageScrollEnabled && !isEditingLayout}
      >
        {Array.from({ length: pagesCount }).map((_, idx) => (
          <AnimatedPage
            key={idx}
            pageIndex={idx}
            scrollOffset={scrollOffset}
            screenWidth={screenWidth}
          >
            <DashboardGrid 
              profileId={activeProfileId} 
              page={idx} 
              onEditWidget={(widget) => {
                setEditingWidget(widget);
                setConfigModalVisible(true);
              }}
              onAddWidgetAtSlot={(x, y, maxW, maxH) => {
                setTargetGridSlot({ x, y, maxW, maxH });
                setSelectorVisible(true);
              }}
            />
          </AnimatedPage>
        ))}
      </Animated.ScrollView>

      {/* INDICADORES DE PÁGINA (DOTS) */}
      {pagesCount > 1 && (
        <View className="flex-row justify-center gap-2 mb-2">
          {Array.from({ length: pagesCount }).map((_, idx) => (
            <View
              key={idx}
              className={`w-1.5 h-1.5 rounded-full ${
                idx === activePage 
                  ? (viewMode === 'SLEEP' ? 'bg-red-500' : viewMode === 'ACTION' ? 'bg-white' : 'bg-indigo-500') 
                  : 'bg-white/20'
              }`}
            />
          ))}
        </View>
      )}

      {/* BARRA DE MODOS REMOVIDA (MOVIDA PARA O HEADER) */}

      {/* MODAL DE ADICIONAR WIDGET */}
      <Modal
        visible={selectorVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setSelectorVisible(false);
          setTargetGridSlot(null);
        }}
      >
        <View className="flex-1 justify-end bg-black/50">
          <WidgetGalleryPicker 
            page={activePage} 
            targetGridSlot={targetGridSlot}
            onClose={() => {
              setSelectorVisible(false);
              setTargetGridSlot(null);
            }} 
          />
        </View>
      </Modal>

      {/* MODAL DE SELEÇÃO DE PERFIL */}
      <Modal
        visible={profileModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/60 px-6">
          <View className="bg-slate-900 border border-slate-800 rounded-2xl w-full p-4">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-white font-bold text-base">Meus Dashboards</Text>
              <TouchableOpacity onPress={() => setProfileModalVisible(false)} className="p-1 rounded-full bg-slate-800 border border-slate-700">
                <Text className="text-slate-400 text-xs">Fechar</Text>
              </TouchableOpacity>
            </View>

            {userProfiles.map((p) => (
              <TouchableOpacity
                key={p.id}
                onPress={() => {
                  setActiveProfile(p.id);
                  setProfileModalVisible(false);
                }}
                className="flex-row items-center justify-between py-2 border-b border-slate-800"
              >
                <Text className="text-white text-sm font-semibold">{p.name}</Text>
                {activeProfileId === p.id && <Check size={14} color="#6366F1" />}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={handleCreateProfile}
              className="mt-4 bg-indigo-600 py-2.5 rounded-xl flex-row justify-center items-center gap-2"
            >
              <Plus size={14} color="#fff" />
              <Text className="text-white font-extrabold text-xs">Criar Perfil</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL DE CONFIGURAÇÃO DE WIDGETS */}
      {editingWidget && (
        <WidgetConfigModal
          widget={editingWidget}
          visible={configModalVisible}
          onClose={() => {
            setConfigModalVisible(false);
            setEditingWidget(null);
          }}
        />
      )}
    </View>
  );
}
