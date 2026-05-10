# API Contracts

> 真源是 `entities/{x}/api/*.ts` 中的 Zod schema。本文档仅提供可读的契约视图。

## GET `/api/users`

**Query**:

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| q | string | - | 模糊匹配 name / email |
| page | number | 1 | 1-based |
| pageSize | number | 10 | ≤ 100 |

**Response 200**:

```json
{
  "items": [
    { "id": "u_001", "name": "Alice", "email": "alice@x.com", "role": "admin" }
  ],
  "total": 5
}
```

## GET `/api/users/:id`

**Response 200**:

```json
{
  "id": "u_001",
  "name": "Alice",
  "email": "alice@x.com",
  "role": "admin",
  "createdAt": "2026-04-01T08:00:00.000Z"
}
```

**404**:

```json
{ "message": "Not Found" }
```

## Mock

dev / test 下由 MSW 拦截，handlers 见 `src/shared/api/msw/handlers.ts`。修改 mock 必须**与契约同步**——任一处变更后强制 `pnpm typecheck && pnpm test`。

## 契约变更流程

1. 后端发出契约变更通告。
2. 在新 change 中**先**改 `entities/{x}/model/types.ts` 的 schema。
3. typecheck 自动暴露所有调用方需要更新的位置。
4. 同步更新 MSW handlers、单测 fixture、文档。
5. 在 `summary.md` 标注契约变更并附后端通告链接。
