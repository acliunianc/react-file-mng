import { describe, expect, it } from "vitest";
import {
  deepFind,
  deepMap,
  flattenTree,
  formatByte,
  getExtension,
  getParentPath,
  isImageExtension,
  isSameOrNestedPath,
  joinPath,
  normalizePath,
  sortFileItems,
} from "./index";
import type { FileItem } from "../components/FileManagerComp/types";

const file = (patch: Partial<FileItem> & { id: string; name: string }): FileItem => ({
  path: `/${patch.name}`,
  type: "file",
  size: 0,
  modifiedDate: 0,
  ...patch,
});

describe("path", () => {
  it("normalizePath 折叠斜杠并去掉末尾斜杠", () => {
    expect(normalizePath("")).toBe("/");
    expect(normalizePath("docs")).toBe("/docs");
    expect(normalizePath("//docs//a//")).toBe("/docs/a");
    expect(normalizePath("/")).toBe("/");
  });

  it("joinPath 处理首尾斜杠", () => {
    expect(joinPath("/docs", "a.txt")).toBe("/docs/a.txt");
    expect(joinPath("/docs/", "a.txt")).toBe("/docs/a.txt");
    expect(joinPath("/", "a.txt")).toBe("/a.txt");
    expect(joinPath("/docs/")).toBe("/docs/");
  });

  it("getParentPath 根路径返回自身", () => {
    expect(getParentPath("/")).toBe("/");
    expect(getParentPath("/docs")).toBe("/");
    expect(getParentPath("/docs/a/b.txt")).toBe("/docs/a");
  });

  it("isSameOrNestedPath 正确识别子路径", () => {
    expect(isSameOrNestedPath("/docs", "/docs")).toBe(true);
    expect(isSameOrNestedPath("/docs", "/docs/a")).toBe(true);
    // 前缀相同但不是子目录
    expect(isSameOrNestedPath("/docs", "/docs2")).toBe(false);
    expect(isSameOrNestedPath("/docs", "/other")).toBe(false);
  });
});

describe("extension", () => {
  it("解析扩展名", () => {
    expect(getExtension("a.txt")).toBe("txt");
    expect(getExtension("/docs/A.PNG")).toBe("png");
    expect(getExtension("noext")).toBe("");
    expect(getExtension(".gitignore")).toBe("");
    expect(getExtension("trailing.")).toBe("");
  });

  it("识别图片扩展名", () => {
    expect(isImageExtension("photo.JPG")).toBe(true);
    expect(isImageExtension("archive.zip")).toBe(false);
    expect(isImageExtension("noext")).toBe(false);
  });
});

describe("formatByte", () => {
  it("格式化字节数", () => {
    expect(formatByte(0)).toBe("0 B");
    expect(formatByte(512)).toBe("512 B");
    expect(formatByte(1024)).toBe("1 KB");
    expect(formatByte(1536)).toBe("1.5 KB");
    expect(formatByte("2048")).toBe("2 KB");
    expect(formatByte(Number.NaN)).toBe("0 B");
  });
});

describe("tree", () => {
  const tree: FileItem[] = [
    {
      ...file({ id: "f1", name: "docs", type: "folder" }),
      children: [file({ id: "c1", name: "a.txt" })],
    },
    file({ id: "f2", name: "b.txt" }),
  ];

  it("deepFind 递归查找并注入不可枚举 parent", () => {
    const found = deepFind(tree, (item) => item.id === "c1", {
      structure: true,
    });

    expect(found?.id).toBe("c1");
    expect(found?.parent?.id).toBe("f1");
    // 不可枚举 → 不会出现在 JSON 中，避免循环引用
    expect(Object.keys(found!).includes("parent")).toBe(false);
    expect(() => JSON.stringify(tree)).not.toThrow();
  });

  it("deepFind 未命中返回 undefined", () => {
    expect(deepFind(tree, (item) => item.id === "missing")).toBeUndefined();
  });

  it("deepMap 返回新对象且不修改入参", () => {
    const mapped = deepMap<FileItem, FileItem>(tree, (item) => ({ ...item }));

    expect(mapped).not.toBe(tree);
    expect(mapped[0]).not.toBe(tree[0]);
    expect(mapped[0].children?.[0].id).toBe("c1");
    expect(tree[0].children?.[0].id).toBe("c1");
  });

  it("flattenTree 父节点先于子节点", () => {
    expect(flattenTree(tree).map((item) => item.id)).toEqual([
      "f1",
      "c1",
      "f2",
    ]);
  });
});

describe("sortFileItems", () => {
  const list: FileItem[] = [
    file({ id: "c", name: "b.txt", size: 300, modifiedDate: 3 }),
    file({ id: "a", name: "a.txt", size: 100, modifiedDate: 1 }),
    {
      ...file({ id: "f", name: "z-folder", type: "folder" }),
      size: 0,
      modifiedDate: 2,
    },
    file({ id: "d", name: "c.txt", size: 200, modifiedDate: 4 }),
  ];

  it("文件夹始终排在文件前面", () => {
    const sorted = sortFileItems(list, { field: "name", direction: "asc" });

    expect(sorted[0].id).toBe("f");
  });

  it("按名称升降序", () => {
    const asc = sortFileItems(list, { field: "name", direction: "asc" })
      .filter((item) => item.type === "file")
      .map((item) => item.name);

    const desc = sortFileItems(list, { field: "name", direction: "desc" })
      .filter((item) => item.type === "file")
      .map((item) => item.name);

    expect(asc).toEqual(["a.txt", "b.txt", "c.txt"]);
    expect(desc).toEqual(["c.txt", "b.txt", "a.txt"]);
  });

  it("按大小与时间排序", () => {
    const bySize = sortFileItems(list, { field: "size", direction: "asc" })
      .filter((item) => item.type === "file")
      .map((item) => item.id);

    const byDate = sortFileItems(list, { field: "modifiedDate", direction: "desc" })
      .filter((item) => item.type === "file")
      .map((item) => item.id);

    expect(bySize).toEqual(["a", "d", "c"]);
    expect(byDate).toEqual(["d", "c", "a"]);
  });

  it("不修改入参顺序", () => {
    const snapshot = list.map((item) => item.id);

    sortFileItems(list, { field: "name", direction: "desc" });

    expect(list.map((item) => item.id)).toEqual(snapshot);
  });
});
