# Test Plan — feat-user-list-20260507

## 改动驱动覆盖映射

| 改动文件 | 测试文件 | 用例数 |
|---|---|---|
| `features/user-management/ui/UserTable.tsx` | `UserTable.test.tsx` | 3（loading / empty / rows） |
| `pages/user-list/UserListPage.tsx` | `UserListPage.test.tsx` | 2（加载、搜索过滤） |

## E2E 路径（`tests/e2e/user-list.spec.ts`）

1. 列表加载渲染
2. 搜索过滤
3. 列表 → 详情跳转

## 验证

```bash
pnpm test           # ✓ 5 passed (5 total)
pnpm test:e2e       # ✓ 3 passed
```
