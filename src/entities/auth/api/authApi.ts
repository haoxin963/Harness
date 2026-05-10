import { httpClient } from '@shared/api/httpClient';
import { UserSchema, type User } from '@entities/user';
import {
  LoginResponseSchema,
  type LoginRequest,
  type LoginResponse,
  type RegisterRequest,
} from '../model/types';

export async function login(req: LoginRequest): Promise<LoginResponse> {
  const data = await httpClient.post('/api/auth/login', req);
  return LoginResponseSchema.parse(data);
}

export async function register(req: RegisterRequest): Promise<LoginResponse> {
  const data = await httpClient.post('/api/auth/register', req);
  return LoginResponseSchema.parse(data);
}

export async function logout(): Promise<void> {
  await httpClient.post('/api/auth/logout', {});
}

export async function getMe(): Promise<User> {
  const data = await httpClient.get('/api/auth/me');
  return UserSchema.parse(data);
}
