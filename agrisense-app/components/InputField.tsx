import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

interface InputFieldProps extends TextInputProps {
  label: string;
  icon?: string;
  helper?: string;
  error?: string;
  autoFilled?: boolean;
}

export default function InputField({
  label,
  icon,
  helper,
  error,
  autoFilled,
  style,
  ...props
}: InputFieldProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      
      <View
        style={[
          styles.inputContainer,
          error ? styles.errorContainer : null,
          autoFilled && styles.autoFilledContainer,
        ]}
      >
        {icon && (
          <Text style={styles.icon}>{icon}</Text>
        )}
        
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={Colors.textMuted}
          keyboardType="numeric"
          {...props}
        />
        
        {autoFilled && (
          <View style={styles.autoFilledBadge}>
            <Ionicons name="lock-closed" size={12} color={Colors.primary} />
            <Text style={styles.autoFilledText}>Auto</Text>
          </View>
        )}
      </View>
      
      {(error || helper) && (
        <Text style={[styles.helper, error ? styles.errorText : null]}>
          {error || helper}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  focusedContainer: {
    borderColor: Colors.primaryLight,
    shadowColor: Colors.primaryLight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  errorContainer: {
    borderColor: Colors.error,
  },
  autoFilledContainer: {
    backgroundColor: 'rgba(45, 134, 83, 0.05)',
    borderColor: Colors.primaryLight,
  },
  icon: {
    fontSize: 20,
    marginRight: 12,
  },
  input: {
    flex: 1,
    minHeight: 40,
    width: '100%',
    fontSize: 16,
    color: Colors.text,
    outlineWidth: 0,
    zIndex: 10,
  },
  helper: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 6,
    marginLeft: 4,
  },
  errorText: {
    color: Colors.error,
  },
  autoFilledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(45, 134, 83, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  autoFilledText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
});
