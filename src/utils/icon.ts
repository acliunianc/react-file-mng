import type { CustomIcon, FileItem } from "../components/FileManagerComp/types";

/**
 * 解析用于匹配自定义图标的扩展名。
 * 优先使用显式的 `extension` 字段，其次从文件名推断。
 */
export const resolveFileExtension = (file: FileItem): string => {
  if (file.extension) return file.extension.toLowerCase();

  const base = file.name.split(/[\\/]/).pop() ?? "";
  const dotIndex = base.lastIndexOf(".");

  if (dotIndex <= 0 || dotIndex === base.length - 1) return "";

  return base.slice(dotIndex + 1).toLowerCase();
};

const matchExtension = (
  pattern: string | string[],
  extension: string
): boolean => {
  if (Array.isArray(pattern)) {
    return pattern.some((item) => item.toLowerCase() === extension);
  }

  return typeof pattern === "string" && pattern.toLowerCase() === extension;
};

/** 在自定义图标列表中查找匹配当前文件的配置 */
export const findCustomIcon = (
  file: FileItem,
  customIcons?: CustomIcon[]
): CustomIcon | undefined => {
  if (!customIcons?.length) return undefined;

  const extension = resolveFileExtension(file);

  if (!extension) return undefined;

  return customIcons.find((icon) => matchExtension(icon.extension, extension));
};
