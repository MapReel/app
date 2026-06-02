import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Header } from '@/components/ui/Header';
import { Button } from '@/components/ui/Button';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { radius } from '@/design/radius';
import { useAuth } from '@/providers/AuthProvider';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const displayName =
    user?.user_metadata?.full_name ??
    user?.user_metadata?.name ??
    null;
  const email = user?.email ?? null;

  const handleSignOut = async () => {
    setLoggingOut(true);
    try {
      await signOut();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '로그아웃에 실패했습니다.';
      Alert.alert('오류', message);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="설정" right={null} />
      <View style={styles.content}>
        {user && (
          <View style={styles.profileSection}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(displayName ?? email ?? '?')[0].toUpperCase()}
              </Text>
            </View>
            {displayName && (
              <Text style={styles.displayName}>{displayName}</Text>
            )}
            {email && (
              <Text style={styles.email}>{email}</Text>
            )}
          </View>
        )}
        <Button
          title="로그아웃"
          variant="secondary"
          onPress={handleSignOut}
          loading={loggingOut}
          style={styles.logoutButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.base,
    paddingTop: spacing['2xl'],
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
    gap: spacing.sm,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.green[600],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: {
    ...typography.headingLarge,
    color: colors.grayGreen[50],
  },
  displayName: {
    ...typography.headingSmall,
    color: colors.textPrimary,
  },
  email: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
  },
  logoutButton: {
    marginTop: spacing.base,
  },
});
