import 'server-only';
import createClient from 'openapi-fetch';
import type { paths } from './schema';

const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:5000';

async function apiFetch(request: Request): Promise<Response> {
  const attempts = request.method === 'GET' ? 2 : 1;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(request.clone(), { signal: AbortSignal.timeout(4000) });
      if (attempt + 1 < attempts && response.status >= 502 && response.status <= 504) continue;
      return response;
    } catch (error) {
      if (attempt + 1 === attempts) throw error;
    }
  }
  throw new Error('API request failed');
}

export const api = createClient<paths>({ baseUrl, fetch: apiFetch });

export function requireApiData<T>(data: T | undefined, status: number, context: string): T {
  if (data === undefined) throw new Error(`${context} failed with status ${status}`);
  return data;
}
