import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';

interface HeaderProps {
  title?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  style?: ViewStyle;
  transparent?: boolean;
}

export function Header({ title = 'Map-Reel', left, right, style, transparent = false }: HeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        transparent && styles.transparent,
        { paddingTop: insets.top + 20 },
        style,
      ]}
    >
      <View style={styles.content}>
        <View style={styles.slot}>
          {left}
        </View>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.slot}>
          {right === undefined ? (
            <Ionicons name="albums-outline" size={24} color={colors.green[600]} />
          ) : right}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.green[50],
    borderBottomWidth: 1,
    borderBottomColor: colors.green[600],
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  transparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  slot: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.headingLarge,
    color: colors.green[600],
  },
});
