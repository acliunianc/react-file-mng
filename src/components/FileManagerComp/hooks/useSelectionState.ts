import { useCallback, useMemo, useState } from "react";
import type { FileItem, FileItemWithFrom } from "../types";
import type { ClipboardState } from "../context/SelectionContext";

/**
 * 选择与剪贴板状态。
 * 只保存 id（唯一真相），选中项对象由 id 派生，避免两份数据不同步。
 */
export const useSelectionState = (
  currentFolder: FileItem,
  currentChildren: FileItem[],
  fileById: Map<string, FileItem>
) => {
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [clipboard, setClipboard] = useState<ClipboardState | null>(null);

  const currentFolderId = currentFolder.id;

  // 切换文件夹后，自动丢弃不属于当前文件夹的选中项
  const validIds = useMemo(() => {
    if (selectedFileIds.length === 0) return selectedFileIds;

    const available = new Set(currentChildren.map((item) => item.id));

    return selectedFileIds.filter((id) => available.has(id));
  }, [selectedFileIds, currentChildren]);

  const selectedItems = useMemo(
    () =>
      validIds
        .map((id) => currentChildren.find((item) => item.id === id) ?? fileById.get(id))
        .filter((item): item is FileItem => Boolean(item)),
    [validIds, currentChildren, fileById]
  );

  const selectedIdSet = useMemo(() => new Set(validIds), [validIds]);

  const cutIdSet = useMemo(() => {
    if (clipboard?.mode !== "cut") return new Set<string>();

    return new Set(clipboard.items.map((item) => item.id));
  }, [clipboard]);

  const selectByIds = useCallback((ids: string[]) => {
    setSelectedFileIds(Array.from(new Set(ids)));
  }, []);

  const selectItems = useCallback((items: FileItem[]) => {
    setSelectedFileIds(Array.from(new Set(items.map((item) => item.id))));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedFileIds([]);
  }, []);

  const selectAll = useCallback(() => {
    setSelectedFileIds(currentChildren.map((item) => item.id));
  }, [currentChildren]);

  const buildClipboardItems = useCallback(
    (): FileItemWithFrom[] =>
      selectedItems.map((item) => ({ ...item, from: currentFolder })),
    [selectedItems, currentFolder]
  );

  const copySelection = useCallback(() => {
    if (selectedItems.length === 0) return;

    setClipboard({ mode: "copy", items: buildClipboardItems() });
  }, [selectedItems, buildClipboardItems]);

  const cutSelection = useCallback(() => {
    if (selectedItems.length === 0) return;

    setClipboard({ mode: "cut", items: buildClipboardItems() });
  }, [selectedItems, buildClipboardItems]);

  const clearClipboard = useCallback(() => setClipboard(null), []);

  // 文件夹变化时清空剪贴板来源校验：剪贴板内容本身保留，但来源已变则不允许粘贴
  const canPaste = Boolean(clipboard?.items.length);

  // 剪贴板里的文件如果来自已被删除/离开的位置，丢弃这次粘贴
  const clipboardFor = useCallback(
    (targetId: string): FileItemWithFrom[] => {
      if (!clipboard) return [];

      return clipboard.items.filter((item) => item.id !== targetId);
    },
    [clipboard]
  );

  return {
    selectedFileIds: validIds,
    selectedItems,
    selectedIdSet,
    cutIdSet,
    clipboard,
    canPaste,
    clipboardFor,
    copySelection,
    cutSelection,
    clearClipboard,
    selectByIds,
    selectItems,
    clearSelection,
    selectAll,
    currentFolderId,
  };
};
