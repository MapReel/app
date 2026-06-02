/** Trip as returned from the API */
export interface Trip {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  placeId?: string | null;
  placeSnapshot?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

/** Place search result from the API */
export interface PlaceSearchResult {
  placeId: string;
  displayName: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  primaryType?: string | null;
  rating?: number | null;
  googleMapsUri?: string | null;
}

/** Video metadata as returned from the API */
export interface VideoMedia {
  id: string;
  tripId: string;
  capturedAt: string;
  durationMs: number;
  latitude?: number | null;
  longitude?: number | null;
  placeId?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

/** Trip reel metadata as returned from the API */
export interface TripReel {
  id: string;
  tripId: string;
  sourceVideoMediaIds: string[];
  generatedAt: string;
  durationMs?: number | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

/** Local media asset stored in SQLite */
export interface LocalMediaAsset {
  mediaId: string;
  tripId: string;
  localUri: string;
  assetId?: string | null;
  mediaType: 'clip' | 'reel';
  durationMs?: number | null;
  width?: number | null;
  height?: number | null;
  fileSize?: number | null;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}
