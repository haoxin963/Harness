import { useState, type FormEvent } from 'react';
import { ChangePasswordRequestSchema } from '@entities/auth';
import { useChangePasswordMutation } from '../api/mutations';

export interface ChangePasswordFormProps {
  onSuccess?: () => void;
}

export function ChangePasswordForm({ onSuccess }: ChangePasswordFormProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const mutation = useChangePasswordMutation();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);
    setSuccessMessage(null);

    if (newPassword !== confirmPassword) {
      setValidationError('确认密码与新密码不一致');
      return;
    }

    if (currentPassword === newPassword) {
      setValidationError('新密码不能与当前密码相同');
      return;
    }

    const parsed = ChangePasswordRequestSchema.safeParse({ currentPassword, newPassword });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      setValidationError(first?.message ?? '输入无效');
      return;
    }

    mutation.mutate(parsed.data, {
      onSuccess: (res) => {
        setSuccessMessage(res.message);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        onSuccess?.();
      },
      onError: (err) => {
        const message = err instanceof Error ? err.message : '修改密码失败';
        setValidationError(message);
      },
    });
  }

  const submitting = mutation.isPending;
  const errorMsg = validationError;

  return (
    <form
      className="change-password-form"
      onSubmit={handleSubmit}
      aria-label="修改密码表单"
      noValidate
    >
      <h2>修改密码</h2>
      <label>
        <span>当前密码</span>
        <input
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          disabled={submitting}
          required
        />
      </label>
      <label>
        <span>新密码</span>
        <input
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          disabled={submitting}
          required
        />
      </label>
      <label>
        <span>确认新密码</span>
        <input
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          disabled={submitting}
          required
        />
      </label>
      {errorMsg && (
        <p role="alert" className="change-password-form__error">
          {errorMsg}
        </p>
      )}
      {successMessage && (
        <p role="status" className="change-password-form__success">
          {successMessage}
        </p>
      )}
      <button type="submit" disabled={submitting}>
        {submitting ? '提交中…' : '修改密码'}
      </button>
    </form>
  );
}
