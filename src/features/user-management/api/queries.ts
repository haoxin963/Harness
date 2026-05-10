import { useQuery } from '@tanstack/react-query';
import { listUsers, getUser, type ListUsersParams } from '@entities/user/api/userApi';

export const userQueryKeys = {
  all: ['users'] as const,
  list: (params: ListUsersParams) => [...userQueryKeys.all, 'list', params] as const,
  detail: (id: string) => [...userQueryKeys.all, 'detail', id] as const,
};

export function useUsersQuery(params: ListUsersParams) {
  return useQuery({
    queryKey: userQueryKeys.list(params),
    queryFn: () => listUsers(params),
  });
}

export function useUserQuery(id: string) {
  return useQuery({
    queryKey: userQueryKeys.detail(id),
    queryFn: () => getUser(id),
    enabled: Boolean(id),
  });
}
