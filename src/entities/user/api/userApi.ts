import { z } from 'zod';
import { httpClient } from '@shared/api/httpClient';
import { UserSchema, UserListItemSchema, type User, type UserListItem } from '../model/types';

const ListResponseSchema = z.object({
  items: z.array(UserListItemSchema),
  total: z.number().nonnegative(),
});

export interface ListUsersParams {
  q?: string;
  page?: number;
  pageSize?: number;
}

export async function listUsers(params: ListUsersParams = {}): Promise<{
  items: UserListItem[];
  total: number;
}> {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  search.set('page', String(params.page ?? 1));
  search.set('pageSize', String(params.pageSize ?? 10));
  const data = await httpClient.get(`/api/users?${search.toString()}`);
  return ListResponseSchema.parse(data);
}

export async function getUser(id: string): Promise<User> {
  const data = await httpClient.get(`/api/users/${encodeURIComponent(id)}`);
  return UserSchema.parse(data);
}
