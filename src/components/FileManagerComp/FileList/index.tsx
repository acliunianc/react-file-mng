import {
  ChevronDownIcon,
  ChevronUpIcon,
} from "@heroicons/react/24/outline";
import React, { useMemo } from "react";
import { cn, formatByte, formatDateTime } from "../../../utils";
import { useFileData } from "../context/FileDataContext";
import { useSelection } from "../context/SelectionContext";
import { useUi } from "../context/UiContext";
import { useDragAndDrop } from "../hooks/useDragAndDrop";
import { useFileSelection } from "../hooks/useFileSelection";
import FileIcon from "../FileIcon";
import RenameInput from "../RenameInput";
import type { CustomIcon, FileItem, SortField } from "../types";

export interface FileViewProps {
  onNavigate?: (file: FileItem) => Promise<unknown>;
  onDoubleClickItem?: (file: FileItem) => Promise<unknown>;
  onRename?: (file: FileItem, value: string) => Promise<unknown>;
  onMove?: (from: FileItem, to: FileItem, files: FileItem[]) => Promise<unknown>;
  customIcons?: CustomIcon[];
  defaultIcons?: boolean;
}

const COLUMNS: { field: SortField; label: string; width: string }[] = [
  { field: "name", label: "名称", width: "fm-flex-1" },
  { field: "type", label: "类型", width: "fm-w-32" },
  { field: "size", label: "大小", width: "fm-w-32" },
  { field: "modifiedDate", label: "修改日期", width: "fm-w-40" },
];

const FileList: React.FC<FileViewProps> = ({
  onNavigate,
  onDoubleClickItem,
  onRename,
  onMove,
  customIcons,
  defaultIcons,
}) => {
  const { currentFolder, currentChildren, sortConfig, setSortConfig } =
    useFileData();
  const {
    selectedFileIds,
    selectedItems,
    selectedIdSet,
    cutIdSet,
    selectByIds,
  } = useSelection();
  const { renamingId, setRenamingId, setContextMenu } = useUi();

  const { handleItemClick, handleItemContextMenu } = useFileSelection({
    items: currentChildren,
    selectedFileIds,
    onSelect: selectByIds,
  });

  const {
    draggingIdSet,
    dragOverId,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  } = useDragAndDrop({ onMove });

  // 拖拽时使用「选区（若包含当前项）否则仅当前项」
  const dragPayload = useMemo(
    () => (item: FileItem) =>
      selectedItems.length && selectedIdSet.has(item.id)
        ? selectedItems
        : [item],
    [selectedItems, selectedIdSet]
  );

  const toggleSort = (field: SortField) => {
    setSortConfig((prev) => ({
      field,
      direction:
        prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const handleDoubleClick = (file: FileItem) => {
    if (file.type === "folder") {
      void onNavigate?.(file);
    }
    void onDoubleClickItem?.(file);
  };

  return (
    <div className="fm-flex fm-h-full fm-w-full fm-flex-col">
      {/* 表头 */}
      <div className="fm-sticky fm-top-0 fm-flex fm-flex-shrink-0 fm-basis-0 fm-items-center fm-border-b fm-bg-white fm-px-4 fm-py-2 fm-font-medium fm-text-gray-500">
        <div className="fm-w-6" aria-hidden />
        {COLUMNS.map(({ field, label, width }) => (
          <div
            key={field}
            role="columnheader"
            aria-sort={
              sortConfig.field === field
                ? sortConfig.direction === "asc"
                  ? "ascending"
                  : "descending"
                : "none"
            }
            tabIndex={0}
            className={cn(
              "fm-flex fm-cursor-pointer fm-select-none fm-items-center fm-gap-1 fm-rounded fm-py-1 hover:fm-bg-gray-50",
              width
            )}
            onClick={() => toggleSort(field)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleSort(field);
              }
            }}
          >
            <span>{label}</span>
            {sortConfig.field === field &&
              (sortConfig.direction === "asc" ? (
                <ChevronUpIcon className="fm-h-4 fm-w-4" aria-hidden />
              ) : (
                <ChevronDownIcon className="fm-h-4 fm-w-4" aria-hidden />
              ))}
          </div>
        ))}
      </div>

      {/* 文件列表 */}
      <div className="fm-flex-grow fm-basis-0 fm-overflow-y-auto" role="listbox" aria-label="文件列表">
        {currentChildren.map((file) => {
          const isSelected = selectedIdSet.has(file.id);
          const isCut = cutIdSet.has(file.id);
          const isRenaming = renamingId === file.id;

          return (
            <div
              key={file.id}
              data-file-id={file.id}
              role="option"
              aria-selected={isSelected}
              tabIndex={0}
              aria-label={file.name}
              className={cn(
                "fm-flex fm-cursor-pointer fm-select-none fm-items-center fm-px-4 fm-py-2 fm-transition-colors",
                isSelected ? "fm-bg-blue-100" : "hover:fm-bg-gray-50",
                isCut && "fm-opacity-50",
                draggingIdSet.has(file.id) && "fm-opacity-40",
                dragOverId === file.id &&
                  file.type === "folder" &&
                  "fm-bg-blue-50 fm-ring-2 fm-ring-inset fm-ring-blue-400"
              )}
              onClick={(event) => {
                event.stopPropagation();
                setContextMenu(null);
                if (isRenaming) return;
                handleItemClick(file, event);
              }}
              onContextMenu={(event) => {
                event.preventDefault();
                handleItemContextMenu(file);
              }}
              onDoubleClick={() => handleDoubleClick(file)}
              draggable={!isRenaming}
              onDragStart={(event) => handleDragStart(event, file, dragPayload(file))}
              onDragOver={(event) => handleDragOver(event, file)}
              onDragLeave={handleDragLeave}
              onDrop={(event) => handleDrop(event, file)}
              onDragEnd={handleDragEnd}
            >
              <div className="fm-flex fm-h-6 fm-w-6 fm-items-center fm-justify-center">
                <FileIcon
                  file={file}
                  customIcons={customIcons}
                  defaultIcons={defaultIcons}
                />
              </div>

              {isRenaming ? (
                <div className="fm-flex-1 fm-truncate fm-ps-2 fm-pe-12">
                  <RenameInput
                    defaultValue={file.name}
                    className="fm-w-full fm-rounded fm-border fm-px-2 fm-outline-none"
                    onCommit={async (value) => {
                      setRenamingId(null);
                      await onRename?.(file, value);
                    }}
                    onCancel={() => setRenamingId(null)}
                  />
                </div>
              ) : (
                <div className="fm-flex-1 fm-truncate fm-px-2">{file.name}</div>
              )}

              <div className="fm-w-32 fm-text-gray-500">
                {file.type === "folder" ? "文件夹" : file.extension?.toUpperCase() || "文件"}
              </div>
              <div className="fm-w-32 fm-text-gray-500">
                {file.type === "folder"
                  ? "-"
                  : formatByte(Number.isFinite(Number(file.size)) ? Number(file.size) : 0)}
              </div>
              <div className="fm-w-40 fm-text-gray-500">
                {formatDateTime(file.modifiedDate)}
              </div>
            </div>
          );
        })}

        {currentChildren.length === 0 && (
          <div className="fm-flex fm-h-24 fm-items-center fm-justify-center fm-text-sm fm-text-gray-400">
            此文件夹为空
          </div>
        )}
      </div>

      <span className="fm-flex-shrink-0 fm-basis-0 fm-ps-1 fm-text-xs fm-text-gray-500">
        {currentFolder.children?.length ?? 0} 个项目，选中 {selectedItems.length} 个项目
      </span>
    </div>
  );
};

export default FileList;
