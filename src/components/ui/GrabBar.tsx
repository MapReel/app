import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '@/design/colors';
import { radius } from '@/design/radius';

interface GrabBarProps {
  style?: ViewStyle;
}

export function GrabBar({ style }: GrabBarProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.bar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  bar: {
    width: 125,
    height: 7,
    borderRadius: radius['2xl'],
    backgroundColor: colors.green[200],
  },
});
