import type {
  CSSProperties,
  MutableRefObject,
  ReactNode,
  RefObject,
} from "react";

export type FileType = "file" | "folder";

export interface FileItem {
  id: string;
  name: string;
  path: string;
  type: FileType;
  size: number;
  modifiedDate: string | number;
  extension?: string;
  children?: FileItem[];
  /** 父节点引用，由组件内部以不可枚举属性注入 */
  parent?: FileItem;
  previewImage?: string | ReactNode;
}

export type ViewMode = "grid" | "list";

export type SortField = keyof Pick<
  FileItem,
  "name" | "type" | "size" | "modifiedDate"
>;

export interface SortConfig {
  field: SortField;
  direction: "asc" | "desc";
}

export interface CustomIcon {
  extension: string | string[];
  render: (file: FileItem) => ReactNode;
}

export interface FileWithPath {
  file: File;
  path: string;
}

/** 附带「来源文件夹」信息的文件项，用于剪切后的粘贴目标推导 */
export interface FileItemWithFrom extends FileItem {
  from: FileItem;
}

/** 一次成功导航的历史快照 */
export interface HistoryRecord {
  /** 历史项自身的唯一 id（区别于文件 id） */
  id: string;
  path: string;
  record: FileItem;
}

export type FileManagerActionName =
  | "navigate"
  | "paste"
  | "delete"
  | "createFolder"
  | "move"
  | "rename"
  | "upload"
  | "reload";

/** 通过 `actionRef` 暴露给使用者的命令式 API */
export interface FileManagerAction {
  getSelectedItems: () => FileItem[];
  getSelectedFileIds: () => string[];
  getCopySelectedItems: () => FileItem[];
  getCutSelectedItems: () => FileItemWithFrom[];
  getViewMode: () => ViewMode;
  getPath: () => string;
  getRealFiles: () => FileItem[];
  getFlatRealFiles: () => FileItem[];
  setSelectedItems: (items: FileItem[]) => void;
  setSelectedFileIds: (ids: string[]) => void;
  setViewMode: (mode: ViewMode) => void;
}

export interface ToolBarToolRenderParams {
  actions: {
    viewMode: ViewMode;
    setViewMode: (mode: ViewMode) => void;
  };
  doms: React.FunctionComponent[];
}

export type ToolBarToolRender = (params: ToolBarToolRenderParams) => ReactNode;

/** 菜单/快捷键共用的动作集合 */
export interface Actions {
  onClose?: () => void;
  onCopy?: () => void;
  onCut?: () => void;
  onPaste?: () => void;
  onDelete?: () => void;
  onRename?: () => void;
  onDownload?: () => void;
  onUpload?: () => void;
  onCreateFolder?: () => void;
  onSelectAll?: () => void;
}

export type MenuItemDisabled =
  | boolean
  | ((
      selectedItems: FileItem[],
      currentFolder: FileItem,
      item: MenuItem
    ) => boolean);

export interface MenuItem {
  key: string;
  label: ReactNode;
  type?: "item";
  onClick?: (
    selectedItems: FileItem[],
    currentFolder: FileItem,
    item: MenuItem,
    actions: Actions
  ) => void;
  disabled?: MenuItemDisabled;
  /** 形如 "Ctrl+A" / "Delete" / "F2" */
  shortcut?: string;
  danger?: boolean;
}

export interface SeparatorItem {
  type: "separator";
}

export type MenuItems = (MenuItem | SeparatorItem)[];

export interface FileManagerProps {
  /** 文件树数据 */
  files: FileItem[];
  /** 当前打开的文件夹 id */
  openedKey: string;
  defaultViewMode?: ViewMode;
  /** 禁用右键菜单（不影响键盘快捷键） */
  disabledContextMenu?: boolean;
  /** 自定义右键菜单项 */
  contextMenuItems?: MenuItems;
  /** 命令式 API */
  actionRef?: MutableRefObject<FileManagerAction | undefined>;
  style?: CSSProperties;
  customIcons?: CustomIcon[];
  /**
   * 是否启用内置的扩展名图标表（默认 true）。
   * 开启后常见文件类型会自动显示对应图标，无需自己找图标；
   * 传 false 退回「图片 / 其他文档」的两级兜底。`customIcons` 始终优先。
   */
  defaultIcons?: boolean;
  /** 导航（进入文件夹 / 地址栏跳转）时触发 */
  onNavigate?: (file: FileItem | null, path: string) => Promise<unknown>;
  onDoubleClickItem?: (file: FileItem | null, path: string) => Promise<unknown>;
  onPaste?: (to: FileItem, files: FileItem[]) => Promise<unknown>;
  onDelete?: (
    from: FileItem,
    ids: string[],
    files: FileItem[]
  ) => Promise<unknown>;
  onCreateFolder?: (from: FileItem) => Promise<unknown>;
  onMove?: (from: FileItem, to: FileItem, files: FileItem[]) => Promise<unknown>;
  onRename?: (file: FileItem, value: string) => Promise<unknown>;
  onUpload?: (to: FileItem, files: FileWithPath[]) => Promise<unknown>;
  onDownload?: (file: FileItem) => void;
  onReload?: (file: FileItem) => Promise<unknown>;
  /** 异步操作失败时的统一回调，默认输出到控制台 */
  onError?: (error: unknown, action: FileManagerActionName) => void;
  toolBarToolRender?: ToolBarToolRender;
}

/** 内部组件使用的容器 ref 类型 */
export type ContainerRef = RefObject<HTMLDivElement | null>;

/** 右键菜单坐标（视口坐标 clientX / clientY） */
export interface ContextMenuPosition {
  x: number;
  y: number;
}
