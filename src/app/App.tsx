import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Link, Route, Routes, Navigate } from 'react-router-dom';
import { UserListPage } from '@pages/user-list/UserListPage';
import { UserDetailPage } from '@pages/user-detail/UserDetailPage';
import { LoginPage } from '@pages/login/LoginPage';
import { RegisterPage } from '@pages/register/RegisterPage';
import { ChangePasswordPage } from '@pages/settings/ChangePasswordPage';
import { AuthGuard, UserBadge } from '@features/auth';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <header className="app-header">
          <h1>Harness Frontend Scaffold</h1>
          <nav>
            <Link to="/users">用户管理</Link>
            <UserBadge />
          </nav>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/users" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/users"
              element={
                <AuthGuard>
                  <UserListPage />
                </AuthGuard>
              }
            />
            <Route
              path="/users/:id"
              element={
                <AuthGuard>
                  <UserDetailPage />
                </AuthGuard>
              }
            />
            <Route
              path="/settings/password"
              element={
                <AuthGuard>
                  <ChangePasswordPage />
                </AuthGuard>
              }
            />
            <Route path="*" element={<p>404 Not Found</p>} />
          </Routes>
        </main>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
