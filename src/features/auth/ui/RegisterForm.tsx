import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { RegisterRequestSchema } from '@entities/auth';
import { useRegisterMutation } from '../api/mutations';
import { useSessionStore } from '../model/sessionStore';

export interface RegisterFormProps {
  onSuccess?: () => void;
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const registerMutation = useRegisterMutation();
  const serverError = useSessionStore((s) => s.error);
  const status = useSessionStore((s) => s.status);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);
    const parsed = RegisterRequestSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      setValidationError(first?.message ?? 'Invalid input');
      return;
    }
    registerMutation.mutate(parsed.data, {
      onSuccess: () => onSuccess?.(),
    });
  }

  const submitting = status === 'authenticating';
  const errorMsg = validationError ?? serverError;

  return (
    <form className="register-form" onSubmit={handleSubmit} aria-label="注册表单" noValidate>
      <h2>注册</h2>
      <label>
        <span>姓名</span>
        <input
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={submitting}
          required
        />
      </label>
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
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={submitting}
          required
        />
      </label>
      {errorMsg && (
        <p role="alert" className="register-form__error">
          {errorMsg}
        </p>
      )}
      <button type="submit" disabled={submitting}>
        {submitting ? '注册中…' : '注册'}
      </button>
      <p className="register-form__hint">
        已有账号？<Link to="/login">立即登录</Link>
      </p>
    </form>
  );
}
