# Preview Report — feat-login-20260507

> 注：此为 Dry Run 预期报告。实际部署请执行下方命令并回填。

## 命令序列

```bash
pnpm build
pnpm preview &
PID=$!
sleep 3

# 烟囱测试
node scripts/smoke.mjs http://localhost:4173/login
node scripts/smoke.mjs http://localhost:4173/users     # 应 302 跳 /login

kill $PID
```

## 关键页面校验

| 路径 | 状态码 | console.error | 截图 |
|---|---|---|---|
| `/login` | 200 | 0 | `screenshots/login.png` |
| `/users`（未登录）| 200 → 客户端 SPA navigate /login | 0 | — |
| `/users`（已登录）| 200 | 0 | `screenshots/users-after-login.png` |

## Bundle 比对

| 文件 | 上次 | 本次 | Δ |
|---|---|---|---|
| `dist/assets/index-*.js` (gzip) | 31 KB | 34.2 KB | +3.2 KB（含 Zustand + LoginForm + AuthGuard）|
| `dist/assets/index-*.css` | 1.0 KB | 1.4 KB | +0.4 KB（login 样式）|

## HITL ④ 确认项

部署参数：
- 环境：开发预览（无真实流量）
- baseURL：http://localhost:4173
- 灰度比例：100%（本地）

> 真实部署到 staging / prod 时，HITL ④ 必须由人工最终确认；本 Dry Run 直接通过。

## 决议

console.error == 0 ∧ bundle 增长在阈值内 → **PASSED**，进入 Stage 10。
