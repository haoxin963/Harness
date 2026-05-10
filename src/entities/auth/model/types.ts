import { z } from 'zod';
import { UserSchema } from '@entities/user';

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const RegisterRequestSchema = z.object({
  name: z.string().min(1).max(64),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const SessionSchema = z.object({
  token: z.string().min(1),
  user: UserSchema,
});
export type Session = z.infer<typeof SessionSchema>;

export const LoginResponseSchema = SessionSchema;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
