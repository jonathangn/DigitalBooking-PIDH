import { getToken, logout } from '../Helpers/auth';

export const API_BASE_URL: string = import.meta.env.VITE_API_URL || '/api/';

/** HTTP status, or a client-side failure that never reached the server. */
export type ApiErrorStatus = number | 'NETWORK' | 'TIMEOUT';

export class ApiError extends Error {
  status: ApiErrorStatus;
  data: unknown;
  /** Set by createProductWithImages when the product saved but an image did not. */
  imagesFailed?: boolean;

  constructor(status: ApiErrorStatus, message = '', data: unknown = null) {
    super(message);
    this.status = status;
    this.data = data;
  }

  get isNetworkError(): boolean {
    return this.status === 'NETWORK';
  }

  get isTimeout(): boolean {
    return this.status === 'TIMEOUT';
  }
}

const TIMEOUT_MS = 10000;

interface ErrorLike {
  name?: string;
  code?: string;
  message?: string;
  status?: number;
  statusText?: string;
  data?: unknown;
  response?: { status?: number; statusText?: string; data?: unknown };
}

function isAbortError(error: ErrorLike | undefined): boolean {
  return error?.name === 'AbortError' || error?.code === 'ERR_CANCELED';
}

function isNetworkError(error: unknown): boolean {
  const e = error as ErrorLike | undefined;
  return (
    error instanceof TypeError ||
    e?.code === 'ERR_NETWORK' ||
    e?.code === 'ECONNABORTED' ||
    /failed to fetch|networkerror/i.test(e?.message || '')
  );
}

/** Turns anything thrown by fetch, parsing or the API into an ApiError. */
export function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  const e = error as ErrorLike | undefined;

  if (isAbortError(e)) {
    console.error(error);
    return new ApiError('TIMEOUT', 'La conexión tardó demasiado. Intentalo de nuevo.');
  }

  if (isNetworkError(error)) {
    console.error(error);
    return new ApiError(
      'NETWORK',
      'No pudimos conectarnos. Revisá tu conexión e intentá de nuevo.'
    );
  }

  const status = e?.response?.status ?? e?.status;
  const statusText = e?.response?.statusText ?? e?.statusText ?? e?.message;
  const data = e?.response?.data ?? e?.data;

  if (status) {
    console.error(error);
    return new ApiError(status, statusText || `Error ${status}`, data);
  }

  console.error(error);
  return new ApiError(0, 'Ocurrió un error inesperado. Intentalo de nuevo.');
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchJsonTimeout<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...options, signal: controller.signal });

    const bodyText = await response.text();
    let body: unknown = null;
    try {
      body = bodyText ? JSON.parse(bodyText) : null;
    } catch {
      body = bodyText || null;
    }

    if (!response.ok) {
      throw new ApiError(response.status, response.statusText, body);
    }

    return body as T;
  } catch (error) {
    throw normalizeError(error);
  } finally {
    clearTimeout(timeout);
  }
}

function resolveUrl(path: string): string {
  if (/^https?:\/\//.test(path) || path.startsWith('/')) return path;
  return API_BASE_URL + path;
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const hasBody = body !== undefined;
  const hadToken = Boolean(getToken());
  try {
    return await fetchJsonTimeout<T>(resolveUrl(path), {
      method,
      headers: {
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders(),
      },
      ...(hasBody ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
    });
  } catch (error) {
    // An expired or revoked session: drop the token and send the user to /login.
    // Failed logins (no token yet) are left to the caller.
    if (error instanceof ApiError && error.status === 401 && hadToken) {
      logout();
    }
    throw error;
  }
}

/**
 * Single HTTP client for the app (fetch + timeout + JWT + normalized errors).
 * Every method resolves to the parsed JSON body and rejects with an ApiError.
 */
export const http = {
  get: <T = unknown>(path: string) => request<T>('GET', path),
  post: <T = unknown>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T = unknown>(path: string, body?: unknown) => request<T>('PUT', path, body),
  delete: <T = unknown>(path: string) => request<T>('DELETE', path),
};

export function logError(...args: unknown[]): void {
  console.error(...args);
}

/** User-facing (Spanish) message for an ApiError. */
export function apiErrorMessage(error: ApiError | null | undefined): string | null {
  if (!error) return null;
  if (error.isTimeout) return 'La conexión tardó demasiado. Intentalo de nuevo.';
  if (error.isNetworkError) return 'No pudimos conectarnos. Revisá tu conexión e intentá de nuevo.';
  if (Number(error.status) >= 500)
    return 'El servidor no respondió correctamente. Intentalo de nuevo.';
  if (typeof error.data === 'string' && error.data) return error.data;
  return 'Ocurrió un error inesperado. Intentalo de nuevo.';
}
