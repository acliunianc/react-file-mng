import { describe, expect, it } from "vitest";
import { getShortcutFromEvent, normalizeShortcut } from "./shortcut";
import { cn } from "./cn";
import { createId } from "./id";
import { formatDate, formatDateTime, toTimestamp } from "./date";

const shortcutEvent = (patch: Partial<KeyboardEvent>): KeyboardEvent =>
  ({
    key: "",
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...patch,
  } as KeyboardEvent);

describe("shortcut", () => {
  it("normalizeShortcut 归一化写法与顺序", () => {
    expect(normalizeShortcut("Ctrl+A")).toBe("a+ctrl");
    expect(normalizeShortcut("ctrl + a")).toBe("a+ctrl");
    expect(normalizeShortcut("A+Ctrl")).toBe("a+ctrl");
    expect(normalizeShortcut("Cmd+A")).toBe("a+ctrl");
    expect(normalizeShortcut("Command+A")).toBe("a+ctrl");
    expect(normalizeShortcut("Meta+A")).toBe("a+ctrl");
  });

  it("getShortcutFromEvent 把 meta 归一化为 ctrl", () => {
    const mac = shortcutEvent({ key: "a", metaKey: true });
    const win = shortcutEvent({ key: "a", ctrlKey: true });

    expect(getShortcutFromEvent(mac)).toBe("a+ctrl");
    expect(getShortcutFromEvent(win)).toBe("a+ctrl");
  });

  it("忽略单独的修饰键", () => {
    expect(getShortcutFromEvent(shortcutEvent({ key: "Control", ctrlKey: true }))).toBe(
      "ctrl"
    );
    expect(getShortcutFromEvent(shortcutEvent({ key: "Shift", shiftKey: true }))).toBe(
      "shift"
    );
  });

  it("兼容按键别名", () => {
    expect(getShortcutFromEvent(shortcutEvent({ key: "Esc" }))).toBe("escape");
    expect(getShortcutFromEvent(shortcutEvent({ key: "Del" }))).toBe("delete");
    expect(getShortcutFromEvent(shortcutEvent({ key: "F2" }))).toBe("f2");
  });
});

describe("cn", () => {
  it("拼接字符串/数组/对象并忽略假值", () => {
    expect(cn("a", "b")).toBe("a b");
    expect(cn("a", false, null, undefined, 0, "")).toBe("a");
    expect(cn(["a", ["b", "c"]])).toBe("a b c");
    expect(cn({ a: true, b: false, c: true })).toBe("a c");
    expect(cn("a", { b: true })).toBe("a b");
  });
});

describe("createId", () => {
  it("生成唯一 id", () => {
    const ids = new Set(Array.from({ length: 200 }, () => createId()));

    expect(ids.size).toBe(200);
  });

  it("形如 uuid v4", () => {
    expect(createId()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });
});

describe("date", () => {
  it("formatDateTime 补零并处理非法值", () => {
    const date = new Date(2024, 0, 5, 7, 8, 9);

    expect(formatDateTime(date)).toBe("2024-01-05 07:08:09");
    expect(formatDateTime("")).toBe("-");
    expect(formatDateTime("not-a-date")).toBe("-");
    expect(formatDateTime(null)).toBe("-");
  });

  it("formatDate 只输出日期", () => {
    expect(formatDate(new Date(2024, 11, 31))).toBe("2024-12-31");
    expect(formatDate(undefined)).toBe("-");
  });

  it("toTimestamp 统一成可比较数字", () => {
    expect(toTimestamp(new Date(1000))).toBe(1000);
    expect(toTimestamp(2000)).toBe(2000);
    expect(toTimestamp("bad")).toBe(0);
  });
});
