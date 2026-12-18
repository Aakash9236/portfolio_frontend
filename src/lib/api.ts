const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE}${path}`;
}

export async function fetchJson<T>(path: string, options?: RequestInit & { timeoutMs?: number }): Promise<T> {
  const { timeoutMs = 5000, ...fetchOptions } = options || {};
  const controller = !fetchOptions.signal && timeoutMs > 0 ? new AbortController() : null;
  const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : undefined;

  try {
    const res = await fetch(apiUrl(path), {
      ...fetchOptions,
      signal: fetchOptions.signal || controller?.signal,
      headers: {
        ...(fetchOptions.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(fetchOptions.headers || {}),
      },
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `Request failed (${res.status})`);
    }
    return res.json() as Promise<T>;
  } finally {
    if (timer !== undefined) window.clearTimeout(timer);
  }
}

export function trackEvent(type: string, path: string, target?: string) {
  fetch(apiUrl('/api/analytics/track'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, path, target }),
    keepalive: true,
  }).catch(() => undefined);
}
