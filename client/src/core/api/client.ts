/**
 * API client for frontend.
 * Centralized fetch wrapper with base URL and response handling.
 */

import type { ApiResponse } from 'shared';

const BASE = '/api';

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<ApiResponse<T>> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    return {
      error: body.error ?? {
        code: 'HTTP_ERROR',
        message: res.statusText || `Request failed: ${res.status}`,
      },
    };
  }

  return body as ApiResponse<T>;
}

export const api = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, init),
  post: <T>(path: string, data: unknown, init?: RequestInit) =>
    request<T>(path, {
      method: 'POST',
      body: JSON.stringify(data),
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    }),
};
