const randomHex = (length: number): string => {
  const cryptoObject =
    typeof globalThis !== "undefined"
      ? (globalThis.crypto as Crypto | undefined)
      : undefined;

  if (cryptoObject?.getRandomValues) {
    const bytes = new Uint8Array(Math.ceil(length / 2));
    cryptoObject.getRandomValues(bytes);

    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, length);
  }

  let fallback = "";
  while (fallback.length < length) {
    fallback += Math.floor(Math.random() * 16).toString(16);
  }

  return fallback.slice(0, length);
};

/**
 * 生成 RFC4122 v4 风格的 id。
 * 优先 `crypto.randomUUID`，其次 `crypto.getRandomValues`，最后退化为随机数。
 * 用于替换 `uuid` 依赖，减少包体积。
 */
export const createId = (): string => {
  const cryptoObject =
    typeof globalThis !== "undefined"
      ? (globalThis.crypto as Crypto | undefined)
      : undefined;

  if (typeof cryptoObject?.randomUUID === "function") {
    return cryptoObject.randomUUID();
  }

  const hex = randomHex(32);
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `4${hex.slice(13, 16)}`,
    `${variant}${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join("-");
};
