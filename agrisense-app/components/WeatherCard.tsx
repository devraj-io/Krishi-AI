import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSequence } from 'react-native-reanimated';
import { useAppStore } from '../store/appStore';
import { fetchWeatherByCoords } from '../services/weather';
import * as Location from 'expo-location';
import { Colors } from '../constants/Colors';

const AnimatedView = Animated.createAnimatedComponent(View);
const AnimatedIonicons = Animated.createAnimatedComponent(Ionicons);

export default function WeatherCard() {
  const { weather, setWeather, location, setLocation } = useAppStore();
  const [loading, setLoading] = React.useState(false);
  const pulseAnim = useSharedValue(0.5);
  const rotateAnim = useSharedValue(0);

  useEffect(() => {
    pulseAnim.value = withRepeat(
      withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    if (!weather && !loading) {
      loadWeather();
    }
  }, []);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseAnim.value,
    transform: [{ scale: 0.8 + pulseAnim.value * 0.4 }],
  }));

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotateAnim.value}deg` }],
  }));

  const loadWeather = async () => {
    try {
      setLoading(true);
      rotateAnim.value = withSequence(
        withTiming(rotateAnim.value + 360, { duration: 1000, easing: Easing.linear })
      );
      
      let loc = location;
      if (!loc) {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLoading(false);
          return;
        }
        let currentLoc = await Location.getCurrentPositionAsync({});
        loc = { lat: currentLoc.coords.latitude, lon: currentLoc.coords.longitude };
        setLocation(loc);
      }
      
      const data = await fetchWeatherByCoords(loc.lat, loc.lon);
      setWeather(data);
    } catch (err) {
      console.log('Error fetching weather:', err);
    } finally {
      setLoading(false);
    }
  };

  const mapIcon = (iconCode: string) => {
    if (!iconCode) return 'cloud-outline';
    if (iconCode.includes('01')) return 'sunny';
    if (iconCode.includes('02')) return 'partly-sunny';
    if (iconCode.includes('03') || iconCode.includes('04')) return 'cloud';
    if (iconCode.includes('09') || iconCode.includes('10')) return 'rainy';
    if (iconCode.includes('11')) return 'thunderstorm';
    if (iconCode.includes('13')) return 'snow';
    if (iconCode.includes('50')) return 'reorder-three';
    return 'cloud-outline';
  };

  if (loading && !weather) {
    return (
      <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.card}>
        <ActivityIndicator color="#fff" size="large" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.card}>
      <View style={styles.header}>
        <View style={styles.liveIndicator}>
          <AnimatedView style={[styles.pulseDot, pulseStyle]} />
          <Text style={styles.liveText}>Auto-filling form fields</Text>
        </View>
        <TouchableOpacity onPress={loadWeather} disabled={loading}>
          <AnimatedIonicons name="refresh" size={20} color="#fff" style={spinStyle} />
        </TouchableOpacity>
      </View>
      
      {weather ? (
        <View style={styles.weatherInfo}>
          <View style={styles.tempContainer}>
            <Ionicons name={mapIcon(weather.icon)} size={48} color="#fff" />
            <Text style={styles.temperature}>{Math.round(weather.temperature)}°</Text>
          </View>
          <View style={styles.details}>
            <Text style={styles.city}>{weather.city}</Text>
            <Text style={styles.desc}>{weather.condition}</Text>
            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Ionicons name="water-outline" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.statText}>{weather.humidity}%</Text>
              </View>
              <View style={styles.stat}>
                <Ionicons name="leaf-outline" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.statText}>{Math.round(weather.windSpeed)} m/s</Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Weather unavailable</Text>
          <TouchableOpacity onPress={loadWeather} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 20,
    marginTop: 16,
    minHeight: 140,
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
    marginRight: 6,
  },
  liveText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  weatherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tempContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  temperature: {
    fontSize: 48,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 12,
  },
  details: {
    alignItems: 'flex-end',
  },
  city: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  desc: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '500',
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: '#fff',
    marginBottom: 8,
  },
  retryBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});
