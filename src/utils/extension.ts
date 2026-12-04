/** 从文件名或路径中解析小写扩展名，没有扩展名时返回空串 */
export const getExtension = (nameOrPath: string): string => {
  if (!nameOrPath) return "";

  const base = nameOrPath.split(/[\\/]/).pop() ?? "";
  const dotIndex = base.lastIndexOf(".");

  // 隐藏文件（.gitignore）或没有点号时视为无扩展名
  if (dotIndex <= 0 || dotIndex === base.length - 1) return "";

  return base.slice(dotIndex + 1).toLowerCase();
};
