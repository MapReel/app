import { getLocalDb } from './db';

export interface LocalReelAsset {
  reelId: string;
  tripId: string;
  localUri: string;
  assetId?: string | null;
  durationMs?: number | null;
  sourceMediaIds: string[];
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export async function insertLocalReelAsset(_asset: LocalReelAsset): Promise<void> {
  // Stub — will be implemented alongside MediaComposer
  const db = await getLocalDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO local_reel_assets
      (reel_id, trip_id, local_uri, asset_id, duration_ms, source_media_ids_json, is_available, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    _asset.reelId,
    _asset.tripId,
    _asset.localUri,
    _asset.assetId ?? null,
    _asset.durationMs ?? null,
    JSON.stringify(_asset.sourceMediaIds),
    _asset.isAvailable ? 1 : 0,
    _asset.createdAt,
    _asset.updatedAt,
  );
}

export async function getLocalReelsByTrip(tripId: string): Promise<LocalReelAsset[]> {
  const db = await getLocalDb();
  const rows = await db.getAllAsync<{
    reel_id: string;
    trip_id: string;
    local_uri: string;
    asset_id: string | null;
    duration_ms: number | null;
    source_media_ids_json: string;
    is_available: number;
    created_at: string;
    updated_at: string;
  }>('SELECT * FROM local_reel_assets WHERE trip_id = ? AND is_available = 1', tripId);

  return rows.map((row) => ({
    reelId: row.reel_id,
    tripId: row.trip_id,
    localUri: row.local_uri,
    assetId: row.asset_id,
    durationMs: row.duration_ms,
    sourceMediaIds: JSON.parse(row.source_media_ids_json) as string[],
    isAvailable: row.is_available === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}
