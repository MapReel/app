import { apiClient } from './client';
import type { Trip, VideoMedia } from '@/types';

export async function fetchTrips(): Promise<Trip[]> {
  return apiClient.get<Trip[]>('/trips/');
}

export async function fetchTrip(tripId: string): Promise<Trip> {
  return apiClient.get<Trip>(`/trips/${tripId}`);
}

export async function createTrip(body: {
  title: string;
  startDate: string;
  endDate: string;
  placeId?: string;
  placeSnapshot?: Record<string, unknown>;
}): Promise<Trip> {
  return apiClient.post<Trip>('/trips/', body);
}

export async function updateTrip(
  tripId: string,
  body: {
    title?: string;
    startDate?: string;
    endDate?: string;
    placeId?: string;
    placeSnapshot?: Record<string, unknown>;
  },
): Promise<Trip> {
  return apiClient.patch<Trip>(`/trips/${tripId}`, body);
}

export async function deleteTrip(tripId: string): Promise<void> {
  return apiClient.delete(`/trips/${tripId}`);
}

export async function fetchTripVideos(tripId: string): Promise<VideoMedia[]> {
  return apiClient.get<VideoMedia[]>(`/trips/${tripId}/videos`);
}

export async function createVideoMetadata(
  tripId: string,
  body: {
    capturedAt: string;
    durationMs: number;
    latitude?: number;
    longitude?: number;
    placeId?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<VideoMedia> {
  return apiClient.post<VideoMedia>(`/trips/${tripId}/videos`, body);
}
