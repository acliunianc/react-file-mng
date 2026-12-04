/** 规范化路径：确保以 `/` 开头、折叠重复斜杠、去掉末尾多余斜杠（根路径除外） */
export const normalizePath = (path: string): string => {
  if (!path) return "/";

  const withLeading = path.startsWith("/") ? path : `/${path}`;
  const collapsed = withLeading.replace(/\/{2,}/g, "/");

  if (collapsed.length > 1 && collapsed.endsWith("/")) {
    return collapsed.slice(0, -1);
  }

  return collapsed;
};

/**
 * 拼接路径。
 * - `joinPath("/docs", "a.txt")` → `/docs/a.txt`
 * - `joinPath("/docs/", "a.txt")` → `/docs/a.txt`
 * - 不传 `name` 时返回带结尾斜杠的目录路径，便于后续拼接
 */
export const joinPath = (base: string, name?: string): string => {
  const folder = base && base !== "/" ? base.replace(/\/+$/, "") : "";
  const child = name ? name.replace(/^\/+/, "") : "";

  if (!child) return `${folder}/`;

  return `${folder}/${child}`;
};

/** 获取父级路径；根路径返回自身，便于判断「不能再往上」 */
export const getParentPath = (path: string): string => {
  const normalized = normalizePath(path);

  if (normalized === "/") return "/";

  const index = normalized.lastIndexOf("/");

  return index <= 0 ? "/" : normalized.slice(0, index);
};

/** 判断 `child` 是否是 `parent` 本身或其子孙路径 */
export const isSameOrNestedPath = (parent: string, child: string): boolean => {
  const from = normalizePath(parent);
  const to = normalizePath(child);

  return to === from || to.startsWith(from === "/" ? "/" : `${from}/`);
};
