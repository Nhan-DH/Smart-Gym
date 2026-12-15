import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { z } from 'zod';
import { viDictionary } from '@/shared/i18n';

export const fieldErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
  code: z.string().optional(),
});

export const canonicalErrorResponseSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  details: z.record(z.string(), z.unknown()).nullable().optional(),
  fieldErrors: z.array(fieldErrorSchema).optional(),
  traceId: z.string().min(1),
});

export type FieldErrorItem = z.infer<typeof fieldErrorSchema>;
export type CanonicalErrorResponse = z.infer<typeof canonicalErrorResponseSchema>;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, unknown> | null;
  readonly fieldErrors: readonly FieldErrorItem[];
  readonly traceId: string;

  constructor(status: number, payload: CanonicalErrorResponse) {
    super(payload.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = payload.code;
    this.details = payload.details ?? null;
    this.fieldErrors = payload.fieldErrors ?? [];
    this.traceId = payload.traceId;
  }

  get isRetryable(): boolean {
    return this.status === 0 || this.status === 500 || this.status === 502 || this.status === 503;
  }
}

export function normalizeApiError(status: number, rawBody: unknown): ApiError {
  const parsed = canonicalErrorResponseSchema.safeParse(rawBody);
  if (parsed.success) {
    return new ApiError(status, parsed.data);
  }

  const fallbackMessage =
    status === 0
      ? viDictionary.errors.network
      : status === 401
        ? viDictionary.errors.unauthorized
        : status === 403
          ? viDictionary.errors.forbidden
          : status === 422
            ? viDictionary.errors.validation
            : viDictionary.errors.unknown;

  return new ApiError(status, {
    code: status === 0 ? 'NETWORK_ERROR' : `HTTP_${status}`,
    message: fallbackMessage,
    details: null,
    fieldErrors: [],
    traceId: `client-${Date.now()}`,
  });
}

export function applyApiFieldErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
): boolean {
  if (!(error instanceof ApiError) || error.fieldErrors.length === 0) {
    return false;
  }

  for (const item of error.fieldErrors) {
    setError(item.field as Path<TFieldValues>, {
      type: item.code ?? 'server',
      message: item.message,
    });
  }

  return true;
}
