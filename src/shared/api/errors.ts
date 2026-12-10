import { isAxiosError } from 'axios';
import type { FieldErrorData } from './types';

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;
  readonly field: string | undefined;

  constructor(message: string, status = 200, data: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.field = (data as FieldErrorData | null)?.ErrorField ?? undefined;
  }
}

function messageFrom(body: unknown): string {
  if (typeof body === 'string') return body.length < 300 ? body : '';
  if (!body || typeof body !== 'object') return '';
  const value = body as Record<string, unknown>;
  const text = value.message ?? value.Message ?? value.ErrorMessage ?? value.error;
  return typeof text === 'string' ? text : '';
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (isAxiosError(error)) {
    const body = error.response?.data;
    const data =
      body && typeof body === 'object' ? ((body as { data?: unknown }).data ?? body) : null;
    return new ApiError(messageFrom(body), error.response?.status ?? 0, data);
  }
  return new ApiError(error instanceof Error ? error.message : '', 0);
}

export function isApiError(error: unknown, status?: number): error is ApiError {
  return error instanceof ApiError && (status === undefined || error.status === status);
}
