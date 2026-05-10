import { type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSessionStore } from '../model/sessionStore';
import { useMeQuery } from '../api/mutations';

export interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const location = useLocation();
  const token = useSessionStore((s) => s.token);
  const status = useSessionStore((s) => s.status);
  const meQuery = useMeQuery();

  if (token && (status === 'anonymous' || status === 'authenticating')) {
    if (meQuery.isPending) return null;
  }

  if (!token || status === 'error' || status === 'anonymous') {
    return (
      <Navigate
        to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`}
        replace
      />
    );
  }

  return <>{children}</>;
}
