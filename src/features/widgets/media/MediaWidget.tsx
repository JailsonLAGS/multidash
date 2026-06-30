import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { Play, Pause, SkipForward, SkipBack, Music } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';

interface MediaWidgetProps {
  w?: number;
  h?: number;
  variantId?: string;
  settings?: {
    style?: 'flat' | 'album-art';
    showProgress?: boolean;
  };
}

export const MediaWidget: React.FC<MediaWidgetProps> = ({ w = 4, h = 2, settings }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const viewMode = useUserStore((state) => state.viewMode);
  
  const color = viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1');
  const buttonColor = viewMode === 'SLEEP' ? '#7F1D1D' : '#1E293B';

  const style = settings?.style || 'flat';
  const showProgress = settings?.showProgress !== false && w >= 4;

  const track = {
    title: 'Midnight City',
    artist: 'M83',
    albumArt: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=200&auto=format&fit=crop&q=80',
  };

  // Se o widget for estreito (w < 4), renderizar layout compacto responsivo
  const isCompact = w < 4;

  return (
    <View className="flex-1 justify-center relative overflow-hidden p-3">
      {/* Estilo Album Art de Fundo */}
      {style === 'album-art' && viewMode !== 'SLEEP' && (
        <View style={StyleSheet.absoluteFill} className="opacity-[0.12] z-0">
          <Image source={{ uri: track.albumArt }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        </View>
      )}

      <View className={`${isCompact ? 'flex-col items-center justify-center' : 'flex-row items-center justify-between'} z-10`}>
        {/* Informações da Faixa */}
        <View className={`items-center flex-row ${isCompact ? 'mb-2.5 w-full justify-center' : 'flex-1 mr-4'}`}>
          {viewMode !== 'SLEEP' ? (
            <Image
              source={{ uri: track.albumArt }}
              className={`${isCompact ? 'w-8 h-8 rounded-lg' : 'w-12 h-12 rounded-xl'} bg-slate-800 mr-2 border border-slate-700`}
            />
          ) : (
            <View className={`${isCompact ? 'w-8 h-8 rounded-lg' : 'w-12 h-12 rounded-xl'} bg-red-950/40 border border-red-900/30 items-center justify-center mr-2`}>
              <Music size={isCompact ? 14 : 20} color={color} />
            </View>
          )}
          <View className={isCompact ? 'flex-col max-w-[70%]' : 'flex-1'}>
            <Text className="font-extrabold text-xs text-white truncate" numberOfLines={1}>
              {track.title}
            </Text>
            <Text className="text-[10px] font-semibold text-slate-400 truncate mt-0.5" numberOfLines={1}>
              {track.artist}
            </Text>
          </View>
        </View>

        {/* Controles de Reprodução */}
        <View className="flex-row items-center gap-2">
          <TouchableOpacity
            className="p-2 rounded-full border border-slate-850"
            style={{ backgroundColor: buttonColor }}
          >
            <SkipBack size={14} color={color} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsPlaying(!isPlaying)}
            className="p-3 rounded-full shadow-md"
            style={{ backgroundColor: color }}
          >
            {isPlaying ? (
              <Pause size={14} color={viewMode === 'SLEEP' ? '#000' : '#fff'} fill={viewMode === 'SLEEP' ? '#000' : '#fff'} />
            ) : (
              <Play size={14} color={viewMode === 'SLEEP' ? '#000' : '#fff'} fill={viewMode === 'SLEEP' ? '#000' : '#fff'} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="p-2 rounded-full border border-slate-850"
            style={{ backgroundColor: buttonColor }}
          >
            <SkipForward size={14} color={color} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Barra de Progresso Simulado */}
      {showProgress && (
        <View className="w-full h-1 bg-slate-800 rounded-full mt-3 overflow-hidden z-10">
          <View
            className="h-full rounded-full"
            style={{ width: isPlaying ? '55%' : '35%', backgroundColor: color }}
          />
        </View>
      )}
    </View>
  );
};
