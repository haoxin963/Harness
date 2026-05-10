import { z } from 'zod';

export const UserRoleSchema = z.enum(['admin', 'editor', 'viewer']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(64),
  email: z.string().email(),
  role: UserRoleSchema,
  createdAt: z.string().datetime(),
});
export type User = z.infer<typeof UserSchema>;

export const UserListItemSchema = UserSchema.pick({
  id: true,
  name: true,
  email: true,
  role: true,
});
export type UserListItem = z.infer<typeof UserListItemSchema>;
