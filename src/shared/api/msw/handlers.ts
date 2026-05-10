import { http, HttpResponse } from 'msw';
import type { User } from '@entities/user';

const seed: User[] = [
  {
    id: 'u_001',
    name: 'Alice Wang',
    email: 'alice@example.com',
    role: 'admin',
    createdAt: '2026-04-01T08:00:00.000Z',
  },
  {
    id: 'u_002',
    name: 'Bob Chen',
    email: 'bob@example.com',
    role: 'editor',
    createdAt: '2026-04-02T08:00:00.000Z',
  },
  {
    id: 'u_003',
    name: 'Carol Liu',
    email: 'carol@example.com',
    role: 'viewer',
    createdAt: '2026-04-03T08:00:00.000Z',
  },
  {
    id: 'u_004',
    name: 'David Zhao',
    email: 'david@example.com',
    role: 'editor',
    createdAt: '2026-04-04T08:00:00.000Z',
  },
  {
    id: 'u_005',
    name: 'Eve Sun',
    email: 'eve@example.com',
    role: 'viewer',
    createdAt: '2026-04-05T08:00:00.000Z',
  },
];

const DEFAULT_PASSWORD = 'password123';
const TOKEN_PREFIX = 'mock_token_';
const userPasswords = new Map<string, string>();

function tokenFor(userId: string): string {
  return `${TOKEN_PREFIX}${userId}`;
}

function userFromToken(req: Request): User | null {
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return null;
  const token = auth.slice('Bearer '.length);
  if (!token.startsWith(TOKEN_PREFIX)) return null;
  const userId = token.slice(TOKEN_PREFIX.length);
  return seed.find((u) => u.id === userId) ?? null;
}

export const handlers = [
  http.get('/api/users', ({ request }) => {
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('pageSize') ?? '10');
    const filtered = q
      ? seed.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      : seed;
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize).map(({ id, name, email, role }) => ({
      id,
      name,
      email,
      role,
    }));
    return HttpResponse.json({ items, total: filtered.length });
  }),

  http.get('/api/users/:id', ({ params }) => {
    const user = seed.find((u) => u.id === params.id);
    if (!user) return HttpResponse.json({ message: 'Not Found' }, { status: 404 });
    return HttpResponse.json(user);
  }),

  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const user = seed.find((u) => u.email === body.email);
    const password = user ? (userPasswords.get(user.id) ?? DEFAULT_PASSWORD) : DEFAULT_PASSWORD;
    if (!user || body.password !== password) {
      return HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 });
    }
    return HttpResponse.json({ token: tokenFor(user.id), user });
  }),

  http.post('/api/auth/register', async ({ request }) => {
    const body = (await request.json()) as { name?: string; email?: string; password?: string };
    const existing = seed.find((u) => u.email === body.email);
    if (existing) {
      return HttpResponse.json({ message: 'Email already registered' }, { status: 409 });
    }
    const newUser: User = {
      id: `u_new_${Date.now()}`,
      name: body.name ?? '',
      email: body.email ?? '',
      role: 'viewer',
      createdAt: new Date().toISOString(),
    };
    seed.push(newUser);
    return HttpResponse.json({ token: tokenFor(newUser.id), user: newUser });
  }),

  http.post('/api/auth/logout', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/auth/me', ({ request }) => {
    const user = userFromToken(request);
    if (!user) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    return HttpResponse.json(user);
  }),

  http.post('/api/auth/change-password', async ({ request }) => {
    const user = userFromToken(request);
    if (!user) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const body = (await request.json()) as { currentPassword?: string; newPassword?: string };
    const currentPassword = userPasswords.get(user.id) ?? DEFAULT_PASSWORD;
    if (body.currentPassword !== currentPassword) {
      return HttpResponse.json({ message: '当前密码错误' }, { status: 401 });
    }
    userPasswords.set(user.id, body.newPassword ?? '');
    return HttpResponse.json({ message: '密码修改成功' });
  }),
];
