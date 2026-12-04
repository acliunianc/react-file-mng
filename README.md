# react-file-mng

React 文件管理器组件，支持列表/网格视图、拖拽移动、上传、右键菜单与全局快捷键。

# Preview

见 [README 使用示例](#usage)。

## Features

1. 路径与当前文件夹映射、地址栏自动补全
2. 进入文件夹、前进/后退/上一级/主页
3. 移动、删除、复制、粘贴、重命名、新建文件夹
4. 整个文件夹拖拽上传（保留相对路径）
5. 列表视图 / 网格视图切换，按名称/类型/大小/修改时间排序
6. 全局快捷键（与右键菜单解耦，`disabledContextMenu` 时依然可用）
7. 自定义右键菜单、自定义文件图标、工具栏扩展
8. 支持 `Ctrl/⌘ + 点击` 多选、`Shift + 点击` 范围选择
9. 重命名时自动选中主文件名并保留扩展名，`Ctrl+A` 全选文字

## Installation

```shell
npm install react-file-mng
```

> **样式隔离**：本组件的所有 Tailwind 类名都带 `fm-` 前缀，且所有样式都嵌套在
> `.file-mng` 作用域内，因此不会与宿主项目的 Tailwind 类名互相污染。使用时记得引入样式：

```tsx
import "react-file-mng/index.css";
```

## Usage

```tsx
import { useState } from "react";
import { FileManager } from "react-file-mng";
import type { FileItem, FileManagerAction } from "react-file-mng";
import "react-file-mng/index.css";

const initialFiles: FileItem[] = [
  {
    id: "1",
    name: "文档",
    path: "/文档",
    type: "folder",
    size: 0,
    modifiedDate: Date.now(),
    children: [
      {
        id: "1-1",
        name: "readme.md",
        path: "/文档/readme.md",
        type: "file",
        size: 2048,
        modifiedDate: Date.now(),
      },
    ],
  },
];

export default function App() {
  const [files, setFiles] = useState<FileItem[]>(initialFiles);
  const [openedKey, setOpenedKey] = useState("0");
  const actionRef = useRef<FileManagerAction>();

  return (
    <div style={{ height: "80vh" }}>
      <FileManager
        files={files}
        openedKey={openedKey}
        actionRef={actionRef}
        onNavigate={async (file) => {
          // file 为 null 表示地址栏输入的路径不存在
          if (file) setOpenedKey(file.id);
        }}
        onRename={async (file, value) => {
          // 只有真正发生改变时才会回调，且每次重命名只调用一次
          setFiles((prev) => rename(prev, file.id, value));
        }}
        onDelete={async (from, ids) => {
          setFiles((prev) => remove(prev, ids));
        }}
        onPaste={async (to, items) => {
          setFiles((prev) => paste(prev, to.id, items));
        }}
        onMove={async (from, to, items) => {
          setFiles((prev) => move(prev, from.id, to.id, items));
        }}
        onCreateFolder={async (from) => {
          setFiles((prev) => createFolder(prev, from.id));
        }}
        onUpload={async (to, files) => {
          // files[i].path 已是 `目标目录/相对路径`
          await api.upload(files);
        }}
        onDownload={(file) => {
          window.open(file.path);
        }}
        onReload={async (folder) => {
          await api.reload(folder.id);
        }}
        onError={(error, action) => {
          // 所有异步回调抛错都会汇总到这里
          message.error(`${action} 失败`);
        }}
      />
    </div>
  );
}
```

`rename` / `remove` / `paste` / `move` / `createFolder` 等业务函数由使用方自行实现，
本项目只负责视图与交互编排——组件内部**不会**修改你传入的 `files`。

## 图标

内置扩展名图标表**默认开启**，常见文件类型会自动显示对应图标，无需自己找图标：

```tsx
// 零配置，直接享受类型图标
<FileManager files={files} openedKey="/" />
```

覆盖约 130 个扩展名，按类型区分图标与颜色：图片、视频、音频、PDF、文档、
表格、演示、压缩包、代码、纯文本、字体、可执行、数据库、镜像、密钥、配置等。
图标取自 `@heroicons/react`（本库依赖，无需额外安装）。

优先级从高到低：

```
customIcons 命中  →  自定义图标
  ↓ 未命中
defaultIcons=true →  内置扩展名表
  ↓ 未命中
兜底              →  图片 / 蓝色文档图标
```

关闭内置表（退回旧的两级兜底，`customIcons` 仍然生效）：

```tsx
<FileManager files={files} openedKey="/" defaultIcons={false} />
```

自定义图标（可与内置表共存，命中时覆盖内置图标）：

```tsx
<FileManager
  files={files}
  openedKey="/"
  customIcons={[
    { extension: ["psd", "ai"], render: (file) => <MyDesignIcon name={file.name} /> },
  ]}
/>
```

也可以直接复用内置数据：

```tsx
import { defaultIconPresets, getDefaultIconPreset, hasDefaultIcon } from "react-file-mng";
```

## 快捷键

| 快捷键 | 功能 | 说明 |
| --- | --- | --- |
| `Ctrl/⌘ + A` | 全选 | 焦点在输入框内时保留浏览器原生「全选文字」 |
| `Ctrl/⌘ + C` | 复制 | |
| `Ctrl/⌘ + X` | 剪切 | |
| `Ctrl/⌘ + V` | 粘贴 | |
| `Delete` | 删除 | |
| `F2` | 重命名 | |

- `macOS` 的 `Command` 与 `Ctrl` 等价，配置里统一写 `Ctrl+X` 即可。
- 快捷键在文件管理器容器内且页面可见时才生效，不会影响页面其他区域。
- 即使 `disabledContextMenu` 关闭了右键菜单，快捷键依然可用。

## Doc

| 参数                | 必填 | 说明                                             | 默认值   | 类型                                                                 |
| ------------------- | ---- | ------------------------------------------------ | -------- | -------------------------------------------------------------------- |
| files               | 是   | 文件树数据                                       |          | [`FileItem`](#FileItem)[]                                            |
| openedKey           | 是   | 当前打开的文件夹 id                              |          | `string`                                                             |
| defaultViewMode     |      | 默认视图                                         | `"list"` | [`ViewMode`](#ViewMode)                                              |
| disabledContextMenu |      | 禁用右键菜单（不影响快捷键）                     | `false`  | `boolean`                                                            |
| contextMenuItems    |      | 自定义右键菜单                                   |          | ([`MenuItem`](#MenuItem)｜[`SeparatorItem`](#SeparatorItem))[]       |
| actionRef           |      | 命令式 API                                       |          | `MutableRefObject<FileManagerAction \| undefined>`                   |
| style               |      | 容器样式                                         |          | `CSSProperties`                                                      |
| customIcons         |      | 自定义图标（优先级高于内置图标表）               |          | `CustomIcon[]`                                                       |
| defaultIcons        |      | 是否启用内置扩展名图标表，默认 `true`            |          | `boolean`                                                            |
| onNavigate          |      | 进入文件夹 / 地址栏跳转                          |          | `(file: FileItem \| null, path: string) => Promise<any>`             |
| onDoubleClickItem   |      | 双击任意项                                       |          | `(file: FileItem \| null, path: string) => Promise<any>`             |
| onPaste             |      | 粘贴（复制 → 粘贴）                              |          | `(to: FileItem, files: FileItem[]) => Promise<any>`                  |
| onDelete            |      | 删除                                             |          | `(from: FileItem, ids: string[], files: FileItem[]) => Promise<any>` |
| onCreateFolder      |      | 新建文件夹                                       |          | `(from: FileItem) => Promise<any>`                                   |
| onMove              |      | 移动（剪切 → 粘贴 或拖拽）                       |          | `(from: FileItem, to: FileItem, files: FileItem[]) => Promise<any>`  |
| onRename            |      | 重命名（仅值改变时触发一次）                     |          | `(file: FileItem, value: string) => Promise<any>`                    |
| onUpload            |      | 拖拽/选择文件上传                                |          | `(to: FileItem, files: FileWithPath[]) => Promise<any>`              |
| onDownload          |      | 下载                                             |          | `(file: FileItem) => void`                                           |
| onReload            |      | 刷新当前目录                                     |          | `(file: FileItem) => Promise<any>`                                   |
| onError             |      | 异步回调失败时的统一错误处理                     |          | `(error: unknown, action: FileManagerActionName) => void`            |
| toolBarToolRender   |      | 自定义工具栏按钮                                 |          | `(params) => ReactNode`                                              |

所有 `on*` 回调返回 `Promise`：成功后才推进内部状态，失败会走 `onError`，不会产生「界面已跳转但数据没变」的错乱。

## Types

### FileItem

```ts
interface FileItem {
  id: string;
  name: string;
  path: string;
  type: "file" | "folder";
  size: number;
  modifiedDate: string | number;
  extension?: string;
  children?: FileItem[];
  /** 由组件内部以不可枚举属性注入，不会参与 JSON 序列化 */
  parent?: FileItem;
  previewImage?: string | ReactNode;
}
```

### ViewMode

```ts
type ViewMode = "grid" | "list";
```

### SortConfig

```ts
interface SortConfig {
  field: "name" | "type" | "size" | "modifiedDate";
  direction: "asc" | "desc";
}
```

### CustomIcon

```ts
interface CustomIcon {
  extension: string | string[];
  render: (file: FileItem) => ReactNode;
}
```

### MenuItem

```ts
interface MenuItem {
  key: string;
  label: ReactNode;
  type?: "item";
  onClick?: (
    selectedItems: FileItem[],
    currentFolder: FileItem,
    item: MenuItem,
    actions: Actions
  ) => void;
  disabled?:
    | boolean
    | ((selectedItems: FileItem[], currentFolder: FileItem, item: MenuItem) => boolean);
  shortcut?: string; // 例如 "Ctrl+A"、"Delete"、"F2"
  danger?: boolean;
}
```

### SeparatorItem

```ts
interface SeparatorItem {
  type: "separator";
}
```

## 从 1.x 升级到 2.x

| 变化 | 1.x | 2.x |
| --- | --- | --- |
| 类型导出 | 未导出，需手抄 | 直接从包导入 `FileItem`、`MenuItem` 等 |
| 内部工具函数 | 需自行实现 `deepFind`/`deepMap` | 已导出 `deepFind`、`deepMap`、`flattenTree`、`sortFileItems`、`joinPath` 等 |
| 删除列表 | 需自行维护 `editing` 字段 | 内部用 `renamingId` 管理，`FileItem.editing` 已移除 |
| 快捷键 | 依赖右键菜单渲染 | 与菜单解耦，`disabledContextMenu` 时仍生效 |
| 错误处理 | 所有异常被静默吞掉 | 新增 `onError` 统一回调 |
| `actionRef.setCurrentFolder` | 支持 | 已移除（当前目录由 `openedKey` 驱动） |
| 依赖 | 打包 `moment`、`uuid`、`classnames` | 全部移除，产物体积减少约 65% |
| 样式隔离 | 全局 Tailwind，可能与宿主冲突 | 全部类名加 `fm-` 前缀并嵌套在 `.file-mng` 内 |
| 文件图标 | 仅区分「图片 / 其他文档」 | 新增内置扩展名图标表（默认开启） |

> **样式隔离**：2.x 起所有样式都带 `fm-` 前缀并限定在 `.file-mng` 作用域内，
> 因此不会污染宿主页面。但如果你此前用无前缀的类名（如 `.flex`）去覆盖组件内部样式，
> 2.x 中将不再生效 —— 请改用 `fm-*` 类名，或直接定制公开钩子 `.file-mng`。

## Development

本仓库是 pnpm workspace。`example/` 是其中的测试项目，通过
`"react-file-mng": "workspace:*"` 链接到库本身，走真实 `exports` 解析。

```shell
pnpm install     # 一次安装库与 example/ 的依赖
pnpm typecheck   # tsc --noEmit
pnpm lint        # eslint
pnpm test        # vitest
pnpm build       # rollup

# 启动样式隔离测试项目（需先 pnpm build）
pnpm --filter file-mng-playground dev
```

## License

MIT
