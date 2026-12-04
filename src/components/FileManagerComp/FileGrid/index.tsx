import React, { useMemo } from "react";
import { cn } from "../../../utils";
import { useFileData } from "../context/FileDataContext";
import { useSelection } from "../context/SelectionContext";
import { useUi } from "../context/UiContext";
import { useDragAndDrop } from "../hooks/useDragAndDrop";
import { useFileSelection } from "../hooks/useFileSelection";
import FileIcon from "../FileIcon";
import RenameInput from "../RenameInput";
import type { FileItem } from "../types";
import type { FileViewProps } from "../FileList";

const FileGrid: React.FC<FileViewProps> = ({
  onNavigate,
  onDoubleClickItem,
  onRename,
  onMove,
  customIcons,
}) => {
  const { currentFolder, currentChildren } = useFileData();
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

  const dragPayload = useMemo(
    () => (item: FileItem) =>
      selectedItems.length && selectedIdSet.has(item.id)
        ? selectedItems
        : [item],
    [selectedItems, selectedIdSet]
  );

  const handleDoubleClick = (file: FileItem) => {
    if (file.type === "folder") {
      void onNavigate?.(file);
    }
    void onDoubleClickItem?.(file);
  };

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex-grow basis-0 overflow-y-auto" role="listbox" aria-label="文件列表">
        <div className="flex flex-wrap gap-4 p-4">
          {currentChildren.map((file) => {
            const isSelected = selectedIdSet.has(file.id);
            const isCut = cutIdSet.has(file.id);
            const isRenaming = renamingId === file.id;

            return (
              <div
                key={file.id}
                title={file.name}
                data-file-id={file.id}
                role="option"
                aria-selected={isSelected}
                tabIndex={0}
                className={cn(
                  "flex w-28 flex-shrink-0 cursor-pointer select-none flex-col items-center rounded p-2 transition-colors",
                  isSelected ? "bg-blue-100" : "hover:bg-gray-50",
                  isCut && "opacity-50",
                  draggingIdSet.has(file.id) && "opacity-40",
                  dragOverId === file.id &&
                    file.type === "folder" &&
                    "ring-2 ring-blue-400"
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
                onDragStart={(event) =>
                  handleDragStart(event, file, dragPayload(file))
                }
                onDragOver={(event) => handleDragOver(event, file)}
                onDragLeave={handleDragLeave}
                onDrop={(event) => handleDrop(event, file)}
                onDragEnd={handleDragEnd}
              >
                <div className="mb-2 flex h-12 w-12 items-center justify-center text-[36px] leading-9">
                  <FileIcon
                    file={file}
                    customIcons={customIcons}
                    variant="grid"
                  />
                </div>

                {isRenaming ? (
                  <div className="w-full truncate">
                    <RenameInput
                      defaultValue={file.name}
                      className="w-full rounded border px-2 outline-none"
                      onCommit={async (value) => {
                        setRenamingId(null);
                        await onRename?.(file, value);
                      }}
                      onCancel={() => setRenamingId(null)}
                    />
                  </div>
                ) : (
                  <div className="w-full truncate text-center text-sm">
                    {file.name}
                  </div>
                )}
              </div>
            );
          })}

          {currentChildren.length === 0 && (
            <div className="flex h-24 w-full items-center justify-center text-sm text-gray-400">
              此文件夹为空
            </div>
          )}
        </div>
      </div>

      <span className="flex-shrink-0 basis-0 ps-1 text-xs text-gray-500">
        {currentFolder.children?.length ?? 0} 个项目，选中 {selectedItems.length} 个项目
      </span>
    </div>
  );
};

export default FileGrid;
