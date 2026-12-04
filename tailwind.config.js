/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  // 组件库必须带前缀，避免与宿主页面的 Tailwind 类名互相污染
  prefix: 'fm-',
  // 不要注入全局 reset，否则会覆盖宿主页面的基础样式
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {},
  },
  plugins: [],
}
