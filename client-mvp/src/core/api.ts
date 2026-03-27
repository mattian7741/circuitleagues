/**
 * API client for MVP frontend. Same backend.
 */

const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<{ data?: T; error?: { code?: string; message?: string } }> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { error: body.error ?? { code: 'HTTP_ERROR', message: res.statusText } };
  }
  return body as { data?: T };
}

export const api = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, init),
  post: <T>(path: string, data: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(data), ...init, headers: { 'Content-Type': 'application/json', ...init?.headers } }),
};
