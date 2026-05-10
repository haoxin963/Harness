import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChangePasswordForm } from './ChangePasswordForm';
import { useSessionStore } from '../model/sessionStore';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('ChangePasswordForm', () => {
  beforeEach(() => {
    useSessionStore.getState().clear();
    localStorage.clear();
    // 模拟已登录状态
    useSessionStore.getState().setSession({
      token: 'mock_token_u_001',
      user: {
        id: 'u_001',
        name: 'Alice Wang',
        email: 'alice@example.com',
        role: 'admin',
        createdAt: '2026-04-01T08:00:00.000Z',
      },
    });
  });

  it('happy path: 修改密码成功后显示成功消息并清空表单', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    renderWithProviders(<ChangePasswordForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText('当前密码'), 'password123');
    await user.type(screen.getByLabelText('新密码'), 'newpassword123');
    await user.type(screen.getByLabelText('确认新密码'), 'newpassword123');
    await user.click(screen.getByRole('button', { name: /修改密码/ }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('status')).toHaveTextContent('密码修改成功');
    expect(screen.getByLabelText('当前密码')).toHaveValue('');
    expect(screen.getByLabelText('新密码')).toHaveValue('');
    expect(screen.getByLabelText('确认新密码')).toHaveValue('');
  });

  it('当前密码错误时显示 alert', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ChangePasswordForm />);

    await user.type(screen.getByLabelText('当前密码'), 'wrongpassword');
    await user.type(screen.getByLabelText('新密码'), 'newpassword123');
    await user.type(screen.getByLabelText('确认新密码'), 'newpassword123');
    await user.click(screen.getByRole('button', { name: /修改密码/ }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('客户端校验: 确认密码不匹配时不发请求', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    renderWithProviders(<ChangePasswordForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText('当前密码'), 'password123');
    await user.type(screen.getByLabelText('新密码'), 'newpassword123');
    await user.type(screen.getByLabelText('确认新密码'), 'differentpassword');
    await user.click(screen.getByRole('button', { name: /修改密码/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('确认密码与新密码不一致');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('客户端校验: 新密码与当前密码相同时不发请求', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    renderWithProviders(<ChangePasswordForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText('当前密码'), 'password123');
    await user.type(screen.getByLabelText('新密码'), 'password123');
    await user.type(screen.getByLabelText('确认新密码'), 'password123');
    await user.click(screen.getByRole('button', { name: /修改密码/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('新密码不能与当前密码相同');
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('客户端校验: 新密码太短时不发请求', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    renderWithProviders(<ChangePasswordForm onSuccess={onSuccess} />);

    await user.type(screen.getByLabelText('当前密码'), 'password123');
    await user.type(screen.getByLabelText('新密码'), 'short');
    await user.type(screen.getByLabelText('确认新密码'), 'short');
    await user.click(screen.getByRole('button', { name: /修改密码/ }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
