const IMAGE_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "gif",
  "bmp",
  "tiff",
  "tif",
  "webp",
  "svg",
  "ico",
  "avif",
]);

const extensionOf = (name: string): string => {
  const base = name.split(/[\\/]/).pop() ?? "";
  const dotIndex = base.lastIndexOf(".");

  if (dotIndex <= 0 || dotIndex === base.length - 1) return "";

  return base.slice(dotIndex + 1).toLowerCase();
};

/** 判断文件名（或路径）是否是图片格式 */
export const isImageExtension = (name: string): boolean => {
  const extension = extensionOf(name);

  return extension ? IMAGE_EXTENSIONS.has(extension) : false;
};
