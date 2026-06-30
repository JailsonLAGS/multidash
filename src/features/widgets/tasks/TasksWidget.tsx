import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { Square, CheckSquare, Plus, Trash2 } from 'lucide-react-native';
import { useUserStore } from '../../store/userStore';

interface TaskItem {
  id: string;
  text: string;
  completed: boolean;
}

interface TasksWidgetProps {
  settings?: {
    postItColor?: string;
    title?: string;
  };
}

export const TasksWidget: React.FC<TasksWidgetProps> = ({ settings }) => {
  const [tasks, setTasks] = useState<TaskItem[]>([
    { id: '1', text: 'Desenvolver Multidash', completed: false },
    { id: '2', text: 'Revisar plano de IAP', completed: true },
  ]);
  const [inputText, setInputText] = useState('');
  const viewMode = useUserStore((state) => state.viewMode);

  const title = settings?.title || 'Lista de Tarefas';
  const customBg = settings?.postItColor && settings.postItColor !== '#1E293B' ? settings.postItColor : null;

  // Se houver cor customizada tipo post-it, usa cores escuras para contraste, senão usa as cores do tema
  const isPostIt = !!customBg && viewMode !== 'SLEEP';
  const textColor = isPostIt 
    ? '#0F172A' 
    : (viewMode === 'SLEEP' ? '#EF4444' : (viewMode === 'ACTION' ? '#FFFFFF' : '#6366F1'));
  
  const iconColor = textColor;
  const inputBorder = isPostIt ? 'border-black/20' : 'border-white/10';
  const inputBg = isPostIt ? 'bg-black/5' : 'bg-white/5';

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const addTask = () => {
    if (!inputText.trim()) return;
    const newTask: TaskItem = {
      id: Date.now().toString(),
      text: inputText.trim(),
      completed: false,
    };
    setTasks([...tasks, newTask]);
    setInputText('');
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  return (
    <View 
      className="flex-1 p-3 justify-between"
      style={customBg && viewMode !== 'SLEEP' ? { backgroundColor: customBg } : undefined}
    >
      <View className="flex-1 mb-1">
        <Text className="text-[10px] font-black uppercase tracking-wider mb-2 border-b pb-1 border-black/10" style={{ color: textColor }}>
          {title}
        </Text>
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View className="flex-row items-center justify-between py-1 border-b border-black/5">
              <TouchableOpacity
                onPress={() => toggleTask(item.id)}
                className="flex-row items-center flex-1 mr-2"
              >
                {item.completed ? (
                  <CheckSquare size={14} color={iconColor} />
                ) : (
                  <Square size={14} color={iconColor} />
                )}
                <Text
                  className={`text-xs ml-2 flex-1 font-bold ${item.completed ? 'line-through opacity-40' : ''}`}
                  style={{ color: textColor }}
                  numberOfLines={1}
                >
                  {item.text}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteTask(item.id)}>
                <Trash2 size={12} color={iconColor} className="opacity-40" />
              </TouchableOpacity>
            </View>
          )}
        />
      </View>

      {/* Input de nova tarefa */}
      {viewMode !== 'SLEEP' && (
        <View className="flex-row items-center gap-1.5 mt-1">
          <TextInput
            placeholder="Nova tarefa..."
            placeholderTextColor={isPostIt ? 'rgba(0,0,0,0.3)' : 'rgba(255,255,255,0.3)'}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={addTask}
            className={`flex-1 text-xs border rounded-lg px-2.5 py-1.5 ${inputBorder} ${inputBg}`}
            style={{ color: textColor }}
          />
          <TouchableOpacity
            onPress={addTask}
            className="p-2 rounded-lg"
            style={{ backgroundColor: textColor }}
          >
            <Plus size={14} color={isPostIt ? customBg || '#fff' : '#000'} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};
