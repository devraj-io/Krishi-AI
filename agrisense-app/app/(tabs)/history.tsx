import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../../store/appStore';
import { Colors } from '../../constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';
import { CROPS } from '../../constants/crops';

export default function HistoryScreen() {
  const { history, removeHistory, clearHistory } = useAppStore();
  const [filter, setFilter] = useState<'all' | 'crop' | 'fertilizer'>('all');

  const filteredHistory = history.filter(item => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  const handleClear = () => {
    Alert.alert('Clear History', 'Are you sure you want to clear all history?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };

  const renderItem = ({ item }: { item: any }) => {
    const isCrop = item.type === 'crop';
    const cropInfo = CROPS[isCrop ? item.result.toLowerCase() : item.inputs.cropname?.toLowerCase()] || { emoji: '🌱', name: item.result };

    const rightActions = () => (
      <TouchableOpacity style={styles.deleteAction} onPress={() => removeHistory(item.id)}>
        <Ionicons name="trash" size={24} color="#fff" />
      </TouchableOpacity>
    );

    return (
      <Swipeable renderRightActions={rightActions}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.emoji}>{isCrop ? cropInfo.emoji : '🧪'}</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>
                {isCrop ? `Grow ${cropInfo.name}` : 'Fertilizer Advice'}
              </Text>
              <Text style={styles.cardDate}>
                {new Date(item.date).toLocaleDateString()} • {item.type.toUpperCase()}
              </Text>
            </View>
          </View>
          {!isCrop && (
             <Text style={styles.resultText} numberOfLines={2}>{item.result}</Text>
          )}
          <View style={styles.inputsRow}>
             <Text style={styles.inputText}>N: {item.inputs.nitrogen}</Text>
             <Text style={styles.inputText}>P: {item.inputs.phosphorous}</Text>
             <Text style={styles.inputText}>K: {item.inputs.potassium}</Text>
             {isCrop && <Text style={styles.inputText}>pH: {item.inputs.ph}</Text>}
          </View>
        </View>
      </Swipeable>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>History</Text>
          {history.length > 0 && (
            <TouchableOpacity onPress={handleClear}>
              <Text style={styles.clearText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

      <View style={styles.filters}>
        <TouchableOpacity 
          style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterChip, filter === 'crop' && styles.filterChipActive]}
          onPress={() => setFilter('crop')}
        >
          <Text style={[styles.filterText, filter === 'crop' && styles.filterTextActive]}>Crop Rec</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.filterChip, filter === 'fertilizer' && styles.filterChipActive]}
          onPress={() => setFilter('fertilizer')}
        >
          <Text style={[styles.filterText, filter === 'fertilizer' && styles.filterTextActive]}>Fertilizer</Text>
        </TouchableOpacity>
      </View>

      {filteredHistory.length > 0 ? (
        <FlatList
          data={filteredHistory}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📋</Text>
          <Text style={styles.emptyTitle}>No history found</Text>
          <Text style={styles.emptyDesc}>Your previous predictions will appear here.</Text>
        </View>
      )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 16,
    backgroundColor: Colors.surface,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  clearText: {
    color: Colors.error,
    fontWeight: '600',
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    color: Colors.textMuted,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: 20,
    gap: 16,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  emoji: {
    fontSize: 32,
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  cardDate: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  resultText: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 12,
    lineHeight: 20,
  },
  inputsRow: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Colors.background,
    padding: 8,
    borderRadius: 8,
  },
  inputText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  deleteAction: {
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 16,
    marginVertical: 0,
    marginLeft: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 8,
  },
  emptyDesc: {
    textAlign: 'center',
    color: Colors.textMuted,
    lineHeight: 22,
  },
});
