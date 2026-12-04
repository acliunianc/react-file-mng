import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { joinPath } from "../../utils";
import { ContextMenu } from "./ContextMenu";
import { FileDataContext } from "./context/FileDataContext";
import { NavigationContext } from "./context/NavigationContext";
import { SelectionContext } from "./context/SelectionContext";
import { UiContext } from "./context/UiContext";
import DropZone from "./DropZone";
import FileGrid from "./FileGrid";
import FileList from "./FileList";
import { useFileDrop } from "./hooks/useFileDrop";
import { useFileTree } from "./hooks/useFileTree";
import { useGlobalShortcuts } from "./hooks/useGlobalShortcuts";
import { useHistory } from "./hooks/useHistory";
import { useSelectionState } from "./hooks/useSelectionState";
import { buildMenuItems } from "./menuItems";
import ToolBar from "./ToolBar";
import type {
  Actions,
  ContextMenuPosition,
  FileItem,
  FileItemWithFrom,
  FileManagerActionName,
  FileManagerProps,
  FileWithPath,
  SortConfig,
  ViewMode,
} from "./types";

const DEFAULT_SORT: SortConfig = { field: "name", direction: "asc" };

/** 从拖拽的 DataTransferItem 递归收集文件（支持整个文件夹） */
const collectDroppedFiles = async (
  items: DataTransferItem[]
): Promise<{ file: File; relativePath: string }[]> => {
  const entries: FileSystemEntry[] = [];

  for (const item of items) {
    const entry = item.webkitGetAsEntry?.();

    if (entry) entries.push(entry);
  }

  const readEntry = async (
    entry: FileSystemEntry,
    base = ""
  ): Promise<{ file: File; relativePath: string }[]> => {
    const nextBase = joinPath(base, entry.name);

    if (entry.isFile) {
      const file = await new Promise<File | null>((resolve) => {
        (entry as FileSystemFileEntry).file(resolve, () => resolve(null));
      });

      return file ? [{ file, relativePath: nextBase }] : [];
    }

    if (!entry.isDirectory) return [];

    const reader = (entry as FileSystemDirectoryEntry).createReader();

    const children = await new Promise<FileSystemEntry[]>((resolve) => {
      const collected: FileSystemEntry[] = [];

      const readBatch = () => {
        reader.readEntries((batch) => {
          if (batch.length === 0) {
            resolve(collected);

            return;
          }

          collected.push(...batch);
          readBatch();
        }, () => resolve(collected));
      };

      readBatch();
    });

    return (await Promise.all(children.map((child) => readEntry(child, nextBase)))).flat();
  };

  const results = await Promise.all(entries.map((entry) => readEntry(entry)));

  return results.flat();
};

const FileManagerComp = ({
  files,
  openedKey,
  defaultViewMode = "list",
  disabledContextMenu = false,
  contextMenuItems,
  actionRef,
  style,
  customIcons,
  defaultIcons,
  onNavigate,
  onDoubleClickItem,
  onPaste,
  onDelete,
  onCreateFolder,
  onMove,
  onRename,
  onUpload,
  onDownload,
  onReload,
  onError,
  toolBarToolRender,
}: FileManagerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<ViewMode>(defaultViewMode);
  const [sortConfig, setSortConfig] = useState<SortConfig>(DEFAULT_SORT);
  const [contextMenu, setContextMenu] = useState<ContextMenuPosition | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);

  // 内部维护「当前打开的文件夹」，同时在 props 变化时同步，避免受控/非受控两种用法割裂
  const [activeKey, setActiveKey] = useState(openedKey);

  useEffect(() => {
    setActiveKey(openedKey);
  }, [openedKey]);

  const { root, realFiles, flatRealFiles, fileById, folderByPath, currentFolder, currentChildren } =
    useFileTree(files, activeKey, sortConfig);

  const reportError = useCallback(
    (error: unknown, action: FileManagerActionName) => {
      if (onError) {
        onError(error, action);

        return;
      }

      console.error(`[react-file-mng] ${action} 失败:`, error);
    },
    [onError]
  );

  const runAction = useCallback(
    async (
      action: FileManagerActionName,
      task: (() => Promise<unknown> | undefined) | undefined
    ): Promise<boolean> => {
      if (!task) return true;

      try {
        await task();

        return true;
      } catch (error) {
        reportError(error, action);

        return false;
      }
    },
    [reportError]
  );

  const selection = useSelectionState(currentFolder, currentChildren, fileById);

  const historyNavigate = useCallback(
    async (file: FileItem | null, targetPath: string): Promise<boolean> => {
      try {
        await onNavigate?.(file, targetPath);
      } catch (error) {
        reportError(error, "navigate");

        return false;
      }

      if (file) setActiveKey(file.id);

      return true;
    },
    [onNavigate, reportError]
  );

  const history = useHistory({
    currentFolder,
    onNavigate: historyNavigate,
    onError: (error) => reportError(error, "navigate"),
  });

  // ------------------------------------------
  // 业务动作
  // ------------------------------------------
  const handlePaste = useCallback(async () => {
    const clipboard = selection.clipboard;

    if (!clipboard?.items.length) return;

    const ok =
      clipboard.mode === "copy"
        ? await runAction("paste", () => onPaste?.(currentFolder, clipboard.items))
        : await runAction("move", () =>
            onMove?.(clipboard.items[0].from, currentFolder, clipboard.items)
          );

    if (ok) selection.clearClipboard();
  }, [selection, onPaste, onMove, currentFolder, runAction]);

  const handleDelete = useCallback(async () => {
    const filesToDelete = selection.selectedItems;

    if (!filesToDelete.length) return;

    const ok = await runAction("delete", () =>
      onDelete?.(currentFolder, filesToDelete.map((item) => item.id), filesToDelete)
    );

    if (ok) selection.clearSelection();
  }, [selection, onDelete, currentFolder, runAction]);

  const handleRenameStart = useCallback(() => {
    const target = selection.selectedItems[0];

    if (target) setRenamingId(target.id);
  }, [selection.selectedItems]);

  const handleRenameCommit = useCallback(
    async (file: FileItem, value: string) => {
      await runAction("rename", () => onRename?.(file, value));
    },
    [onRename, runAction]
  );

  const handleDownload = useCallback(() => {
    const target = selection.selectedItems[0];

    if (target) onDownload?.(target);
  }, [selection.selectedItems, onDownload]);

  const handleUpload = useCallback(() => {
    const input = document.createElement("input");

    input.type = "file";
    input.multiple = true;

    input.onchange = (event) => {
      const picked = Array.from(
        (event.target as HTMLInputElement).files ?? []
      );

      if (!picked.length) return;

      const payload: FileWithPath[] = picked.map((file) => ({
        file,
        path: joinPath(currentFolder.path, file.name),
      }));

      void runAction("upload", () => onUpload?.(currentFolder, payload));
    };

    input.click();
  }, [currentFolder, onUpload, runAction]);

  const handleCreateFolder = useCallback(() => {
    void runAction("createFolder", () => onCreateFolder?.(currentFolder));
  }, [currentFolder, onCreateFolder, runAction]);

  // ------------------------------------------
  // 菜单 / 快捷键
  // ------------------------------------------
  const actions = useMemo<Actions>(
    () => ({
      onClose: () => setContextMenu(null),
      onCopy: selection.copySelection,
      onCut: selection.cutSelection,
      onPaste: () => void handlePaste(),
      onDelete: () => void handleDelete(),
      onRename: handleRenameStart,
      onDownload: handleDownload,
      onUpload: handleUpload,
      onCreateFolder: handleCreateFolder,
      onSelectAll: selection.selectAll,
    }),
    [
      selection.copySelection,
      selection.cutSelection,
      selection.selectAll,
      handlePaste,
      handleDelete,
      handleRenameStart,
      handleDownload,
      handleUpload,
      handleCreateFolder,
    ]
  );

  const menuItems = useMemo(
    () =>
      contextMenuItems ??
      buildMenuItems({
        selectedItems: selection.selectedItems,
        canPaste: selection.canPaste,
      }),
    [contextMenuItems, selection.selectedItems, selection.canPaste]
  );

  // 快捷键与菜单渲染解耦：即使 disabledContextMenu 关闭了菜单，键盘依然可用
  useGlobalShortcuts({
    items: menuItems,
    context: {
      selectedItems: selection.selectedItems,
      currentFolder,
      actions,
    },
    enabled: true,
    containerRef,
  });

  // ------------------------------------------
  // 外部交互
  // ------------------------------------------
  const handleFileDrop = useCallback(
    async (items: DataTransferItem[]) => {
      const collected = await collectDroppedFiles(items);

      if (!collected.length) return;

      const payload: FileWithPath[] = collected.map(({ file, relativePath }) => ({
        file,
        path: `${joinPath(currentFolder.path)}${relativePath.slice(1)}`,
      }));

      await runAction("upload", () => onUpload?.(currentFolder, payload));
    },
    [currentFolder, onUpload, runAction]
  );

  const { isDragging, dragBindings } = useFileDrop({ onFileDrop: handleFileDrop });

  const handleDoubleClickItem = useCallback(
    async (file: FileItem) => {
      await runAction("navigate", () => onDoubleClickItem?.(file, file.path));
    },
    [onDoubleClickItem, runAction]
  );

  // 点击空白处清空选中并关闭菜单
  const { clearSelection } = selection;

  useEffect(() => {
    const handleDocumentClick = () => {
      setContextMenu(null);
      clearSelection();
    };

    document.addEventListener("click", handleDocumentClick);

    return () => document.removeEventListener("click", handleDocumentClick);
  }, [clearSelection]);

  useImperativeHandle(actionRef, () => ({
    getSelectedItems: () => selection.selectedItems,
    getSelectedFileIds: () => selection.selectedFileIds,
    getCopySelectedItems: () =>
      selection.clipboard?.mode === "copy" ? selection.clipboard.items : [],
    getCutSelectedItems: (): FileItemWithFrom[] =>
      selection.clipboard?.mode === "cut" ? selection.clipboard.items : [],
    getViewMode: () => viewMode,
    getPath: () => currentFolder.path,
    getRealFiles: () => realFiles,
    getFlatRealFiles: () => flatRealFiles,
    setSelectedItems: selection.selectItems,
    setSelectedFileIds: selection.selectByIds,
    setViewMode,
  }));

  // ------------------------------------------
  // Context 值
  // ------------------------------------------
  const dataValue = useMemo(
    () => ({
      openedKey: activeKey,
      root,
      realFiles,
      flatRealFiles,
      folderByPath,
      fileById,
      currentFolder,
      currentChildren,
      sortConfig,
      setSortConfig,
    }),
    [
      activeKey,
      root,
      realFiles,
      flatRealFiles,
      folderByPath,
      fileById,
      currentFolder,
      currentChildren,
      sortConfig,
    ]
  );

  const navigationValue = useMemo(
    () => ({
      path: currentFolder.path,
      historyStack: history.historyStack,
      historyIndex: history.historyIndex,
      canGoBack: history.canGoBack,
      canGoForward: history.canGoForward,
      canGoUp: Boolean(currentFolder.parent),
      canGoHome: currentFolder.path !== root.path,
      navigate: historyNavigate,
      goBack: history.goBack,
      goForward: history.goForward,
      goUp: async () => {
        const parent = currentFolder.parent;

        if (!parent) return false;

        return await historyNavigate(parent, parent.path).then(() => true);
      },
      goHome: async () => {
        await historyNavigate(root, root.path);

        return true;
      },
    }),
    [currentFolder, root, history, historyNavigate]
  );

  const uiValue = useMemo(
    () => ({
      viewMode,
      setViewMode,
      contextMenu,
      setContextMenu,
      containerRef,
      renamingId,
      setRenamingId,
    }),
    [viewMode, contextMenu, renamingId]
  );

  return (
    <FileDataContext.Provider value={dataValue}>
      <SelectionContext.Provider value={selection}>
        <NavigationContext.Provider value={navigationValue}>
          <UiContext.Provider value={uiValue}>
            <div
              ref={containerRef}
              tabIndex={-1}
              className="file-mng"
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                height: "100%",
                width: "100%",
                backgroundColor: "#fff",
                borderRadius: "0.5rem",
                borderWidth: "1px",
                overflow: "hidden",
                ...style,
              }}
              {...dragBindings}
            >
              <div className="fm-flex-shrink-0">
                <ToolBar onReload={onReload} toolBarToolRender={toolBarToolRender} />
              </div>

              <div
                className="fm-flex-grow fm-basis-0 fm-overflow-hidden"
                onContextMenu={(event) => {
                  event.preventDefault();
                  setContextMenu({ x: event.clientX, y: event.clientY });
                }}
              >
                {viewMode === "list" ? (
                  <FileList
                    onNavigate={(file) => historyNavigate(file, file.path)}
                    onDoubleClickItem={handleDoubleClickItem}
                    onRename={handleRenameCommit}
                    onMove={onMove}
                    customIcons={customIcons}
                    defaultIcons={defaultIcons}
                  />
                ) : (
                  <FileGrid
                    onNavigate={(file) => historyNavigate(file, file.path)}
                    onDoubleClickItem={handleDoubleClickItem}
                    onRename={handleRenameCommit}
                    onMove={onMove}
                    customIcons={customIcons}
                    defaultIcons={defaultIcons}
                  />
                )}
              </div>

              <DropZone active={isDragging} />

              {!disabledContextMenu && (
                <ContextMenu
                  position={contextMenu}
                  items={menuItems}
                  selectedItems={selection.selectedItems}
                  currentFolder={currentFolder}
                  actions={actions}
                  onClose={() => setContextMenu(null)}
                />
              )}
            </div>
          </UiContext.Provider>
        </NavigationContext.Provider>
      </SelectionContext.Provider>
    </FileDataContext.Provider>
  );
};

export default FileManagerComp;

export type {
  FileItem,
  FileManagerAction,
  FileManagerProps,
  MenuItem,
  MenuItems,
  ViewMode,
} from "./types";
