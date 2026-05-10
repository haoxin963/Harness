# Spec: 样式（Styling）

## 总则
- 默认使用 **CSS Modules** 或全局 `index.css`；**不**引入运行时 CSS-in-JS（避免 SSR/打包成本）。
- 项目使用 CSS 变量（见 `src/app/index.css`）做主题；**禁止**硬编码颜色 / 间距值。

## 命名

- 类名：BEM-like，`{Component}__{Element}--{Modifier}`，如 `UserTable__row--selected`。
- 不允许深嵌套选择器（> 3 层）。

## 响应式

- 移动优先，断点用 CSS 变量定义：`@media (min-width: var(--bp-md))`。

## 可访问性

- 颜色对比度 ≥ WCAG AA（4.5:1 文字、3:1 图标）。
- 不允许仅靠颜色传达状态（错误必须有图标 / 文字提示）。
- focus ring 不可被去除（`outline: none` 必须配 `box-shadow` 或 `outline` 替代）。

## 反模式
- ❌ inline style 写主题色：`style={{ color: '#ff0000' }}`，请用 CSS 变量。
- ❌ 复制 Tailwind 类成为命名（如 `text-red-500-bold-large`）。
