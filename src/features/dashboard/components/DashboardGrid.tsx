import React from 'react';
import { View, StyleSheet, useWindowDimensions, ScrollView, Text, TouchableOpacity } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  runOnJS, 
  LinearTransition,
  Easing,
  withRepeat,
  withSequence,
  withDelay,
  withTiming
} from 'react-native-reanimated';
import { WidgetConfig, useWidgetStore } from '../../store/widgetStore';
import { useUserStore } from '../../store/userStore';
import { WidgetWrapper } from './WidgetWrapper';
import { BentoGridConfig, SpringPresets } from '@/constants/theme';

interface DashboardGridProps {
  profileId: string;
  page: number;
  onEditWidget?: (widget: WidgetConfig) => void;
  onAddWidgetAtSlot?: (x: number, y: number, maxW: number, maxH: number) => void;
}

export const DashboardGrid: React.FC<DashboardGridProps> = ({ profileId, page, onEditWidget, onAddWidgetAtSlot }) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { layouts, isEditingLayout, updateWidgetPosition, resizeWidget } = useWidgetStore();
  const viewMode = useUserStore((state) => state.viewMode);

  const [containerSize, setContainerSize] = React.useState<{ width: number; height: number } | null>(null);

  const onLayout = (event: any) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setContainerSize({ width, height });
    }
  };

  const gridColumnsPortrait = useUserStore((state) => state.gridColumnsPortrait ?? 4);
  const gridRowsPortrait = useUserStore((state) => state.gridRowsPortrait ?? 4);
  const gridColumnsLandscape = useUserStore((state) => state.gridColumnsLandscape ?? 8);
  const gridRowsLandscape = useUserStore((state) => state.gridRowsLandscape ?? 4);

  // Determinar orientação do dispositivo
  const isLandscape = screenWidth > screenHeight;

  // Carregar configurações do BentoGridConfig (DESIGN.md)
  const gridPadding = isLandscape ? BentoGridConfig.marginLandscape : BentoGridConfig.marginPortrait;
  const columns = isLandscape ? gridColumnsLandscape : gridColumnsPortrait;
  const rows = isLandscape ? gridRowsLandscape : gridRowsPortrait;
  const gap = BentoGridConfig.gap;

  // Dimensões da grade baseadas na medição real ou dimensão da tela como fallback
  const measuredWidth = containerSize?.width || screenWidth;
  const measuredHeight = containerSize?.height || (screenHeight - 160);

  // C_width = (W - 2M - (C - 1)G) / C
  const availableWidth = measuredWidth - gridPadding * 2 - gap * (columns - 1);
  const cellWidth = availableWidth / columns;

  // C_height = (H - 2M - (R - 1)G) / R
  const availableHeight = measuredHeight - gridPadding * 2 - gap * (rows - 1);
  const cellHeight = availableHeight / rows;

  const gridHeight = measuredHeight;

  const widgets = layouts[viewMode] || [];
  const activeWidgets = widgets
    .filter((w) => w.profileId === profileId && w.page === page)
    .map((w) => {
      const clampedW = Math.max(1, Math.min(columns, w.w));
      const clampedH = Math.max(1, Math.min(rows, w.h));
      const clampedX = Math.max(0, Math.min(columns - clampedW, w.x));
      const clampedY = Math.max(0, Math.min(rows - clampedH, w.y));
      return { ...w, w: clampedW, h: clampedH, x: clampedX, y: clampedY };
    });

  // Renderiza a grade de fundo pontilhada em modo de edição com "+" nos quadrados vazios
  const renderGridGuide = () => {
    if (!isEditingLayout) return null;
    const cells = [];
    
    const guideColor = viewMode === 'SLEEP' ? 'border-red-950/40' : viewMode === 'ACTION' ? 'border-zinc-800/50' : 'border-slate-800/50';
    const plusColor = viewMode === 'SLEEP' ? 'text-red-900/65' : viewMode === 'ACTION' ? 'text-zinc-700' : 'text-slate-700';

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < columns; c++) {
        const left = gridPadding + c * (cellWidth + gap);
        const top = gridPadding + r * (cellHeight + gap);

        // Verifica se a célula está ocupada por algum widget ativo (ignorando dummies)
        const isCellOccupied = activeWidgets.some((w) => 
          c >= w.x && c < w.x + w.w &&
          r >= w.y && r < w.y + w.h
        );

        if (!isCellOccupied) {
          // Se a célula estiver livre, calcula o espaço disponível a partir daqui
          const handlePress = () => {
            if (!onAddWidgetAtSlot) return;

            // Calcula maxW livre consecutivamente a partir de c
            let maxW = 0;
            for (let col = c; col < columns; col++) {
              const colOccupied = activeWidgets.some((w) =>
                col >= w.x && col < w.x + w.w &&
                r >= w.y && r < w.y + w.h
              );
              if (colOccupied) break;
              maxW++;
            }

            // Calcula maxH livre consecutivamente a partir de r para a largura maxW
            let maxH = 0;
            for (let row = r; row < rows; row++) {
              let rowIsFree = true;
              for (let col = c; col < c + maxW; col++) {
                const cellOccupied = activeWidgets.some((w) =>
                  col >= w.x && col < w.x + w.w &&
                  row >= w.y && row < w.y + w.h
                );
                if (cellOccupied) {
                  rowIsFree = false;
                  break;
                }
              }
              if (!rowIsFree) break;
              maxH++;
            }

            onAddWidgetAtSlot(c, r, maxW, maxH);
          };

          cells.push(
            <TouchableOpacity
              key={`guide-${r}-${c}`}
              onPress={handlePress}
              activeOpacity={0.65}
              className={`absolute border border-dashed rounded-xl ${guideColor} items-center justify-center`}
              style={{
                left,
                top,
                width: cellWidth,
                height: cellHeight,
                backgroundColor: 'rgba(255,255,255,0.01)',
              }}
            >
              <Text className={`${plusColor} text-sm font-black`}>+</Text>
            </TouchableOpacity>
          );
        } else {
          // Célula ocupada: guia invisível
          cells.push(
            <View
              key={`guide-${r}-${c}`}
              className={`absolute border border-dashed rounded-xl border-transparent`}
              style={{
                left,
                top,
                width: cellWidth,
                height: cellHeight,
              }}
            />
          );
        }
      }
    }
    return cells;
  };

  return (
    <View className="flex-1" onLayout={onLayout}>
      <View style={{ width: measuredWidth, height: measuredHeight }} className="relative">
        {renderGridGuide()}

        {activeWidgets.map((widget) => {
          if (widget.settings?.dummy) return null; // Não renderiza dummy widget (é oculto)

          // Verifica se este widget se sobrepõe a qualquer outro widget não-dummy da página
          const hasOverlap = (w1: typeof widget, w2: typeof widget) => {
            const overlapX = Math.max(0, Math.min(w1.x + w1.w, w2.x + w2.w) - Math.max(w1.x, w2.x));
            const overlapY = Math.max(0, Math.min(w1.y + w1.h, w2.y + w2.h) - Math.max(w1.y, w2.y));
            return overlapX > 0 && overlapY > 0;
          };

          const isOverlapping = activeWidgets.some((other) => {
            if (other.id === widget.id || other.settings?.dummy) return false;
            return hasOverlap(widget, other);
          });

          return (
            <DraggableWidget
              key={widget.id}
              widget={widget}
              cellWidth={cellWidth}
              cellHeight={cellHeight}
              gridPadding={gridPadding}
              gap={gap}
              columns={columns}
              rows={rows}
              updatePosition={(id, x, y) => updateWidgetPosition(id, x, y, page)}
              updateSize={(id, w, h, x, y) => resizeWidget(id, w, h, x, y)}
              onEditWidget={onEditWidget}
              isOverlapping={isOverlapping}
            />
          );
        })}
      </View>
    </View>
  );
};

// Componente Interno para Widget com Suporte a Arrasto (Drag & Drop) e Redimensionamento
interface DraggableWidgetProps {
  widget: WidgetConfig;
  cellWidth: number;
  cellHeight: number;
  gridPadding: number;
  gap: number;
  columns: number;
  rows: number;
  updatePosition: (id: string, x: number, y: number) => void;
  updateSize: (id: string, w: number, h: number, x?: number, y?: number) => void;
  onEditWidget?: (widget: WidgetConfig) => void;
  isOverlapping?: boolean;
}

const DraggableWidget: React.FC<DraggableWidgetProps> = ({
  widget,
  cellWidth,
  cellHeight,
  gridPadding,
  gap,
  columns,
  rows,
  updatePosition,
  updateSize,
  onEditWidget,
  isOverlapping = false,
}) => {
  const isEditingLayout = useWidgetStore((state) => state.isEditingLayout);

  const initialLeft = gridPadding + widget.x * (cellWidth + gap);
  const initialTop = gridPadding + widget.y * (cellHeight + gap);
  const width = widget.w * cellWidth + (widget.w - 1) * gap;
  const height = widget.h * cellHeight + (widget.h - 1) * gap;

  // Shared values do Reanimated para arrasto
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const rotation = useSharedValue(0);

  // Shared values do Reanimated para arrasto físico em tempo real
  const dragStartLeft = useSharedValue(0);
  const dragStartTop = useSharedValue(0);
  const translateXOffset = useSharedValue(0);
  const translateYOffset = useSharedValue(0);

  // Shared values do Reanimated para redimensionamento
  const resizeWidth = useSharedValue(width);
  const resizeHeight = useSharedValue(height);
  const isResizing = useSharedValue(false);

  // Sincroniza os valores de tamanho quando o layout principal muda
  React.useEffect(() => {
    resizeWidth.value = width;
    resizeHeight.value = height;
  }, [width, height]);

  // Loop de Jiggle Mode (Balanço Oscilante com mola/tempo)
  React.useEffect(() => {
    if (isEditingLayout) {
      const randomDelay = Math.random() * 200;
      rotation.value = withDelay(
        randomDelay,
        withRepeat(
          withSequence(
            withTiming(-1.2, { duration: 100, easing: Easing.inOut(Easing.ease) }),
            withTiming(1.2, { duration: 100, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          true
        )
      );
    } else {
      rotation.value = withSpring(0, SpringPresets.gridNeighbor);
    }
  }, [isEditingLayout]);
    // Reseta shared values ao sair de edição
  React.useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
  }, [isEditingLayout]);

  const handleDragUpdate = (gridX: number, gridY: number) => {
    if (gridX !== widget.x || gridY !== widget.y) {
      updatePosition(widget.id, gridX, gridY);
    }
  };

  const onDragEnd = () => {
    updatePosition(widget.id, widget.x, widget.y);
  };

  const panGesture = Gesture.Pan()
    .enabled(isEditingLayout)
    .onStart(() => {
      if (isResizing.value) return;
      dragStartLeft.value = initialLeft;
      dragStartTop.value = initialTop;
      translateXOffset.value = 0;
      translateYOffset.value = 0;
      isDragging.value = true;
    })
    .onUpdate((event) => {
      if (isResizing.value) return;
      translateXOffset.value = event.translationX;
      translateYOffset.value = event.translationY;

      // Calcular posição absoluta em tempo real
      const absoluteLeft = dragStartLeft.value + event.translationX;
      const absoluteTop = dragStartTop.value + event.translationY;

      let gridX = Math.round((absoluteLeft - gridPadding) / (cellWidth + gap));
      gridX = Math.max(0, Math.min(columns - widget.w, gridX));

      let gridY = Math.round((absoluteTop - gridPadding) / (cellHeight + gap));
      gridY = Math.max(0, Math.min(rows - widget.h, gridY));

      runOnJS(handleDragUpdate)(gridX, gridY);
    })
    .onEnd(() => {
      if (isDragging.value) {
        // Inicializa o snap a partir do deslocamento real corrente antes de desativar o arrasto
        translateX.value = dragStartLeft.value + translateXOffset.value - initialLeft;
        translateY.value = dragStartTop.value + translateYOffset.value - initialTop;

        isDragging.value = false;

        translateX.value = withSpring(0, SpringPresets.gridNeighbor);
        translateY.value = withSpring(0, SpringPresets.gridNeighbor);

        runOnJS(onDragEnd)();
      }
    });

  const createResizeGesture = (handle: 'TL' | 'TR' | 'BL' | 'BR') => {
    return Gesture.Pan()
      .enabled(isEditingLayout)
      .onStart(() => {
        isResizing.value = true;
      })
      .onUpdate((event) => {
        let targetW = width;
        let targetH = height;

        if (handle === 'BR') {
          targetW = width + event.translationX;
          targetH = height + event.translationY;
        } else if (handle === 'BL') {
          targetW = width - event.translationX;
          targetH = height + event.translationY;
        } else if (handle === 'TR') {
          targetW = width + event.translationX;
          targetH = height - event.translationY;
        } else if (handle === 'TL') {
          targetW = width - event.translationX;
          targetH = height - event.translationY;
        }

        const clampedW = Math.max(cellWidth, targetW);
        const clampedH = Math.max(cellHeight, targetH);

        resizeWidth.value = clampedW;
        resizeHeight.value = clampedH;

        // Visual position shift (for left and top resizes)
        if (handle === 'TL' || handle === 'BL') {
          const actualChangeW = clampedW - width;
          translateX.value = -actualChangeW;
        }
        if (handle === 'TL' || handle === 'TR') {
          const actualChangeH = clampedH - height;
          translateY.value = -actualChangeH;
        }
      })
      .onEnd((event) => {
        isResizing.value = false;

        const clampedW = resizeWidth.value;
        const clampedH = resizeHeight.value;

        let finalX = widget.x;
        let finalY = widget.y;
        let finalW = widget.w;
        let finalH = widget.h;

        if (handle === 'BR') {
          finalW = Math.max(1, Math.min(columns - widget.x, Math.round((clampedW + gap) / (cellWidth + gap))));
          finalH = Math.max(1, Math.min(rows - widget.y, Math.round((clampedH + gap) / (cellHeight + gap))));
        } else if (handle === 'BL') {
          const anchoredRightGrid = widget.x + widget.w;
          finalW = Math.max(1, Math.min(anchoredRightGrid, Math.round((clampedW + gap) / (cellWidth + gap))));
          finalX = anchoredRightGrid - finalW;
          finalH = Math.max(1, Math.min(rows - widget.y, Math.round((clampedH + gap) / (cellHeight + gap))));
        } else if (handle === 'TR') {
          const anchoredBottomGrid = widget.y + widget.h;
          finalW = Math.max(1, Math.min(columns - widget.x, Math.round((clampedW + gap) / (cellWidth + gap))));
          finalH = Math.max(1, Math.min(anchoredBottomGrid, Math.round((clampedH + gap) / (cellHeight + gap))));
          finalY = anchoredBottomGrid - finalH;
          if (finalY < 0) {
            finalY = 0;
            finalH = anchoredBottomGrid;
          }
        } else if (handle === 'TL') {
          const anchoredRightGrid = widget.x + widget.w;
          const anchoredBottomGrid = widget.y + widget.h;
          finalW = Math.max(1, Math.min(anchoredRightGrid, Math.round((clampedW + gap) / (cellWidth + gap))));
          finalX = anchoredRightGrid - finalW;
          finalH = Math.max(1, Math.min(anchoredBottomGrid, Math.round((clampedH + gap) / (cellHeight + gap))));
          finalY = anchoredBottomGrid - finalH;
          if (finalY < 0) {
            finalY = 0;
            finalH = anchoredBottomGrid;
          }
        }

        translateX.value = 0;
        translateY.value = 0;

        runOnJS(updateSize)(widget.id, finalW, finalH, finalX, finalY);
      });
  };

  const resizeGestureTL = createResizeGesture('TL');
  const resizeGestureTR = createResizeGesture('TR');
  const resizeGestureBL = createResizeGesture('BL');
  const resizeGestureBR = createResizeGesture('BR');

  const setEditingLayout = useWidgetStore((state) => state.setEditingLayout);

  const longPressGesture = Gesture.LongPress()
    .enabled(!isEditingLayout)
    .onStart(() => {
      runOnJS(setEditingLayout)(true);
    });

  const composedGesture = Gesture.Exclusive(panGesture, longPressGesture);

  const animatedStyle = useAnimatedStyle(() => {
    const tx = isDragging.value 
      ? (dragStartLeft.value + translateXOffset.value - initialLeft) 
      : translateX.value;
    const ty = isDragging.value 
      ? (dragStartTop.value + translateYOffset.value - initialTop) 
      : translateY.value;

    return {
      transform: [
        { translateX: tx },
        { translateY: ty },
        { scale: withSpring(isDragging.value ? 1.06 : 1, SpringPresets.dragStart) },
        { rotate: `${rotation.value}deg` },
      ],
      width: isResizing.value ? resizeWidth.value : width,
      height: isResizing.value ? resizeHeight.value : height,
      zIndex: isDragging.value || isResizing.value ? 99 : 10,
      opacity: isDragging.value ? 0.9 : 1,
    };
  });

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View
        layout={LinearTransition.springify()
          .mass(SpringPresets.gridNeighbor.mass)
          .damping(SpringPresets.gridNeighbor.damping)
          .stiffness(SpringPresets.gridNeighbor.stiffness)}
        style={[
          styles.widgetContainer,
          {
            left: initialLeft,
            top: initialTop,
          },
          animatedStyle,
        ]}
      >
        <WidgetWrapper config={widget} onEditWidget={onEditWidget} />

        {isEditingLayout && isOverlapping && (
          <View 
            pointerEvents="none" 
            style={StyleSheet.absoluteFillObject} 
            className="border-2 border-red-500 bg-red-500/10 rounded-2xl items-center justify-center animate-pulse"
          >
            <View className="bg-red-600 px-2.5 py-1 rounded-full shadow-md">
              <Text className="text-white text-[10px] font-black tracking-widest uppercase">Sobreposição</Text>
            </View>
          </View>
        )}

        {/* ALÇAS DE REDIMENSIONAMENTO DO GRID */}
        {isEditingLayout && (
          <>
            <GestureDetector gesture={resizeGestureTL}>
              <View 
                style={[styles.resizeHandle, styles.resizeHandleTL]}
                className="w-6 h-6 rounded-full bg-slate-900 border border-indigo-500/80 items-center justify-center shadow-lg z-50"
              >
                <Text className="text-[10px] text-indigo-400 font-extrabold">↖</Text>
              </View>
            </GestureDetector>

            <GestureDetector gesture={resizeGestureTR}>
              <View 
                style={[styles.resizeHandle, styles.resizeHandleTR]}
                className="w-6 h-6 rounded-full bg-slate-900 border border-indigo-500/80 items-center justify-center shadow-lg z-50"
              >
                <Text className="text-[10px] text-indigo-400 font-extrabold">↗</Text>
              </View>
            </GestureDetector>

            <GestureDetector gesture={resizeGestureBL}>
              <View 
                style={[styles.resizeHandle, styles.resizeHandleBL]}
                className="w-6 h-6 rounded-full bg-slate-900 border border-indigo-500/80 items-center justify-center shadow-lg z-50"
              >
                <Text className="text-[10px] text-indigo-400 font-extrabold">↙</Text>
              </View>
            </GestureDetector>

            <GestureDetector gesture={resizeGestureBR}>
              <View 
                style={[styles.resizeHandle, styles.resizeHandleBR]}
                className="w-6 h-6 rounded-full bg-slate-900 border border-indigo-500/80 items-center justify-center shadow-lg z-50"
              >
                <Text className="text-[10px] text-indigo-400 font-extrabold">↘</Text>
              </View>
            </GestureDetector>
          </>
        )}
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  widgetContainer: {
    position: 'absolute',
  },
  resizeHandle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  resizeHandleTL: {
    position: 'absolute',
    left: -8,
    top: -8,
  },
  resizeHandleTR: {
    position: 'absolute',
    right: -8,
    top: -8,
  },
  resizeHandleBL: {
    position: 'absolute',
    left: -8,
    bottom: -8,
  },
  resizeHandleBR: {
    position: 'absolute',
    right: -8,
    bottom: -8,
  }
});
