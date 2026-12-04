import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { FileItem, SortConfig } from "../types";

export interface FileDataContextValue {
  /** 当前打开的文件夹 id */
  openedKey: string;
  /** 根目录节点 */
  root: FileItem;
  /** 根层级的文件数组（parent 已注入） */
  realFiles: FileItem[];
  /** 打平后的全部节点 */
  flatRealFiles: FileItem[];
  /** path → 文件夹节点 */
  folderByPath: Map<string, FileItem>;
  /** id → 节点 */
  fileById: Map<string, FileItem>;
  /** 当前文件夹节点 */
  currentFolder: FileItem;
  /** 当前文件夹的子项，已按 sortConfig 排序 */
  currentChildren: FileItem[];
  sortConfig: SortConfig;
  setSortConfig: Dispatch<SetStateAction<SortConfig>>;
}

export const FileDataContext = createContext<FileDataContextValue | null>(null);

export const useFileData = (): FileDataContextValue => {
  const value = useContext(FileDataContext);

  if (!value) {
    throw new Error("useFileData 必须在 <FileManager> 内部使用");
  }

  return value;
};
