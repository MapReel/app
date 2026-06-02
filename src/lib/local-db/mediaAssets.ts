import type { LocalMediaAsset } from '@/types';
import { getLocalDb } from './db';

export async function insertLocalMediaAsset(asset: LocalMediaAsset): Promise<void> {
  const db = await getLocalDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO local_media_assets
      (media_id, trip_id, local_uri, asset_id, media_type, duration_ms, width, height, file_size, is_available, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    asset.mediaId,
    asset.tripId,
    asset.localUri,
    asset.assetId ?? null,
    asset.mediaType,
    asset.durationMs ?? null,
    asset.width ?? null,
    asset.height ?? null,
    asset.fileSize ?? null,
    asset.isAvailable ? 1 : 0,
    asset.createdAt,
    asset.updatedAt,
  );
}

export async function getLocalMediaByTrip(tripId: string): Promise<LocalMediaAsset[]> {
  const db = await getLocalDb();
  const rows = await db.getAllAsync<{
    media_id: string;
    trip_id: string;
    local_uri: string;
    asset_id: string | null;
    media_type: string;
    duration_ms: number | null;
    width: number | null;
    height: number | null;
    file_size: number | null;
    is_available: number;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM local_media_assets WHERE trip_id = ? AND is_available = 1', tripId);

  return rows.map(mapRowToAsset);
}

export async function getLocalMediaByMediaId(
  mediaId: string,
): Promise<LocalMediaAsset | null> {
  const db = await getLocalDb();
  const row = await db.getFirstAsync<{
    media_id: string;
    trip_id: string;
    local_uri: string;
    asset_id: string | null;
    media_type: string;
    duration_ms: number | null;
    width: number | null;
    height: number | null;
    file_size: number | null;
    is_available: number;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM local_media_assets WHERE media_id = ?', mediaId);

  return row ? mapRowToAsset(row) : null;
}

export async function markAssetUnavailable(mediaId: string): Promise<void> {
  const db = await getLocalDb();
  const now = new Date().toISOString();
  await db.runAsync(
    'UPDATE local_media_assets SET is_available = 0, updated_at = ? WHERE media_id = ?',
    now,
    mediaId,
  );
}

function mapRowToAsset(row: {
  media_id: string;
  trip_id: string;
  local_uri: string;
  asset_id: string | null;
  media_type: string;
  duration_ms: number | null;
  width: number | null;
  height: number | null;
  file_size: number | null;
  is_available: number;
  created_at: string;
  updated_at: string;
}): LocalMediaAsset {
  return {
    mediaId: row.media_id,
    tripId: row.trip_id,
    localUri: row.local_uri,
    assetId: row.asset_id,
    mediaType: row.media_type as 'clip' | 'reel',
    durationMs: row.duration_ms,
    width: row.width,
    height: row.height,
    fileSize: row.file_size,
    isAvailable: row.is_available === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
