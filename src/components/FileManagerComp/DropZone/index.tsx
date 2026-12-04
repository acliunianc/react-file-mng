import { CloudArrowUpIcon } from "@heroicons/react/24/outline";
import React from "react";

interface DropZoneProps {
  active: boolean;
}

const DropZone: React.FC<DropZoneProps> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      className="fm-absolute fm-inset-0 fm-bg-blue-500/10 fm-backdrop-blur-[1px] fm-z-50
                    fm-flex fm-items-center fm-justify-center"
    >
      <div
        className="fm-bg-white/90 fm-rounded-lg fm-shadow-lg fm-p-6
                    fm-flex fm-flex-col fm-items-center fm-gap-3
                    fm-border-2 fm-border-dashed fm-border-blue-500"
      >
        <CloudArrowUpIcon className="fm-w-12 fm-h-12 fm-text-blue-500" />
        <div className="fm-text-lg fm-font-medium fm-text-gray-700">
          拖放文件或文件夹到这里
        </div>
        <div className="fm-text-sm fm-text-gray-500">释放鼠标以开始上传</div>
      </div>
    </div>
  );
};
export default DropZone;
