import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Video, ResizeMode } from 'expo-av';
import { Header } from '@/components/ui/Header';
import { VideoListItem } from '@/components/ui/VideoListItem';
import { Button } from '@/components/ui/Button';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { radius } from '@/design/radius';
import { fetchTrip, fetchTripVideos } from '@/lib/api/trips';
import type { Trip, VideoMedia } from '@/types';

function formatDateRange(start: string, end: string): string {
  return `${start.replace(/-/g, '.')} - ${end.replace(/-/g, '.')}`;
}

function formatDate(iso: string): string {
  return iso.slice(0, 10).replace(/-/g, '.');
}

export default function TripDetailScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [videos, setVideos] = useState<VideoMedia[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!tripId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [tripData, videosData] = await Promise.all([
        fetchTrip(tripId),
        fetchTripVideos(tripId),
      ]);
      setTrip(tripData);
      setVideos(videosData);
      if (videosData.length > 0) {
        setSelectedVideoId(videosData[0].id);
      }
    } catch {
      setError('여행 정보를 불러올 수 없습니다');
    } finally {
      setIsLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedVideo = videos.find((v) => v.id === selectedVideoId);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Header
          right={
            <Pressable onPress={() => router.push('/trips')}>
              <Ionicons name="albums-outline" size={24} color={colors.green[600]} />
            </Pressable>
          }
        />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.green[500]} />
        </View>
      </View>
    );
  }

  if (error || !trip) {
    return (
      <View style={styles.container}>
        <Header
          right={
            <Pressable onPress={() => router.push('/trips')}>
              <Ionicons name="albums-outline" size={24} color={colors.green[600]} />
            </Pressable>
          }
        />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error ?? '여행을 찾을 수 없습니다'}</Text>
          <Button title="뒤로 가기" onPress={() => router.back()} variant="secondary" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <Header
        right={
          <Pressable onPress={() => router.push('/trips')}>
            <Ionicons name="albums-outline" size={24} color={colors.green[600]} />
          </Pressable>
        }
      />

      {/* Trip info with back arrow — Figma: SelectedTravel section */}
      <View style={styles.tripInfoRow}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={colors.grayGreen[700]} />
        </Pressable>
        <View style={styles.tripTextGroup}>
          <Text style={styles.tripTitle} numberOfLines={1}>
            {trip.title}
          </Text>
          <Text style={styles.tripDate}>
            {formatDateRange(trip.startDate, trip.endDate)}
          </Text>
        </View>
      </View>

      {/* Video player area — Figma: VideoContainer */}
      <View style={styles.videoContainer}>
        <View style={styles.videoFrame}>
          {selectedVideo ? (
            <View style={styles.videoPlaceholder}>
              <Ionicons name="play-circle-outline" size={48} color={colors.grayGreen[300]} />
            </View>
          ) : (
            <View style={styles.videoPlaceholder}>
              <Ionicons name="videocam-outline" size={48} color={colors.grayGreen[300]} />
            </View>
          )}
        </View>
      </View>

      {/* Video list — Figma: VideoThumbnailContainer */}
      {videos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>아직 촬영한 영상이 없어요</Text>
          <Button
            title="영상 촬영"
            onPress={() => router.push(`/trips/${tripId}/camera`)}
          />
        </View>
      ) : (
        <FlatList
          data={videos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <VideoListItem
              placeName={item.placeId ?? undefined}
              capturedAt={formatDate(item.capturedAt)}
              duration={`${(item.durationMs / 1000).toFixed(1)}초`}
              status={item.id === selectedVideoId ? 'selected' : 'idle'}
              onPress={() => setSelectedVideoId(item.id)}
            />
          )}
          style={styles.videoList}
          contentContainerStyle={styles.videoListContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Bottom actions */}
      <View style={styles.actions}>
        <Button
          title="영상 촬영"
          onPress={() => router.push(`/trips/${tripId}/camera`)}
        />
        <Button
          title="릴 만들기"
          variant="secondary"
          onPress={() => router.push(`/trips/${tripId}/reel`)}
          disabled={videos.length === 0}
        />
      </View>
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
  errorText: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
    textAlign: 'center',
  },

  // Trip info row — Figma: SelectedTravel
  tripInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 20,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
  },
  backButton: {
    paddingTop: 2,
  },
  tripTextGroup: {
    flex: 1,
    gap: 8,
  },
  tripTitle: {
    ...typography.headingMediumBold,
    color: colors.green[800],
  },
  tripDate: {
    ...typography.bodyMedium,
    color: colors.grayGreen[500],
  },

  // Video player — Figma: VideoContainer
  videoContainer: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.lg,
  },
  videoFrame: {
    width: '100%',
    height: 200,
    borderRadius: radius.xl,
    backgroundColor: colors.grayGreen[100],
    overflow: 'hidden',
  },
  videoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Video list — Figma: VideoThumbnailContainer
  videoList: {
    flex: 1,
    marginTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.grayGreen[200],
  },
  videoListContent: {
    paddingVertical: spacing.xl,
  },

  // Empty state
  emptyContainer: {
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

  // Bottom actions
  actions: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
});
