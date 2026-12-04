import { useMemo } from "react";
import { flattenTree, sortFileItems } from "../../../utils";
import type { FileItem, SortConfig } from "../types";

export const ROOT_ID = "0";

/** 注入不可枚举的 parent 引用，避免 JSON 序列化时产生循环引用 */
const attachParent = (list: FileItem[], parent: FileItem | null): FileItem[] =>
  list.map((item) => {
    const node: FileItem = { ...item };
    Object.defineProperty(node, "parent", {
      value: parent,
      configurable: true,
      writable: true,
      enumerable: false,
    });

    if (item.children?.length) {
      node.children = attachParent(item.children, node);
    }

    return node;
  });

const createRootNode = (children: FileItem[]): FileItem => ({
  id: ROOT_ID,
  path: "/",
  name: "根目录",
  type: "folder",
  children,
  size: 0,
  modifiedDate: 0,
});

export interface FileTreeResult {
  /** 根目录节点 */
  root: FileItem;
  /** 根层级的文件数组（父引用已注入） */
  realFiles: FileItem[];
  /** 打平后的全部节点 */
  flatRealFiles: FileItem[];
  fileById: Map<string, FileItem>;
  folderByPath: Map<string, FileItem>;
  currentFolder: FileItem;
  currentChildren: FileItem[];
}

/**
 * 由 `files + openedKey + sortConfig` 派生内部文件树。
 * 全程返回新对象，绝不修改使用者传入的 `files`。
 */
export const useFileTree = (
  files: FileItem[],
  openedKey: string,
  sortConfig: SortConfig
): FileTreeResult => {
  const { root, realFiles, flatRealFiles, fileById, folderByPath } = useMemo(() => {
    const nodes = attachParent(files, null);
    const matched = nodes.find((item) => item.id === openedKey);
    const tree = matched ?? createRootNode(nodes);
    const flat = flattenTree([tree]);

    const byId = new Map<string, FileItem>();
    const byPath = new Map<string, FileItem>();

    for (const node of flat) {
      byId.set(node.id, node);
      if (node.type === "folder") {
        byPath.set(node.path, node);
      }
    }

    return {
      root: tree,
      realFiles: [tree],
      flatRealFiles: flat,
      fileById: byId,
      folderByPath: byPath,
    };
  }, [files, openedKey]);

  const currentFolder = fileById.get(openedKey) ?? root;

  const currentChildren = useMemo(
    () => sortFileItems(currentFolder.children ?? [], sortConfig),
    [currentFolder.children, sortConfig]
  );

  return {
    root,
    realFiles,
    flatRealFiles,
    fileById,
    folderByPath,
    currentFolder,
    currentChildren,
  };
};
