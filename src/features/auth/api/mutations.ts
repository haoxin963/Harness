import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  login,
  logout,
  getMe,
  register,
  changePassword,
  type LoginRequest,
  type RegisterRequest,
  type ChangePasswordRequest,
} from '@entities/auth';
import { useSessionStore } from '../model/sessionStore';

export const authQueryKeys = {
  me: ['auth', 'me'] as const,
};

export function useLoginMutation() {
  const setSession = useSessionStore((s) => s.setSession);
  const setStatus = useSessionStore((s) => s.setStatus);
  const setError = useSessionStore((s) => s.setError);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (req: LoginRequest) => login(req),
    onMutate: () => {
      setStatus('authenticating');
      setError(null);
    },
    onSuccess: (session) => {
      setSession(session);
      qc.setQueryData(authQueryKeys.me, session.user);
    },
    onError: (e) => {
      const message = e instanceof Error ? e.message : 'Login failed';
      setError(message);
    },
  });
}

export function useRegisterMutation() {
  const setSession = useSessionStore((s) => s.setSession);
  const setStatus = useSessionStore((s) => s.setStatus);
  const setError = useSessionStore((s) => s.setError);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (req: RegisterRequest) => register(req),
    onMutate: () => {
      setStatus('authenticating');
      setError(null);
    },
    onSuccess: (session) => {
      setSession(session);
      qc.setQueryData(authQueryKeys.me, session.user);
    },
    onError: (e) => {
      const message = e instanceof Error ? e.message : 'Registration failed';
      setError(message);
    },
  });
}

export function useLogoutMutation() {
  const clear = useSessionStore((s) => s.clear);
  const qc = useQueryClient();

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      clear();
      qc.clear();
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (req: ChangePasswordRequest) => changePassword(req),
  });
}

/**
 * 刷新页面后用来校验 localStorage 中的 token 是否仍有效。
 * 仅在 token 存在但 user 缺失时启用。
 */
export function useMeQuery() {
  const token = useSessionStore((s) => s.token);
  const user = useSessionStore((s) => s.user);
  const setStatus = useSessionStore((s) => s.setStatus);
  const setSession = useSessionStore((s) => s.setSession);
  const clear = useSessionStore((s) => s.clear);

  return useQuery({
    queryKey: authQueryKeys.me,
    queryFn: async () => {
      setStatus('authenticating');
      try {
        const fetchedUser = await getMe();
        setSession({ token: token ?? '', user: fetchedUser });
        return fetchedUser;
      } catch (err) {
        clear();
        throw err;
      }
    },
    enabled: Boolean(token) && !user,
    retry: false,
    staleTime: 5 * 60_000,
  });
}
