const RAW_API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';
export const API_BASE = RAW_API_BASE.replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function buildApiUrl(pathname: string): string {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${API_BASE}${path}`;
}

export async function apiFetch<T>(
  pathname: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  const isFormData = init.body instanceof FormData;
  if (!isFormData && init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let res: Response;
  try {
    res = await fetch(buildApiUrl(pathname), {
      ...init,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError('Server backend belum terjangkau. Mode offline statis tetap aktif.', 0);
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const msg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Permintaan gagal (${res.status})`;
    throw new ApiError(msg, res.status);
  }

  return data as T;
}

export async function checkApiHealth(timeoutMs = 2500): Promise<boolean> {
  if (!API_BASE && typeof window !== 'undefined' && window.location.hostname.endsWith('.github.io')) {
    return false;
  }
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(buildApiUrl('/api/health'), {
      method: 'GET',
      credentials: 'include',
      signal: ctrl.signal,
    });
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') ?? '';
    if (!ct.includes('application/json')) return false;
    const data = (await res.json()) as { status?: unknown; database?: unknown };
    return data.status === 'ok' && data.database === 'connected';
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}
