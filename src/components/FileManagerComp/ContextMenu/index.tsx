import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Actions, FileItem, MenuItem, MenuItems } from "../types";
import { cn } from "../../../utils";

export interface ContextMenuProps {
  /** 视口坐标（clientX / clientY）；为 null 时隐藏 */
  position: { x: number; y: number } | null;
  items: MenuItems;
  selectedItems: FileItem[];
  currentFolder: FileItem;
  actions: Actions;
  onClose: () => void;
}

const VIEWPORT_GAP = 8;

/**
 * 仅负责渲染右键菜单。
 * - `position: fixed` 配合 `clientX/clientY`，页面滚动时不会再偏移
 * - 超出视口时自动向左/向上翻转
 * - 快捷键由 `useGlobalShortcuts` 统一处理，与菜单是否渲染完全无关
 */
export const ContextMenu: React.FC<ContextMenuProps> = ({
  position,
  items,
  selectedItems,
  currentFolder,
  actions,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    if (!position || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();

    setSize((prev) =>
      prev.width === rect.width && prev.height === rect.height
        ? prev
        : { width: rect.width, height: rect.height }
    );
  }, [position, items, selectedItems.length]);

  const style = useMemo(() => {
    if (!position) {
      return { left: -9999, top: -9999, opacity: 0 } satisfies React.CSSProperties;    }

    const { innerWidth, innerHeight } = window;

    const left =
      position.x + size.width + VIEWPORT_GAP > innerWidth
        ? Math.max(VIEWPORT_GAP, position.x - size.width)
        : position.x;

    const top =
      position.y + size.height + VIEWPORT_GAP > innerHeight
        ? Math.max(VIEWPORT_GAP, position.y - size.height)
        : position.y;

    return { left, top, opacity: 1 } satisfies React.CSSProperties;
  }, [position, size]);

  const isDisabled = useCallback(
    (item: MenuItem): boolean =>
      typeof item.disabled === "function"
        ? item.disabled(selectedItems, currentFolder, item)
        : Boolean(item.disabled),
    [selectedItems, currentFolder]
  );

  return (
    <div
      ref={containerRef}
      role="menu"
      aria-hidden={!position}
      className={cn(
        "fixed z-50 min-w-52 rounded-lg border bg-white py-1 shadow-lg",
        !position && "pointer-events-none"
      )}
      style={style}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="w-full px-4 py-1.5 text-left text-xs text-gray-500">
        选中 {selectedItems.length} 项
      </div>
      <div className="my-1 h-px bg-gray-200" role="separator" />

      {items.map((item, index) => {
        if ("type" in item && item.type === "separator") {
          return (
            <div
              key={`separator-${index}`}
              className="my-1 h-px bg-gray-200"
              role="separator"
            />
          );
        }

        const menuItem = item as MenuItem;
        const disabled = isDisabled(menuItem);

        return (
          <button
            key={menuItem.key}
            type="button"
            role="menuitem"
            aria-disabled={disabled}
            disabled={disabled}
            className={cn(
              "flex w-full items-center justify-between px-4 py-1.5 text-left",
              menuItem.danger ? "text-red-600" : "text-gray-700",
              disabled
                ? "cursor-not-allowed !text-gray-400"
                : "hover:bg-gray-100"
            )}
            onClick={() => {
              if (disabled) return;

              menuItem.onClick?.(selectedItems, currentFolder, menuItem, actions);
              onClose();
            }}
          >
            <span className="flex-grow">{menuItem.label}</span>
            {menuItem.shortcut && (
              <span className="ml-4 flex-shrink-0 text-xs text-gray-400">
                {menuItem.shortcut}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ContextMenu;
