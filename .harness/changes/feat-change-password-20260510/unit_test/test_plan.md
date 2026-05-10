# Unit Test Plan

## Target Files

- `/Users/haoxin/Documents/project/Harness/src/features/auth/ui/ChangePasswordForm.tsx`
- `/Users/haoxin/Documents/project/Harness/src/shared/api/msw/handlers.ts`

## Test Files

- `/Users/haoxin/Documents/project/Harness/src/features/auth/ui/ChangePasswordForm.test.tsx`

## Cases

- Happy path: 输入正确当前密码和新密码后显示“密码修改成功”，调用 `onSuccess`，并清空三个密码字段。
- Error path: 当前密码错误时显示 `role="alert"`。
- Edge case: 确认密码不匹配时前端阻止提交并显示“确认密码与新密码不一致”。
- Edge case: 新旧密码相同时前端阻止提交并显示“新密码不能与当前密码相同”。
- Edge case: 新密码长度不足时前端阻止提交并显示错误。

## Testing Rules

- 使用 Testing Library 用户视角选择器：`getByLabelText`、`getByRole`、`findByRole`。
- 网络行为通过 MSW handler 处理。
- 不使用全局网络 `vi.mock`。

## Verification

- 最终由 `pnpm run ci` 验证，要求 Vitest 测试总数大于 0 且失败数为 0。
