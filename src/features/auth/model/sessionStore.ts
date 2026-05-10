import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { registerTokenGetter } from '@shared/api/httpClient';
import type { Session } from '@entities/auth';
import type { User } from '@entities/user';

export type AuthStatus = 'anonymous' | 'authenticating' | 'authenticated' | 'error';

interface SessionState {
  token: string | null;
  user: User | null;
  status: AuthStatus;
  error: string | null;

  setSession: (s: Session) => void;
  setStatus: (s: AuthStatus) => void;
  setError: (msg: string | null) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      status: 'anonymous',
      error: null,

      setSession: (s) =>
        set({ token: s.token, user: s.user, status: 'authenticated', error: null }),
      setStatus: (status) => set({ status }),
      setError: (error) => set({ error, status: error ? 'error' : 'anonymous' }),
      clear: () => set({ token: null, user: null, status: 'anonymous', error: null }),
    }),
    {
      name: 'harness-session-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ token: s.token, user: s.user }),
    },
  ),
);

// 注册 token getter 是模块加载时的副作用。重复 import 时是幂等覆盖（最后一次生效），
// 测试环境亦安全——renderWithProviders 使用真实 store，不需要 mock 此处。
registerTokenGetter(() => useSessionStore.getState().token);
