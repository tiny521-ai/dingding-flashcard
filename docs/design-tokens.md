# Qwerty Learner 设计 Token 提取

来源：github.com/RealKai42/qwerty-learner

## 调色板

| Token | 值 | 用途 |
|-------|-----|------|
| primary | `#6366f1` (indigo-500) | 主色 |
| indigo-400 | `#818cf8` | 按钮、边框、theme-color |
| indigo-600 | Tailwind 默认 | 文本高亮 |
| 浅色背景 | `#faf9ff` | 全局页面背景 |
| 卡片背景 | `#ffffff` | 卡片、按钮、列表 |
| 灰色文本 | gray-400/500/600 | 暗显/次级/正文 |
| 标题文本 | gray-800 | 浅色模式标题 |
| 深色背景 | gray-900 | 暗色模式页面 |
| 深色卡片 | gray-800 | 暗色模式卡片 |

## 语义色
- 正确：green-400/green-600
- 错误：red-400/red-600
- 跳过：orange-400

## 字体

| Token | 值 |
|-------|-----|
| 正文字体 | -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif |
| 单词字体 | `font-mono` (ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas) |
| 单词大小 | 28px (手机), 48px (桌面) |
| 翻译大小 | 18px |

## 卡片样式

```css
.card {
  background: #ffffff;
  border: 2px solid indigo-400;
  border-radius: 0.75rem; /* rounded-xl */
  box-shadow:
    0px 100px 80px rgba(50, 46, 129, 0.07),
    0px 41.7776px 33.4221px rgba(50, 46, 129, 0.0503198),
    0px 22.3363px 17.869px rgba(50, 46, 129, 0.0417275),
    0px 12.5216px 10.0172px rgba(50, 46, 129, 0.035),
    0px 6.6501px 5.32008px rgba(50, 46, 129, 0.0282725),
    0px 2.76726px 2.21381px rgba(50, 46, 129, 0.0196802);
}
```

## 词片样式 (word-chip)

```css
.word-chip {
  display: flex;
  height: 2.5rem;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  border-radius: 0.375rem; /* rounded-md */
  border: 2px solid indigo-400;
  background: #ffffff;
  padding: 0.125rem 0.5rem;
  transition: colors 100ms;
}
.word-chip:hover {
  background: indigo-100;
}
.word-chip > span {
  font-family: monospace;
  font-size: 1.5rem; /* 24px */
  font-weight: 300;
  color: gray-600;
}
```

## 动画

| 动画 | 值 |
|------|-----|
| 颜色过渡 | `transition-colors duration-300` |
| 悬停 | `transition-colors duration-100` |
| 错误抖动 | `shake 0.82s cubic-bezier(0.36, 0.07, 0.19, 0.97)` |
| 淡入 | 300ms ease-in |
| 淡出 | 100ms ease-out |
| 旋转 | 1s linear infinite |

## 抖动关键帧

```css
@keyframes shake {
  10%, 90% { transform: translate3d(-1px, 0, 0); }
  20%, 80% { transform: translate3d(2px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
  40%, 60% { transform: translate3d(4px, 0, 0); }
}
```

## 暗色模式
- 策略：Tailwind `class` 策略 (`darkMode: 'class'`)
- 过渡：`body { transition: colors 300ms }`
- 检测顺序：localStorage → prefers-color-scheme → 默认浅色

## 品牌按钮

```css
.btn-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  background: indigo-400;
  padding: 0.25rem 1.5rem;
  font-size: 1.125rem;
  color: white;
}
.btn-primary:hover {
  opacity: 0.9;
}
```
