export interface DeepFindOptions<T> {
  /** 子节点字段名，默认 "children" */
  childrenKey?: keyof T;
  /**
   * 是否在遍历过程中为每个节点写入 parent 引用。
   * 该属性被定义为「不可枚举」，因此不会造成 JSON 序列化的循环引用。
   */
  structure?: boolean;
}

/**
 * 深度优先查找树中的第一个匹配节点。
 * 只会匹配第一个结果，找到后立即终止遍历。
 */
export const deepFind = <T extends Record<PropertyKey, any>>(
  originArr: T[],
  callback: (item: T, parent?: T | null) => boolean,
  options: DeepFindOptions<T> = {}
): T | undefined => {
  if (!Array.isArray(originArr)) {
    throw new Error("deepFind: 请传入数组");
  }

  const { childrenKey = "children" as keyof T, structure = false } = options;

  let result: T | undefined;

  const walk = (arr: T[], parent: T | null): void => {
    for (const item of arr) {
      if (result) return;

      if (structure) {
        Object.defineProperty(item, "parent", {
          value: parent,
          configurable: true,
          writable: true,
          enumerable: false,
        });
      }

      if (callback(item, parent)) {
        result = item;
        return;
      }

      const children = item[childrenKey];
      if (Array.isArray(children) && children.length > 0) {
        walk(children as T[], item);
      }
    }
  };

  walk(originArr, null);

  return result;
};

export interface DeepMapOptions<T, R> {
  childrenKey?: keyof T;
  toChildrenKey?: keyof R;
}

/**
 * 深度遍历并映射整棵树，返回全新的树结构（不修改入参）。
 */
export const deepMap = <
  T extends Record<PropertyKey, any>,
  R extends Record<PropertyKey, any>
>(
  originArr: T[] = [],
  callback: (item: T, index: number, arr: T[]) => R,
  options: DeepMapOptions<T, R> = {}
): R[] => {
  const {
    childrenKey = "children" as keyof T,
    toChildrenKey = "children" as keyof R,
  } = options;

  const walk = (arr: T[]): R[] =>
    arr.map((item, index, array) => {
      const next = callback(item, index, array);
      const children = item[childrenKey];
      if (Array.isArray(children) && children.length > 0) {
        (next as Record<PropertyKey, unknown>)[toChildrenKey as string] = walk(
          children as T[]
        );
      }
      return next;
    });

  return walk(originArr);
};

/** 把树拍平成一维数组（前序遍历，父节点在子节点之前） */
export const flattenTree = <T extends Record<PropertyKey, any>>(
  list: T[],
  childrenKey: keyof T = "children" as keyof T
): T[] => {
  const result: T[] = [];

  const walk = (arr: T[]): void => {
    for (const item of arr) {
      result.push(item);
      const children = item[childrenKey];
      if (Array.isArray(children) && children.length > 0) {
        walk(children as T[]);
      }
    }
  };

  walk(list);

  return result;
};

/** 根据 id 建立索引，便于 O(1) 查找 */
export const createTreeIndex = <T extends { id: string }>(
  list: T[]
): Map<string, T> => new Map(list.map((item) => [item.id, item]));
