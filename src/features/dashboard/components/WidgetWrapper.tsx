import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Lock, Trash2, Sliders } from 'lucide-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { WidgetConfig, useWidgetStore } from '../../store/widgetStore';
import { useUserStore } from '../../store/userStore';
import { BentoGridConfig, SpringPresets, Colors } from '@/constants/theme';

// Widgets
import { ClockWidget } from '../../widgets/clock/ClockWidget';
import { WeatherWidget } from '../../widgets/weather/WeatherWidget';
import { MediaWidget } from '../../widgets/media/MediaWidget';
import { LauncherWidget } from '../../widgets/launcher/LauncherWidget';
import { SpeedoWidget } from '../../widgets/speedometer/SpeedoWidget';
import { CalendarWidget } from '../../widgets/calendar/CalendarWidget';
import { TasksWidget } from '../../widgets/tasks/TasksWidget';
import { FocusWidget } from '../../widgets/focus/FocusWidget';
import { SleepWidget } from '../../widgets/sleep/SleepWidget';

interface WidgetWrapperProps {
  config: WidgetConfig;
  onEditWidget?: (widget: WidgetConfig) => void;
}

export const WidgetWrapper: React.FC<WidgetWrapperProps> = ({ config, onEditWidget }) => {
  const viewMode = useUserStore((state) => state.viewMode);
  const subscriptionTier = useUserStore((state) => state.subscriptionTier);
  const setSubscription = useUserStore((state) => state.setSubscription);
  const { isEditingLayout, removeWidget } = useWidgetStore();

  // Animation logic for delete/edit controls
  const deleteScale = useSharedValue(0);

  React.useEffect(() => {
    deleteScale.value = withSpring(
      isEditingLayout ? 1 : 0,
      SpringPresets.deleteBadge
    );
  }, [isEditingLayout]);

  const controlsStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: deleteScale.value }],
      opacity: deleteScale.value,
    };
  });

  const isLocked = (() => {
    if (config.requiredTier === 'FREE') return false;
    if (config.requiredTier === 'PREMIUM' && subscriptionTier !== 'FREE') return false;
    if (config.requiredTier === 'ULTRA' && subscriptionTier === 'ULTRA') return false;
    return true;
  })();

  // Determinar cores e bordas com base no Modo de Tela (Cores exatas do DESIGN.md)
  const getThemeStyles = () => {
    if (viewMode === 'SLEEP') {
      return {
        backgroundColor: Colors.sleep.bg,
        borderWidth: 0,
        borderColor: Colors.sleep.border,
        textColor: Colors.sleep.text,
      };
    }
    if (viewMode === 'ACTION') {
      return {
        backgroundColor: Colors.action.bg,
        borderWidth: 1,
        borderColor: Colors.action.border,
        textColor: Colors.action.text,
      };
    }
    // Ambient Mode (padrão)
    return {
      backgroundColor: Colors.ambient.cardBg,
      borderWidth: 1,
      borderColor: Colors.ambient.cardBorder,
      textColor: Colors.ambient.text,
    };
  };

  const theme = getThemeStyles();
  const padding = 12; // P_adding padrão
  const innerRadius = BentoGridConfig.getInnerBorderRadius(padding); // 24 - 12 = 12px

  const renderWidgetContent = () => {
    // Passamos o innerRadius, w, h e variantId para os widgets se adaptarem dinamicamente
    const widgetProps = { settings: config.settings, innerRadius, w: config.w, h: config.h, variantId: config.variantId };
    switch (config.type) {
      case 'CLOCK':
        return <ClockWidget {...widgetProps} />;
      case 'WEATHER':
        return <WeatherWidget {...widgetProps} />;
      case 'MEDIA':
        return <MediaWidget {...widgetProps} />;
      case 'LAUNCHER':
        return <LauncherWidget {...widgetProps} />;
      case 'MAP_SPEEDO':
        return <SpeedoWidget {...widgetProps} />;
      case 'CALENDAR':
        return <CalendarWidget {...widgetProps} />;
      case 'TASKS':
        return <TasksWidget {...widgetProps} />;
      case 'FOCUS':
        return <FocusWidget {...widgetProps} />;
      case 'SLEEP':
        return <SleepWidget {...widgetProps} />;
      default:
        return (
          <View className="flex-1 items-center justify-center">
            <Text className="text-white text-xs">Widget Desconhecido</Text>
          </View>
        );
    }
  };

  const handleUpgrade = () => {
    Alert.alert(
      'Fazer Upgrade',
      `Deseja assinar o plano ${config.requiredTier} para desbloquear este widget?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Comprar / Simular', 
          onPress: () => {
            setSubscription(config.requiredTier, true);
            Alert.alert('Sucesso', `Assinatura de teste ${config.requiredTier} ativada!`);
          } 
        }
      ]
    );
  };

  return (
    <View 
      style={[
        styles.container, 
        { 
          backgroundColor: theme.backgroundColor,
          borderWidth: theme.borderWidth,
          borderColor: theme.borderColor,
          borderRadius: BentoGridConfig.borderRadiusOuter, // R_outer = 24px
          padding,
        }
      ]}
    >
      {/* Conteúdo Real do Widget */}
      <View className="flex-1">
        {renderWidgetContent()}
      </View>

      {/* Bloqueio de Assinatura */}
      {isLocked && (
        <View 
          style={[styles.lockOverlay, { borderRadius: BentoGridConfig.borderRadiusOuter }]}
          className="absolute inset-0 bg-black/80 items-center justify-center p-3 z-30"
        >
          <Lock size={20} color="#F59E0B" />
          <Text className="text-[10px] font-bold text-center text-amber-500 mt-1 uppercase tracking-wider">
            Requer {config.requiredTier}
          </Text>
          <TouchableOpacity
            onPress={handleUpgrade}
            className="mt-2 bg-amber-500 px-3 py-1 rounded-full"
          >
            <Text className="text-[10px] font-extrabold text-black uppercase">Upgrade</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modo de Edição (Configuração e Remoção com Animação Spring de Escala) */}
      <Animated.View style={[styles.controlsContainer, controlsStyle]}>
        {onEditWidget && (
          <TouchableOpacity
            onPress={() => onEditWidget(config)}
            className="bg-slate-800 border border-slate-700 p-1.5 rounded-full shadow-lg"
          >
            <Sliders size={11} color="#94A3B8" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => removeWidget(config.id)}
          className="bg-red-600 p-1.5 rounded-full shadow-lg"
        >
          <Trash2 size={11} color="#fff" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  controlsContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    gap: 6,
    zIndex: 40,
  },
});
