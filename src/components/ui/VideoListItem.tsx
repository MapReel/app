import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { radius } from '@/design/radius';

type VideoListItemStatus = 'idle' | 'selected';

interface VideoListItemProps {
  placeName?: string;
  address?: string;
  capturedAt?: string;
  thumbnailUri?: string;
  duration?: string;
  status?: VideoListItemStatus;
  onPress?: () => void;
  style?: ViewStyle;
}

export function VideoListItem({
  placeName,
  address,
  capturedAt,
  thumbnailUri,
  duration,
  status = 'idle',
  onPress,
  style,
}: VideoListItemProps) {
  const isSelected = status === 'selected';

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        isSelected && styles.selected,
        pressed && styles.pressed,
        style,
      ]}
      onPress={onPress}
    >
      <View style={styles.thumbnail}>
        {thumbnailUri ? (
          <Image source={{ uri: thumbnailUri }} style={styles.thumbnailImage} />
        ) : (
          <View style={styles.thumbnailPlaceholder}>
            <Ionicons name="videocam-outline" size={24} color={colors.grayGreen[300]} />
          </View>
        )}
      </View>
      <View style={styles.info}>
        {placeName ? (
          <Text style={styles.placeName} numberOfLines={1}>{placeName}</Text>
        ) : duration ? (
          <Text style={styles.placeName}>{duration}</Text>
        ) : null}
        {address && (
          <Text style={styles.address} numberOfLines={1}>{address}</Text>
        )}
        {capturedAt && <Text style={styles.capturedAt}>{capturedAt}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.base,
    height: 101,
    gap: 10,
  },
  selected: {
    backgroundColor: 'rgba(102, 173, 119, 0.15)',
  },
  pressed: {
    opacity: 0.85,
  },
  thumbnail: {
    width: 117,
    height: 69,
    borderRadius: radius.xl,
    overflow: 'hidden',
    flexShrink: 0,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.grayGreen[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 10,
    justifyContent: 'center',
  },
  placeName: {
    ...typography.bodyLarge,
    color: colors.grayGreen[700],
  },
  address: {
    ...typography.bodySmall,
    color: colors.grayGreen[500],
  },
  capturedAt: {
    ...typography.bodySmall,
    color: colors.grayGreen[500],
  },
});
