import type {
  AuthResponse,
  AuthTokens,
  CategoryItem,
  LoginPayload,
  PaginatedResponse,
  Post,
  PostPayload,
  PostQueryParams,
  RegisterPayload,
  UserProfile,
} from '../types/blog';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || '/api';

const STORAGE_KEYS = {
  access: 'inkwell_access_token',
  refresh: 'inkwell_refresh_token',
};

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getStoredTokens(): AuthTokens | null {
  const access = localStorage.getItem(STORAGE_KEYS.access);
  const refresh = localStorage.getItem(STORAGE_KEYS.refresh);
  if (!access || !refresh) return null;
  return { access, refresh };
}

export function setStoredTokens(tokens: AuthTokens): void {
  localStorage.setItem(STORAGE_KEYS.access, tokens.access);
  localStorage.setItem(STORAGE_KEYS.refresh, tokens.refresh);
}

export function clearStoredTokens(): void {
  localStorage.removeItem(STORAGE_KEYS.access);
  localStorage.removeItem(STORAGE_KEYS.refresh);
}

type UnauthorizedHandler = () => void;
let onUnauthorized: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler;
}

let refreshPromise: Promise<string | null> | null = null;

async function performTokenRefresh(): Promise<string | null> {
  const tokens = getStoredTokens();
  if (!tokens?.refresh) return null;

  try {
    const response = await fetch(`${API_BASE}/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: tokens.refresh }),
    });

    if (!response.ok) {
      clearStoredTokens();
      return null;
    }

    const data = (await response.json()) as { access?: string; refresh?: string };
    if (!data.access) {
      clearStoredTokens();
      return null;
    }

    setStoredTokens({
      access: data.access,
      refresh: data.refresh || tokens.refresh,
    });
    return data.access;
  } catch {
    return null;
  }
}

function refreshAccessTokenOnce(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = performTokenRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

function parseErrorPayload(data: unknown, fallback: string): { message: string; fieldErrors: Record<string, string> } {
  const fieldErrors: Record<string, string> = {};

  if (!data || typeof data !== 'object') {
    return { message: fallback, fieldErrors };
  }

  const record = data as Record<string, unknown>;

  if (typeof record.detail === 'string') {
    return { message: record.detail, fieldErrors };
  }

  const nonFieldMessages: string[] = [];

  for (const [key, value] of Object.entries(record)) {
    let text = '';
    if (Array.isArray(value)) {
      text = value.map((v) => String(v)).join(' ');
    } else if (typeof value === 'string') {
      text = value;
    }
    if (!text) continue;

    if (key === 'non_field_errors' || key === 'error') {
      nonFieldMessages.push(text);
    } else {
      fieldErrors[key] = text;
    }
  }

  if (nonFieldMessages.length > 0) {
    return { message: nonFieldMessages.join(' '), fieldErrors };
  }

  const firstFieldMessage = Object.values(fieldErrors)[0];
  return { message: firstFieldMessage || fallback, fieldErrors };
}

interface RequestOptions extends RequestInit {
  auth?: boolean;
  retryOn401?: boolean;
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = true, retryOn401 = true, headers: customHeaders, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (rest.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const tokens = getStoredTokens();
    if (tokens?.access) {
      headers.set('Authorization', `Bearer ${tokens.access}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please verify that the Django backend is running.',
      0,
    );
  }

  if (response.status === 401 && auth && retryOn401 && getStoredTokens()?.refresh) {
    const newAccess = await refreshAccessTokenOnce();
    if (newAccess) {
      const retryHeaders = new Headers(headers);
      retryHeaders.set('Authorization', `Bearer ${newAccess}`);
      return apiRequest<T>(path, {
        ...options,
        headers: retryHeaders,
        retryOn401: false,
      });
    }
    clearStoredTokens();
    onUnauthorized?.();
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const fallback =
      response.status === 401
        ? 'Your session has expired. Please sign in again.'
        : response.status === 403
          ? 'You do not have permission to perform this action.'
          : response.status === 404
            ? 'The requested resource was not found.'
            : `Request failed (${response.status}). Please try again.`;

    const { message, fieldErrors } = parseErrorPayload(payload, fallback);
    throw new ApiError(message, response.status, fieldErrors);
  }

  return payload as T;
}

export const api = {
  getPosts(params: PostQueryParams = {}): Promise<PaginatedResponse<Post>> {
    const qs = new URLSearchParams();
    if (params.page && params.page > 1) qs.set('page', String(params.page));
    if (params.page_size) qs.set('page_size', String(params.page_size));
    if (params.search?.trim()) qs.set('search', params.search.trim());
    if (params.category && params.category !== 'All') qs.set('category', params.category);
    if (params.ordering) qs.set('ordering', params.ordering);
    if (params.mine) qs.set('mine', 'true');
    const query = qs.toString();
    return apiRequest<PaginatedResponse<Post>>(`/posts/${query ? `?${query}` : ''}`);
  },

  getPost(id: number | string): Promise<Post> {
    return apiRequest<Post>(`/posts/${id}/`);
  },

  createPost(payload: PostPayload): Promise<Post> {
    return apiRequest<Post>('/posts/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updatePost(id: number | string, payload: Partial<PostPayload>): Promise<Post> {
    return apiRequest<Post>(`/posts/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deletePost(id: number | string): Promise<void> {
    return apiRequest<void>(`/posts/${id}/`, {
      method: 'DELETE',
    });
  },

  getCategories(): Promise<CategoryItem[]> {
    return apiRequest<CategoryItem[]>('/categories/', { auth: false });
  },

  register(payload: RegisterPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/register/', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  login(payload: LoginPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/auth/login/', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });
  },

  logout(refresh?: string): Promise<{ detail: string }> {
    return apiRequest<{ detail: string }>('/auth/logout/', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ refresh: refresh || '' }),
    });
  },

  me(): Promise<UserProfile> {
    return apiRequest<UserProfile>('/auth/me/');
  },
};
