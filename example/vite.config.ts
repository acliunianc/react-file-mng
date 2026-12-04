import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

/*
 * 说明（为什么这里没有 alias）
 * ------------------------------------------------------------------
 * 组件库通过 pnpm workspace 链接进来（"react-file-mng": "workspace:*"），
 * 解析链和真实消费者完全一致：
 *   node_modules/react-file-mng（软链）
 *     -> package.json 的 exports
 *       -> dist/index.js、dist/index.css
 *
 * 因此这里刻意不写 alias。以前用 alias 直接指向 ../dist 会绕过 exports 字段，
 * 一旦 exports / types 配错（比如 CSS 子路径写错），playground 仍然正常，
 * 但真实用户会挂 —— 那正是这个环境应该提前发现的问题。
 *
 * 注意：验证的是「发布产物」dist，不是 src 源码，所以改源码后需要重新 build。
 */
const repoRoot = fileURLToPath(new URL("..", import.meta.url)).replace(/\\/g, "/");
const distEntry = `${repoRoot}dist/index.js`;
const distCss = `${repoRoot}dist/index.css`;

if (!existsSync(distEntry) || !existsSync(distCss)) {
  const missing = [
    existsSync(distEntry) ? "" : distEntry,
    existsSync(distCss) ? "" : distCss,
  ]
    .filter(Boolean)
    .join(" ");

  throw new Error(
    `\n[example] 未找到组件库产物，请先在仓库根目录执行：\n  pnpm build\n\n缺少：${missing}\n`
  );
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
  optimizeDeps: {
    // 本地 workspace 包，跳过预打包，保证每次刷新拿到最新 dist
    exclude: ["react-file-mng"],
  },
});
