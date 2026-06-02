import React, { useCallback, useRef, useState } from 'react';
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
import { SearchBar } from '@/components/ui/SearchBar';
import { PlaceListItem } from '@/components/ui/PlaceListItem';
import { searchPlaces } from '@/lib/api/places';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import type { PlaceSearchResult } from '@/types';

export default function PlaceSearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const currentRequestRef = useRef(0);

  const handleSearch = useCallback(async () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    const requestId = ++currentRequestRef.current;
    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const data = await searchPlaces(trimmed);
      if (requestId !== currentRequestRef.current) return;
      setResults(data);
    } catch (err: unknown) {
      if (requestId !== currentRequestRef.current) return;
      const message =
        err instanceof Error ? err.message : '검색에 실패했습니다.';
      setError(message);
      setResults([]);
    } finally {
      if (requestId === currentRequestRef.current) {
        setLoading(false);
      }
    }
  }, [query]);

  const handlePlacePress = useCallback(
    (place: PlaceSearchResult) => {
      router.push({
        pathname: '/places/[placeId]',
        params: {
          placeId: place.placeId,
          name: place.displayName,
          address: place.formattedAddress,
          lat: String(place.latitude),
          lng: String(place.longitude),
          rating: place.rating != null ? String(place.rating) : '',
          googleMapsUri: place.googleMapsUri ?? '',
        },
      });
    },
    [router],
  );

  return (
    <View style={styles.container}>
      <Header
        title="장소 검색"
        left={
          <Pressable onPress={() => router.back()}>
            <Ionicons
              name="chevron-back"
              size={24}
              color={colors.textPrimary}
            />
          </Pressable>
        }
      />
      <SearchBar
        value={query}
        onChangeText={setQuery}
        onSubmit={handleSearch}
        onSearchPress={handleSearch}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.green[600]} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={handleSearch} style={styles.retryButton}>
            <Text style={styles.retryText}>다시 시도</Text>
          </Pressable>
        </View>
      ) : searched && results.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>검색 결과가 없어요</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.placeId}
          renderItem={({ item }) => (
            <PlaceListItem
              name={item.displayName}
              address={item.formattedAddress}
              rating={item.rating ?? undefined}
              onPress={() => handlePlacePress(item)}
            />
          )}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.base,
  },
  emptyText: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
  },
  errorText: {
    ...typography.bodyMedium,
    color: colors.error,
  },
  retryButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  retryText: {
    ...typography.bodyMediumBold,
    color: colors.green[600],
  },
});
