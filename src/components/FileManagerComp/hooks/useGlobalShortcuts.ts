import { useEffect, useMemo } from "react";
import type { RefObject } from "react";
import type { Actions, FileItem, MenuItem, MenuItems } from "../types";
import { getShortcutFromEvent, normalizeShortcut } from "../../../utils";

const NON_TEXT_INPUT_TYPES = new Set([
  "checkbox",
  "radio",
  "button",
  "submit",
  "reset",
  "range",
  "file",
  "color",
  "image",
]);

/** 事件目标是否是可编辑元素（输入框、文本域、可编辑区域） */
export const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;

  const tagName = target.tagName;

  if (tagName === "INPUT") {
    const type = (target as HTMLInputElement).type.toLowerCase();

    return !NON_TEXT_INPUT_TYPES.has(type);
  }

  return (
    tagName === "TEXTAREA" ||
    tagName === "SELECT" ||
    Boolean((target as HTMLElement).closest("[contenteditable='true']"))
  );
};

/** 判断快捷键是否应在当前实例内响应 */
const shouldHandleShortcut = (
  event: KeyboardEvent,
  containerRef?: RefObject<HTMLDivElement | null>
): boolean => {
  if (document.visibilityState !== "visible") return false;
  // 输入框内保留浏览器原生行为（Ctrl+A 全选文字、Delete 删字符等）
  if (isEditableTarget(event.target)) return false;

  if (!containerRef?.current) return true;

  return containerRef.current.contains(event.target as Node);
};

export interface UseGlobalShortcutsConfig {
  items: MenuItems;
  /** 传给菜单项 onClick 的上下文 */
  context: {
    selectedItems: FileItem[];
    currentFolder: FileItem;
    actions: Actions;
  };
  enabled?: boolean;
  /** 容器 ref；传入时仅当事件目标在容器内且页面可见时才拦截快捷键 */
  containerRef?: RefObject<HTMLDivElement | null>;
  /** 需要跳过的 menuItem.key（例如正在重命名时禁用 Delete / F2） */
  skipKeys?: string[];
}

/**
 * 全局快捷键。
 * 与右键菜单渲染完全解耦：即使 `disabledContextMenu` 关闭了菜单，快捷键依然可用。
 */
export const useGlobalShortcuts = ({
  items,
  context,
  enabled = true,
  containerRef,
  skipKeys,
}: UseGlobalShortcutsConfig) => {
  const { selectedItems, currentFolder, actions } = context;

  const shortcutMap = useMemo(() => {
    const map = new Map<string, MenuItem>();

    for (const item of items) {
      if ("type" in item && item.type === "separator") continue;

      const menuItem = item as MenuItem;

      if (!menuItem.shortcut || !menuItem.onClick) continue;
      if (skipKeys?.includes(menuItem.key)) continue;

      const disabled =
        typeof menuItem.disabled === "function"
          ? menuItem.disabled(selectedItems, currentFolder, menuItem)
          : menuItem.disabled;

      if (disabled) continue;

      map.set(normalizeShortcut(menuItem.shortcut), menuItem);
    }

    return map;
  }, [items, selectedItems, currentFolder, skipKeys]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const item = shortcutMap.get(getShortcutFromEvent(event));

      if (!item?.onClick) return;
      if (!shouldHandleShortcut(event, containerRef)) return;

      event.preventDefault();
      event.stopPropagation();
      item.onClick(selectedItems, currentFolder, item, actions);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, shortcutMap, selectedItems, currentFolder, actions, containerRef]);
};
