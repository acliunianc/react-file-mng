/** 把字节数格式化为易读字符串 */
export const formatByte = (bytes: number | string): string => {
  const bytesNum = Number(bytes);

  if (!Number.isFinite(bytesNum) || bytesNum <= 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const base = 1024;
  const exponent = Math.min(
    Math.floor(Math.log(bytesNum) / Math.log(base)),
    units.length - 1
  );
  const value = bytesNum / Math.pow(base, exponent);

  return `${parseFloat(value.toFixed(2))} ${units[exponent]}`;
};
