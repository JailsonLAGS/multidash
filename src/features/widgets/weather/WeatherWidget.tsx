import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import * as Location from 'expo-location';
import { Sun, Cloud, CloudRain, CloudSnow, RotateCw, Droplets, Wind } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';
import { useWidgetStore } from '../../store/widgetStore';

interface WeatherWidgetProps {
  w?: number;
  h?: number;
  variantId?: string;
  settings?: {
    unit?: 'C' | 'F';
    cityOverride?: string;
  };
}

interface ForecastDay {
  day: string;
  tempMin: number;
  tempMax: number;
  condition: string;
  icon: string;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ 
  w = 2, 
  h = 2, 
  variantId = 'weather-summary', 
  settings 
}) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [weather, setWeather] = useState({
    tempC: 22,
    location: 'São Paulo',
    condition: 'Ensolarado',
    icon: 'sun',
    humidity: 60,
    windKmh: 12,
  });

  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  
  const viewMode = useUserStore((state) => state.viewMode);
  const setPageScrollEnabled = useWidgetStore((state) => state.setPageScrollEnabled);
  const color = viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1');

  // Converte timestamp para dia abreviado da semana (SEG, TER, etc.)
  const getDayOfWeek = (timestamp: number) => {
    const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    const date = new Date(timestamp * 1000);
    return days[date.getDay()];
  };

  // Gerador de dados meteorológicos mockados
  const getMockForecast = () => {
    const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    const mock = [];
    const now = new Date();
    const icons = ['sun', 'cloud', 'rain', 'sun', 'rain', 'cloud', 'sun'];
    const conds = ['Limpo', 'Nublado', 'Chuva', 'Ensolarado', 'Chuva Leve', 'Nublado', 'Limpo'];
    
    for (let i = 1; i <= 6; i++) {
      const nextDate = new Date();
      nextDate.setDate(now.getDate() + i);
      mock.push({
        day: days[nextDate.getDay()],
        tempMin: 15 + Math.round(Math.sin(i) * 3),
        tempMax: 22 + Math.round(Math.cos(i) * 4),
        condition: conds[i % conds.length],
        icon: icons[i % icons.length],
      });
    }
    return mock;
  };

  const useMockData = () => {
    setWeather({
      tempC: 22,
      location: settings?.cityOverride || 'São Paulo',
      condition: 'Ensolarado',
      icon: 'sun',
      humidity: 60,
      windKmh: 12,
    });
    setForecast(getMockForecast());
  };

  const fetchWeatherData = async () => {
    try {
      let currentUrl = '';
      let forecastUrl = '';
      const appid = '8afc052865c363d66219808381e4b96b';

      if (settings?.cityOverride && settings.cityOverride.trim() !== '') {
        const city = encodeURIComponent(settings.cityOverride.trim());
        currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=pt_br&appid=${appid}`;
        forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=pt_br&appid=${appid}`;
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const lat = location.coords.latitude;
          const lon = location.coords.longitude;
          currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${appid}`;
          forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=pt_br&appid=${appid}`;
        }
      }

      if (currentUrl) {
        // Obter clima atual
        const currentRes = await fetch(currentUrl);
        if (currentRes.ok) {
          const currentData = await currentRes.json();
          let icon = 'sun';
          const cond = currentData.weather[0].main.toLowerCase();
          if (cond.includes('cloud')) icon = 'cloud';
          else if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('thunderstorm')) icon = 'rain';
          else if (cond.includes('snow')) icon = 'snow';

          setWeather({
            tempC: Math.round(currentData.main.temp),
            location: currentData.name,
            condition: currentData.weather[0].description,
            icon,
            humidity: currentData.main.humidity || 60,
            windKmh: Math.round((currentData.wind?.speed || 3.5) * 3.6),
          });
        }

        // Obter previsão de 5 dias
        if (forecastUrl) {
          const forecastRes = await fetch(forecastUrl);
          if (forecastRes.ok) {
            const forecastData = await forecastRes.json();
            const dailyData: ForecastDay[] = [];
            const datesSeen = new Set();
            const todayStr = new Date().toISOString().split('T')[0];

            for (const item of forecastData.list) {
              const dateStr = item.dt_txt.split(' ')[0];
              // Pula o dia de hoje e filtra uma medição única por dia seguinte
              if (dateStr !== todayStr && !datesSeen.has(dateStr)) {
                datesSeen.add(dateStr);
                let icon = 'sun';
                const cond = item.weather[0].main.toLowerCase();
                if (cond.includes('cloud')) icon = 'cloud';
                else if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('thunderstorm')) icon = 'rain';
                else if (cond.includes('snow')) icon = 'snow';

                dailyData.push({
                  day: getDayOfWeek(item.dt),
                  tempMin: Math.round(item.main.temp_min),
                  tempMax: Math.round(item.main.temp_max),
                  condition: item.weather[0].description,
                  icon,
                });
              }
            }

            if (dailyData.length > 0) {
              setForecast(dailyData);
            }
          }
        }
      } else {
        useMockData();
      }
    } catch (err) {
      console.warn('Erro ao carregar clima atual, usando mock:', err);
      useMockData();
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await fetchWeatherData();
      setLoading(false);
    })();
  }, [settings?.cityOverride]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWeatherData();
    setRefreshing(false);
  };

  // Cores clássicas e tradicionais para cada tipo de clima (exceto modo SLEEP)
  const getWeatherTheme = (iconName: string) => {
    if (viewMode === 'SLEEP') {
      return { icon: iconName, color: '#EF4444' };
    }
    switch (iconName) {
      case 'sun':
        return { icon: 'sun', color: '#F59E0B' }; // Dourado/Amber
      case 'cloud':
        return { icon: 'cloud', color: '#94A3B8' }; // Cinza/Slate
      case 'rain':
        return { icon: 'rain', color: '#3B82F6' }; // Azul
      case 'snow':
        return { icon: 'snow', color: '#38BDF8' }; // Ciano claro
      default:
        return { icon: 'sun', color: '#F59E0B' };
    }
  };

  const renderIcon = (iconName: string, size = 32) => {
    const theme = getWeatherTheme(iconName);
    const iconProps = { size, color: theme.color };
    switch (theme.icon) {
      case 'cloud':
        return <Cloud {...iconProps} />;
      case 'rain':
        return <CloudRain {...iconProps} />;
      case 'snow':
        return <CloudSnow {...iconProps} />;
      default:
        return <Sun {...iconProps} />;
    }
  };

  const displayTemp = (temp: number) => {
    const isF = settings?.unit === 'F';
    const val = isF ? Math.round((temp * 9) / 5 + 32) : temp;
    return `${val}°${isF ? 'F' : 'C'}`;
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="small" color={color} />
      </View>
    );
  }

  const isForecast = variantId === 'weather-forecast';

  // --- RENDER 1: DAILY SUMMARY (Resumo Diário - Grid 2x2) ---
  if (!isForecast) {
    return (
      <View className="flex-1 p-3.5 relative justify-center bg-black/5">
        {/* Botão de Refresh */}
        <TouchableOpacity 
          onPress={handleRefresh} 
          disabled={refreshing}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-slate-900/40 border border-white/5 active:bg-slate-800/80 z-20"
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={color} style={{ transform: [{ scale: 0.6 }] }} />
          ) : (
            <RotateCw size={11} color={viewMode === 'SLEEP' ? '#EF4444' : '#94A3B8'} />
          )}
        </TouchableOpacity>

        <View className="flex-row items-center justify-around">
          <View className="items-start flex-1 mr-2">
            <Text className="text-[10px] uppercase font-black tracking-wider opacity-60 truncate max-w-[100px]" style={{ color }} numberOfLines={1}>
              {weather.location}
            </Text>
            <Text className="text-3xl font-black mt-0.5 tracking-tighter" style={{ color: viewMode === 'SLEEP' ? '#EF4444' : '#FFFFFF' }}>
              {displayTemp(weather.tempC)}
            </Text>
            <Text className="text-[9px] font-extrabold capitalize opacity-85 mt-0.5 truncate max-w-[100px]" style={{ color }} numberOfLines={1}>
              {weather.condition}
            </Text>
          </View>
          <View className="items-center justify-center p-2.5 bg-black/10 rounded-2xl border border-white/5">
            {renderIcon(weather.icon, 38)}
          </View>
        </View>

        {/* Indicadores adicionais */}
        <View className="flex-row items-center gap-4 mt-3 pt-2.5 border-t border-white/5">
          <View className="flex-row items-center gap-1.5">
            <Droplets size={11} color={viewMode === 'SLEEP' ? '#EF4444' : '#3B82F6'} opacity={0.8} />
            <Text className="text-[9px] text-slate-400 font-extrabold">{weather.humidity}%</Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <Wind size={11} color={viewMode === 'SLEEP' ? '#EF4444' : '#10B981'} opacity={0.8} />
            <Text className="text-[9px] text-slate-400 font-extrabold">{weather.windKmh} km/h</Text>
          </View>
        </View>
      </View>
    );
  }

  // --- RENDER 2: WEEKLY FORECAST (Previsão Semanal - Grid 4x2 com Scroll Lateral) ---
  const activeForecast = forecast.length > 0 ? forecast : getMockForecast();

  return (
    <View className="flex-1 flex-row p-3.5 relative bg-black/5 items-center justify-between">
      {/* Botão de Refresh */}
      <TouchableOpacity 
        onPress={handleRefresh} 
        disabled={refreshing}
        className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-slate-900/40 border border-white/5 active:bg-slate-800/80 z-20"
      >
        {refreshing ? (
          <ActivityIndicator size="small" color={color} style={{ transform: [{ scale: 0.6 }] }} />
        ) : (
          <RotateCw size={11} color={viewMode === 'SLEEP' ? '#EF4444' : '#94A3B8'} />
        )}
      </TouchableOpacity>

      {/* Painel Esquerdo: Resumo do Clima Atual */}
      <View className="w-[35%] justify-center pr-2">
        <Text className="text-[9px] uppercase font-black tracking-wider opacity-60 truncate" style={{ color }} numberOfLines={1}>
          {weather.location}
        </Text>
        <Text className="text-3xl font-black tracking-tighter mt-0.5" style={{ color: viewMode === 'SLEEP' ? '#EF4444' : '#FFFFFF' }}>
          {displayTemp(weather.tempC)}
        </Text>
        <Text className="text-[9px] font-extrabold capitalize opacity-85 mt-0.5 truncate" style={{ color }} numberOfLines={1}>
          {weather.condition}
        </Text>
        <View className="mt-2.5 items-start">
          {renderIcon(weather.icon, 24)}
        </View>
      </View>

      {/* Divisor Vertical */}
      <View className="w-[1px] h-[80%] bg-white/10 mx-1 rounded-full" />

      {/* Painel Direito: Lista de Previsão Semanal com Scroll Lateral */}
      <View className="flex-1 h-full pl-2 justify-center">
        <Text className="text-[8px] uppercase font-black tracking-wider text-slate-400 mb-1.5">Previsão Semanal</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6, paddingRight: 12, alignItems: 'center' }}
          onTouchStart={() => setPageScrollEnabled(false)}
          onTouchEnd={() => setPageScrollEnabled(true)}
          onMomentumScrollEnd={() => setPageScrollEnabled(true)}
        >
          {activeForecast.map((item, index) => (
            <View 
              key={`${item.day}-${index}`}
              className="bg-slate-900/40 border border-white/5 rounded-2xl p-2 items-center justify-between w-[72px] h-[92px]"
            >
              <Text className="text-white text-[9px] font-black uppercase tracking-wider">{item.day}</Text>
              
              <View className="my-1.5">
                {renderIcon(item.icon, 20)}
              </View>

              <Text className="text-[7px] font-extrabold text-slate-500 capitalize truncate w-full text-center" numberOfLines={1}>
                {item.condition}
              </Text>

              <Text className="text-white text-[8px] font-black font-mono mt-0.5">
                {displayTemp(item.tempMin)}/{displayTemp(item.tempMax)}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};
