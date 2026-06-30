import React, { useState, useEffect } from 'react';
import { View, Text, LayoutChangeEvent, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Text as SvgText, Path, Polygon, Defs, Pattern, Rect, G } from 'react-native-svg';
import { useUserStore } from '../../store/userStore';
import { usePixelShift } from '../../../hooks/usePixelShift';

interface ClockWidgetProps {
  w?: number;
  h?: number;
  variantId?: string;
  settings?: {
    color?: string;
    showSeconds?: boolean;
    style?: 'digital' | 'analog';
    variantId?: string;
    use24h?: boolean;
  };
}

// Mapeamento dos segmentos ativos para cada caractere no formato 7-segmentos
// Ordem dos segmentos no array: [a, b, c, d, e, f, g]
const SEGMENTS_MAP: Record<string, boolean[]> = {
  '0': [true, true, true, true, true, true, false],
  '1': [false, true, true, false, false, false, false],
  '2': [true, true, false, true, true, false, true],
  '3': [true, true, true, true, false, false, true],
  '4': [false, true, true, false, false, true, true],
  '5': [true, false, true, true, false, true, true],
  '6': [true, false, true, true, true, true, true],
  '7': [true, true, true, false, false, false, false],
  '8': [true, true, true, true, true, true, true],
  '9': [true, true, true, true, false, true, true],
  ' ': [false, false, false, false, false, false, false],
  'A': [true, true, true, false, true, true, true],
  'P': [true, true, false, false, true, true, true],
};

interface SegmentDigitProps {
  value: string;
  color: string;
  width: number;
}

const SegmentDigit: React.FC<SegmentDigitProps> = ({ value, color, width }) => {
  const height = width * 1.5;
  const activeOpacity = 0.95;
  const inactiveOpacity = 0.055;

  const renderSegments = () => {
    // Renderização especial para o caractere "M", que requer traços extras
    if (value === 'M') {
      return (
        <G fill={color}>
          {/* Barra lateral esquerda */}
          <Polygon points="5,8 11,14 11,92 5,92" opacity={activeOpacity} />
          {/* Barra lateral direita */}
          <Polygon points="55,8 55,92 49,92 49,14" opacity={activeOpacity} />
          {/* Barra diagonal esquerda */}
          <Polygon points="11,14 31,52 31,60 11,26" opacity={activeOpacity} />
          {/* Barra diagonal direita */}
          <Polygon points="49,14 29,52 29,60 49,26" opacity={activeOpacity} />
        </G>
      );
    }

    const mask = SEGMENTS_MAP[value] || SEGMENTS_MAP[' '];
    return (
      <G fill={color}>
        {/* Segmento a (superior) */}
        <Polygon points="8,4 52,4 46,11 14,11" opacity={mask[0] ? activeOpacity : inactiveOpacity} />
        {/* Segmento b (superior direito) */}
        <Polygon points="56,8 56,49 49,44 49,14" opacity={mask[1] ? activeOpacity : inactiveOpacity} />
        {/* Segmento c (inferior direito) */}
        <Polygon points="56,51 56,92 49,86 49,56" opacity={mask[2] ? activeOpacity : inactiveOpacity} />
        {/* Segmento d (inferior) */}
        <Polygon points="14,89 46,89 52,96 8,96" opacity={mask[3] ? activeOpacity : inactiveOpacity} />
        {/* Segmento e (inferior esquerdo) */}
        <Polygon points="4,51 11,56 11,86 4,92" opacity={mask[4] ? activeOpacity : inactiveOpacity} />
        {/* Segmento f (superior esquerdo) */}
        <Polygon points="4,8 11,14 11,44 4,49" opacity={mask[5] ? activeOpacity : inactiveOpacity} />
        {/* Segmento g (meio) */}
        <Polygon points="10,50 14,46 46,46 50,50 46,54 14,54" opacity={mask[6] ? activeOpacity : inactiveOpacity} />
      </G>
    );
  };

  return (
    <Svg 
      width={width} 
      height={height} 
      viewBox="0 0 60 100"
      style={{
        shadowColor: color,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
      }}
    >
      {/* Skew de -6 graus para dar o design clássico inclinado em itálico de LCD real */}
      <G transform="skewX(-6) translate(3, 0)">
        {renderSegments()}
      </G>
    </Svg>
  );
};

const SegmentColon: React.FC<{ active: boolean; color: string; width: number }> = ({ active, color, width }) => {
  const height = width * 1.5;
  const op = active ? 0.95 : 0.055;
  return (
    <Svg width={width} height={height} viewBox="0 0 20 100">
      <G fill={color} opacity={op} transform="skewX(-6) translate(3, 0)">
        <Circle cx="10" cy="35" r="4" />
        <Circle cx="10" cy="65" r="4" />
      </G>
    </Svg>
  );
};

export const ClockWidget: React.FC<ClockWidgetProps> = ({ 
  w = 2, 
  h = 2, 
  variantId = 'clock-digital-retro', 
  settings 
}) => {
  const [time, setTime] = useState(new Date());
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const viewMode = useUserStore((state) => state.viewMode);
  const shift = usePixelShift();

  // Resolve o ID da variante ativa priorizando o menu de configuração do usuário
  let activeVariantId = settings?.variantId || variantId;
  if (settings?.style === 'analog' && !activeVariantId.startsWith('clock-analog')) {
    activeVariantId = 'clock-analog-classic';
  } else if (settings?.style === 'digital' && activeVariantId.startsWith('clock-analog')) {
    activeVariantId = 'clock-digital-retro';
  }

  const isAnalog = activeVariantId.startsWith('clock-analog');
  
  const color = viewMode === 'SLEEP' 
    ? '#EF4444' 
    : (settings?.color || (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1'));
    
  const showSeconds = settings?.showSeconds !== false && w > 1 && h > 1;

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setDimensions({ width, height });
    }
  };

  const mins = time.getMinutes().toString().padStart(2, '0');
  const secs = time.getSeconds().toString().padStart(2, '0');

  const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const dateLabel = `${days[time.getDay()]}, ${time.getDate()} ${months[time.getMonth()]}`;

  const isCompact = w === 1 || h === 1;

  // Dimensões dinâmicas medidas ou estimadas como fallback
  const measuredWidth = dimensions.width || (w * 80);
  const measuredHeight = dimensions.height || (h * 80);

  // --- RENDER DO RELÓGIO DIGITAL ---
  if (!isAnalog) {
    const use24h = settings?.use24h !== false;
    const hours24 = time.getHours();
    
    // Obter as horas formatadas de acordo com o formato 12h / 24h
    let displayHoursNum = hours24;
    let ampmStr = '';
    if (!use24h) {
      displayHoursNum = hours24 % 12;
      if (displayHoursNum === 0) displayHoursNum = 12;
      ampmStr = hours24 >= 12 ? 'PM' : 'AM';
    }
    const hrs = displayHoursNum.toString().padStart(2, '0');

    // --- Digital Moderno (Estilo iOS / Android Minimalista e Limpo) ---
    if (activeVariantId === 'clock-digital-modern') {
      const modernFontSize = dimensions.width > 0 
        ? Math.max(20, Math.min(measuredWidth * 0.28, measuredHeight * 0.55)) 
        : (isCompact ? 18 : 48);

      const daysFull = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
      const monthsFull = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      
      // Formata a data com capitalização apenas na primeira letra (Ex: "Domingo, 14 de junho")
      const rawDate = `${daysFull[time.getDay()]}, ${time.getDate()} de ${monthsFull[time.getMonth()]}`;
      const modernDateLabel = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

      return (
        <View
          className="flex-1 justify-center items-center"
          onLayout={onLayout}
          style={{ transform: [{ translateX: shift.x }, { translateY: shift.y }] }}
        >
          {w === 1 ? (
            <View className="items-center justify-center">
              <Text 
                className="font-bold text-white tracking-tighter leading-none" 
                style={{ fontSize: Math.max(22, measuredHeight * 0.28) }}
              >
                {hrs}
              </Text>
              <Text 
                className="font-bold tracking-tighter leading-none" 
                style={{ fontSize: Math.max(22, measuredHeight * 0.28), color }}
              >
                {mins}
              </Text>
              <Text 
                className="text-[8px] font-bold text-slate-400 mt-1 uppercase"
              >
                {days[time.getDay()]} {time.getDate()}
              </Text>
            </View>
          ) : (
            <View className="items-center justify-center">
              {/* iOS / Android Style Large Uniform Sans-Serif Time */}
              <View className="flex-row items-baseline justify-center">
                <Text 
                  className="font-bold text-white tracking-tighter" 
                  style={{ fontSize: modernFontSize }}
                >
                  {hrs}
                  <Text style={{ color }}>:</Text>
                  {mins}
                </Text>
                {!use24h && (
                  <Text 
                    className="font-bold text-slate-400 ml-2 uppercase" 
                    style={{ fontSize: modernFontSize * 0.3 }}
                  >
                    {ampmStr}
                  </Text>
                )}
              </View>

              {/* iOS Style Full Date description underneath */}
              <Text 
                className="text-[9px] font-bold mt-1 text-center tracking-wide"
                style={{ color: viewMode === 'SLEEP' ? '#EF4444' : '#94A3B8' }}
              >
                {modernDateLabel}
              </Text>

              {showSeconds && (
                <Text 
                  className="text-[8px] font-mono font-bold mt-1 text-center" 
                  style={{ color }}
                >
                  {secs}S
                </Text>
              )}
            </View>
          )}
        </View>
      );
    }

    // --- Digital Empilhado ---
    if (activeVariantId === 'clock-digital-stacked') {
      const hrMinFontSize = dimensions.width > 0 
        ? Math.max(22, Math.min(measuredWidth * 0.32, measuredHeight * 0.44)) 
        : (isCompact ? 18 : 50);

      return (
        <View
          className="flex-1 justify-center items-center"
          onLayout={onLayout}
          style={{ transform: [{ translateX: shift.x }, { translateY: shift.y }] }}
        >
          {w === 1 ? (
            <View className="items-center justify-center">
              <Text 
                className="font-black leading-none text-white tracking-tighter" 
                style={{ fontSize: Math.max(22, measuredHeight * 0.3) }}
              >
                {hrs}
              </Text>
              <Text 
                className="font-black leading-none tracking-tighter" 
                style={{ fontSize: Math.max(22, measuredHeight * 0.3), color }}
              >
                {mins}
              </Text>
              <Text className="text-[8px] font-black text-white/50 tracking-wider uppercase mt-1">
                {days[time.getDay()]}
              </Text>
            </View>
          ) : (
            <View className="flex-row items-center justify-center gap-4 w-full px-2">
              {/* Horas e Minutos Empilhados */}
              <View className="flex-col items-end justify-center">
                <Text 
                  className="font-black leading-none text-white tracking-tighter" 
                  style={{ fontSize: hrMinFontSize, transform: [{ translateY: 2 }] }}
                >
                  {hrs}
                </Text>
                <Text 
                  className="font-black leading-none tracking-tighter" 
                  style={{ fontSize: hrMinFontSize, color, transform: [{ translateY: -2 }] }}
                >
                  {mins}
                </Text>
              </View>

              {/* Divisor Vertical */}
              <View 
                className="w-[1.5px] bg-white/10 rounded-full" 
                style={{ height: Math.max(30, measuredHeight * 0.6) }}
              />

              {/* Detalhes do Dia e Progresso da Hora */}
              <View className="flex-col justify-center items-start">
                <View className="bg-white/5 border border-white/10 px-2 py-0.5 rounded-md">
                  <Text className="text-[8px] font-black text-white/90 uppercase tracking-widest">{days[time.getDay()]}</Text>
                </View>
                <Text className="text-white/40 text-[8px] font-black mt-1.5 tracking-wider">
                  {time.getDate()} {months[time.getMonth()]}
                </Text>
                
                {showSeconds && (
                  <Text className="text-[8px] font-mono font-black mt-1.5 tracking-widest" style={{ color }}>
                    {secs}S
                  </Text>
                )}

                {/* Linha de Progresso do Minuto Atual */}
                <View className="w-12 h-[2.5px] bg-white/10 rounded-full overflow-hidden mt-2.5">
                  <View 
                    className="h-full rounded-full" 
                    style={{ 
                      width: `${(time.getMinutes() / 60) * 100}%`, 
                      backgroundColor: color 
                    }} 
                  />
                </View>

                {/* Exibição AM/PM se aplicável */}
                {!use24h && (
                  <Text className="text-[7px] font-black tracking-widest mt-1.5 uppercase" style={{ color }}>
                    {ampmStr}
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>
      );
    }

    // --- Digital Retrô (Painel de LCD com Segmentos de Polígonos de Luxo) ---
    const maxWidthBasedOnHeight = (measuredHeight - (isCompact ? 18 : 50)) / 1.5;
    const maxWidthBasedOnWidth = measuredWidth / 5.6;
    const digitWidth = Math.max(13, Math.min(maxWidthBasedOnWidth, maxWidthBasedOnHeight));
    const colonWidth = digitWidth * 0.35;

    // Lógica das dezenas e unidades dos dígitos em 12h ou 24h
    const hTensChar = displayHoursNum >= 10 
      ? Math.floor(displayHoursNum / 10).toString() 
      : (use24h ? '0' : ' ');
    const hUnitsChar = (displayHoursNum % 10).toString();

    // Em formato 24h, os marcadores de AM/PM ficam totalmente apagados (dimmed)
    const ampmTens = use24h ? ' ' : ampmStr[0];
    const ampmUnits = use24h ? ' ' : 'M';

    const showColon = time.getSeconds() % 2 === 0;
    const daysAbbr = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

    return (
      <View
        className="flex-1 justify-center items-center"
        onLayout={onLayout}
        style={{ transform: [{ translateX: shift.x }, { translateY: shift.y }] }}
      >
        <View
          className="items-center justify-center p-3 rounded-2xl w-full h-full border relative overflow-hidden bg-black/25"
          style={{ 
            borderColor: color + '15',
            shadowColor: color,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          }}
        >
          {/* LCD Scanline Grid Overlay */}
          <Svg style={StyleSheet.absoluteFillObject} pointerEvents="none">
            <Defs>
              <Pattern id="scanlines" width="3" height="3" patternUnits="userSpaceOnUse">
                <Path d="M 3 0 L 0 0 0 3" fill="none" stroke={color} strokeWidth="0.3" opacity="0.04" />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#scanlines)" />
          </Svg>

          {/* Weekday LED Bar */}
          {!isCompact && (
            <View className="flex-row gap-1 mb-2.5 justify-center w-full z-10">
              {daysAbbr.map((d, i) => {
                const isActive = time.getDay() === i;
                return (
                  <Text
                    key={d}
                    className="text-[7px] font-black tracking-tighter px-1 rounded-sm border"
                    style={{
                      borderColor: isActive ? color + '35' : 'transparent',
                      color: isActive ? color : color + '10',
                      backgroundColor: isActive ? color + '10' : 'transparent',
                    }}
                  >
                    {d}
                  </Text>
                );
              })}
            </View>
          )}

          {/* Main LCD Display */}
          <View className="flex-row items-center justify-center gap-1.5 z-10">
            <SegmentDigit value={hTensChar} color={color} width={digitWidth} />
            <SegmentDigit value={hUnitsChar} color={color} width={digitWidth} />
            <SegmentColon active={showColon} color={color} width={colonWidth} />
            <SegmentDigit value={mins[0]} color={color} width={digitWidth} />
            <SegmentDigit value={mins[1]} color={color} width={digitWidth} />

            {/* Marcadores de AM/PM integrados em segmentos menores ao lado */}
            <View className="flex-row items-end pb-1.5 gap-[1.5px] ml-1">
              <SegmentDigit value={ampmTens} color={color} width={digitWidth * 0.45} />
              <SegmentDigit value={ampmUnits} color={color} width={digitWidth * 0.45} />
            </View>
          </View>

          {/* Date & Seconds Pill Badge */}
          {!isCompact && (
            <View className="flex-row items-center gap-1.5 mt-2 bg-black/40 border border-white/5 px-2 py-0.5 rounded-full z-10">
              <Text className="text-[7px] font-black tracking-widest uppercase opacity-75" style={{ color }}>
                {dateLabel}
              </Text>
              {showSeconds && (
                <>
                  <Text className="text-[7px] opacity-25 font-black" style={{ color }}>•</Text>
                  <Text className="text-[7px] font-black font-mono tracking-wider opacity-90" style={{ color }}>
                    {secs}
                  </Text>
                </>
              )}
            </View>
          )}
        </View>
      </View>
    );
  }

  // --- RENDER DO RELÓGIO ANALÓGICO ---
  const angleHr = ((time.getHours() % 12) * 30) + (time.getMinutes() * 0.5);
  const angleMin = (time.getMinutes() * 6) + (time.getSeconds() * 0.1);
  const angleSec = time.getSeconds() * 6;

  const minDimension = Math.min(measuredWidth, measuredHeight);
  const svgSize = Math.max(40, minDimension - 16);

  return (
    <View
      className="flex-1 items-center justify-center"
      onLayout={onLayout}
      style={{ transform: [{ translateX: shift.x }, { translateY: shift.y }] }}
    >
      <View 
        className="items-center justify-center rounded-full bg-black/20" 
        style={{ 
          width: svgSize + 12,
          height: svgSize + 12,
          borderWidth: 1,
          borderColor: color + '15',
          shadowColor: color,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
        }}
      >
        <Svg width={svgSize} height={svgSize} viewBox="0 0 100 100">
          {/* Dial Face Shadow/Bezel Ring */}
          <Circle cx="50" cy="50" r="46.5" fill="transparent" stroke={color + '08'} strokeWidth="2.5" />
          <Circle cx="50" cy="50" r="45" fill="#09090b" opacity={0.3} />
          
          {/* Marcadores de segundos e horas */}
          {activeVariantId === 'clock-analog-classic' ? (
            <>
              {/* 60 Minute ticks */}
              {Array.from({ length: 60 }).map((_, i) => {
                if (i % 5 === 0) return null;
                const angle = i * 6;
                return (
                  <Line
                    key={`min-tick-${i}`}
                    x1="50"
                    y1="5.5"
                    x2="50"
                    y2="7"
                    stroke={color}
                    strokeWidth="0.4"
                    opacity={0.35}
                    transform={`rotate(${angle} 50 50)`}
                  />
                );
              })}

              {/* 12 Hour ticks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = i * 30;
                const isMajor = i % 3 === 0;
                return (
                  <Line
                    key={`hr-tick-${i}`}
                    x1="50"
                    y1="5"
                    x2="50"
                    y2={isMajor ? "11" : "9"}
                    stroke={color}
                    strokeWidth={isMajor ? "1.8" : "0.9"}
                    opacity={isMajor ? 0.95 : 0.6}
                    transform={`rotate(${angle} 50 50)`}
                  />
                );
              })}

              {/* Horas em Serif (Com complicação de data no 3 o'clock) */}
              <SvgText x="50" y="21.5" fill={color} fontSize="10" fontWeight="bold" fontFamily="serif" textAnchor="middle">12</SvgText>
              <SvgText x="50" y="87.5" fill={color} fontSize="10" fontWeight="bold" fontFamily="serif" textAnchor="middle">6</SvgText>
              <SvgText x="19" y="53.5" fill={color} fontSize="10" fontWeight="bold" fontFamily="serif" textAnchor="middle">9</SvgText>

              {/* Complicação de Data Física (Mechanical Date Box) no lugar do 3 */}
              <Rect
                x="67.5"
                y="44"
                width="14"
                height="12"
                rx="2"
                ry="2"
                fill="#050507"
                stroke={color + '25'}
                strokeWidth="0.8"
              />
              <SvgText
                x="74.5"
                y="52.8"
                fill={color}
                fontSize="7.5"
                fontWeight="900"
                fontFamily="monospace"
                textAnchor="middle"
                opacity={0.9}
              >
                {time.getDate()}
              </SvgText>

              {/* Ponteiro de Horas (Sword Estilizado) */}
              <Polygon
                points="48,50 48.2,32 50,26 51.8,32 52,50"
                fill={color}
                stroke="#00000035"
                strokeWidth="0.5"
                transform={`rotate(${angleHr} 50 50)`}
              />
              {/* Ponteiro de Minutos (Sword Estilizado Longo) */}
              <Polygon
                points="48.5,50 48.7,19 50,11 51.3,19 51.5,50"
                fill={color}
                stroke="#00000035"
                strokeWidth="0.5"
                transform={`rotate(${angleMin} 50 50)`}
              />
              {/* Ponteiro de Segundos Fino (Golden sweep) */}
              {showSeconds && (
                <G transform={`rotate(${angleSec} 50 50)`}>
                  <Line
                    x1="50"
                    y1="58"
                    x2="50"
                    y2="6"
                    stroke={viewMode === 'SLEEP' ? '#EF4444' : '#F59E0B'}
                    strokeWidth="0.8"
                  />
                  <Circle
                    cx="50"
                    cy="58"
                    r="2.2"
                    fill={viewMode === 'SLEEP' ? '#EF4444' : '#F59E0B'}
                  />
                </G>
              )}
            </>
          ) : (
            // --- Analógico Minimalista (Nordic Bauhaus Eclipse) ---
            <>
              {/* Ticks Minimalistas (Pólos de órbita) */}
              <Circle cx="50" cy="8" r="2.2" fill={color} />
              <Circle cx="92" cy="50" r="1.5" fill={color} opacity={0.6} />
              <Circle cx="50" cy="92" r="1.5" fill={color} opacity={0.6} />
              <Circle cx="8" cy="50" r="1.5" fill={color} opacity={0.6} />

              {/* Ponteiro de Horas Flutuante (Hollow ring tip) */}
              <G transform={`rotate(${angleHr} 50 50)`}>
                <Line x1="50" y1="50" x2="50" y2="28" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
                <Circle cx="50" cy="28" r="3" fill="#09090b" stroke={color} strokeWidth="1.8" />
              </G>

              {/* Ponteiro de Minutos (Sleek line + white dot) */}
              <G transform={`rotate(${angleMin} 50 50)`}>
                <Line x1="50" y1="50" x2="50" y2="15" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
                <Circle cx="50" cy="15" r="2" fill="#FFFFFF" />
              </G>

              {/* Segundos Orbitais (Orbit dot no aro externo em vez de ponteiro) */}
              {showSeconds && (() => {
                const secRad = (angleSec - 90) * (Math.PI / 180);
                const secX = 50 + 42 * Math.cos(secRad);
                const secY = 50 + 42 * Math.sin(secRad);
                return (
                  <Circle
                    cx={secX}
                    cy={secY}
                    r="2.2"
                    fill={viewMode === 'SLEEP' ? '#EF4444' : '#F59E0B'}
                    opacity={0.9}
                  />
                );
              })()}
            </>
          )}

          {/* Pivot Central Metálico */}
          <Circle cx="50" cy="50" r="3.5" fill={color} />
          <Circle cx="50" cy="50" r="1.2" fill="#FFFFFF" />
        </Svg>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  absoluteFillObject: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
