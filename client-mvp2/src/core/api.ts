/**
 * API client for MVP2. Same backend.
 * On 401, invokes sessionInvalidator so app redirects to login.
 */

const BASE = '/api';

let sessionInvalidator: (() => void) | null = null;

export function setSessionInvalidator(cb: () => void) {
  sessionInvalidator = cb;
}

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('circuit-leagues-token');
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

async function request<T>(path: string, init?: RequestInit): Promise<{ data?: T; error?: { code?: string; message?: string } }> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...getAuthHeaders(), ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && sessionInvalidator) {
      sessionInvalidator();
    }
    return { error: body.error ?? { code: 'HTTP_ERROR', message: res.statusText } };
  }
  return body as { data?: T };
}

async function uploadRequest<T>(
  path: string,
  formData: FormData
): Promise<{ data?: T; error?: { code?: string; message?: string } }> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    body: formData,
    headers: getAuthHeaders(),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && sessionInvalidator) {
      sessionInvalidator();
    }
    return { error: body.error ?? { code: 'HTTP_ERROR', message: res.statusText } };
  }
  return body as { data?: T };
}

export const api = {
  get: <T>(path: string, init?: RequestInit) => request<T>(path, init),
  post: <T>(path: string, data: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(data), ...init }),
  put: <T>(path: string, data: unknown, init?: RequestInit) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(data), ...init }),
  upload: <T>(path: string, formData: FormData) => uploadRequest<T>(path, formData),
};
