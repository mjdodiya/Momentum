import { auth } from './firebase';
import { getApiUrl } from './config';

const REQUEST_TIMEOUT_MS = 20_000;

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function parseError(response: Response) {
  try {
    const payload = (await response.json()) as {
      error?: string;
      code?: string;
    };
    return new ApiError(
      payload.error ?? 'The request could not be completed.',
      payload.code,
      response.status,
    );
  } catch {
    return new ApiError('The request could not be completed.', undefined, response.status);
  }
}

export async function apiRequest<T>(
  path: string,
  options: Omit<RequestInit, 'headers' | 'body'> & { body?: unknown } = {},
): Promise<T> {
  const user = auth.currentUser;
  if (!user) {
    throw new ApiError('Sign in to continue.', 'AUTH_REQUIRED', 401);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const idToken = await user.getIdToken();
    const response = await fetch(`${getApiUrl()}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${idToken}`,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) throw await parseError(response);
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Please try again.');
    }
    throw new ApiError('Could not reach Momentum. Check your connection and try again.');
  } finally {
    clearTimeout(timeout);
  }
}
