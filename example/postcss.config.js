// 本测试项目不参与 Tailwind 构建（消费的是 dist 里已编译的 CSS）。
// 这里放一个空配置，是为了阻止 Vite 向上层目录读取仓库根的 postcss.config.cjs，
// 否则会看到 "The `content` option in your Tailwind CSS configuration is missing" 的误导性警告。
export default {
  plugins: {},
};
