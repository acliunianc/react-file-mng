import type { Actions, FileItem, MenuItem, MenuItems } from "./types";

export interface BuildMenuItemsParams {
  selectedItems: FileItem[];
  canPaste: boolean;
}

/**
 * 默认菜单项。
 * 同时被右键菜单渲染和全局快捷键使用，二者共享同一份定义，
 * 因此 `disabledContextMenu` 关闭菜单时快捷键依旧可用。
 */
export const buildMenuItems = ({
  selectedItems,
  canPaste,
}: BuildMenuItemsParams): MenuItems => {
  const nothingSelected = selectedItems.length === 0;
  const singleSelected = selectedItems.length === 1;
  const singleFileSelected =
    singleSelected && selectedItems[0]?.type !== "folder";

  return [
    {
      key: "selectAll",
      label: "全选",
      shortcut: "Ctrl+A",
      onClick: (_items, _folder, _item, menuActions) =>
        menuActions.onSelectAll?.(),
    },
    { type: "separator" },
    {
      key: "copy",
      label: "复制",
      shortcut: "Ctrl+C",
      disabled: nothingSelected,
      onClick: (_items, _folder, _item, menuActions) => menuActions.onCopy?.(),
    },
    {
      key: "cut",
      label: "剪切",
      shortcut: "Ctrl+X",
      disabled: nothingSelected,
      onClick: (_items, _folder, _item, menuActions) => menuActions.onCut?.(),
    },
    {
      key: "paste",
      label: "粘贴",
      shortcut: "Ctrl+V",
      disabled: !canPaste,
      onClick: (_items, _folder, _item, menuActions) => menuActions.onPaste?.(),
    },
    { type: "separator" },
    {
      key: "delete",
      label: "删除",
      shortcut: "Delete",
      danger: true,
      disabled: nothingSelected,
      onClick: (_items, _folder, _item, menuActions) => menuActions.onDelete?.(),
    },
    {
      key: "rename",
      label: "重命名",
      shortcut: "F2",
      disabled: !singleSelected,
      onClick: (_items, _folder, _item, menuActions) => menuActions.onRename?.(),
    },
    {
      key: "download",
      label: "下载",
      disabled: !singleFileSelected,
      onClick: (_items, _folder, _item, menuActions) =>
        menuActions.onDownload?.(),
    },
    {
      key: "upload",
      label: "上传",
      onClick: (_items, _folder, _item, menuActions) => menuActions.onUpload?.(),
    },
    { type: "separator" },
    {
      key: "createFolder",
      label: "新建文件夹",
      onClick: (_items, _folder, _item, menuActions) =>
        menuActions.onCreateFolder?.(),
    },
  ];
};

/** 判断菜单项当前是否禁用（函数式 disabled 求值） */
export const isMenuItemDisabled = (
  item: MenuItem,
  selectedItems: FileItem[],
  currentFolder: FileItem
): boolean =>
  typeof item.disabled === "function"
    ? item.disabled(selectedItems, currentFolder, item)
    : Boolean(item.disabled);

export type { Actions };

