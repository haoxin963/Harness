import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { LoginRequestSchema } from '@entities/auth';
import { useLoginMutation } from '../api/mutations';
import { useSessionStore } from '../model/sessionStore';

export interface LoginFormProps {
  onSuccess?: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const loginMutation = useLoginMutation();
  const serverError = useSessionStore((s) => s.error);
  const status = useSessionStore((s) => s.status);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);
    const parsed = LoginRequestSchema.safeParse({ email, password });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      setValidationError(first?.message ?? 'Invalid input');
      return;
    }
    loginMutation.mutate(parsed.data, {
      onSuccess: () => onSuccess?.(),
    });
  }

  const submitting = status === 'authenticating';
  const errorMsg = validationError ?? serverError;

  return (
    <form className="login-form" onSubmit={handleSubmit} aria-label="登录表单" noValidate>
      <h2>登录</h2>
      <label>
        <span>邮箱</span>
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={submitting}
          required
        />
      </label>
      <label>
        <span>密码</span>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={submitting}
          required
        />
      </label>
      {errorMsg && (
        <p role="alert" className="login-form__error">
          {errorMsg}
        </p>
      )}
      <button type="submit" disabled={submitting}>
        {submitting ? '登录中…' : '登录'}
      </button>
      <p className="login-form__hint">
        Mock 账号：<code>alice@example.com</code> / <code>password123</code>
      </p>
      <p className="login-form__hint">
        没有账号？<Link to="/register">立即注册</Link>
      </p>
    </form>
  );
}
