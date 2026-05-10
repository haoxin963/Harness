# Domain Model

## User

| 字段 | 类型 | 约束 |
|---|---|---|
| id | string | non-empty；全局唯一；前缀 `u_` |
| name | string | 1–64 字符 |
| email | string | RFC 5322 |
| role | `'admin' \| 'editor' \| 'viewer'` | union，**禁止 enum** |
| createdAt | string | ISO-8601 datetime |

定义位置：`src/entities/user/model/types.ts`（Zod schema 是真源）

## 业务规则

- `admin` 可见所有用户；`editor` 不可见 `admin`；`viewer` 只能看自己。
- email 必须经过 Zod 校验；不允许 UI 里再做正则。
- 新建用户的 `id` 由后端生成，前端不要 mock UUID。

## 派生数据

```ts
// 列表只回 id/name/email/role；不回 createdAt（节省带宽）
export const UserListItemSchema = UserSchema.pick({ id: true, name: true, email: true, role: true });
```

## 字段隐性约束（容易踩坑）

- 后端可能返回 `null` 的 email——schema 保留 string 校验，遇到 null 时直接 throw `HttpError`，不要 `?? ''` 兜底。
- `role` 仅三个值；遇到未知值（如后端新增 `super`）应在 Zod schema 失败时主动暴露而非默默降级。
