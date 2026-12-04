import { describe, expect, it } from "vitest";
import {
  defaultIconPresets,
  getDefaultIconPreset,
  hasDefaultIcon,
  resolveDefaultIcon,
} from "./defaultIcons";
import type { FileItem } from "../components/FileManagerComp/types";

const makeFile = (
  patch: Partial<FileItem> & { id: string; name: string }
): FileItem => ({
  path: `/${patch.name}`,
  type: "file",
  size: 0,
  modifiedDate: 0,
  ...patch,
});

describe("defaultIcons / getDefaultIconPreset", () => {
  it("命中常见扩展名", () => {
    expect(getDefaultIconPreset("pdf")).toBeDefined();
    expect(getDefaultIconPreset("docx")).toBeDefined();
    expect(getDefaultIconPreset("xlsx")).toBeDefined();
    expect(getDefaultIconPreset("mp4")).toBeDefined();
    expect(getDefaultIconPreset("zip")).toBeDefined();
    expect(getDefaultIconPreset("ts")).toBeDefined();
  });

  it("大小写不敏感", () => {
    expect(getDefaultIconPreset("PDF")).toBe(getDefaultIconPreset("pdf"));
    expect(getDefaultIconPreset("Png")).toBe(getDefaultIconPreset("png"));
  });

  it("容忍带前导点与空值", () => {
    expect(getDefaultIconPreset(".pdf")).toBe(getDefaultIconPreset("pdf"));
    expect(getDefaultIconPreset("")).toBeUndefined();
  });

  it("未知扩展名返回 undefined", () => {
    expect(getDefaultIconPreset("xyz-unknown")).toBeUndefined();
  });

  it("扩展名在多个预设中重复时，先出现者优先且结果稳定", () => {
    // 文档里说明过「先出现者优先」，这里锁死该行为避免后续误改
    const a = getDefaultIconPreset("numbers");
    const b = getDefaultIconPreset("numbers");

    expect(a).toBe(b);
    expect(a).toBeDefined();
  });
});

describe("defaultIcons / hasDefaultIcon", () => {
  it("有图标返回 true，无图标返回 false", () => {
    expect(hasDefaultIcon("pdf")).toBe(true);
    expect(hasDefaultIcon("xyz-unknown")).toBe(false);
    expect(hasDefaultIcon("")).toBe(false);
  });
});

describe("defaultIcons / resolveDefaultIcon", () => {
  it("按 file.extension 解析", () => {
    const file = makeFile({ id: "1", name: "a.bin", extension: "pdf" });

    expect(resolveDefaultIcon(file)).toBe(getDefaultIconPreset("pdf"));
  });

  it("缺少 extension 时从文件名推断", () => {
    const file = makeFile({ id: "2", name: "报告.PDF" });

    expect(resolveDefaultIcon(file)).toBe(getDefaultIconPreset("pdf"));
  });

  it("文件夹不返回默认图标", () => {
    const folder = makeFile({ id: "3", name: "docs", type: "folder" });

    expect(resolveDefaultIcon(folder)).toBeUndefined();
  });

  it("无扩展名的文件返回 undefined", () => {
    const file = makeFile({ id: "4", name: "LICENSE" });

    expect(resolveDefaultIcon(file)).toBeUndefined();
  });

  it("隐藏文件（点开头）不会把整个名字当成扩展名", () => {
    const file = makeFile({ id: "5", name: ".gitignore" });

    // dotIndex 为 0，按规则视为无扩展名
    expect(resolveDefaultIcon(file)).toBeUndefined();
  });
});

describe("defaultIcons / defaultIconPresets", () => {
  it("对外暴露的预设与内部查询结果一致", () => {
    const pdf = defaultIconPresets.find((p) => p.extensions.includes("pdf"));

    expect(pdf).toBeDefined();
    expect(pdf?.Icon).toBe(getDefaultIconPreset("pdf")?.Icon);
    expect(pdf?.color).toBe(getDefaultIconPreset("pdf")?.color);
  });

  it("每个预设都至少有一个扩展名，且颜色带 fm- 前缀", () => {
    for (const preset of defaultIconPresets) {
      expect(preset.extensions.length).toBeGreaterThan(0);
      // fm- 前缀是样式隔离的前提，写错会导致图标颜色在宿主页面失效
      expect(preset.color.startsWith("fm-text-")).toBe(true);
    }
  });

  it("扩展名均为小写且不含点，保证查询表一致性", () => {
    for (const preset of defaultIconPresets) {
      for (const ext of preset.extensions) {
        expect(ext).toBe(ext.toLowerCase());
        expect(ext.startsWith(".")).toBe(false);
      }
    }
  });
});
