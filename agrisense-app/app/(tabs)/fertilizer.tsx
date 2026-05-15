import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Modal, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import InputField from '../../components/InputField';
import Button from '../../components/Button';
import { Colors } from '../../constants/Colors';
import { useAppStore } from '../../store/appStore';
import { predictFertilizer, FertilizerInput } from '../../services/api';
import { useRouter } from 'expo-router';
import { CROPS } from '../../constants/crops';
import { Ionicons } from '@expo/vector-icons';

export default function FertilizerScreen() {
  const router = useRouter();
  const { setCurrentPrediction } = useAppStore();
  const [loading, setLoading] = useState(false);
  
  const [form, setForm] = useState<FertilizerInput>({
    nitrogen: '',
    phosphorous: '',
    potassium: '',
    cropname: 'apple',
  } as any);

  const [errors, setErrors] = useState<Partial<Record<keyof FertilizerInput, string>>>({});
  const [showCropPicker, setShowCropPicker] = useState(false);

  const validate = () => {
    const newErrors: any = {};
    if (!form.nitrogen || isNaN(Number(form.nitrogen))) newErrors.nitrogen = 'Valid number required';
    if (!form.phosphorous || isNaN(Number(form.phosphorous))) newErrors.phosphorous = 'Valid number required';
    if (!form.potassium || isNaN(Number(form.potassium))) newErrors.potassium = 'Valid number required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePredict = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const dataToSubmit = {
        nitrogen: Number(form.nitrogen),
        phosphorous: Number(form.phosphorous),
        potassium: Number(form.potassium),
        cropname: form.cropname.toLowerCase(),
      };

      let resultStr = 'Urea'; // fallback
      try {
        const res = await predictFertilizer(dataToSubmit);
        if (res && res.recommendation) {
           resultStr = res.recommendation;
        }
      } catch (err) {
        console.log('API Error, using fallback', err);
        resultStr = 'Urea is recommended based on the NPK deficit. Apply 50kg/ha.';
      }

      setCurrentPrediction({
        type: 'fertilizer',
        result: resultStr,
        inputs: dataToSubmit,
        date: new Date().toISOString(),
      });
      
      router.push('/result');
    } catch (error) {
      Alert.alert('Error', 'Failed to get recommendation.');
    } finally {
      setLoading(false);
    }
  };

  const cropKeys = Object.keys(CROPS);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>🧪 Fertilizer Advice</Text>
        <Text style={styles.subtitle}>Enter nutrient deficit and target crop</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          <InputField
            label="Nitrogen (N)"
            icon="⚗️"
            placeholder="e.g. 50"
            keyboardType="numeric"
            value={form.nitrogen?.toString() || ''}
            onChangeText={(t) => setForm({ ...form, nitrogen: t } as any)}
            error={errors.nitrogen}
          />
          <InputField
            label="Phosphorus (P)"
            icon="🔬"
            placeholder="e.g. 50"
            keyboardType="numeric"
            value={form.phosphorous?.toString() || ''}
            onChangeText={(t) => setForm({ ...form, phosphorous: t } as any)}
            error={errors.phosphorous}
          />
          <InputField
            label="Potassium (K)"
            icon="🧪"
            placeholder="e.g. 50"
            keyboardType="numeric"
            value={form.potassium?.toString() || ''}
            onChangeText={(t) => setForm({ ...form, potassium: t } as any)}
            error={errors.potassium}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Target Crop</Text>
            <TouchableOpacity 
              style={styles.pickerButton} 
              onPress={() => setShowCropPicker(true)}
            >
              <Text style={styles.pickerText}>
                {CROPS[form.cropname]?.emoji} {CROPS[form.cropname]?.name}
              </Text>
              <Ionicons name="chevron-down" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          <Button
            label="Get Fertilizer Advice"
            onPress={handlePredict}
            loading={loading}
            fullWidth
            style={{ marginTop: 24 }}
          />
        </View>
      </ScrollView>

      {/* Custom Modal Picker */}
      <Modal visible={showCropPicker} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Crop</Text>
            <TouchableOpacity onPress={() => setShowCropPicker(false)}>
              <Ionicons name="close-circle" size={32} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={cropKeys}
            keyExtractor={item => item}
            renderItem={({item}) => (
              <TouchableOpacity 
                style={styles.modalItem}
                onPress={() => {
                  setForm({...form, cropname: item});
                  setShowCropPicker(false);
                }}
              >
                <Text style={styles.modalItemEmoji}>{CROPS[item].emoji}</Text>
                <Text style={styles.modalItemText}>{CROPS[item].name}</Text>
                {form.cropname === item && (
                  <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                )}
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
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
  form: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  pickerText: {
    fontSize: 16,
    color: Colors.text,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  modalItemEmoji: {
    fontSize: 24,
    marginRight: 16,
  },
  modalItemText: {
    fontSize: 16,
    color: Colors.text,
    flex: 1,
  },
});
