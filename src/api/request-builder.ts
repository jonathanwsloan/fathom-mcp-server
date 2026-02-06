import { CONSTANTS } from '../config/constants.js';

export function buildUrl(path: string, queryParams?: Record<string, string | string[] | undefined>): string {
  const base = CONSTANTS.API_BASE_URL.endsWith('/') ? CONSTANTS.API_BASE_URL : CONSTANTS.API_BASE_URL + '/';
  const relativePath = path.startsWith('/') ? path.slice(1) : path;
  const url = new URL(relativePath, base);

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const v of value) {
          url.searchParams.append(key, v);
        }
      } else {
        url.searchParams.set(key, value);
      }
    }
  }

  return url.toString();
}

export function buildHeaders(authHeaders: Record<string, string>): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...authHeaders,
  };
}

export async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw { status: response.status, statusText: response.statusText, body };
  }

  return response.json() as Promise<T>;
}
