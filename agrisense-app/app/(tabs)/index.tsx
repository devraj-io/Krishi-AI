import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import WeatherCard from '../../components/WeatherCard';
import { Colors } from '../../constants/Colors';
import { useAppStore } from '../../store/appStore';
import { CROPS } from '../../constants/crops';

const QUICK_ACTIONS = [
  { id: 'crop', title: 'Crop Rec', icon: 'leaf', route: '/(tabs)/crop', color: '#e8f4eb' },
  { id: 'fert', title: 'Fertilizer', icon: 'flask', route: '/(tabs)/fertilizer', color: '#fcf0d9' },
  { id: 'disease', title: 'Disease', icon: 'bug', route: '/(tabs)/disease', color: '#fce8e8' },
  { id: 'chat', title: 'AI Assistant', icon: 'chatbubbles', route: '/(tabs)/chat', color: '#eef2ff' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { weather, history } = useAppStore();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const renderHistoryItem = ({ item }: { item: any }) => {
    const crop = CROPS[item.result.toLowerCase()] || { emoji: '🌱', name: item.result };
    return (
      <View style={styles.historyCard}>
        <Text style={styles.historyEmoji}>{crop.emoji}</Text>
        <View style={styles.historyInfo}>
          <Text style={styles.historyTitle}>{crop.name}</Text>
          <Text style={styles.historyDate}>{item.date}</Text>
        </View>
        <View style={styles.confidenceChip}>
          <Text style={styles.confidenceText}>98% Match</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}, Farmer 👋</Text>
            <Text style={styles.dateText}>
              {weather?.city ? `${weather.city} • ` : ''}
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn}>
            <Ionicons name="settings-outline" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Stats Strip */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
          <View style={styles.statsStrip}>
            <Text style={styles.statsText}>🌱 22 Crops</Text>
            <Text style={styles.statsText}>✨ 98%+ Accuracy</Text>
            <Text style={styles.statsText}>🤖 AI-Powered</Text>
          </View>
        </ScrollView>

        {/* Weather Card */}
        <WeatherCard />

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.grid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.actionCard}
                onPress={() => {
                  if (action.route !== '#') router.push(action.route as any);
                }}
              >
                <View style={[styles.iconBox, { backgroundColor: action.color }]}>
                  <Ionicons name={action.icon as any} size={24} color={Colors.primary} />
                </View>
                <Text style={styles.actionTitle}>{action.title}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} style={styles.actionChevron} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Predictions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Predictions</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {history.length > 0 ? (
            <View style={styles.historyList}>
              {history.slice(0, 5).map((item) => (
                <React.Fragment key={item.id}>
                  {renderHistoryItem({ item })}
                </React.Fragment>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No predictions yet</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/crop')}>
                <Text style={styles.emptyLink}>Start a prediction</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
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
    marginBottom: 16,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statsScroll: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  statsStrip: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: 'rgba(240, 165, 0, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statsText: {
    color: Colors.accent,
    fontWeight: '700',
    fontSize: 12,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 16,
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  actionCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 20,
  },
  actionChevron: {
    position: 'absolute',
    bottom: 16,
    right: 16,
  },
  historyList: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  historyEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  historyInfo: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  confidenceChip: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.success,
  },
  emptyState: {
    alignItems: 'center',
    padding: 30,
    backgroundColor: Colors.surface,
    borderRadius: 16,
  },
  emptyText: {
    color: Colors.textMuted,
    marginBottom: 8,
  },
  emptyLink: {
    color: Colors.primary,
    fontWeight: '600',
  },
});
