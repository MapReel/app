import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';

interface PlaceListItemProps {
  name: string;
  address: string;
  type?: string;
  rating?: number;
  onPress?: () => void;
  style?: ViewStyle;
}

export function PlaceListItem({
  name,
  address,
  onPress,
  style,
}: PlaceListItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
        style,
      ]}
      onPress={onPress}
    >
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.address} numberOfLines={1}>
        {address}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: colors.grayGreen[300],
    gap: 10,
  },
  pressed: {
    opacity: 0.7,
  },
  name: {
    ...typography.bodyLarge,
    color: colors.grayGreen[700],
  },
  address: {
    ...typography.bodySmall,
    color: colors.grayGreen[500],
  },
});
