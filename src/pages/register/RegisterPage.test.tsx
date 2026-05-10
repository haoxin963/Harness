import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { Routes, Route } from 'react-router-dom';
import { RegisterPage } from './RegisterPage';
import { useSessionStore } from '@features/auth';
import { renderWithProviders } from '@/test/renderWithProviders';

function Landing() {
  return <p>landing-page</p>;
}

describe('RegisterPage (集成)', () => {
  beforeEach(() => {
    useSessionStore.getState().clear();
    localStorage.clear();
  });

  it('注册成功后跳到 next 参数', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/landing" element={<Landing />} />
      </Routes>,
      { route: '/register?next=/landing' },
    );

    await user.type(screen.getByLabelText('姓名'), 'New User');
    await user.type(screen.getByLabelText('邮箱'), 'newuser@example.com');
    await user.type(screen.getByLabelText('密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /注册/ }));

    await waitFor(() => expect(screen.getByText('landing-page')).toBeInTheDocument());
  });

  it('已登录用户访问注册页时自动跳转', async () => {
    // 预先设置登录状态
    useSessionStore.getState().setSession({
      token: 'mock_token',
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
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/users" element={<p>users-page</p>} />
      </Routes>,
      { route: '/register' },
    );

    await waitFor(() => expect(screen.getByText('users-page')).toBeInTheDocument());
  });
});
