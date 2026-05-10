import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { RegisterForm } from './RegisterForm';
import { useSessionStore } from '../model/sessionStore';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('RegisterForm', () => {
  beforeEach(() => {
    useSessionStore.getState().clear();
    localStorage.clear();
  });

  it('happy path: 提交合法信息后 onSuccess 被调用且 store.user 被填充', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    renderWithProviders(<RegisterForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText('姓名'), 'Test User');
    await user.type(screen.getByLabelText('邮箱'), 'test@example.com');
    await user.type(screen.getByLabelText('密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /注册/ }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(useSessionStore.getState().user?.email).toBe('test@example.com');
    expect(useSessionStore.getState().user?.name).toBe('Test User');
    expect(useSessionStore.getState().status).toBe('authenticated');
  });

  it('邮箱冲突: 已存在邮箱时显示 alert', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    // alice@example.com 是 seed 数据中已存在的邮箱
    await user.type(screen.getByLabelText('姓名'), 'Alice Clone');
    await user.type(screen.getByLabelText('邮箱'), 'alice@example.com');
    await user.type(screen.getByLabelText('密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /注册/ }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(useSessionStore.getState().user).toBeNull();
  });

  it('客户端校验: 邮箱格式非法时不发请求', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.type(screen.getByLabelText('姓名'), 'Test User');
    await user.type(screen.getByLabelText('邮箱'), 'not-an-email');
    await user.type(screen.getByLabelText('密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /注册/ }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(useSessionStore.getState().status).toBe('anonymous');
  });

  it('客户端校验: 密码太短时不发请求', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterForm />);

    await user.type(screen.getByLabelText('姓名'), 'Test User');
    await user.type(screen.getByLabelText('邮箱'), 'test@example.com');
    await user.type(screen.getByLabelText('密码'), 'short');
    await user.click(screen.getByRole('button', { name: /注册/ }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(useSessionStore.getState().status).toBe('anonymous');
  });
});
