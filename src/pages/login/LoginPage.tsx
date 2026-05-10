import { useNavigate, useSearchParams } from 'react-router-dom';
import { LoginForm } from '@features/auth';

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '/users';

  return (
    <section className="login-page">
      <LoginForm onSuccess={() => navigate(next, { replace: true })} />
    </section>
  );
}
