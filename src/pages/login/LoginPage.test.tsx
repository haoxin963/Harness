import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { Routes, Route } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { useSessionStore } from '@features/auth';
import { renderWithProviders } from '@/test/renderWithProviders';

function Landing() {
  return <p>landing-page</p>;
}

describe('LoginPage (集成)', () => {
  beforeEach(() => {
    useSessionStore.getState().clear();
    localStorage.clear();
  });

  it('登录成功后跳到 next 参数', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/landing" element={<Landing />} />
      </Routes>,
      { route: '/login?next=/landing' },
    );

    await user.type(screen.getByLabelText('邮箱'), 'alice@example.com');
    await user.type(screen.getByLabelText('密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /登录/ }));

    await waitFor(() => expect(screen.getByText('landing-page')).toBeInTheDocument());
  });
});
