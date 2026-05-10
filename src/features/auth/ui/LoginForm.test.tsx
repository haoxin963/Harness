import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LoginForm } from './LoginForm';
import { useSessionStore } from '../model/sessionStore';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('LoginForm', () => {
  beforeEach(() => {
    useSessionStore.getState().clear();
    localStorage.clear();
  });

  it('happy path: 提交合法账号后 onSuccess 被调用且 store.user 被填充', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    renderWithProviders(<LoginForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText('邮箱'), 'alice@example.com');
    await user.type(screen.getByLabelText('密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /登录/ }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(useSessionStore.getState().user?.email).toBe('alice@example.com');
    expect(useSessionStore.getState().status).toBe('authenticated');
  });

  it('错误: 错误密码时显示 alert 并保留输入', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText('邮箱'), 'alice@example.com');
    await user.type(screen.getByLabelText('密码'), 'wrongPass1');
    await user.click(screen.getByRole('button', { name: /登录/ }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect((screen.getByLabelText('邮箱') as HTMLInputElement).value).toBe('alice@example.com');
    expect(useSessionStore.getState().user).toBeNull();
  });

  it('客户端校验: 邮箱格式非法时不发请求', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    await user.type(screen.getByLabelText('邮箱'), 'not-an-email');
    await user.type(screen.getByLabelText('密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /登录/ }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    // 状态没有切到 authenticating，证明没发请求
    expect(useSessionStore.getState().status).toBe('anonymous');
  });
});
