/**
 * Shared types used across client and server.
 * Extend these as the application grows.
 */

/** API response envelope for consistent handling */
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: ApiError;
  meta?: ApiMeta;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiMeta {
  requestId?: string;
  timestamp?: string;
}

/** Pagination params for list endpoints */
export interface PaginationParams {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total?: number;
  hasMore?: boolean;
  nextCursor?: string;
}
