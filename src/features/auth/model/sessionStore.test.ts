import { describe, it, expect, beforeEach } from 'vitest';
import { useSessionStore } from './sessionStore';

describe('sessionStore', () => {
  beforeEach(() => {
    useSessionStore.getState().clear();
    localStorage.clear();
  });

  it('initial state is anonymous', () => {
    const s = useSessionStore.getState();
    expect(s.token).toBeNull();
    expect(s.user).toBeNull();
    expect(s.status).toBe('anonymous');
  });

  it('setSession turns status to authenticated and persists token', () => {
    useSessionStore.getState().setSession({
      token: 'abc',
      user: {
        id: 'u_001',
        name: 'Alice',
        email: 'a@x.com',
        role: 'admin',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
    const s = useSessionStore.getState();
    expect(s.token).toBe('abc');
    expect(s.user?.name).toBe('Alice');
    expect(s.status).toBe('authenticated');
    const persisted = JSON.parse(localStorage.getItem('harness-session-v1') ?? '{}');
    expect(persisted.state?.token).toBe('abc');
  });

  it('clear resets all fields back to anonymous', () => {
    useSessionStore.getState().setSession({
      token: 'xyz',
      user: {
        id: 'u_002',
        name: 'Bob',
        email: 'b@x.com',
        role: 'editor',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
    useSessionStore.getState().clear();
    const s = useSessionStore.getState();
    expect(s.token).toBeNull();
    expect(s.user).toBeNull();
    expect(s.status).toBe('anonymous');
  });

  it('setError moves status to error', () => {
    useSessionStore.getState().setError('boom');
    const s = useSessionStore.getState();
    expect(s.status).toBe('error');
    expect(s.error).toBe('boom');
  });
});
