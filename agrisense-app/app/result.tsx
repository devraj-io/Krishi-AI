import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../store/appStore';
import { Colors } from '../constants/Colors';
import { CROPS } from '../constants/crops';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withDelay } from 'react-native-reanimated';

export default function ResultScreen() {
  const router = useRouter();
  const { currentPrediction, addHistory, weather } = useAppStore();
  const cardTranslateY = useSharedValue(500);

  useEffect(() => {
    cardTranslateY.value = withDelay(100, withSpring(0, { damping: 15, stiffness: 100 }));
  }, []);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cardTranslateY.value }],
  }));

  if (!currentPrediction) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>No prediction data</Text>
        <Button label="Go Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const isCrop = currentPrediction.type === 'crop';
  const isDisease = currentPrediction.type === 'disease';
  const cropKey = isCrop ? currentPrediction.result.toLowerCase() : currentPrediction.inputs.cropname?.toLowerCase();
  const cropInfo = CROPS[cropKey] || { emoji: '🌱', name: currentPrediction.result, ph: 'N/A', season: 'N/A', water: 'N/A' };

  const handleSave = () => {
    addHistory({
      id: Date.now().toString(),
      ...currentPrediction
    });
    router.replace('/(tabs)/history');
  };

  const handleShare = async () => {
    let message = `AgriSense Recommendation: ${currentPrediction.result}`;
    if (isCrop) message = `AgriSense recommends growing ${cropInfo.name} for your farm based on soil & weather conditions!`;
    if (isDisease) message = `AgriSense detected ${currentPrediction.result} on your plant.`;
    
    try {
      await Share.share({ message, title: 'AgriSense Recommendation' });
    } catch (e) {
      console.log('Share dismissed');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Ionicons name="close" size={28} color={Colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
          <Ionicons name="share-social" size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.card, animatedCardStyle]}>
        {isCrop ? (
          <>
            <Text style={styles.emoji}>{cropInfo.emoji}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cropInfo.name}</Text>
            </View>
            <Text style={styles.subtitle}>Recommended based on your soil & environment</Text>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Optimal pH</Text>
                <Text style={styles.statValue}>{cropInfo.ph}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Season</Text>
                <Text style={styles.statValue}>{cropInfo.season}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>Water Needs</Text>
                <Text style={styles.statValue}>{cropInfo.water}</Text>
              </View>
            </View>
          </>
        ) : isDisease ? (
          <>
            <Text style={styles.emoji}>🦠</Text>
            <Text style={styles.title}>Disease Detected</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{currentPrediction.result}</Text>
            </View>
            {currentPrediction.inputs.info && (
              <View style={[styles.resultBox, { alignItems: 'flex-start' }]}>
                <Text style={[styles.statLabel, { color: Colors.primary }]}>Cause:</Text>
                <Text style={[styles.resultText, { textAlign: 'left', marginBottom: 12 }]}>{currentPrediction.inputs.info.cause}</Text>
                <Text style={[styles.statLabel, { color: Colors.primary }]}>Treatment:</Text>
                <Text style={[styles.resultText, { textAlign: 'left' }]}>{currentPrediction.inputs.info.treatment}</Text>
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={styles.emoji}>🧪</Text>
            <Text style={styles.title}>Fertilizer Advice</Text>
            <View style={styles.resultBox}>
              <Text style={styles.resultText}>{currentPrediction.result}</Text>
            </View>
          </>
        )}

        {!isDisease && (
          <View style={styles.npkRow}>
            <Text style={styles.npkText}>N: {currentPrediction.inputs.nitrogen}</Text>
            <Text style={styles.npkText}>P: {currentPrediction.inputs.phosphorous}</Text>
            <Text style={styles.npkText}>K: {currentPrediction.inputs.potassium}</Text>
          </View>
        )}

        {weather && isCrop && (
          <View style={styles.weatherContext}>
            <Ionicons name="location" size={16} color={Colors.textMuted} />
            <Text style={styles.weatherContextText}>
              Based on {weather.city}: {Math.round(weather.temperature)}°C, {Math.round(weather.humidity)}% humidity
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <Button label="Save to History" variant="secondary" onPress={handleSave} style={{ marginBottom: 16 }} />
          <Button label="Try Another Prediction" onPress={() => router.back()} />
        </View>
      </Animated.View>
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
    paddingHorizontal: 20,
    paddingTop: 10,
    marginBottom: 20,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  card: {
    backgroundColor: Colors.surface,
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  badge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 50,
    marginBottom: 16,
  },
  badgeText: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'serif',
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    width: '100%',
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: 4,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '700',
  },
  resultBox: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    width: '100%',
  },
  resultText: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
    textAlign: 'center',
  },
  npkRow: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 50,
    marginBottom: 24,
  },
  npkText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600',
  },
  weatherContext: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 32,
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  weatherContextText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  actions: {
    width: '100%',
  },
});
