import React from 'react';
import { StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { radius } from '@/design/radius';
import { spacing } from '@/design/spacing';

type InputFieldType = 'default' | 'duration';

interface InputFieldProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  type?: InputFieldType;
  error?: string;
  style?: ViewStyle;
}

export function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  type = 'default',
  error,
  style,
}: InputFieldProps) {
  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputContainer, error && styles.inputError]}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.grayGreen[300]}
          value={value}
          onChangeText={onChangeText}
          keyboardType={type === 'duration' ? 'default' : 'default'}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  inputContainer: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.base,
    justifyContent: 'center',
  },
  inputError: {
    borderColor: colors.error,
  },
  input: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    padding: 0,
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.error,
  },
});
