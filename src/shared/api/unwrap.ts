import { ApiError } from './errors';
import type { Envelope } from './types';

function isEnvelope(body: unknown): body is Envelope {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return false;
  return (
    typeof (body as Envelope).success === 'boolean' ||
    typeof (body as Envelope).Success === 'boolean'
  );
}

export function unwrap<T>(body: unknown): T {
  if (!isEnvelope(body)) return body as T;
  const data = body.data ?? body.Data;
  if ((body.success ?? body.Success) === false) {
    throw new ApiError(body.message ?? body.Message ?? '', 200, data ?? null);
  }
  return data as T;
}
