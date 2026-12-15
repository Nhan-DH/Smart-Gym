import type { ZodType } from 'zod';
import { appEnv } from '@/shared/lib/env';
import { normalizeApiError } from './error';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions<TResponse> {
  readonly method?: HttpMethod;
  readonly query?: Record<string, string | number | boolean | undefined>;
  readonly body?: unknown;
  readonly idempotencyKey?: string;
  readonly expectedVersion?: number;
  readonly accessToken?: string | null;
  readonly kioskDeviceKey?: string | null;
  readonly signal?: AbortSignal;
  readonly schema?: ZodType<TResponse>;
}

let tokenProvider: (() => string | null) | null = null;

export function registerAccessTokenProvider(provider: (() => string | null) | null): void {
  tokenProvider = provider;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): string {
  const base = appEnv.VITE_API_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullPath = `${base}${normalizedPath}`;

  if (!query) {
    return fullPath;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${fullPath}?${qs}` : fullPath;
}

export async function apiRequest<TResponse>(
  path: string,
  options: RequestOptions<TResponse> = {},
): Promise<TResponse> {
  const {
    method = 'GET',
    query,
    body,
    idempotencyKey,
    expectedVersion,
    accessToken,
    kioskDeviceKey,
    signal,
    schema,
  } = options;

  const headers = new Headers();
  headers.set('Accept', 'application/json');

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  const resolvedToken = accessToken !== undefined ? accessToken : (tokenProvider?.() ?? null);
  if (resolvedToken) {
    headers.set('Authorization', `Bearer ${resolvedToken}`);
  }
  if (kioskDeviceKey) {
    headers.set('X-Kiosk-Device-Key', kioskDeviceKey);
  }
  if (idempotencyKey) {
    headers.set('Idempotency-Key', idempotencyKey);
  }
  if (expectedVersion !== undefined) {
    headers.set('If-Match', `"${expectedVersion}"`);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch {
    throw normalizeApiError(0, null);
  }

  const contentType = response.headers.get('content-type') ?? '';
  const hasJson = contentType.includes('application/json');
  const parsedBody: unknown =
    response.status === 204 ? undefined : hasJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    throw normalizeApiError(response.status, parsedBody);
  }

  if (schema) {
    return schema.parse(parsedBody);
  }

  return parsedBody as TResponse;
}
