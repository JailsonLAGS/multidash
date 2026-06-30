import React from 'react';
import { View, Text, TouchableOpacity, Linking, Alert } from 'react-native';
import {
  MessageSquare,
  Music,
  Navigation,
  Play,
  Heart,
  Star,
  Phone,
  Globe,
  Plus,
} from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';

interface AppShortcut {
  name: string;
  url: string;
  icon: string;
}

interface LauncherWidgetProps {
  settings?: {
    shortcuts?: AppShortcut[];
  };
}

const DEFAULT_SHORTCUTS: AppShortcut[] = [
  { name: 'WhatsApp', url: 'whatsapp://', icon: 'chat' },
  { name: 'Spotify', url: 'spotify://', icon: 'music' },
  { name: 'Waze', url: 'waze://', icon: 'map' },
  { name: 'YouTube', url: 'youtube://', icon: 'play' },
];

export const LauncherWidget: React.FC<LauncherWidgetProps> = ({ settings }) => {
  const viewMode = useUserStore((state) => state.viewMode);
  const color = viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1');
  const buttonColor = viewMode === 'SLEEP' ? '#7F1D1D' : '#1E293B';

  const shortcuts = settings?.shortcuts || DEFAULT_SHORTCUTS;

  const launchApp = async (url: string, name: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(
          'App não instalado',
          `Não foi possível abrir o ${name} diretamente no dispositivo. Certifique-se de que o aplicativo está instalado.`
        );
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', `Não foi possível abrir o link: ${url}`);
    }
  };

  const renderIcon = (iconName: string) => {
    const iconProps = { size: 22, color: color };
    switch (iconName) {
      case 'chat':
        return <MessageSquare {...iconProps} />;
      case 'music':
        return <Music {...iconProps} />;
      case 'map':
        return <Navigation {...iconProps} />;
      case 'play':
        return <Play {...iconProps} />;
      case 'heart':
        return <Heart {...iconProps} />;
      case 'star':
        return <Star {...iconProps} />;
      case 'phone':
        return <Phone {...iconProps} />;
      case 'globe':
        return <Globe {...iconProps} />;
      default:
        return <Plus {...iconProps} />;
    }
  };

  return (
    <View className="flex-1 p-3">
      <Text className="text-[10px] font-black uppercase tracking-wider mb-2.5" style={{ color }}>
        Lançador de Apps
      </Text>
      <View className="flex-1 flex-row items-center justify-around">
        {shortcuts.map((app, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => launchApp(app.url, app.name)}
            className="items-center p-2 rounded-xl border border-slate-800/40"
            style={{ backgroundColor: buttonColor, width: 62, height: 62, justifyContent: 'center' }}
          >
            {renderIcon(app.icon)}
            <Text className="text-[9px] mt-1.5 text-center font-bold" style={{ color }} numberOfLines={1}>
              {app.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};
