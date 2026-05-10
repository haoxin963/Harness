import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { RegisterForm, useSessionStore } from '@features/auth';

export function RegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') ?? '/users';

  const status = useSessionStore((s) => s.status);

  if (status === 'authenticated') {
    return <Navigate to={next} replace />;
  }

  return (
    <section className="register-page">
      <RegisterForm onSuccess={() => navigate(next, { replace: true })} />
    </section>
  );
}
