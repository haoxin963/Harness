# Test Plan: feat-user-register-20260510

## 单元测试

| 文件 | 用例数 | 覆盖场景 |
|---|---|---|
| `RegisterForm.test.tsx` | 4 | happy path、邮箱冲突、邮箱格式校验、密码长度校验 |
| `RegisterPage.test.tsx` | 2 | 注册成功跳转、已登录跳走 |

**新增单测**：6 条

## E2E 测试

| 文件 | 用例数 | 覆盖场景 |
|---|---|---|
| `register.spec.ts` | 3 | 注册成功流程、邮箱冲突、登录页跳转 |

**新增 E2E**：3 条

## 测试执行结果

```
Test Files  8 passed (8)
     Tests  21 passed (21)
  Duration  1.35s
```

## 验收标准检查

- AC1：`pnpm test` 通过 ✅，新增用例 6 条（≥ 4 ✅）
- AC2：`pnpm test:e2e` 待执行（新增 3 条 E2E）
