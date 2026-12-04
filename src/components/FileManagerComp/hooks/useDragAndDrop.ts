import { useCallback, useRef, useState } from "react";
import type { FileItem } from "../types";
import { isSameOrNestedPath } from "../../../utils";

interface UseDragAndDropProps {
  onMove?: (from: FileItem, to: FileItem, files: FileItem[]) => Promise<unknown>;
  /** 拖拽结束（无论成功失败）后的回调 */
  onDragEnd?: () => void;
}

/**
 * 文件拖拽移动。
 * - 用 ref 保存拖拽源，避免每次放下时全树重渲染
 * - 显式写入 dataTransfer，兼容 Firefox（必须 setData 才允许拖拽）
 */
export const useDragAndDrop = ({ onMove, onDragEnd }: UseDragAndDropProps) => {
  // 拖拽源状态只影响拖拽瞬间，不需要触发渲染
  const dragSourceRef = useRef<{ from: FileItem; files: FileItem[] } | null>(
    null
  );
  const [draggingIdSet, setDraggingIdSet] = useState<Set<string>>(
    () => new Set()
  );
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const handleDragStart = useCallback(
    (event: React.DragEvent, from: FileItem, files: FileItem[]) => {
      const items = files.length ? files : [from];

      dragSourceRef.current = { from, files: items };
      setDraggingIdSet(new Set(items.map((item) => item.id)));

      try {
        event.dataTransfer.effectAllowed = "move";
        // Firefox 必须在 dragstart 里 setData，否则不会启动拖拽
        event.dataTransfer.setData("text/plain", items.map((item) => item.id).join(","));
      } catch {
        // 某些环境不允许写入 dataTransfer，忽略即可
      }
    },
    []
  );

  const handleDragOver = useCallback(
    (event: React.DragEvent, to: FileItem) => {
      event.preventDefault();
      event.stopPropagation();

      if (to.type !== "folder") {
        event.dataTransfer.dropEffect = "none";

        return;
      }

      event.dataTransfer.dropEffect = "move";
      setDragOverId((prev) => (prev === to.id ? prev : to.id));
    },
    []
  );

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOverId(null);
  }, []);

  const reset = useCallback(() => {
    dragSourceRef.current = null;
    setDraggingIdSet(new Set());
    setDragOverId(null);
    onDragEnd?.();
  }, [onDragEnd]);

  const handleDrop = useCallback(
    async (event: React.DragEvent, to: FileItem) => {
      event.preventDefault();
      event.stopPropagation();

      const source = dragSourceRef.current;
      reset();

      if (!source || to.type !== "folder") return;

      // 不允许拖到自身或自己的子孙目录
      const isInvalidMove = source.files.some(
        (item) =>
          item.id === to.id || isSameOrNestedPath(item.path, to.path)
      );

      if (isInvalidMove) return;

      try {
        await onMove?.(source.from, to, source.files);
      } catch (error) {
        console.error("拖拽移动失败:", error);
      }
    },
    [onMove, reset]
  );

  return {
    draggingIdSet,
    dragOverId,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd: reset,
  };
};
