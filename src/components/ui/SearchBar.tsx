import React from 'react';
import { Pressable, StyleSheet, TextInput, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onSearchPress?: () => void;
  style?: ViewStyle;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = '장소를 검색하세요',
  onSubmit,
  onSearchPress,
  style,
}: SearchBarProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.inputPill}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.grayGreen[300]}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          returnKeyType="search"
        />
      </View>
      <Pressable
        style={styles.searchButton}
        onPress={onSearchPress ?? onSubmit}
      >
        <Ionicons name="search" size={24} color={colors.white} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 16,
  },
  inputPill: {
    flex: 1,
    backgroundColor: colors.grayGreen[50],
    borderWidth: 1,
    borderColor: colors.green[500],
    borderRadius: 100,
    paddingHorizontal: 33,
    paddingVertical: 20,
    justifyContent: 'center',
  },
  input: {
    ...typography.bodyMedium,
    color: colors.textPrimary,
    padding: 0,
  },
  searchButton: {
    width: 56,
    height: 56,
    borderRadius: 100,
    backgroundColor: colors.green[400],
    borderWidth: 1,
    borderColor: colors.green[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
