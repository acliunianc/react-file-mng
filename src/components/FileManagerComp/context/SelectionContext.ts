import { createContext, useContext } from "react";
import type { FileItem, FileItemWithFrom } from "../types";

export type ClipboardMode = "copy" | "cut";

export interface ClipboardState {
  mode: ClipboardMode;
  items: FileItemWithFrom[];
}

export interface SelectionContextValue {
  /** 选中项 id 列表（唯一真相） */
  selectedFileIds: string[];
  /** 由 id 派生的选中项对象 */
  selectedItems: FileItem[];
  /** 便于 O(1) 判断选中状态 */
  selectedIdSet: Set<string>;
  /** 剪切中的文件 id 集合 */
  cutIdSet: Set<string>;
  clipboard: ClipboardState | null;
  canPaste: boolean;
  selectByIds: (ids: string[]) => void;
  selectItems: (items: FileItem[]) => void;
  clearSelection: () => void;
  /** 全选当前文件夹 */
  selectAll: () => void;
  copySelection: () => void;
  cutSelection: () => void;
  clearClipboard: () => void;
}

export const SelectionContext = createContext<SelectionContextValue | null>(
  null
);

export const useSelection = (): SelectionContextValue => {
  const value = useContext(SelectionContext);

  if (!value) {
    throw new Error("useSelection 必须在 <FileManager> 内部使用");
  }

  return value;
};
