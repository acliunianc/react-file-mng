import { createContext, useContext } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";
import type { ContextMenuPosition, ViewMode } from "../types";

export interface UiContextValue {
  viewMode: ViewMode;
  setViewMode: Dispatch<SetStateAction<ViewMode>>;
  contextMenu: ContextMenuPosition | null;
  setContextMenu: Dispatch<SetStateAction<ContextMenuPosition | null>>;
  /** 容器根节点 ref，用于限定全局事件与快捷键的生效范围 */
  containerRef: RefObject<HTMLDivElement | null>;
  /** 正在重命名的文件 id，null 表示没有重命名 */
  renamingId: string | null;
  setRenamingId: Dispatch<SetStateAction<string | null>>;
}

export const UiContext = createContext<UiContextValue | null>(null);

export const useUi = (): UiContextValue => {
  const value = useContext(UiContext);

  if (!value) {
    throw new Error("useUi 必须在 <FileManager> 内部使用");
  }

  return value;
};
