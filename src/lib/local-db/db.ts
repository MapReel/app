import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export async function getLocalDb(): Promise<SQLite.SQLiteDatabase> {
  if (_db) return _db;
  _db = await SQLite.openDatabaseAsync('mapreel.db');
  await _db.execAsync(`
    CREATE TABLE IF NOT EXISTS local_media_assets (
      media_id TEXT PRIMARY KEY NOT NULL,
      trip_id TEXT NOT NULL,
      local_uri TEXT NOT NULL,
      asset_id TEXT,
      media_type TEXT NOT NULL,
      duration_ms INTEGER,
      width INTEGER,
      height INTEGER,
      file_size INTEGER,
      is_available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS local_reel_assets (
      reel_id TEXT PRIMARY KEY NOT NULL,
      trip_id TEXT NOT NULL,
      local_uri TEXT NOT NULL,
      asset_id TEXT,
      duration_ms INTEGER,
      source_media_ids_json TEXT NOT NULL,
      is_available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  return _db;
}
