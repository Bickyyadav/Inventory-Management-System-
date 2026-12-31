const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.trim() || 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    cache: 'no-store',
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    if (isJson) {
      try {
        const body = await response.json();
        if (Array.isArray(body?.message)) {
          message = body.message.join(', ');
        } else if (typeof body?.message === 'string') {
          message = body.message;
        }
      } catch {
        // ignore parse failure
      }
    }
    throw new ApiError(response.status, message);
  }

  if (!isJson) {
    throw new ApiError(
      response.status,
      `Expected JSON from ${url}, but received ${contentType || 'non-JSON response'}. Check that the backend is running on ${API_BASE_URL}.`,
    );
  }

  return response.json() as Promise<T>;
}
