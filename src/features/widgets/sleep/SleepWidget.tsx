import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { createAudioPlayer, AudioPlayer } from 'expo-audio';
import { Moon, Volume2, Sparkles } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';

const SOUNDS = [
  { id: 'rain', name: 'Chuva Suave', url: 'https://assets.mixkit.co/active_storage/sfx/2433/2433-84.wav' },
  { id: 'ocean', name: 'Oceano Profundo', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
  { id: 'white', name: 'Ruído Branco', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
];

interface SleepWidgetProps {
  settings?: {
    autoOffMinutes?: number;
  };
}

export const SleepWidget: React.FC<SleepWidgetProps> = ({ settings }) => {
  const [soundObject, setSoundObject] = useState<AudioPlayer | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const subscriptionTier = useUserStore((state) => state.subscriptionTier);
  const viewMode = useUserStore((state) => state.viewMode);
  
  const isUltra = subscriptionTier === 'ULTRA';
  const color = viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1');
  const buttonColor = viewMode === 'SLEEP' ? '#7F1D1D' : '#1E293B';

  const timerRef = useRef<any>(null);
  const soundObjectRef = useRef<AudioPlayer | null>(null);

  // Sincroniza a ref do som para evitar closures obsoletas no timer
  useEffect(() => {
    soundObjectRef.current = soundObject;
  }, [soundObject]);

  // Limpar áudio e timer ao desmontar
  useEffect(() => {
    return () => {
      if (soundObjectRef.current) {
        soundObjectRef.current.release();
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const clearAutoOffTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startAutoOffTimer = () => {
    clearAutoOffTimer();
    const minutes = settings?.autoOffMinutes || 0;
    if (minutes > 0) {
      timerRef.current = setTimeout(() => {
        if (soundObjectRef.current) {
          try {
            soundObjectRef.current.pause();
            soundObjectRef.current.release();
          } catch (e) {
            console.warn('Erro ao desligar som automaticamente:', e);
          }
          setSoundObject(null);
          setPlayingId(null);
        }
      }, minutes * 60 * 1000);
    }
  };

  const toggleSound = async (soundId: string, url: string) => {
    if (!isUltra) return;

    try {
      // Se já estiver tocando o mesmo som, para ele
      if (playingId === soundId && soundObject) {
        setLoadingId(soundId);
        clearAutoOffTimer();
        soundObject.pause();
        soundObject.release();
        setSoundObject(null);
        setPlayingId(null);
        setLoadingId(null);
        return;
      }

      // Parar som anterior se houver
      if (soundObject) {
        clearAutoOffTimer();
        soundObject.pause();
        soundObject.release();
        setSoundObject(null);
      }

      setLoadingId(soundId);
      const player = createAudioPlayer(url);
      player.loop = true;
      player.play();
      
      setSoundObject(player);
      setPlayingId(soundId);
      
      // Inicia o timer de auto desligamento configurado
      const minutes = settings?.autoOffMinutes || 0;
      if (minutes > 0) {
        timerRef.current = setTimeout(() => {
          if (soundObjectRef.current) {
            try {
              soundObjectRef.current.pause();
              soundObjectRef.current.release();
            } catch (e) {
              console.warn(e);
            }
            setSoundObject(null);
            setPlayingId(null);
          }
        }, minutes * 60 * 1000);
      }
    } catch (err) {
      console.warn('Erro ao tocar áudio de sono:', err);
    } finally {
      setLoadingId(null);
    }
  };

  const autoOffLabel = settings?.autoOffMinutes && settings.autoOffMinutes > 0
    ? `${settings.autoOffMinutes} Min`
    : 'Sempre';

  return (
    <View className="flex-1 p-3 justify-around relative">
      <View className="flex-row items-center justify-between mb-1.5 border-b pb-1.5 border-slate-800/60">
        <View className="flex-row items-center gap-1.5">
          <Moon size={14} color={color} />
          <Text className="text-[10px] font-black uppercase tracking-wider" style={{ color }}>
            Sons de Sono
          </Text>
        </View>
        <Text className="text-[8px] font-bold opacity-60 uppercase" style={{ color }}>
          Timer: {autoOffLabel}
        </Text>
      </View>

      {/* Grade de Sons */}
      <View className="flex-row justify-around gap-2 mt-1">
        {SOUNDS.map((sound) => {
          const isPlaying = playingId === sound.id;
          const isLoading = loadingId === sound.id;

          return (
            <TouchableOpacity
              key={sound.id}
              disabled={isLoading}
              onPress={() => toggleSound(sound.id, sound.url)}
              className="flex-1 p-2 rounded-xl items-center justify-center relative overflow-hidden"
              style={{
                backgroundColor: isPlaying ? color : buttonColor,
                minHeight: 52,
              }}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <>
                  <Text
                    className={`text-[10px] font-black text-center ${isPlaying ? 'text-black' : ''}`}
                    style={{ color: isPlaying ? '#000' : color }}
                  >
                    {sound.name}
                  </Text>
                  {isPlaying && (
                    <Volume2 size={12} color="#000" className="mt-1" />
                  )}
                </>
              )}

              {/* Overlay de cadeado se não for Ultra */}
              {!isUltra && (
                <View className="absolute inset-0 bg-black/75 items-center justify-center">
                  <Text className="text-[8px] font-extrabold text-amber-500 uppercase tracking-widest">ULTRA</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Visualizador Simples (apenas para Ultra) */}
      {isUltra && playingId && (
        <View className="flex-row justify-center items-center gap-1.5 mt-2">
          <Sparkles size={10} color={color} />
          <Text className="text-[9px] font-bold opacity-80" style={{ color }}>
            Visualizador Ativo
          </Text>
        </View>
      )}
    </View>
  );
};
