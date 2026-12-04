import { DocumentIcon, FolderIcon, PhotoIcon } from "@heroicons/react/24/solid";
import { findCustomIcon, isImageExtension } from "../../../utils";
import type { CustomIcon, FileItem } from "../types";

export interface FileIconProps {
  file: FileItem;
  customIcons?: CustomIcon[];
  /** list 视图用较小的实心图标，grid 视图用大图标 */
  variant?: "list" | "grid";
}

/** 统一的文件图标渲染，消除 FileList / FileGrid 中的重复实现 */
export const FileIcon: React.FC<FileIconProps> = ({
  file,
  customIcons,
  variant = "list",
}) => {
  if (file.type === "folder") {
    return (
      <FolderIcon
        className={variant === "list" ? "h-5 w-5 text-yellow-500" : "text-yellow-400"}
      />
    );
  }

  const customIcon = findCustomIcon(file, customIcons);

  if (customIcon) {
    return <>{customIcon.render(file)}</>;
  }

  if (variant === "grid" && isImageExtension(file.name)) {
    if (typeof file.previewImage === "string") {
      return (
        <img
          src={file.previewImage}
          alt={file.name}
          className="h-12 w-12 object-cover"
        />
      );
    }

    if (file.previewImage) {
      return <>{file.previewImage}</>;
    }

    return <PhotoIcon />;
  }

  return (
    <DocumentIcon
      className={variant === "list" ? "h-5 w-5 text-blue-500" : undefined}
    />
  );
};

export default FileIcon;
