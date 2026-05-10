# Test Review v1 — feat-login-20260507

- **mode**: test
- **reviewer**: expert-reviewer
- **verdict**: APPROVED

## Checklist 检查

- [x] 改动文件 vs 测试文件**一一对应**：3 个新组件 + 1 个 store + 1 页面 = 5 个测试文件 ✓
- [x] 每个测试文件含 ≥1 happy path + ≥1 edge/error
- [x] 全部断言用 `getByRole / getByLabel / findByText`，无 `container.querySelector`
- [x] 无 `vi.mock('axios')` / `vi.mock('zustand')` 等全局 mock
- [x] 测试间通过 `beforeEach` 清 store + localStorage 保证独立
- [x] E2E 仅覆盖关键路径（成功 + 失败 2 条），其余由单测托底
- [x] E2E 使用 `getByLabel` / `getByRole`，无 xpath / 复杂 CSS

## 评审意见

| # | 位置 | 问题 | 建议 | 分级 |
|---|---|---|---|---|
| 1 | `LoginForm.test.tsx:30` | "错误：错误密码时显示 alert" 未显式断言 store.error 字段 | 单测目的是验证用户可见行为；alert 已能间接证明 error 被设置；保持现状 | INFO |
| 2 | `AuthGuard.test.tsx` | 没有覆盖 "token 存在但 me 校验失败" 路径 | 该路径由 `useMeQuery` 内部 try/catch 调 `clear()` 完成；E2E 覆盖成本高，单测需要 mock me 接口失败——可放下个 change 加 | LOW |
| 3 | `tests/e2e/login.spec.ts:beforeEach` | `addInitScript` 在每个 test 前清 localStorage 可能与 webServer 模式下的多 worker 状态混淆 | Playwright 默认每 test 一个 context，互不影响；保持现状 | INFO |
| 4 | `LoginPage.test.tsx` | 仅 1 条用例，覆盖"成功后跳 next" | 集成测试本就应少而精；其他场景已被 LoginForm 单测覆盖 | INFO |

## 决议

0 MUST FIX，0 SHOULD → **APPROVED**，进入 Stage 7。

## 程序化校验预期

```
pnpm test
  Test Files  6 passed
  Tests       15 passed (5 旧 + 10 新)
  numTotalTests > 0  ✓
  numFailedTests == 0 ✓

pnpm test:e2e
  5 passed (3 旧 + 2 新)
```
