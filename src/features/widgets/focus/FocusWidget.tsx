import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Play, Pause, RotateCcw } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';

interface FocusWidgetProps {
  settings?: {
    durationMinutes?: number;
    mode?: 'pomodoro' | 'stopwatch';
  };
}

export const FocusWidget: React.FC<FocusWidgetProps> = ({ settings }) => {
  const viewMode = useUserStore((state) => state.viewMode);
  
  const mode = settings?.mode || 'pomodoro';
  const duration = (settings?.durationMinutes || 25) * 60;

  const [seconds, setSeconds] = useState(mode === 'pomodoro' ? duration : 0);
  const [isActive, setIsActive] = useState(false);

  const color = viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1');
  const buttonColor = viewMode === 'SLEEP' ? '#7F1D1D' : '#1E293B';

  // Reseta o timer ao mudar o modo ou duração nas configurações
  useEffect(() => {
    setIsActive(false);
    setSeconds(mode === 'pomodoro' ? duration : 0);
  }, [mode, duration]);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          if (mode === 'pomodoro') {
            if (prev <= 1) {
              setIsActive(false);
              return 0;
            }
            return prev - 1;
          } else {
            return prev + 1;
          }
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, mode]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSeconds(mode === 'pomodoro' ? duration : 0);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60).toString().padStart(2, '0');
    const remainSecs = (secs % 60).toString().padStart(2, '0');
    return `${mins}:${remainSecs}`;
  };

  // Progresso do Pomodoro (0 no Stopwatch)
  const progress = mode === 'pomodoro' ? (duration - seconds) / duration : 0;

  return (
    <View className="flex-1 p-3 items-center justify-around">
      <View className="items-center">
        <Text className="text-[9px] font-black uppercase tracking-wider opacity-60" style={{ color }}>
          {mode === 'pomodoro' ? 'Foco Pomodoro' : 'Cronômetro'}
        </Text>
        <Text className="text-3xl font-black font-mono tracking-wider mt-0.5" style={{ color }}>
          {formatTime(seconds)}
        </Text>
      </View>

      {/* Barra de Progresso (Somente Pomodoro) */}
      {mode === 'pomodoro' && (
        <View className="w-[85%] h-1 bg-slate-800 rounded-full overflow-hidden my-1">
          <View
            className="h-full rounded-full"
            style={{ width: `${progress * 100}%`, backgroundColor: color }}
          />
        </View>
      )}

      {/* Controles */}
      {viewMode !== 'SLEEP' && (
        <View className="flex-row items-center gap-4 mt-1">
          <TouchableOpacity
            onPress={toggleTimer}
            className="p-2.5 rounded-full shadow-md"
            style={{ backgroundColor: color }}
          >
            {isActive ? (
              <Pause size={14} color="#000" fill="#000" />
            ) : (
              <Play size={14} color="#000" fill="#000" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={resetTimer}
            className="p-2.5 rounded-full border border-slate-800"
            style={{ backgroundColor: buttonColor }}
          >
            <RotateCcw size={14} color={color} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};
