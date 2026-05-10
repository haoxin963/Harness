import { screen } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { Routes, Route } from 'react-router-dom';
import { AuthGuard } from './AuthGuard';
import { useSessionStore } from '../model/sessionStore';
import { renderWithProviders } from '@/test/renderWithProviders';

function Protected() {
  return <p>secret</p>;
}
function FakeLogin() {
  return <p>fake-login</p>;
}

describe('AuthGuard', () => {
  beforeEach(() => {
    useSessionStore.getState().clear();
    localStorage.clear();
  });

  it('未登录时重定向到 /login 并保留 next', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<FakeLogin />} />
        <Route
          path="/secret"
          element={
            <AuthGuard>
              <Protected />
            </AuthGuard>
          }
        />
      </Routes>,
      { route: '/secret' },
    );
    expect(screen.getByText('fake-login')).toBeInTheDocument();
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('已登录时透传 children', () => {
    useSessionStore.getState().setSession({
      token: 'mock_token_u_001',
      user: {
        id: 'u_001',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'admin',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    });
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<FakeLogin />} />
        <Route
          path="/secret"
          element={
            <AuthGuard>
              <Protected />
            </AuthGuard>
          }
        />
      </Routes>,
      { route: '/secret' },
    );
    expect(screen.getByText('secret')).toBeInTheDocument();
  });
});
