/** 标准化快捷键字符串，保证 "Ctrl + A"、"ctrl+a"、"a+ctrl" 都能匹配同一项 */
export const normalizeShortcut = (shortcut: string): string =>
  shortcut
    .split("+")
    .map((key) => key.trim().toLowerCase())
    .filter(Boolean)
    .map((key) => (key === "cmd" || key === "command" || key === "meta" ? "ctrl" : key))
    .sort()
    .join("+");

const IGNORED_KEYS = new Set(["control", "shift", "alt", "meta", "os"]);

/**
 * 从键盘事件生成标准化快捷键字符串。
 * `metaKey`（macOS 的 Command）与 `ctrlKey` 归一化为 `ctrl`，让同一份配置在两个平台都能用。
 */
export const getShortcutFromEvent = (event: KeyboardEvent): string => {
  const parts: string[] = [];

  if (event.ctrlKey || event.metaKey) parts.push("ctrl");
  if (event.shiftKey) parts.push("shift");
  if (event.altKey) parts.push("alt");

  const key = event.key.toLowerCase();

  if (!IGNORED_KEYS.has(key)) {
    // 兼容部分中文输入法/旧浏览器上报的 "Spacebar"、"Esc" 等别名
    const alias: Record<string, string> = {
      spacebar: " ",
      esc: "escape",
      del: "delete",
      ins: "insert",
      return: "enter",
    };

    parts.push(alias[key] ?? key);
  }

  return parts.sort().join("+");
};
