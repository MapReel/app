import { apiClient } from './client';
import type { PlaceSearchResult } from '@/types';

interface PlaceSearchResponse {
  results: PlaceSearchResult[];
}

export async function searchPlaces(
  query: string,
  lat?: number,
  lng?: number,
): Promise<PlaceSearchResult[]> {
  const params = new URLSearchParams({ query });
  if (lat != null) params.append('lat', String(lat));
  if (lng != null) params.append('lng', String(lng));

  const data = await apiClient.get<PlaceSearchResponse>(
    `/places/search?${params.toString()}`,
  );
  return data.results;
}

export async function getPlaceDetail(
  placeId: string,
): Promise<PlaceSearchResult> {
  return apiClient.get<PlaceSearchResult>(`/places/${placeId}`);
}
