import {
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  HomeIcon,
  ListBulletIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import React, { useMemo } from "react";
import { useFileData } from "../context/FileDataContext";
import { useNavigation } from "../context/NavigationContext";
import { useUi } from "../context/UiContext";
import AddressBar from "../AddressBar";
import type { FileItem, ToolBarToolRender } from "../types";

export interface ToolBarProps {
  onReload?: (file: FileItem) => Promise<unknown>;
  toolBarToolRender?: ToolBarToolRender;
}

const ToolButton: React.FC<{
  title: string;
  disabled?: boolean;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}> = ({ title, disabled, onClick, active, children }) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={active}
    disabled={disabled}
    className={[
      "rounded-md p-1.5 hover:bg-gray-100",
      active ? "bg-gray-100" : "",
      disabled ? "cursor-not-allowed opacity-50" : "",
    ]
      .filter(Boolean)
      .join(" ")}
    onClick={onClick}
  >
    {children}
  </button>
);

const ToolBar: React.FC<ToolBarProps> = ({ onReload, toolBarToolRender }) => {
  const { folderByPath, currentFolder, root } = useFileData();
  const { path, canGoBack, canGoForward, goBack, goForward, navigate } =
    useNavigation();
  const { viewMode, setViewMode } = useUi();

  const canGoHome = path !== root.path;
  const canGoUp = Boolean(currentFolder.parent);

  // 默认工具按钮。只有在使用自定义渲染时才通过 doms 暴露出去
  const doms = useMemo<React.FunctionComponent[]>(() => {
    const ReloadView: React.FunctionComponent = () => (
      <ToolButton title="刷新" onClick={() => void onReload?.(currentFolder)}>
        <ArrowPathIcon className="h-5 w-5" />
      </ToolButton>
    );

    const GridView: React.FunctionComponent = () => (
      <ToolButton
        title="网格视图"
        active={viewMode === "grid"}
        onClick={() => setViewMode("grid")}
      >
        <Squares2X2Icon className="h-5 w-5" />
      </ToolButton>
    );

    const ListView: React.FunctionComponent = () => (
      <ToolButton
        title="列表视图"
        active={viewMode === "list"}
        onClick={() => setViewMode("list")}
      >
        <ListBulletIcon className="h-5 w-5" />
      </ToolButton>
    );

    return [ReloadView, GridView, ListView];
  }, [currentFolder, onReload, viewMode, setViewMode]);

  const handleGoUp = async () => {
    const parent = currentFolder.parent;

    if (!parent) return;

    await navigate(parent, parent.path);
  };

  const handleGoHome = async () => {
    await navigate(root, root.path);
  };

  const custom = toolBarToolRender?.({
    actions: { viewMode, setViewMode },
    doms,
  });

  return (
    <div className="flex items-center gap-2 p-2">
      <div className="flex items-center gap-1">
        <ToolButton title="后退" disabled={!canGoBack} onClick={() => void goBack()}>
          <ArrowLeftIcon className="h-5 w-5" />
        </ToolButton>
        <ToolButton
          title="前进"
          disabled={!canGoForward}
          onClick={() => void goForward()}
        >
          <ArrowRightIcon className="h-5 w-5" />
        </ToolButton>
        <ToolButton
          title="上一级"
          disabled={!canGoUp}
          onClick={() => void handleGoUp()}
        >
          <ArrowUpIcon className="h-5 w-5" />
        </ToolButton>
        <ToolButton
          title="主页"
          disabled={!canGoHome}
          onClick={() => void handleGoHome()}
        >
          <HomeIcon className="h-5 w-5" />
        </ToolButton>
      </div>

      <div className="mx-2 flex-1">
        <AddressBar
          path={path}
          folders={Array.from(folderByPath.values())}
          onNavigate={(targetPath) => {
            void navigate(folderByPath.get(targetPath) ?? null, targetPath);
          }}
        />
      </div>

      <div className="flex items-center gap-1">
        {custom ?? doms.map((Dom, index) => <Dom key={index} />)}
      </div>
    </div>
  );
};

export default ToolBar;
