import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { TravelListItem } from '@/components/ui/TravelListItem';
import { Button } from '@/components/ui/Button';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { fetchTrips } from '@/lib/api/trips';
import type { Trip } from '@/types';

function formatDateRange(start: string, end: string): string {
  return `${start.replace(/-/g, '.')} - ${end.replace(/-/g, '.')}`;
}

export default function TripsListScreen() {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTrips = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchTrips();
      setTrips(data);
    } catch {
      setError('여행 목록을 불러올 수 없습니다');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  return (
    <View style={styles.container}>
      <Header
        title="여행 목록"
        left={
          <Pressable onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.green[600]} />
          </Pressable>
        }
        right={null}
      />

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.green[500]} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="다시 시도" onPress={loadTrips} variant="secondary" />
        </View>
      ) : trips.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>아직 여행이 없어요</Text>
          <Button
            title="새 여행 만들기"
            onPress={() => router.push('/trips/new')}
          />
        </View>
      ) : (
        <FlatList
          data={trips}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TravelListItem
              title={item.title}
              dateRange={formatDateRange(item.startDate, item.endDate)}
              placeName={
                item.placeSnapshot
                  ? (item.placeSnapshot as any).displayName
                  : undefined
              }
              onPress={() => router.push(`/trips/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {trips.length > 0 && (
        <View style={styles.footer}>
          <Button
            title="새 여행 만들기"
            onPress={() => router.push('/trips/new')}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.grayGreen[50],
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.base,
    paddingHorizontal: spacing.base,
  },
  emptyText: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
  },
  errorText: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  list: {
    paddingBottom: 100,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
    backgroundColor: colors.grayGreen[50],
  },
});
