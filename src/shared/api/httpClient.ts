export class HttpError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

let tokenGetter: () => string | null = () => null;

/**
 * 由上层（features/auth）在启动时注册。httpClient 不直接 import store，
 * 这避免了 shared 反向依赖 features，符合 FSD 单向依赖红线。
 */
export function registerTokenGetter(getter: () => string | null): void {
  tokenGetter = getter;
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  const token = tokenGetter();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...init, headers });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new HttpError(`HTTP ${res.status} ${res.statusText}`, res.status, body);
  }
  return body;
}

export const httpClient = {
  get: (path: string) => request(path, { method: 'GET' }),
  post: (path: string, body: unknown) =>
    request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path: string, body: unknown) =>
    request(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path: string) => request(path, { method: 'DELETE' }),
};
