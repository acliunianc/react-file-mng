type ClassValue =
  | string
  | number
  | null
  | undefined
  | false
  | ClassValue[]
  | Record<string, unknown>;

const collect = (value: ClassValue, output: string[]): void => {
  if (!value) return;

  if (typeof value === "string" || typeof value === "number") {
    output.push(String(value));
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collect(item, output));
    return;
  }

  if (typeof value === "object") {
    Object.entries(value).forEach(([key, enabled]) => {
      if (enabled) output.push(key);
    });
  }
};

/**
 * 轻量版 `classnames`：支持字符串、数组、对象和假值。
 * 用于替换 `classnames` 依赖。
 */
export const cn = (...values: ClassValue[]): string => {
  const output: string[] = [];

  values.forEach((value) => collect(value, output));

  return output.join(" ");
};
