import "./styles/index.css";

export { default as FileManager } from "./components/FileManagerComp";

export type {
  CustomIcon,
  FileItem,
  FileItemWithFrom,
  FileManagerAction,
  FileManagerProps,
  FileType,
  FileWithPath,
  MenuItem,
  MenuItems,
  SeparatorItem,
  SortConfig,
  SortField,
  ViewMode,
} from "./components/FileManagerComp/types";

export {
  deepFind,
  deepMap,
  flattenTree,
  formatByte,
  formatDateTime,
  getExtension,
  isImageExtension,
  joinPath,
  normalizePath,
  sortFileItems,
} from "./utils";

// 内置扩展名图标表：既可直接使用，也可作为编写 customIcons 的参考
export {
  defaultIconPresets,
  getDefaultIconPreset,
  hasDefaultIcon,
  resolveDefaultIcon,
} from "./utils/defaultIcons";
