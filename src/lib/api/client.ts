import Constants from 'expo-constants';

const API_BASE_URL =
  Constants.expoConfig?.extra?.EXPO_PUBLIC_API_BASE_URL ??
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  'http://127.0.0.1:8000/api/v1';

const REQUEST_TIMEOUT_MS = 10_000;
const TOKEN_TIMEOUT_MS = 3_000;

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  token?: string;
}

class ApiClient {
  private baseUrl: string;
  private tokenGetter: (() => Promise<string | null>) | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setTokenGetter(fn: (() => Promise<string | null>) | null): void {
    this.tokenGetter = fn;
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, token, ...init } = options;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string>),
    };

    let effectiveToken: string | null = token ?? null;
    if (!effectiveToken && this.tokenGetter) {
      try {
        const tokenPromise = this.tokenGetter();
        const timeoutPromise = new Promise<null>((resolve) =>
          setTimeout(() => resolve(null), TOKEN_TIMEOUT_MS),
        );
        effectiveToken = await Promise.race([tokenPromise, timeoutPromise]);
      } catch {
        // Token retrieval failed (e.g. stale session) — proceed without token
        effectiveToken = null;
      }
    }
    if (effectiveToken) {
      headers['Authorization'] = `Bearer ${effectiveToken}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      if (err instanceof Error && err.name === 'AbortError') {
        throw new ApiError(0, 'TIMEOUT', '서버 응답 시간 초과 (백엔드가 실행 중인지 확인하세요)');
      }
      throw new ApiError(0, 'NETWORK_ERROR', '네트워크 연결 실패 (백엔드가 실행 중인지 확인하세요)');
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: { message: 'Request failed' } }));
      throw new ApiError(response.status, error?.error?.code ?? 'UNKNOWN', error?.error?.message ?? 'Request failed');
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  get<T>(path: string, token?: string): Promise<T> {
    return this.request<T>(path, { method: 'GET', token });
  }

  post<T>(path: string, body: unknown, token?: string): Promise<T> {
    return this.request<T>(path, { method: 'POST', body, token });
  }

  patch<T>(path: string, body: unknown, token?: string): Promise<T> {
    return this.request<T>(path, { method: 'PATCH', body, token });
  }

  delete(path: string, token?: string): Promise<void> {
    return this.request<void>(path, { method: 'DELETE', token });
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
