import type { FileItem, SortConfig } from "../components/FileManagerComp/types";
import { resolveFileExtension } from "./icon";
import { toTimestamp } from "./date";

const directionFactor = (direction: SortConfig["direction"]): number =>
  direction === "asc" ? 1 : -1;

const compareByName = (a: FileItem, b: FileItem): number =>
  a.name.localeCompare(b.name, "zh-Hans-CN", { numeric: true, sensitivity: "base" });

/** 纯函数：按指定规则排序，文件夹始终排在文件前面 */
export const sortFileItems = (
  list: FileItem[],
  config: SortConfig
): FileItem[] => {
  const factor = directionFactor(config.direction);

  const compare = (a: FileItem, b: FileItem): number => {
    switch (config.field) {
      case "type": {
        const extA = resolveFileExtension(a);
        const extB = resolveFileExtension(b);

        return extA === extB
          ? compareByName(a, b)
          : extA.localeCompare(extB) * factor;
      }
      case "size":
        if (a.type === "folder" || b.type === "folder") {
          return compareByName(a, b);
        }

        return a.size === b.size
          ? compareByName(a, b)
          : (Number(a.size) - Number(b.size)) * factor;

      case "modifiedDate": {
        const timeA = toTimestamp(a.modifiedDate);
        const timeB = toTimestamp(b.modifiedDate);

        return timeA === timeB
          ? compareByName(a, b)
          : (timeA - timeB) * factor;
      }
      case "name":
      default:
        return compareByName(a, b) * factor;
    }
  };

  const folders: FileItem[] = [];
  const files: FileItem[] = [];

  for (const item of list) {
    if (item.type === "folder") {
      folders.push(item);
    } else {
      files.push(item);
    }
  }

  return [...folders.sort(compare), ...files.sort(compare)];
};
