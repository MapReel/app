import { apiClient } from './client';

interface ProfileResponse {
  id: string;
  displayName: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function upsertProfile(displayName: string | null): Promise<ProfileResponse> {
  return apiClient.post<ProfileResponse>('/auth/profile', { displayName });
}

export async function getMe(): Promise<ProfileResponse> {
  return apiClient.get<ProfileResponse>('/auth/me');
}
