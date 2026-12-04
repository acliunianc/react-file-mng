import { useCallback, useRef, useState } from "react";
import type { FileItem } from "../types";

interface UseFileSelectionProps {
  /** 当前文件夹的全部子项（已排序） */
  items: FileItem[];
  selectedFileIds: string[];
  onSelect: (ids: string[]) => void;
}

/**
 * 单击 / Ctrl(⌘)+单击 / Shift+单击 的三态选择逻辑。
 * FileList 与 FileGrid 共用，避免两份重复实现。
 */
export const useFileSelection = ({
  items,
  selectedFileIds,
  onSelect,
}: UseFileSelectionProps) => {
  const [anchorId, setAnchorId] = useState<string | null>(null);
  // 用 ref 读取最新的选中项，避免把 selectedFileIds 塞进回调依赖
  const selectedRef = useRef(selectedFileIds);
  selectedRef.current = selectedFileIds;

  const toggle = useCallback(
    (id: string) => {
      const current = selectedRef.current;

      return current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
    },
    []
  );

  const rangeTo = useCallback(
    (id: string) => {
      const anchorIndex = items.findIndex((item) => item.id === anchorId);
      const targetIndex = items.findIndex((item) => item.id === id);

      if (anchorIndex === -1 || targetIndex === -1) return [id];

      const start = Math.min(anchorIndex, targetIndex);
      const end = Math.max(anchorIndex, targetIndex);

      return items.slice(start, end + 1).map((item) => item.id);
    },
    [items, anchorId]
  );

  const handleItemClick = useCallback(
    (file: FileItem, event: React.MouseEvent) => {
      const isMultiKey = event.ctrlKey || event.metaKey;

      // Ctrl/⌘ + 单击：切换单项
      if (isMultiKey && !event.shiftKey) {
        onSelect(toggle(file.id));
        setAnchorId(file.id);

        return;
      }

      // Shift + 单击：范围选择；配合 Ctrl/⌘ 时并入现有选择
      if (event.shiftKey && anchorId) {
        const range = rangeTo(file.id);

        onSelect(
          isMultiKey
            ? Array.from(new Set([...selectedRef.current, ...range]))
            : range
        );

        return;
      }

      // 单选
      setAnchorId(file.id);
      onSelect([file.id]);
    },
    [anchorId, onSelect, rangeTo, toggle]
  );

  /** 右键：只有零/一个选中项时才把当前项设为选中，避免破坏多选 */
  const handleItemContextMenu = useCallback(
    (file: FileItem) => {
      if (selectedRef.current.length <= 1 && !selectedRef.current.includes(file.id)) {
        setAnchorId(file.id);
        onSelect([file.id]);
      }
    },
    [onSelect]
  );

  return { handleItemClick, handleItemContextMenu };
};
