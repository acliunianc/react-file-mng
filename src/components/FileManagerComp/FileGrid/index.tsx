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
  defaultIcons,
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
    <div className="fm-flex fm-h-full fm-w-full fm-flex-col">
      <div className="fm-flex-grow fm-basis-0 fm-overflow-y-auto" role="listbox" aria-label="文件列表">
        <div className="fm-flex fm-flex-wrap fm-gap-4 fm-p-4">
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
                  "fm-flex fm-w-28 fm-flex-shrink-0 fm-cursor-pointer fm-select-none fm-flex-col fm-items-center fm-rounded fm-p-2 fm-transition-colors",
                  isSelected ? "fm-bg-blue-100" : "hover:fm-bg-gray-50",
                  isCut && "fm-opacity-50",
                  draggingIdSet.has(file.id) && "fm-opacity-40",
                  dragOverId === file.id &&
                    file.type === "folder" &&
                    "fm-ring-2 fm-ring-blue-400"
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
                <div className="fm-mb-2 fm-flex fm-h-12 fm-w-12 fm-items-center fm-justify-center fm-text-[36px] fm-leading-9">
                  <FileIcon
                    file={file}
                    customIcons={customIcons}
                    defaultIcons={defaultIcons}
                    variant="grid"
                  />
                </div>

                {isRenaming ? (
                  <div className="fm-w-full fm-truncate">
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
                  <div className="fm-w-full fm-truncate fm-text-center fm-text-sm">
                    {file.name}
                  </div>
                )}
              </div>
            );
          })}

          {currentChildren.length === 0 && (
            <div className="fm-flex fm-h-24 fm-w-full fm-items-center fm-justify-center fm-text-sm fm-text-gray-400">
              此文件夹为空
            </div>
          )}
        </div>
      </div>

      <span className="fm-flex-shrink-0 fm-basis-0 fm-ps-1 fm-text-xs fm-text-gray-500">
        {currentFolder.children?.length ?? 0} 个项目，选中 {selectedItems.length} 个项目
      </span>
    </div>
  );
};

export default FileGrid;
