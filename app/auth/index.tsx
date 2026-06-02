import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { radius } from '@/design/radius';
import { useAuth } from '@/providers/AuthProvider';

export default function AuthScreen() {
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signIn();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '로그인에 실패했습니다.';
      Alert.alert('로그인 오류', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Map Reel</Text>
        <Text style={styles.subtitle}>여행의 순간을 기록하세요</Text>
      </View>
      <Pressable
        style={({ pressed }) => [
          styles.googleButton,
          pressed && !loading && styles.pressed,
          loading && styles.disabled,
        ]}
        onPress={handleGoogleSignIn}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.grayGreen[50]} size="small" />
        ) : (
          <>
            <Ionicons name="logo-google" size={20} color={colors.grayGreen[50]} />
            <Text style={styles.googleButtonText}>Google로 로그인</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.base,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing['4xl'],
    gap: spacing.sm,
  },
  title: {
    ...typography.headingLarge,
    color: colors.green[900],
  },
  subtitle: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.green[600],
    borderRadius: radius.xl,
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  googleButtonText: {
    ...typography.bodyMediumBold,
    color: colors.grayGreen[50],
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
});
