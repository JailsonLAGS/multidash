import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { Navigation } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';

interface SpeedoWidgetProps {
  settings?: {
    unit?: 'kmh' | 'mph';
    speedLimit?: number;
    mapStyle?: 'dark' | 'standard';
  };
}

export const SpeedoWidget: React.FC<SpeedoWidgetProps> = ({ settings }) => {
  const [speed, setSpeed] = useState<number>(0);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  
  const viewMode = useUserStore((state) => state.viewMode);
  const subscriptionTier = useUserStore((state) => state.subscriptionTier);

  const unit = settings?.unit || 'kmh';
  const speedLimit = settings?.speedLimit || 0;
  const mapStyle = settings?.mapStyle || 'dark';

  // Cores minimalistas modernas
  const baseColor = viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1');
  const isOverLimit = speedLimit > 0 && speed > speedLimit;
  const speedometerColor = isOverLimit ? '#EF4444' : baseColor;

  useEffect(() => {
    let positionSubscription: Location.LocationSubscription | null = null;

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;

        positionSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (newLocation) => {
            setLocation(newLocation);
            const rawSpeed = newLocation.coords.speed || 0;
            if (unit === 'mph') {
              setSpeed(Math.max(0, Math.round(rawSpeed * 2.23694)));
            } else {
              setSpeed(Math.max(0, Math.round(rawSpeed * 3.6)));
            }
          }
        );
      } catch (err) {
        console.warn('Erro ao acessar GPS:', err);
      }
    })();

    return () => {
      if (positionSubscription) {
        positionSubscription.remove();
      }
    };
  }, [unit]);

  const defaultRegion = {
    latitude: location?.coords.latitude || -23.55052,
    longitude: location?.coords.longitude || -46.633308,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  };

  return (
    <View className="flex-1 overflow-hidden rounded-2xl relative">
      {/* Mapa de Fundo */}
      <MapView
        provider={PROVIDER_DEFAULT}
        style={StyleSheet.absoluteFill}
        initialRegion={defaultRegion}
        region={location ? {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        } : defaultRegion}
        showsUserLocation={true}
        followsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={false}
        customMapStyle={mapStyle === 'dark' ? darkMapStyle : undefined}
      />

      {/* Overlay de Velocímetro */}
      <View 
        className={`absolute bottom-3 left-3 bg-black/90 p-3 rounded-2xl border items-center justify-center min-w-[95px] ${
          isOverLimit ? 'border-red-500 animate-pulse bg-red-950/90' : 'border-slate-800'
        }`}
      >
        <Text className="text-[9px] font-black uppercase tracking-wider text-white/50">
          Velocidade
        </Text>
        <Text className="text-3xl font-black font-mono mt-0.5" style={{ color: speedometerColor }}>
          {speed}
        </Text>
        <Text className="text-[8px] font-bold text-white/70 uppercase mt-0.5">
          {unit.toUpperCase()}
        </Text>
      </View>

      {/* Indicador de Rota do Tier Ultra */}
      {subscriptionTier === 'ULTRA' && (
        <View className="absolute top-3 right-3 bg-black/90 p-2 rounded-xl border border-slate-800 flex-row items-center gap-2">
          <Navigation size={13} color={baseColor} />
          <Text className="text-[9px] font-black uppercase tracking-wider" style={{ color: baseColor }}>
            GPS Ultra
          </Text>
        </View>
      )}
    </View>
  );
};

// Estilo de mapa escuro minimalista e moderno
const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#121214' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#121214' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#94a3b8' }],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#475569' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{ color: '#1e293b' }],
  },
  {
    featureType: 'road',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#0f172a' }],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#475569' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#090d16' }],
  },
];
