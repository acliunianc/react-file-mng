import {
  ArchiveBoxIcon,
  BeakerIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  CircleStackIcon,
  CodeBracketIcon,
  CogIcon,
  CpuChipIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  FilmIcon,
  KeyIcon,
  LinkIcon,
  LockClosedIcon,
  MapIcon,
  MusicalNoteIcon,
  PhotoIcon,
  PresentationChartBarIcon,
  TableCellsIcon,
  WindowIcon,
  WrenchIcon,
} from "@heroicons/react/24/solid";
import type { ComponentType, SVGProps } from "react";
import type { FileItem } from "../components/FileManagerComp/types";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface IconPreset {
  /** 匹配的扩展名（不含点，全小写） */
  extensions: string[];
  Icon: IconComponent;
  /** 图标颜色类，使用 fm- 前缀以避免与宿主 Tailwind 冲突 */
  color: string;
}

/**
 * 默认图标映射表。
 *
 * 图标全部来自 @heroicons/react（已是本库依赖，不会增加使用方的包体积）。
 * 颜色沿用 Tailwind 的语义配色，均带 fm- 前缀。
 *
 * 说明：这里刻意不写死尺寸。FileIcon 的容器在 list 视图是 fm-h-6 fm-w-6、
 * grid 视图是 fm-h-12 fm-w-12，heroicons 只有 viewBox 没有 width/height，
 * 因此会自适应撑满容器；若在此处写死尺寸反而会破坏两种视图的差异。
 */
const PRESETS: IconPreset[] = [
  {
    extensions: ["jpg", "jpeg", "png", "gif", "bmp", "tiff", "tif", "webp", "svg", "ico", "avif", "heic"],
    Icon: PhotoIcon,
    color: "fm-text-emerald-500",
  },
  {
    extensions: ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "m4v", "mpg", "mpeg", "rmvb"],
    Icon: FilmIcon,
    color: "fm-text-rose-500",
  },
  {
    extensions: ["mp3", "wav", "flac", "aac", "ogg", "m4a", "wma", "aiff", "opus"],
    Icon: MusicalNoteIcon,
    color: "fm-text-fuchsia-500",
  },
  {
    extensions: ["pdf"],
    Icon: BookOpenIcon,
    color: "fm-text-red-500",
  },
  {
    extensions: ["doc", "docx", "rtf", "odt", "pages"],
    Icon: DocumentTextIcon,
    color: "fm-text-blue-500",
  },
  {
    extensions: ["xls", "xlsx", "csv", "ods", "numbers"],
    Icon: TableCellsIcon,
    color: "fm-text-green-600",
  },
  {
    extensions: ["ppt", "pptx", "key", "odp"],
    Icon: PresentationChartBarIcon,
    color: "fm-text-orange-500",
  },
  {
    extensions: ["zip", "rar", "7z", "tar", "gz", "bz2", "xz", "tgz", "zipx", "cab"],
    Icon: ArchiveBoxIcon,
    color: "fm-text-amber-600",
  },
  {
    extensions: ["js", "jsx", "ts", "tsx", "mjs", "cjs", "json", "jsonc", "html", "htm", "css", "scss", "sass", "less", "vue", "svelte", "py", "rb", "go", "rs", "java", "kt", "swift", "c", "h", "cpp", "hpp", "cs", "php", "sh", "bash", "zsh", "ps1", "bat", "sql", "yml", "yaml", "toml", "xml", "ini", "conf"],
    Icon: CodeBracketIcon,
    color: "fm-text-violet-500",
  },
  {
    extensions: ["txt", "md", "markdown", "log", "rst", "text", "nfo"],
    Icon: DocumentTextIcon,
    color: "fm-text-slate-500",
  },
  {
    extensions: ["ttf", "otf", "woff", "woff2", "eot"],
    Icon: DocumentTextIcon,
    color: "fm-text-indigo-500",
  },
  {
    extensions: ["exe", "msi", "apk", "dmg", "pkg", "deb", "rpm", "appx", "app"],
    Icon: CpuChipIcon,
    color: "fm-text-cyan-600",
  },
  {
    extensions: ["db", "sqlite", "sqlite3", "mdb", "accdb", "dbf"],
    Icon: CircleStackIcon,
    color: "fm-text-teal-600",
  },
  {
    extensions: ["iso", "img", "vmdk", "vdi", "bin"],
    Icon: WindowIcon,
    color: "fm-text-gray-500",
  },
  {
    extensions: ["pem", "crt", "cer", "der", "p12", "pfx", "key", "asc", "gpg"],
    Icon: KeyIcon,
    color: "fm-text-yellow-600",
  },
  {
    extensions: ["env", "lock", "gitignore", "npmrc", "editorconfig", "dockerfile"],
    Icon: LockClosedIcon,
    color: "fm-text-zinc-500",
  },
  {
    extensions: ["ics", "ical"],
    Icon: CalendarDaysIcon,
    color: "fm-text-sky-500",
  },
  {
    extensions: ["eml", "msg", "emlx"],
    Icon: EnvelopeIcon,
    color: "fm-text-blue-400",
  },
  {
    extensions: ["gpx", "kml", "kmz"],
    Icon: MapIcon,
    color: "fm-text-lime-600",
  },
  {
    extensions: ["ipynb", "r", "rmd", "mat"],
    Icon: BeakerIcon,
    color: "fm-text-purple-500",
  },
  {
    extensions: ["patch", "diff"],
    Icon: WrenchIcon,
    color: "fm-text-stone-500",
  },
  {
    extensions: ["url", "webloc", "lnk"],
    Icon: LinkIcon,
    color: "fm-text-blue-300",
  },
  {
    extensions: ["psd", "ai", "indd", "sketch", "fig", "xd", "eps"],
    Icon: CogIcon,
    color: "fm-text-pink-500",
  },
];

/** 扩展名 → 预设，构建一次后 O(1) 查询 */
const EXTENSION_PRESET_MAP = new Map<string, IconPreset>();
for (const preset of PRESETS) {
  for (const ext of preset.extensions) {
    // 先出现者优先，避免同一扩展名被后面的条目覆盖
    if (!EXTENSION_PRESET_MAP.has(ext)) {
      EXTENSION_PRESET_MAP.set(ext, preset);
    }
  }
}

/** 向外暴露可用的默认图标预设，便于使用方复用或据此编写自定义图标 */
export const defaultIconPresets = PRESETS.map(({ extensions, Icon, color }) => ({
  extensions,
  Icon,
  color,
}));

/**
 * 按扩展名查找默认图标预设。
 * @param extension 不含点的扩展名，大小写不敏感
 */
export const getDefaultIconPreset = (
  extension: string
): IconPreset | undefined => {
  if (!extension) return undefined;

  return EXTENSION_PRESET_MAP.get(extension.replace(/^\./, "").toLowerCase());
};

/** 判断某个扩展名是否已有默认图标 */
export const hasDefaultIcon = (extension: string): boolean =>
  Boolean(getDefaultIconPreset(extension));

/** 供 FileIcon 内部使用：解析文件的默认图标预设 */
export const resolveDefaultIcon = (file: FileItem): IconPreset | undefined => {
  if (file.type === "folder") return undefined;

  const raw = file.extension ?? extensionFromName(file.name);

  return getDefaultIconPreset(raw);
};

const extensionFromName = (name: string): string => {
  const base = name.split(/[\\/]/).pop() ?? "";
  const dotIndex = base.lastIndexOf(".");

  if (dotIndex <= 0 || dotIndex === base.length - 1) return "";

  return base.slice(dotIndex + 1);
};
