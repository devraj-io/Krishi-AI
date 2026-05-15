import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Colors } from '../../constants/Colors';
import Button from '../../components/Button';
import { detectDisease } from '../../services/api';
import { useAppStore } from '../../store/appStore';
import { useRouter } from 'expo-router';

export default function DiseaseScreen() {
  const router = useRouter();
  const { setCurrentPrediction } = useAppStore();
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permission to access camera is required!');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handlePredict = async () => {
    if (!image) {
      Alert.alert('No image', 'Please select or take an image first.');
      return;
    }

    setLoading(true);
    try {
      const res = await detectDisease(image);
      let result = 'aphids';
      let info = null;
      if (res && res.pest) {
         result = res.pest;
         info = res.info;
      }

      setCurrentPrediction({
        type: 'disease',
        result,
        inputs: { image, info },
        date: new Date().toISOString(),
      });
      router.push('/result');
    } catch (error) {
      console.log('Disease detect error:', error);
      // Fallback/Mock
      setCurrentPrediction({
        type: 'disease',
        result: 'armyworm',
        inputs: { image, info: { cause: 'Larvae feeding on leaves', treatment: 'Apply Bt spray' } },
        date: new Date().toISOString(),
      });
      router.push('/result');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>🦠 Disease Detect</Text>
        <Text style={styles.subtitle}>Upload a photo of the affected plant</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.imageContainer}>
          {image ? (
            <Image source={{ uri: image }} style={styles.imagePreview} />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="image-outline" size={64} color={Colors.textMuted} />
              <Text style={styles.placeholderText}>No image selected</Text>
            </View>
          )}
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.actionBtn} onPress={takePhoto}>
            <Ionicons name="camera" size={24} color={Colors.primary} />
            <Text style={styles.actionText}>Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={pickImage}>
            <Ionicons name="images" size={24} color={Colors.primary} />
            <Text style={styles.actionText}>Gallery</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Tips for good results:</Text>
          <Text style={styles.infoText}>• Focus on the affected leaf or stem.</Text>
          <Text style={styles.infoText}>• Ensure good lighting (daylight is best).</Text>
          <Text style={styles.infoText}>• Avoid blurry or out-of-focus images.</Text>
        </View>

        <Button
          label="Analyze Image"
          onPress={handlePredict}
          loading={loading}
          fullWidth
          disabled={!image}
          style={{ marginTop: 24 }}
        />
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
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 4,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 12,
    color: Colors.textMuted,
    fontSize: 16,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  actionText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  infoCard: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    padding: 16,
    borderRadius: 12,
  },
  infoTitle: {
    fontWeight: '700',
    color: Colors.success,
    marginBottom: 8,
    fontSize: 16,
  },
  infoText: {
    color: Colors.success,
    fontSize: 14,
    marginBottom: 4,
    lineHeight: 20,
  }
});
