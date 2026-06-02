import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';

interface TravelListItemProps {
  title: string;
  dateRange: string;
  placeName?: string;
  clipCount?: number;
  onPress?: () => void;
  style?: ViewStyle;
}

export function TravelListItem({
  title,
  dateRange,
  placeName,
  clipCount,
  onPress,
  style,
}: TravelListItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
        style,
      ]}
      onPress={onPress}
    >
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.dateRange}>{dateRange}</Text>
        {placeName && (
          <Text style={styles.place} numberOfLines={1}>
            {placeName}
          </Text>
        )}
      </View>
      {clipCount != null && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{clipCount}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.base,
    height: 80,
  },
  pressed: {
    backgroundColor: colors.grayGreen[50],
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.bodyLarge,
    color: colors.textPrimary,
  },
  dateRange: {
    ...typography.bodySmall,
    color: colors.textTertiary,
  },
  place: {
    ...typography.bodySmall,
    color: colors.grayGreen[400],
  },
  badge: {
    backgroundColor: colors.green[50],
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 28,
    alignItems: 'center',
  },
  badgeText: {
    ...typography.bodySmall,
    color: colors.green[600],
  },
});
