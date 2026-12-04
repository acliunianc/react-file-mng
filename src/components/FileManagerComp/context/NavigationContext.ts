import { createContext, useContext } from "react";
import type { FileItem, HistoryRecord } from "../types";

export interface NavigationContextValue {
  path: string;
  historyStack: HistoryRecord[];
  historyIndex: number;
  canGoBack: boolean;
  canGoForward: boolean;
  canGoUp: boolean;
  canGoHome: boolean;
  /** 导航入口：进入文件夹 / 地址栏跳转（成功后由 openedKey 驱动刷新） */
  navigate: (file: FileItem | null, path: string) => Promise<boolean>;
  goBack: () => Promise<boolean>;
  goForward: () => Promise<boolean>;
  goUp: () => Promise<boolean>;
  goHome: () => Promise<boolean>;
}

export const NavigationContext = createContext<NavigationContextValue | null>(
  null
);

export const useNavigation = (): NavigationContextValue => {
  const value = useContext(NavigationContext);

  if (!value) {
    throw new Error("useNavigation 必须在 <FileManager> 内部使用");
  }

  return value;
};
