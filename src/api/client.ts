const BASE: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

let authHeader: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function setAuthHeader(header: string | null) {
  authHeader = header;
}

/** Вызывается, когда сервер ответил 401 при уже установленной сессии */
export function onUnauthorized(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export function basicHeader(username: string, password: string): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return 'Basic ' + btoa(bin);
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | undefined>;
  /** не считать 401 истёкшей сессией (используется при логине) */
  isLogin?: boolean;
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, isLogin } = opts;

  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([k, v]) => v && params.set(k, v));
  const qs = params.toString();
  const url = `${BASE}${path}${qs ? `?${qs}` : ''}`;

  const headers: Record<string, string> = {
    // Spring в ответ на этот заголовок не отправляет WWW-Authenticate,
    // поэтому браузер не показывает нативное окно Basic-авторизации
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (authHeader) headers.Authorization = authHeader;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Нет связи с сервером. Проверьте, что бэкенд запущен');
  }

  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) {
      if (isLogin) throw new ApiError(401, 'Неверный логин или пароль');
      unauthorizedHandler?.();
      throw new ApiError(401, 'Сессия недействительна, войдите заново');
    }
    if (res.status === 403) throw new ApiError(403, 'Недостаточно прав');
    throw new ApiError(res.status, data?.message ?? `Ошибка сервера (${res.status})`);
  }

  return data as T;
}

export const errorMessage = (e: unknown): string =>
  e instanceof Error ? e.message : 'Неизвестная ошибка';
