const pad = (value: number, length = 2): string =>
  String(value).padStart(length, "0");

const toDate = (value: string | number | Date | null | undefined): Date | null => {
  if (value === null || value === undefined || value === "") return null;

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * 格式化为 `YYYY-MM-DD HH:mm:ss`。
 * 非法日期返回 "-"，避免在界面上出现 "Invalid date"。
 */
export const formatDateTime = (
  value: string | number | Date | null | undefined
): string => {
  const date = toDate(value);

  if (!date) return "-";

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
};

/** 只格式化日期部分 `YYYY-MM-DD` */
export const formatDate = (
  value: string | number | Date | null | undefined
): string => {
  const date = toDate(value);

  if (!date) return "-";

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** 把「日期字符串 / 时间戳」统一转成可比较的时间戳，非法值返回 0 */
export const toTimestamp = (
  value: string | number | Date | null | undefined
): number => {
  const date = toDate(value);

  return date ? date.getTime() : 0;
};
