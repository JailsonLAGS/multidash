import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  X,
  Lock,
  Plus,
  Compass,
  Music,
  CloudSun,
  Clock,
  Calendar,
  ListTodo,
  Timer,
  Volume2,
  Activity,
} from 'lucide-react-native';
import { WidgetType, WidgetCategory, WidgetVariant, WidgetCategoryGroup } from '@/types/widget';
import { useWidgetStore } from '../../store/widgetStore';
import { useUserStore } from '../../store/userStore';

interface WidgetGalleryPickerProps {
  onClose: () => void;
  page: number;
  targetGridSlot?: { x: number; y: number; maxW: number; maxH: number } | null;
}

// 1. MOCKUPS VISUAIS DE PRÉVIA EM ESCALA POR VARIANTE
const SpeedoPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 items-center justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      {variantId === 'speedo-only' ? (
        <View className="items-center">
          <Text style={{ color }} className="text-xl font-black tracking-tight">72</Text>
          <Text style={{ color }} className="text-[7px] font-bold uppercase opacity-60">km/h</Text>
        </View>
      ) : (
        <View className="items-center w-full">
          <View className="flex-row items-center gap-1 opacity-70 mb-1">
            <Compass size={10} color={color} />
            <Text style={{ color }} className="text-[7px] font-bold uppercase">MAP GPS</Text>
          </View>
          <View className="h-6 w-full bg-slate-800/80 rounded border border-slate-700/60 items-center justify-center">
            <Text style={{ color }} className="text-[7px] font-mono">Simulated Route</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const MediaPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      {variantId === 'media-compact' ? (
        <View className="flex-row items-center justify-between">
          <Music size={12} color={color} />
          <View className="flex-row items-center gap-2">
            <Text style={{ color }} className="text-[8px]">▶</Text>
          </View>
        </View>
      ) : (
        <View>
          <View className="flex-row items-center gap-2 mb-1.5">
            <View className="w-5 h-5 rounded bg-slate-800 items-center justify-center">
              <Music size={10} color={color} />
            </View>
            <View className="flex-1">
              <View className="h-1.5 w-12 rounded bg-slate-750 mb-0.5" />
              <View className="h-1 w-8 rounded bg-slate-800" />
            </View>
          </View>
          <View className="flex-row items-center justify-center gap-3">
            <Text style={{ color }} className="text-[7px]">◀</Text>
            <View className="w-4 h-4 rounded-full items-center justify-center" style={{ backgroundColor: color }}>
              <Text className="text-[7px] text-black font-bold">▶</Text>
            </View>
            <Text style={{ color }} className="text-[7px]">▶</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const WeatherPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 items-center justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      <CloudSun size={18} color={color} />
      <Text style={{ color }} className="text-xs font-extrabold mt-0.5">22°C</Text>
      {variantId === 'weather-forecast' && (
        <View className="flex-row gap-1 mt-1 opacity-70">
          <Text style={{ color }} className="text-[6px]">21°</Text>
          <Text style={{ color }} className="text-[6px]">23°</Text>
          <Text style={{ color }} className="text-[6px]">19°</Text>
        </View>
      )}
    </View>
  );
};

const LauncherPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 items-center justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      {variantId === 'launcher-grid-2x2' ? (
        <View className="flex-row flex-wrap gap-1 items-center justify-center w-12">
          <View className="w-3.5 h-3.5 rounded-full bg-slate-800" />
          <View className="w-3.5 h-3.5 rounded-full bg-slate-800" />
          <View className="w-3.5 h-3.5 rounded-full bg-slate-800" />
          <View className="w-3.5 h-3.5 rounded-full bg-slate-800" />
        </View>
      ) : (
        <View className="flex-row gap-1 items-center justify-center">
          <View className="w-3.5 h-3.5 rounded bg-slate-800" />
          <View className="w-3.5 h-3.5 rounded bg-slate-800" />
          <View className="w-3.5 h-3.5 rounded bg-slate-800" />
          <View className="w-3.5 h-3.5 rounded bg-slate-800" />
        </View>
      )}
    </View>
  );
};

const ClockPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 items-center justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      {variantId.startsWith('clock-analog') ? (
        <View className="w-8 h-8 rounded-full border border-dashed items-center justify-center" style={{ borderColor: color }}>
          <View className="w-0.5 h-3 bg-red-500 rounded absolute top-1" />
          {variantId === 'clock-analog-classic' && (
            <Text style={{ color }} className="text-[5px] absolute top-0.5">12</Text>
          )}
        </View>
      ) : variantId === 'clock-digital-stacked' ? (
        <View className="items-center">
          <Text style={{ color }} className="text-xs font-black leading-3">12</Text>
          <Text style={{ color }} className="text-xs font-black leading-3">45</Text>
        </View>
      ) : variantId === 'clock-digital-modern' ? (
        <View className="flex-row items-center gap-0.5">
          <Text style={{ color }} className="text-[11px] font-extralight tracking-tighter">12</Text>
          <View className="w-1 h-1 rounded-full mx-0.5" style={{ backgroundColor: color }} />
          <Text style={{ color }} className="text-[11px] font-black tracking-tighter">45</Text>
        </View>
      ) : (
        <Text style={{ color, fontFamily: 'monospace' }} className="text-xs font-black tracking-wider">12:45</Text>
      )}
    </View>
  );
};

const CalendarPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      <View className="flex-row items-center gap-1 mb-1">
        <Calendar size={8} color={color} />
        <Text style={{ color }} className="text-[6px] font-bold uppercase">Cal</Text>
      </View>
      {variantId === 'calendar-list' ? (
        <View className="border-l border-indigo-500 pl-1 py-0.5">
          <Text style={{ color }} className="text-[7px] font-bold" numberOfLines={1}>Meeting</Text>
        </View>
      ) : (
        <View className="flex-row flex-wrap gap-[1px] w-12">
          {Array.from({ length: 9 }).map((_, i) => (
            <View key={i} className="w-1.5 h-1.5 bg-slate-800 rounded-[1px]" />
          ))}
        </View>
      )}
    </View>
  );
};

const TasksPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      <View className="flex-row items-center gap-1 mb-1">
        <ListTodo size={8} color={color} />
        <Text style={{ color }} className="text-[6px] font-bold uppercase">To-Do</Text>
      </View>
      {variantId === 'tasks-postit' ? (
        <View className="bg-yellow-500/15 border border-yellow-500/30 rounded p-1">
          <View className="h-1 w-8 bg-yellow-500/40 mb-0.5" />
          <View className="h-1 w-6 bg-yellow-500/40" />
        </View>
      ) : (
        <View className="flex-col gap-0.5">
          <View className="h-1 w-12 bg-slate-800 rounded" />
          <View className="h-1 w-10 bg-slate-800 rounded" />
        </View>
      )}
    </View>
  );
};

const FocusPreview = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 items-center justify-center bg-black/40 rounded-lg p-2 border border-white/5">
      <Timer size={12} color={color} />
      <Text style={{ color }} className="text-[9px] font-black mt-0.5">
        {variantId === 'focus-pomodoro' ? '25:00' : '00:00'}
      </Text>
    </View>
  );
};

const SleepPreviewComponent = ({ variantId, color }: { variantId: string; color: string }) => {
  return (
    <View className="flex-1 items-center justify-center bg-red-950/20 rounded-lg p-2 border border-red-900/30">
      {variantId === 'sleep-sounds' ? (
        <View className="items-center">
          <Volume2 size={12} color={color} />
          <Text style={{ color }} className="text-[6px] font-bold mt-1 uppercase">Ambient Sounds</Text>
        </View>
      ) : (
        <View className="items-center">
          <Activity size={12} color={color} />
          <Text style={{ color }} className="text-[6px] font-bold mt-1 uppercase">Breathing Guide</Text>
        </View>
      )}
    </View>
  );
};

const renderMockup = (type: WidgetType, variantId: string, mode: string) => {
  const isSleep = mode === 'SLEEP';
  const isAction = mode === 'ACTION';
  const color = isSleep ? '#EF4444' : isAction ? '#FFFFFF' : '#6366F1';
  switch (type) {
    case 'MAP_SPEEDO':
      return <SpeedoPreview variantId={variantId} color={color} />;
    case 'MEDIA':
      return <MediaPreview variantId={variantId} color={color} />;
    case 'WEATHER':
      return <WeatherPreview variantId={variantId} color={color} />;
    case 'LAUNCHER':
      return <LauncherPreview variantId={variantId} color={color} />;
    case 'CLOCK':
      return <ClockPreview variantId={variantId} color={color} />;
    case 'CALENDAR':
      return <CalendarPreview variantId={variantId} color={color} />;
    case 'TASKS':
      return <TasksPreview variantId={variantId} color={color} />;
    case 'FOCUS':
      return <FocusPreview variantId={variantId} color={color} />;
    case 'SLEEP':
      return <SleepPreviewComponent variantId={variantId} color={color} />;
    default:
      return null;
  }
};

// 2. REGISTRO DE CATEGORIAS E VARIANTES
const WIDGET_CATEGORIES: WidgetCategory[] = [
  {
    id: 'CLOCK',
    name: 'Relógio',
    group: 'PRODUCTIVITY',
    description: 'Relógios digitais e analógicos personalizáveis.',
    variants: [
      {
        id: 'clock-analog-classic',
        name: 'Analógico Clássico',
        description: 'Design tradicional com números de horas.',
        minW: 1,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
      },
      {
        id: 'clock-analog-minimal',
        name: 'Analógico Minimalista',
        description: 'Visual moderno e limpo sem números.',
        minW: 1,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
      },
      {
        id: 'clock-digital-retro',
        name: 'Digital Retrô',
        description: 'Mostrador digital de alta precisão.',
        minW: 1,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
      },
      {
        id: 'clock-digital-stacked',
        name: 'Digital Empilhado',
        description: 'Horas em cima, minutos embaixo.',
        minW: 1,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
      },
      {
        id: 'clock-digital-modern',
        name: 'Digital Moderno',
        description: 'Minimalista com fontes contrastantes e visual limpo.',
        minW: 1,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT', 'SLEEP'],
      },
    ],
  },
  {
    id: 'WEATHER',
    name: 'Clima',
    group: 'WEATHER',
    description: 'Tempo e previsão baseados no GPS.',
    variants: [
      {
        id: 'weather-summary',
        name: 'Resumo Diário',
        description: 'Temperatura e clima atuais.',
        minW: 2,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['AMBIENT'],
      },
      {
        id: 'weather-forecast',
        name: 'Previsão Semanal',
        description: 'Previsão estendida de 5 dias.',
        minW: 2,
        minH: 2,
        defaultW: 4,
        defaultH: 2,
        requiredTier: 'PREMIUM',
        allowedModes: ['AMBIENT'],
      },
    ],
  },
  {
    id: 'MEDIA',
    name: 'Mídia',
    group: 'MEDIA',
    description: 'Controle de música integrado.',
    variants: [
      {
        id: 'media-compact',
        name: 'Player Compacto',
        description: 'Controles simples em tamanho menor.',
        minW: 2,
        minH: 1,
        defaultW: 4,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT'],
      },
      {
        id: 'media-expanded',
        name: 'Controle Estendido',
        description: 'Player completo com capa e botões gigantes.',
        minW: 4,
        minH: 2,
        defaultW: 4,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT'],
      },
    ],
  },
  {
    id: 'LAUNCHER',
    name: 'Lançador',
    group: 'PRODUCTIVITY',
    description: 'Atalhos via deep links.',
    variants: [
      {
        id: 'launcher-grid-2x2',
        name: 'Atalhos Grid',
        description: 'Grade de atalhos 2x2 para apps.',
        minW: 2,
        minH: 2,
        defaultW: 4,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT'],
      },
      {
        id: 'launcher-strip',
        name: 'Barra Rápida',
        description: 'Linha horizontal única de atalhos.',
        minW: 4,
        minH: 1,
        defaultW: 4,
        defaultH: 1,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT'],
      },
    ],
  },
  {
    id: 'MAP_SPEEDO',
    name: 'Navegação',
    group: 'NAVIGATION',
    description: 'Velocidade GPS com mapas em tempo real.',
    variants: [
      {
        id: 'speedo-only',
        name: 'Velocímetro Digital',
        description: 'Velocidade gigante e informações de GPS.',
        minW: 2,
        minH: 2,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT'],
      },
      {
        id: 'speedo-map-combo',
        name: 'Mapa e Velocímetro',
        description: 'Visualização de mapa completa com velocímetro.',
        minW: 2,
        minH: 2,
        defaultW: 4,
        defaultH: 3,
        requiredTier: 'FREE',
        allowedModes: ['ACTION', 'AMBIENT'],
      },
    ],
  },
  {
    id: 'CALENDAR',
    name: 'Agenda',
    group: 'PRODUCTIVITY',
    description: 'Visualizador de agenda local.',
    variants: [
      {
        id: 'calendar-list',
        name: 'Lista de Compromissos',
        description: 'Próximos eventos em formato de lista.',
        minW: 1,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['AMBIENT'],
      },
      {
        id: 'calendar-month',
        name: 'Grade Mensal',
        description: 'Exibição em formato calendário mensal.',
        minW: 1,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'PREMIUM',
        allowedModes: ['AMBIENT'],
      },
    ],
  },
  {
    id: 'TASKS',
    name: 'Tarefas',
    group: 'PRODUCTIVITY',
    description: 'Lista de tarefas e post-its.',
    variants: [
      {
        id: 'tasks-postit',
        name: 'Post-It Note',
        description: 'Anotações rápidas em bloco colorido.',
        minW: 2,
        minH: 2,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['AMBIENT'],
      },
      {
        id: 'tasks-minimal',
        name: 'Lista Minimalista',
        description: 'Lista TO-DO simples e elegante.',
        minW: 2,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['AMBIENT'],
      },
    ],
  },
  {
    id: 'FOCUS',
    name: 'Timer Foco',
    group: 'PRODUCTIVITY',
    description: 'Timer Pomodoro e cronômetro.',
    variants: [
      {
        id: 'focus-pomodoro',
        name: 'Pomodoro Clássico',
        description: 'Ciclos de 25/5 com barra de progresso.',
        minW: 2,
        minH: 2,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['AMBIENT'],
      },
      {
        id: 'focus-timer',
        name: 'Cronômetro Simples',
        description: 'Cronômetro para contagem progressiva.',
        minW: 2,
        minH: 1,
        defaultW: 2,
        defaultH: 2,
        requiredTier: 'FREE',
        allowedModes: ['AMBIENT'],
      },
    ],
  },
  {
    id: 'SLEEP',
    name: 'Sono',
    group: 'SLEEP',
    description: 'Apoio ao sono e relaxamento.',
    variants: [
      {
        id: 'sleep-sounds',
        name: 'Sons Relaxantes',
        description: 'Ruído branco e sons da natureza.',
        minW: 4,
        minH: 2,
        defaultW: 4,
        defaultH: 2,
        requiredTier: 'ULTRA',
        allowedModes: ['SLEEP'],
      },
      {
        id: 'sleep-breathing',
        name: 'Guia de Respiração',
        description: 'Animação suave para controle respiratório.',
        minW: 4,
        minH: 4,
        defaultW: 4,
        defaultH: 4,
        requiredTier: 'ULTRA',
        allowedModes: ['SLEEP'],
      },
    ],
  },
];

export const WidgetGalleryPicker: React.FC<WidgetGalleryPickerProps> = ({ onClose, page, targetGridSlot }) => {
  const activeProfileId = useUserStore((state) => state.activeProfileId);
  const subscriptionTier = useUserStore((state) => state.subscriptionTier);
  const viewMode = useUserStore((state) => state.viewMode);
  const addWidget = useWidgetStore((state) => state.addWidget);

  const groupTabs: { label: string; value: WidgetCategoryGroup }[] = [
    { label: 'Navegação', value: 'NAVIGATION' },
    { label: 'Mídia', value: 'MEDIA' },
    { label: 'Tempo', value: 'WEATHER' },
    { label: 'Produtividade', value: 'PRODUCTIVITY' },
    { label: 'Sono', value: 'SLEEP' },
  ];

  const [activeGroup, setActiveGroup] = useState<WidgetCategoryGroup>('NAVIGATION');

  // Filtrar categorias pelo grupo e se contêm variantes compatíveis com o modo atual
  const filteredCategories = WIDGET_CATEGORIES.filter((cat) => {
    if (cat.group !== activeGroup) return false;
    // Pelo menos uma variante precisa ser permitida no viewMode atual
    return cat.variants.some((v) => v.allowedModes.includes(viewMode));
  });

  const handleAddWidgetVariant = (category: WidgetCategory, variant: WidgetVariant) => {
    const widgetX = targetGridSlot ? targetGridSlot.x : 0;
    const widgetY = targetGridSlot ? targetGridSlot.y : 0;
    const widgetW = targetGridSlot ? targetGridSlot.maxW : variant.defaultW;
    const widgetH = targetGridSlot ? targetGridSlot.maxH : variant.defaultH;

    const response = addWidget(
      {
        profileId: activeProfileId,
        page,
        type: category.id,
        variantId: variant.id,
        x: widgetX,
        y: widgetY,
        w: widgetW,
        h: widgetH,
        requiredTier: variant.requiredTier,
        allowedModes: variant.allowedModes,
        settings: variant.settings || {},
        isCustomPosition: !!targetGridSlot,
      },
      subscriptionTier
    );

    if (response.success) {
      onClose();
    } else {
      alert(response.error);
    }
  };

  const getTheme = () => {
    if (viewMode === 'SLEEP') {
      return {
        bg: 'bg-black border-red-950/60',
        text: 'text-red-500',
        subtext: 'text-red-700',
        headerText: 'text-red-400',
        tabActive: 'bg-red-950/40 border-red-800 text-red-400',
        tabInactive: 'text-red-700 border-transparent',
        cardBg: 'bg-zinc-950 border-red-950/40',
        iconColor: '#EF4444',
      };
    }
    if (viewMode === 'ACTION') {
      return {
        bg: 'bg-zinc-950 border-zinc-800',
        text: 'text-white',
        subtext: 'text-zinc-400',
        headerText: 'text-white',
        tabActive: 'bg-zinc-900 border-zinc-700 text-white',
        tabInactive: 'text-zinc-500 border-transparent',
        cardBg: 'bg-zinc-900/60 border-zinc-800/80',
        iconColor: '#FFFFFF',
      };
    }
    return {
      bg: 'bg-slate-950 border-slate-800',
      text: 'text-slate-200',
      subtext: 'text-slate-400',
      headerText: 'text-white',
      tabActive: 'bg-indigo-600 text-white border-transparent',
      tabInactive: 'text-slate-500 border-transparent bg-slate-900/60',
      cardBg: 'bg-slate-900 border-slate-800/60',
      iconColor: '#6366F1',
    };
  };

  const theme = getTheme();

  return (
    <View style={styles.container} className={`${theme.bg} border-t rounded-t-3xl p-5 flex-col`}>
      {/* Cabeçalho */}
      <View className="flex-row items-center justify-between mb-4 pb-2 border-b border-white/5">
        <View className="flex-col">
          <Text className={`${theme.headerText} text-base font-black tracking-wider`}>Galeria de Widgets</Text>
          <Text className={`${theme.subtext} text-[10px] uppercase font-bold mt-0.5 tracking-wider`}>
            Modo Atual: {viewMode}
          </Text>
        </View>
        <TouchableOpacity onPress={onClose} className="p-1.5 rounded-full bg-slate-900 border border-slate-800">
          <X size={16} color={viewMode === 'SLEEP' ? '#EF4444' : '#94A3B8'} />
        </TouchableOpacity>
      </View>

      {/* Tabs de Categoria Principal */}
      <View className="mb-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {groupTabs.map((tab) => {
            // Esconder Sono nos modos que não são SLEEP
            if (tab.value === 'SLEEP' && viewMode !== 'SLEEP') return null;
            // Esconder Navegação/Mídia no modo SLEEP
            if ((tab.value === 'NAVIGATION' || tab.value === 'MEDIA') && viewMode === 'SLEEP') return null;

            const isActive = activeGroup === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                onPress={() => setActiveGroup(tab.value)}
                className={`px-3 py-1.5 rounded-full border ${isActive ? theme.tabActive : theme.tabInactive}`}
              >
                <Text className="text-xs font-bold">{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Lista de Categorias de Widgets e seus Carrosséis horizontais de Variantes */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {filteredCategories.length === 0 ? (
          <View className="flex-1 items-center justify-center py-12">
            <Text className={`${theme.subtext} text-xs font-bold`}>
              Nenhuma categoria disponível para o grupo selecionado neste modo.
            </Text>
          </View>
        ) : (
          <View className="flex-col gap-5 pb-8">
            {filteredCategories.map((category) => {
              // Filtrar as variantes compatíveis com o modo ativo
              const allowedVariants = category.variants.filter((v) => v.allowedModes.includes(viewMode));

              return (
                <View key={category.id} className="flex-col">
                  {/* Título da Categoria */}
                  <View className="mb-2 pl-1">
                    <Text className="text-white text-xs font-extrabold tracking-wider">{category.name}</Text>
                    <Text className={`${theme.subtext} text-[9px] mt-0.5`}>{category.description}</Text>
                  </View>

                  {/* Carrossel Horizontal de Estilos de Variantes */}
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 10, paddingLeft: 4, paddingRight: 12 }}
                  >
                    {allowedVariants.map((variant) => {
                      const isTplLocked = (() => {
                        if (variant.requiredTier === 'FREE') return false;
                        if (variant.requiredTier === 'PREMIUM' && subscriptionTier !== 'FREE') return false;
                        if (variant.requiredTier === 'ULTRA' && subscriptionTier === 'ULTRA') return false;
                        return true;
                      })();

                      const doesNotFit = !!targetGridSlot && (variant.minW > targetGridSlot.maxW || variant.minH > targetGridSlot.maxH);

                      return (
                        <TouchableOpacity
                          key={variant.id}
                          disabled={doesNotFit}
                          onPress={() => handleAddWidgetVariant(category, variant)}
                          style={{ width: 155 }}
                          className={`${theme.cardBg} p-2.5 rounded-2xl flex-col h-[180px] justify-between border ${doesNotFit ? 'opacity-30' : ''}`}
                        >
                          {/* Mockup Preview Visual */}
                          <View className="h-16 w-full">
                            {renderMockup(category.id, variant.id, viewMode)}
                          </View>

                          {/* Detalhes da Variante */}
                          <View className="flex-1 flex-col justify-between pt-1.5">
                            <View>
                              <View className="flex-row items-center gap-1 justify-between">
                                <Text className="text-white text-[10px] font-extrabold truncate flex-1" numberOfLines={1}>
                                  {variant.name}
                                </Text>
                                {isTplLocked && <Lock size={9} color="#F59E0B" />}
                              </View>
                              <Text className={`${theme.subtext} text-[8px] mt-0.5 leading-2.5`} numberOfLines={2}>
                                {variant.description}
                              </Text>
                            </View>

                            <View className="flex-row justify-between items-center mt-1 pt-1 border-t border-white/5">
                              {doesNotFit ? (
                                <Text className="text-red-500 text-[7.5px] font-black uppercase tracking-tight">
                                  Espaço insuficiente
                                </Text>
                              ) : (
                                <>
                                  <Text style={{ color: theme.iconColor }} className="text-[7px] font-bold font-mono">
                                    Min: {variant.minW}x{variant.minH}
                                  </Text>
                                  <Plus size={10} color={theme.iconColor} />
                                </>
                              )}
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 520,
  },
});
