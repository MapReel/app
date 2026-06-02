import type { VideoMedia } from '@/types';
import { createVideoMetadata } from '@/lib/api/trips';
import { insertLocalMediaAsset } from '@/lib/local-db/mediaAssets';

export interface AddCapturedVideoInput {
  tripId: string;
  localUri: string | null;
  durationMs: number;
  capturedAt: string;
  latitude?: number;
  longitude?: number;
  placeId?: string;
}

export interface AddCapturedVideoResult {
  videoMedia: VideoMedia;
  localAssetSaved: boolean;
}

/**
 * Orchestrates saving a captured video:
 * 1. Creates metadata on the backend (throws on failure)
 * 2. Saves local file reference to SQLite (logs failure, doesn't throw)
 */
export async function addCapturedVideoToTrip(
  input: AddCapturedVideoInput,
): Promise<AddCapturedVideoResult> {
  // 1. Create backend metadata — failure is fatal
  const videoMedia = await createVideoMetadata(input.tripId, {
    capturedAt: input.capturedAt,
    durationMs: input.durationMs,
    latitude: input.latitude,
    longitude: input.longitude,
    placeId: input.placeId,
  });

  // 2. Save local reference to SQLite — failure is non-blocking
  let localAssetSaved = false;
  if (input.localUri) {
    try {
      const now = new Date().toISOString();
      await insertLocalMediaAsset({
        mediaId: videoMedia.id,
        tripId: input.tripId,
        localUri: input.localUri,
        assetId: null,
        mediaType: 'clip',
        durationMs: input.durationMs,
        width: null,
        height: null,
        fileSize: null,
        isAvailable: true,
        createdAt: now,
        updatedAt: now,
      });
      localAssetSaved = true;
    } catch (e) {
      if (__DEV__) console.warn('Local media asset save failed:', e);
    }
  }

  return { videoMedia, localAssetSaved };
}
