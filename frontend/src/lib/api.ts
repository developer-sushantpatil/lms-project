const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

type TokenStorage = {
  getAccess: () => string | null;
  getRefresh: () => string | null;
  setTokens: (access: string, refresh: string) => void;
  clear: () => void;
};

const memoryTokens: { access: string | null; refresh: string | null } = {
  access: null,
  refresh: null,
};

export const tokenStorage: TokenStorage = {
  getAccess: () => {
    if (typeof window === 'undefined') return null;
    return memoryTokens.access || sessionStorage.getItem('access_token');
  },
  getRefresh: () => {
    if (typeof window === 'undefined') return null;
    return memoryTokens.refresh || sessionStorage.getItem('refresh_token');
  },
  setTokens: (access: string, refresh: string) => {
    memoryTokens.access = access;
    memoryTokens.refresh = refresh;
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('access_token', access);
      sessionStorage.setItem('refresh_token', refresh);
    }
  },
  clear: () => {
    memoryTokens.access = null;
    memoryTokens.refresh = null;
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('refresh_token');
    }
  },
};

async function refreshAccess(): Promise<string | null> {
  const refresh = tokenStorage.getRefresh();
  if (!refresh) return null;
  const res = await fetch(`${API_BASE}/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refresh }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  tokenStorage.setTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<{ data?: T; error?: string; status: number }> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  let access = tokenStorage.getAccess();
  let res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(access ? { Authorization: `Bearer ${access}` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 401) {
    const newAccess = await refreshAccess();
    if (newAccess) {
      res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${newAccess}`,
          ...options.headers,
        },
      });
    } else {
      tokenStorage.clear();
      if (typeof window !== 'undefined') window.location.href = '/login';
      return { error: 'Session expired', status: 401 };
    }
  }
  const text = await res.text();
  let data: T | undefined;
  try {
    data = text ? (JSON.parse(text) as T) : undefined;
  } catch {
    return { error: text || 'Request failed', status: res.status };
  }
  if (!res.ok) {
    const err = (data as { error?: string })?.error || res.statusText;
    return { error: err, status: res.status, data };
  }
  return { data: data as T, status: res.status };
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return !!tokenStorage.getAccess() || !!tokenStorage.getRefresh();
}
