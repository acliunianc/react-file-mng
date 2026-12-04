# 前缀隔离测试项目

用于验证 `react-file-mng` 的 `fm-` 前缀是否真正实现了样式隔离，以及组件的交互行为是否正常。

## 快速开始

本测试项目是仓库 pnpm workspace 的成员（见根目录 `pnpm-workspace.yaml`），
通过 `"react-file-mng": "workspace:*"` 链接到仓库根包。

```bash
# 在仓库根目录执行一次即可（会同时安装本测试项目的依赖）
pnpm install

# 构建组件库产物（本测试项目消费的是 dist，不是 src）
pnpm build

# 启动测试项目
pnpm --filter file-mng-playground dev
```

打开 http://localhost:5173 即可。

> `vite.config.ts` 会校验 `dist/index.js` 与 `dist/index.css` 是否存在，
> 缺失时直接报错并提示先构建。改完组件库代码后需要重新 `pnpm build`。

### 为什么不用 `pnpm link`

`pnpm link` 是为「仓库外部的另一个项目」设计的：它会往 `package.json` 写入真实版本号，
并依赖全局 store 与全局链接状态，CI 上不好复现。

同一仓库内两个包互相引用，pnpm 推荐的机制是 workspace。除了更稳定，它还有一个
关键好处：**解析链和真实消费者完全一致**。

```
node_modules/react-file-mng (junction/软链)
  -> package.json 的 exports
    -> dist/index.js、dist/index.css
```

因此 `vite.config.ts` 里**刻意不写 alias**。用 alias 直接指向 `../dist` 会绕过 `exports`
字段，一旦 `exports`/`types` 配错（例如 CSS 子路径写错），测试环境仍然一切正常，
但真实用户 `import "react-file-mng/index.css"` 会直接失败 —— 而提前发现这类问题
正是这个环境的价值。

可自行验证：把根 `package.json` 的 `"./index.css"` 改成一个不存在的路径，
`pnpm --filter file-mng-playground build` 会立刻报 `Rollup failed to resolve import`。

## 验证思路

### 一、前缀隔离（自动断言）

页面顶部有 5 条自动断言，在真实渲染后读取 `computedStyle` 得出：

| 断言 | 验证点 |
| --- | --- |
| 库内已无 `.flex` 等无前缀工具类 | 源码已全部改写为 `fm-` |
| 所有后代元素均使用 `fm-` 前缀类 | 无遗漏 |
| 工具栏样式与「干净对照」完全一致 | 组件未被宿主样式干扰 |
| 级联层：宿主元素选择器不应压过组件库类 | 组件库 CSS 不得被 `@layer` 包裹 |
| 公开钩子 `.file-mng` 可被宿主覆盖 | 定制能力保留（预期行为） |

其中「干净对照」的做法是：在 `.file-mng` 之外动态创建一个只挂同样 `fm-*` 类名的节点，读取它与真实节点的 `computedStyle` 做对比。两者不一致就说明真实节点被外部样式污染了。

B 组里还有一条**对照组**断言：把同样的类规则放进 `@layer` 包装，用宿主元素选择器去打它，结果必然是 `block`（宿主赢）。这条断言的作用是证明 A7 的检测项真实有效：如果哪天组件库又被 `@layer` 包起来，A7 会立刻变红。

### 二、污染源（`src/host-pollution.css`）

为了制造真实的冲突场景，宿主页面故意写了：

```css
.fm-flex { display: block !important; }  /* 攻击组件库的前缀类 */
.fm-h-5  { height: 99px !important; }
.flex    { display: block !important; }  /* 攻击旧的无前缀类名 */
.file-mng { outline: 2px dashed purple; } /* 公开钩子，允许覆盖 */
```

`main.tsx` 里刻意把加载顺序写成「组件库 CSS → 宿主 CSS」，模拟宿主覆盖组件库的最坏情况。

### 三、交互回归清单

页面底部有手工测试清单，重点覆盖两个历史 bug：

- **F2 后在输入框内按 `Ctrl+A`**：只应全选输入框文字，不应全选文件列表
- **页面滚动后右键**：菜单应精确跟随鼠标，不能偏移

## 目录结构

```
example/
├── index.html
├── vite.config.ts              # 别名指向 ../dist，并校验产物存在
├── src/
│   ├── main.tsx                # 样式加载顺序：库 CSS → 宿主 CSS
│   ├── App.tsx                 # 断言面板 + 组件实例 + API 面板 + 回归清单
│   ├── data.ts                 # 测试数据（多级目录 / 图片 / 长列表）
│   ├── host.css                # 宿主基础样式
│   ├── host-pollution.css      # 故意的污染样式
│   └── useIsolationAssertions.ts  # 断言实现
└── package.json
```

## 补充说明

- 本测试项目**不安装 tailwindcss**。它直接消费 `dist/index.css`（已编译产物），
  不参与组件库的 Tailwind 构建，这样才能验证发布出去的 CSS 是否正确。
- 如果你在 `example` 目录下看到 `content option is missing` 的 Tailwind 警告，
  那是 Vite 从上层目录读到了仓库根的 `postcss.config.cjs` 所致，不影响验证结果。
