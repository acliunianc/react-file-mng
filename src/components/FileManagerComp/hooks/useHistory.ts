import { useCallback, useEffect, useMemo, useReducer } from "react";
import { createId } from "../../../utils";
import type { FileItem, HistoryRecord } from "../types";

interface HistoryState {
  stack: HistoryRecord[];
  index: number;
}

const createRecord = (file: FileItem): HistoryRecord => ({
  id: createId(),
  path: file.path || "/",
  record: file,
});

/** 从后往前查找，避免依赖 findLastIndex（ES2023，部分 Safari 不支持） */
const findLastIndexById = (stack: HistoryRecord[], id: string): number => {
  for (let i = stack.length - 1; i >= 0; i -= 1) {
    if (stack[i].record.id === id) return i;
  }

  return -1;
};

/**
 * 把「当前打开的文件夹」同步进历史。
 * - 命中栈中已有记录 → 移动索引（前进/后退）
 * - 未命中 → 截断当前位置之后的分支并追加（新导航）
 */
const syncWith = (state: HistoryState, folder: FileItem): HistoryState => {
  const current = state.stack[state.index];

  if (current && current.record.id === folder.id) return state;

  const existingIndex = findLastIndexById(state.stack, folder.id);

  if (existingIndex !== -1) {
    return { ...state, index: existingIndex };
  }

  const stack = [...state.stack.slice(0, state.index + 1), createRecord(folder)];

  return { stack, index: stack.length - 1 };
};

interface UseHistoryProps {
  /** 当前文件夹（由 openedKey 派生，是导航的唯一真相） */
  currentFolder: FileItem;
  /** 触发导航的回调，通常直接设置 openedKey */
  onNavigate?: (file: FileItem | null, path: string) => Promise<unknown>;
  onError?: (error: unknown) => void;
}

/**
 * 浏览历史。
 * 历史栈完全由 `currentFolder` 驱动，所以所有入口（双击、地址栏、前进/后退/上一级/主页）
 * 共用同一套写入规则，不会再出现「后退后前进历史没被截断」的不一致问题。
 */
export const useHistory = ({ currentFolder, onNavigate, onError }: UseHistoryProps) => {
  const [state, dispatch] = useReducer(syncWith, currentFolder, (folder) => ({
    stack: [createRecord(folder)],
    index: 0,
  }));

  useEffect(() => {
    dispatch(currentFolder);
  }, [currentFolder]);

  const { stack, index } = state;

  const requestNavigate = useCallback(
    async (target: HistoryRecord | undefined): Promise<boolean> => {
      if (!target) return false;

      try {
        await onNavigate?.(target.record, target.path);

        return true;
      } catch (error) {
        onError?.(error);

        return false;
      }
    },
    [onNavigate, onError]
  );

  const canGoBack = index > 0;
  const canGoForward = index < stack.length - 1;

  const goBack = useCallback(
    () => requestNavigate(stack[index - 1]),
    [requestNavigate, stack, index]
  );

  const goForward = useCallback(
    () => requestNavigate(stack[index + 1]),
    [requestNavigate, stack, index]
  );

  const historyStack = useMemo(() => stack, [stack]);

  return {
    historyStack,
    historyIndex: index,
    canGoBack,
    canGoForward,
    goBack,
    goForward,
    requestNavigate,
  };
};
