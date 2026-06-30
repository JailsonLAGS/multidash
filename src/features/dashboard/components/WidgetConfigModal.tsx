import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StyleSheet,
  Switch,
  Modal,
} from 'react-native';
import { X, MessageSquare, Music, Navigation, Play, Heart, Star, Phone, Globe, ChevronRight } from 'lucide-react-native';
import { WidgetConfig, useWidgetStore } from '../../store/widgetStore';

interface WidgetConfigModalProps {
  widget: WidgetConfig | null;
  visible: boolean;
  onClose: () => void;
}

const MODERN_COLORS = [
  { label: 'Branco Polar', value: '#FFFFFF' },
  { label: 'Cinza Metálico', value: '#94A3B8' },
  { label: 'Índigo Suave', value: '#6366F1' },
  { label: 'Âmbar Quente', value: '#F59E0B' },
  { label: 'Vermelho Suave', value: '#EF4444' },
];

const AVAILABLE_ICONS = [
  { name: 'chat', component: MessageSquare },
  { name: 'music', component: Music },
  { name: 'map', component: Navigation },
  { name: 'play', component: Play },
  { name: 'heart', component: Heart },
  { name: 'star', component: Star },
  { name: 'phone', component: Phone },
  { name: 'globe', component: Globe },
];

export const WidgetConfigModal: React.FC<WidgetConfigModalProps> = ({
  widget,
  visible,
  onClose,
}) => {
  if (!widget) return null;

  const updateWidgetSettings = useWidgetStore((state) => state.updateWidgetSettings);
  const [settings, setSettings] = useState<Record<string, any>>({});

  // Carrega configurações atuais do widget
  useEffect(() => {
    setSettings(widget.settings || {});
  }, [widget]);

  const handleSave = () => {
    updateWidgetSettings(widget.id, settings);
    onClose();
  };

  const updateField = (key: string, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const renderConfigOptions = () => {
    switch (widget.type) {
      case 'CLOCK':
        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Modelo de Relógio</Text>
            <View className="flex-col gap-2 mb-4">
              {[
                { id: 'clock-digital-retro', label: '📟 Digital Retrô', type: 'digital' },
                { id: 'clock-digital-stacked', label: '🎛️ Digital Empilhado', type: 'digital' },
                { id: 'clock-digital-modern', label: '📱 Digital Moderno', type: 'digital' },
                { id: 'clock-analog-classic', label: '⌚ Analógico Clássico', type: 'analog' },
                { id: 'clock-analog-minimal', label: '⚪ Analógico Minimalista', type: 'analog' },
              ].map((variant) => {
                const isActive = (settings.variantId || widget.variantId) === variant.id;
                return (
                  <TouchableOpacity
                    key={variant.id}
                    onPress={() => {
                      updateField('variantId', variant.id);
                      updateField('style', variant.type);
                    }}
                    className={`py-3 px-4 rounded-xl border flex-row justify-between items-center ${
                      isActive
                        ? 'bg-indigo-600 border-indigo-500'
                        : 'bg-slate-800 border-slate-700'
                    }`}
                  >
                    <Text className="text-white text-xs font-bold">{variant.label}</Text>
                    <Text className="text-[9px] text-white/50 uppercase font-black tracking-widest">{variant.type}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Cor de Destaque</Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {MODERN_COLORS.map((c) => (
                <TouchableOpacity
                  key={c.value}
                  onPress={() => updateField('color', c.value)}
                  className={`px-3 py-2 rounded-xl border flex-row items-center gap-1.5 ${
                    (settings.color || '#FFFFFF') === c.value
                      ? 'bg-slate-800 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <View style={{ backgroundColor: c.value }} className="w-3.5 h-3.5 rounded-full" />
                  <Text className="text-white text-[11px] font-semibold">{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="flex-row items-center justify-between py-2 border-t border-slate-800">
              <Text className="text-white text-xs font-bold">Exibir Segundos</Text>
              <Switch
                value={settings.showSeconds !== false}
                onValueChange={(val) => updateField('showSeconds', val)}
                trackColor={{ false: '#334155', true: '#6366F1' }}
                thumbColor={settings.showSeconds !== false ? '#FFFFFF' : '#94A3B8'}
              />
            </View>

            {/* Formato 24h (somente para relógios digitais) */}
            {((settings.variantId || widget.variantId).startsWith('clock-digital')) && (
              <View className="flex-row items-center justify-between py-2 border-t border-slate-800">
                <Text className="text-white text-xs font-bold">Formato 24 Horas</Text>
                <Switch
                  value={settings.use24h !== false}
                  onValueChange={(val) => updateField('use24h', val)}
                  trackColor={{ false: '#334155', true: '#6366F1' }}
                  thumbColor={settings.use24h !== false ? '#FFFFFF' : '#94A3B8'}
                />
              </View>
            )}
          </View>
        );

      case 'WEATHER':
        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Unidade de Temperatura</Text>
            <View className="flex-row gap-2 mb-4">
              {[
                { label: 'Celsius (°C)', value: 'C' },
                { label: 'Fahrenheit (°F)', value: 'F' },
              ].map((unit) => (
                <TouchableOpacity
                  key={unit.value}
                  onPress={() => updateField('unit', unit.value)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.unit || 'C') === unit.value
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{unit.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Cidade Personalizada (GPS Override)</Text>
            <TextInput
              value={settings.cityOverride || ''}
              onChangeText={(val) => updateField('cityOverride', val)}
              placeholder="Ex: Curitiba"
              placeholderTextColor="#64748B"
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-xs mb-2"
            />
            <Text className="text-slate-500 text-[10px]">
              Deixe em branco para usar a localização GPS em tempo real.
            </Text>
          </View>
        );

      case 'MEDIA':
        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Estilo de Aparência</Text>
            <View className="flex-row gap-2 mb-4">
              {[
                { label: 'Minimalista Plano', value: 'flat' },
                { label: 'Arte do Álbum', value: 'album-art' },
              ].map((style) => (
                <TouchableOpacity
                  key={style.value}
                  onPress={() => updateField('style', style.value)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.style || 'flat') === style.value
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{style.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="flex-row items-center justify-between py-2 border-t border-slate-800">
              <Text className="text-white text-xs font-bold">Mostrar Barra de Progresso</Text>
              <Switch
                value={settings.showProgress !== false}
                onValueChange={(val) => updateField('showProgress', val)}
                trackColor={{ false: '#334155', true: '#6366F1' }}
                thumbColor={settings.showProgress !== false ? '#FFFFFF' : '#94A3B8'}
              />
            </View>
          </View>
        );

      case 'LAUNCHER':
        const shortcuts = settings.shortcuts || [
          { name: 'WhatsApp', url: 'whatsapp://', icon: 'chat' },
          { name: 'Spotify', url: 'spotify://', icon: 'music' },
          { name: 'Waze', url: 'waze://', icon: 'map' },
          { name: 'YouTube', url: 'youtube://', icon: 'play' },
        ];

        const updateShortcut = (idx: number, key: string, val: any) => {
          const newShortcuts = [...shortcuts];
          newShortcuts[idx] = { ...newShortcuts[idx], [key]: val };
          updateField('shortcuts', newShortcuts);
        };

        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Personalizar Atalhos (Máx 4)</Text>
            <ScrollView className="max-h-[300px]">
              {shortcuts.map((sc: any, idx: number) => (
                <View key={idx} className="bg-slate-800 border border-slate-700 rounded-xl p-3 mb-3">
                  <Text className="text-indigo-400 text-[10px] font-bold uppercase mb-2">Atalho {idx + 1}</Text>
                  
                  <View className="flex-row gap-2 mb-2">
                    <TextInput
                      value={sc.name}
                      onChangeText={(val) => updateShortcut(idx, 'name', val)}
                      placeholder="Nome do App"
                      placeholderTextColor="#64748B"
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs"
                    />
                    <TextInput
                      value={sc.url}
                      onChangeText={(val) => updateShortcut(idx, 'url', val)}
                      placeholder="Deep Link (ex: waze://)"
                      placeholderTextColor="#64748B"
                      className="flex-2 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs"
                    />
                  </View>

                  <View className="flex-row justify-between items-center mt-1">
                    <Text className="text-slate-400 text-[10px]">Ícone:</Text>
                    <View className="flex-row gap-1">
                      {AVAILABLE_ICONS.map((ico) => {
                        const IconComp = ico.component;
                        const isSelected = sc.icon === ico.name;
                        return (
                          <TouchableOpacity
                            key={ico.name}
                            onPress={() => updateShortcut(idx, 'icon', ico.name)}
                            className={`p-1.5 rounded-lg border ${
                              isSelected ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-900 border-slate-800'
                            }`}
                          >
                            <IconComp size={12} color={isSelected ? '#fff' : '#94A3B8'} />
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        );

      case 'MAP_SPEEDO':
        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Unidade de Velocidade</Text>
            <View className="flex-row gap-2 mb-4">
              {[
                { label: 'KM/H', value: 'kmh' },
                { label: 'MPH', value: 'mph' },
              ].map((unit) => (
                <TouchableOpacity
                  key={unit.value}
                  onPress={() => updateField('unit', unit.value)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.unit || 'kmh') === unit.value
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{unit.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Alerta de Limite de Velocidade</Text>
            <View className="flex-row gap-2 mb-4">
              {[
                { label: 'Sem limite', value: 0 },
                { label: '50', value: 50 },
                { label: '80', value: 80 },
                { label: '110', value: 110 },
              ].map((limit) => (
                <TouchableOpacity
                  key={limit.value}
                  onPress={() => updateField('speedLimit', limit.value)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.speedLimit || 0) === limit.value
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{limit.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Estilo do Mapa</Text>
            <View className="flex-row gap-2 mb-4">
              {[
                { label: 'Muted Dark', value: 'dark' },
                { label: 'Standard', value: 'standard' },
              ].map((style) => (
                <TouchableOpacity
                  key={style.value}
                  onPress={() => updateField('mapStyle', style.value)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.mapStyle || 'dark') === style.value
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{style.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'CALENDAR':
        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Eventos Simultâneos</Text>
            <View className="flex-row gap-2 mb-4">
              {[1, 2, 3].map((num) => (
                <TouchableOpacity
                  key={num}
                  onPress={() => updateField('maxEvents', num)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.maxEvents || 3) === num
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{num} Eventos</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="flex-row items-center justify-between py-2 border-t border-slate-800">
              <Text className="text-white text-xs font-bold">Exibir Horário de Início</Text>
              <Switch
                value={settings.showTimes !== false}
                onValueChange={(val) => updateField('showTimes', val)}
                trackColor={{ false: '#334155', true: '#6366F1' }}
                thumbColor={settings.showTimes !== false ? '#FFFFFF' : '#94A3B8'}
              />
            </View>
          </View>
        );

      case 'TASKS':
        const taskColors = [
          { label: 'Carbono', value: '#1E293B' },
          { label: 'Creme', value: '#FEF08A' },
          { label: 'Rosa', value: '#FBCFE8' },
          { label: 'Azul', value: '#BFDBFE' },
          { label: 'Verde', value: '#BBF7D0' },
        ];

        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Título do Post-it</Text>
            <TextInput
              value={settings.title || 'Lista de Tarefas'}
              onChangeText={(val) => updateField('title', val)}
              placeholder="Ex: Compras"
              placeholderTextColor="#64748B"
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-white text-xs mb-4"
            />

            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Cor do Post-it</Text>
            <View className="flex-row flex-wrap gap-2">
              {taskColors.map((c) => (
                <TouchableOpacity
                  key={c.value}
                  onPress={() => updateField('postItColor', c.value)}
                  className={`px-3 py-2 rounded-xl border flex-row items-center gap-1.5 ${
                    (settings.postItColor || '#1E293B') === c.value
                      ? 'bg-slate-800 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <View style={{ backgroundColor: c.value }} className="w-3.5 h-3.5 rounded-full border border-black/20" />
                  <Text className="text-white text-[11px] font-semibold">{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'FOCUS':
        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Modo de Funcionamento</Text>
            <View className="flex-row gap-2 mb-4">
              {[
                { label: 'Timer Pomodoro', value: 'pomodoro' },
                { label: 'Cronômetro simples', value: 'stopwatch' },
              ].map((mode) => (
                <TouchableOpacity
                  key={mode.value}
                  onPress={() => updateField('mode', mode.value)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.mode || 'pomodoro') === mode.value
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{mode.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {(settings.mode || 'pomodoro') === 'pomodoro' && (
              <>
                <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Duração do Bloco (minutos)</Text>
                <View className="flex-row gap-2 mb-4">
                  {[5, 15, 25, 45].map((mins) => (
                    <TouchableOpacity
                      key={mins}
                      onPress={() => updateField('durationMinutes', mins)}
                      className={`flex-1 py-2.5 rounded-xl border items-center ${
                        (settings.durationMinutes || 25) === mins
                          ? 'bg-indigo-600 border-indigo-500'
                          : 'bg-slate-800 border-slate-700'
                      }`}
                    >
                      <Text className="text-white text-xs font-bold">{mins} min</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </View>
        );

      case 'SLEEP':
        return (
          <View className="space-y-4">
            <Text className="text-slate-400 text-xs font-bold uppercase mb-2">Temporizador de Sons (Sleep Timer)</Text>
            <View className="flex-row gap-2 mb-4">
              {[
                { label: 'Sempre Ativo', value: 0 },
                { label: '15 Min', value: 15 },
                { label: '30 Min', value: 30 },
                { label: '60 Min', value: 60 },
              ].map((timer) => (
                <TouchableOpacity
                  key={timer.value}
                  onPress={() => updateField('autoOffMinutes', timer.value)}
                  className={`flex-1 py-2.5 rounded-xl border items-center ${
                    (settings.autoOffMinutes || 0) === timer.value
                      ? 'bg-indigo-600 border-indigo-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <Text className="text-white text-xs font-bold">{timer.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      default:
        return (
          <View className="py-6 items-center">
            <Text className="text-slate-400 text-sm">Este widget não possui configurações adicionais.</Text>
          </View>
        );
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View className="bg-slate-950 border-t border-slate-800 rounded-t-3xl w-full p-5 max-h-[90%]">
          {/* Header */}
          <View className="flex-row justify-between items-center mb-5 border-b border-slate-800 pb-3">
            <View>
              <Text className="text-white font-black text-base tracking-wider">
                Configurar Widget
              </Text>
              <Text className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mt-0.5">
                {widget.type}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} className="p-1.5 rounded-full bg-slate-800 border border-slate-700">
              <X size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Opções de Configuração */}
          <ScrollView showsVerticalScrollIndicator={false} className="mb-4">
            {renderConfigOptions()}
          </ScrollView>

          {/* Rodapé do Modal */}
          <View className="flex-row gap-3 pt-3 border-t border-slate-800">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 bg-slate-900 border border-slate-800 py-3 rounded-xl items-center"
            >
              <Text className="text-slate-400 text-xs font-bold">Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              className="flex-1 bg-indigo-600 py-3 rounded-xl items-center"
            >
              <Text className="text-white text-xs font-bold">Salvar Alterações</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
});
