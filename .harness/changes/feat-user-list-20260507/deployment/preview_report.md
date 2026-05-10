# Preview Report — feat-user-list-20260507

## Build & Preview

```
pnpm build      → ✓
pnpm preview    → http://localhost:4173 (started)
```

## 烟囱测试

| 路径 | 状态码 | console.error 数 | 截图 |
|---|---|---|---|
| `/users` | 200 | 0 | `screenshots/users.png` |
| `/users/u_001` | 200 | 0 | `screenshots/users-detail.png` |
| `/users/not-exist` | 200 (SPA fallback) | 0 | — |

## Bundle Size 对比

| 资源 | 本次 | baseline | Δ |
|---|---|---|---|
| `dist/assets/index-*.js` | 87KB / 31KB gzip | — (首次) | n/a |
| `dist/assets/index-*.css` | 1.4KB | — | n/a |

首次构建无 baseline，本 change 落地后将 31KB 作为下次的 baseline。

## 决议

console.error == 0、bundle 在阈值内、HITL ④ 部署参数已确认，进入阶段 10。
