import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import * as Calendar from 'expo-calendar';
import { Calendar as CalendarIcon, Clock } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';

interface CalendarEvent {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  color?: string;
  calendarName?: string;
  allDay?: boolean;
}

interface CalendarWidgetProps {
  settings?: {
    maxEvents?: number;
    showTimes?: boolean;
  };
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({ settings }) => {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const viewMode = useUserStore((state) => state.viewMode);
  const color = viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1');

  const maxEvents = settings?.maxEvents || 30;
  const showTimes = settings?.showTimes !== false;

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Calendar.requestCalendarPermissionsAsync();
        if (status === 'granted') {
          const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
          const calendarIds = calendars.map((cal) => cal.id);
          
          if (calendarIds.length > 0) {
            const now = new Date();
            const endRange = new Date();
            // Próximos 30 dias de eventos
            endRange.setDate(now.getDate() + 30);

            const fetchedEvents = await Calendar.getEventsAsync(
              calendarIds,
              now,
              endRange
            );

            // Mapeamento de cores e títulos do calendário
            const calendarColorMap: Record<string, string> = {};
            const calendarNameMap: Record<string, string> = {};
            calendars.forEach((cal) => {
              calendarColorMap[cal.id] = cal.color || '#6366F1';
              calendarNameMap[cal.id] = cal.title;
            });

            // Ordenar por data inicial de forma ascendente
            const sortedEvents = [...fetchedEvents].sort(
              (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
            );

            const formattedEvents: CalendarEvent[] = sortedEvents.slice(0, maxEvents).map((ev) => ({
              id: ev.id,
              title: ev.title,
              startDate: typeof ev.startDate === 'string' ? ev.startDate : ev.startDate.toISOString(),
              endDate: typeof ev.endDate === 'string' ? ev.endDate : ev.endDate.toISOString(),
              color: calendarColorMap[ev.calendarId] || '#6366F1',
              calendarName: calendarNameMap[ev.calendarId] || '',
              allDay: ev.allDay,
            }));

            setEvents(formattedEvents);
          }
        } else {
          // Mock data colorido e variado
          const now = Date.now();
          setEvents([
            { id: '1', title: 'Reunião de Alinhamento', startDate: new Date(now + 3600000).toISOString(), endDate: new Date(now + 7200000).toISOString(), color: '#4285F4', calendarName: 'Trabalho' }, 
            { id: '2', title: 'Academia', startDate: new Date(now + 86400000).toISOString(), endDate: new Date(now + 90000000).toISOString(), color: '#34A853', calendarName: 'Pessoal' }, 
            { id: '3', title: 'Almoço com Equipe', startDate: new Date(now + 100000000).toISOString(), endDate: new Date(now + 105000000).toISOString(), color: '#4285F4', calendarName: 'Trabalho' }, 
            { id: '4', title: 'Aniversário da Ana', startDate: new Date(now + 172800000).toISOString(), endDate: new Date(now + 180000000).toISOString(), color: '#FBBC05', calendarName: 'Aniversários', allDay: true }, 
            { id: '5', title: 'Consulta Médica', startDate: new Date(now + 259200000).toISOString(), endDate: new Date(now + 262800000).toISOString(), color: '#EA4335', calendarName: 'Saúde' }, 
            { id: '6', title: 'Jantar em Família', startDate: new Date(now + 345600000).toISOString(), endDate: new Date(now + 352800000).toISOString(), color: '#9C27B0', calendarName: 'Família' }, 
            { id: '7', title: 'Estudo React Native', startDate: new Date(now + 432000000).toISOString(), endDate: new Date(now + 440000000).toISOString(), color: '#6366F1', calendarName: 'Estudos' }, 
            { id: '8', title: 'Dia de Lançamento Multidash', startDate: new Date(now + 518400000).toISOString(), endDate: new Date(now + 522000000).toISOString(), color: '#F59E0B', calendarName: 'Trabalho', allDay: true }, 
          ].slice(0, maxEvents));
        }
      } catch (err) {
        console.warn('Erro ao acessar calendário:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [maxEvents]);

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  const formatDateLabel = (isoString: string, allDay = false) => {
    const d = new Date(isoString);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const eventYear = allDay ? d.getUTCFullYear() : d.getFullYear();
    const eventMonth = allDay ? d.getUTCMonth() : d.getMonth();
    const eventDate = allDay ? d.getUTCDate() : d.getDate();

    const compareDate = new Date(eventYear, eventMonth, eventDate);
    const todayCompare = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const tomorrowCompare = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());

    if (compareDate.toDateString() === todayCompare.toDateString()) {
      return 'Hoje';
    } else if (compareDate.toDateString() === tomorrowCompare.toDateString()) {
      return 'Amanhã';
    } else {
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      return `${eventDate} de ${months[eventMonth]}`;
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="small" color={color} />
      </View>
    );
  }

  return (
    <View className="flex-1 p-3">
      <View className="flex-row items-center gap-1.5 mb-2.5 border-b pb-1.5 border-slate-800/60">
        <CalendarIcon size={12} color={color} />
        <Text className="text-[10px] font-black uppercase tracking-wider" style={{ color }}>
          Próximos Eventos
        </Text>
      </View>
      {events.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-xs font-semibold opacity-60" style={{ color }}>Sem compromissos</Text>
        </View>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View className="flex-row items-center justify-between py-2 border-b border-slate-850/40 px-1">
              <View className="flex-row items-center gap-2 flex-1 mr-2">
                <View 
                  className="w-1 h-7 rounded-full" 
                  style={{ backgroundColor: item.color || color }} 
                />
                <View className="flex-1">
                  <Text className="text-white text-xs font-extrabold truncate" numberOfLines={1}>
                    {item.title}
                  </Text>
                  <View className="flex-row items-center gap-1 mt-0.5">
                    <Text className="text-[9px] text-white/40 font-bold">
                      {formatDateLabel(item.startDate, item.allDay)}
                    </Text>
                    {item.calendarName ? (
                      <>
                        <Text className="text-[9px] text-white/20 font-black">•</Text>
                        <Text className="text-[9px] font-bold text-white/30 truncate max-w-[80px]" numberOfLines={1}>
                          {item.calendarName}
                        </Text>
                      </>
                    ) : null}
                  </View>
                </View>
              </View>
              {showTimes && (
                <View className="flex-row items-center gap-1 bg-slate-900/60 border border-slate-800/50 px-2 py-1 rounded-lg">
                  <Clock size={10} color={color} className="opacity-55" />
                  <Text className="text-[9px] font-bold opacity-75 font-mono" style={{ color }}>
                    {item.allDay ? 'Dia todo' : formatTime(item.startDate)}
                  </Text>
                </View>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
};
