---
name: deploy-verify
description: 阶段 9 — 部署/预览验证。触发场景："部署验证"、"preview"、"构建检查"、"打包后看效果"。校验 vite build 产物可以被 vite preview 起起来，关键页面 console.error 为 0，bundle 大小未恶化。
---

# Skill: deploy-verify

## 何时触发
阶段 8 CI 通过后，进入阶段 9。

## 输入
- 已构建好的 `dist/`
- `deployment/` 目录（用于落产出）

## 步骤

```bash
# 1. 构建（如果 CI 没有 build 产物缓存）
pnpm build

# 2. 启 preview
pnpm preview &
PID=$!
sleep 3

# 3. 烟囱测试关键页面
node scripts/smoke.mjs http://localhost:4173/users   # 自定义脚本，含 console.error 计数
node scripts/smoke.mjs http://localhost:4173/users/u_001

# 4. 关停
kill $PID

# 5. bundle size 报告
ls -la dist/assets/*.js | awk '{print $5, $9}' > deployment/bundle_size.txt
```

## 产出
- `deployment/preview_report.md`：含
  - 构建产物大小（与上次 baseline 对比）
  - 关键页面截图（path + sha256）
  - console.error 数量（每页面）

## 失败回退
- console.error > 0 → 回阶段 3
- bundle 单 chunk > 250KB（gzip 后）且未 documented → 加 dynamic import 或回阶段 3 切代码分割

## Checklist
- [ ] `pnpm build` 退出码 0
- [ ] `pnpm preview` 启动成功
- [ ] 关键页面 console.error == 0
- [ ] bundle 大小较 baseline 增长 ≤ 10%
