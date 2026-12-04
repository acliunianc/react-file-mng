import { DocumentIcon, FolderIcon, PhotoIcon } from "@heroicons/react/24/solid";
import {
  findCustomIcon,
  isImageExtension,
  resolveDefaultIcon,
} from "../../../utils";
import type { CustomIcon, FileItem } from "../types";

export interface FileIconProps {
  file: FileItem;
  customIcons?: CustomIcon[];
  /** list 视图用较小的实心图标，grid 视图用大图标 */
  variant?: "list" | "grid";
  /**
   * 是否使用内置的扩展名图标表。
   * 默认 true —— 使用方无需自己找图标即可获得按文件类型区分的图标；
   * 传 false 则退回到「图片 / 其他文档」的旧行为。
   * 无论该值为何，`customIcons` 的优先级都更高。
   */
  defaultIcons?: boolean;
}

/** 统一的文件图标渲染，消除 FileList / FileGrid 中的重复实现 */
export const FileIcon: React.FC<FileIconProps> = ({
  file,
  customIcons,
  variant = "list",
  defaultIcons = true,
}) => {
  if (file.type === "folder") {
    return (
      <FolderIcon
        className={
          variant === "list" ? "fm-h-5 fm-w-5 fm-text-yellow-500" : "fm-text-yellow-400"
        }
      />
    );
  }

  // 1. 使用方自定义图标优先级最高
  const customIcon = findCustomIcon(file, customIcons);

  if (customIcon) {
    return <>{customIcon.render(file)}</>;
  }

  // 2. 网格视图中的图片仍然优先展示真实缩略图
  if (variant === "grid" && isImageExtension(file.name)) {
    if (typeof file.previewImage === "string") {
      return (
        <img
          src={file.previewImage}
          alt={file.name}
          className="fm-h-12 fm-w-12 fm-object-cover"
        />
      );
    }

    if (file.previewImage) {
      return <>{file.previewImage}</>;
    }
  }

  // 3. 内置扩展名图标表
  if (defaultIcons) {
    const preset = resolveDefaultIcon(file);

    if (preset) {
      const { Icon, color } = preset;

      return <Icon className={variant === "list" ? `fm-h-5 fm-w-5 ${color}` : color} />;
    }
  }

  // 4. 兜底
  if (variant === "grid" && isImageExtension(file.name)) {
    return <PhotoIcon />;
  }

  return (
    <DocumentIcon
      className={variant === "list" ? "fm-h-5 fm-w-5 fm-text-blue-500" : undefined}
    />
  );
};

export default FileIcon;
