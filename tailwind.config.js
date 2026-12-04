/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  // 组件库必须带前缀，避免与宿主页面的 Tailwind 类名互相污染
  prefix: 'fm-',
  // preflight 保持开启。
  // 它包含 button/input 等表单元素的 UA 样式重置（border 0、background transparent、
  // padding 0、font inherit），组件里没手写这些重置，依赖它兜底。
  // 由于 src/styles/index.css 把 @tailwind base 嵌套在 .file-mng 内，
  // preflight 会被限定为 `.file-mng *` 这类作用域内选择器，不会污染宿主页面。
  theme: {
    extend: {},
  },
  plugins: [],
}
