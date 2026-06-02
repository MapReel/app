import React, { useEffect } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { radius } from '@/design/radius';
import { shadows } from '@/design/shadows';

interface ToastProps {
  message: string;
  visible: boolean;
  onDismiss: () => void;
  duration?: number;
}

export function Toast({ message, visible, onDismiss, duration = 5000 }: ToastProps) {
  const insets = useSafeAreaInsets();
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start(() => onDismiss());
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible, duration, onDismiss, opacity]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { bottom: insets.bottom + 80, opacity },
      ]}
    >
      <View style={styles.content}>
        <Text style={styles.message}>{message}</Text>
        <View style={styles.actionRow}>
          <Pressable onPress={onDismiss} style={styles.action}>
            <Text style={styles.actionText}>확인</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.base,
    right: spacing.base,
    ...shadows.md,
  },
  content: {
    flexDirection: 'column',
    backgroundColor: colors.grayGreen[50],
    borderRadius: radius.xl,
    paddingVertical: 40,
    paddingHorizontal: spacing.base,
    gap: 20,
  },
  message: {
    ...typography.bodyLarge,
    color: colors.grayGreen[900],
  },
  actionRow: {
    alignItems: 'flex-end',
  },
  action: {
    borderWidth: 1,
    borderColor: colors.green[500],
    borderRadius: radius['2xl'],
    paddingHorizontal: spacing.base,
    paddingVertical: 6,
  },
  actionText: {
    ...typography.bodyMedium,
    color: colors.green[500],
  },
});
