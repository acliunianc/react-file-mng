import { useEffect, useRef, useState } from "react";

export interface RenameInputProps {
  defaultValue: string;
  className?: string;
  /** 提交重命名；返回 Promise 时会在提交期间禁用输入 */
  onCommit: (value: string) => void;
  onCancel: () => void;
}

/** 文件重命名输入框：Enter 提交、Escape 取消、失焦按取消处理 */
export const RenameInput: React.FC<RenameInputProps> = ({
  defaultValue,
  className,
  onCommit,
  onCancel,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  // 记录是否已经结束编辑，避免 Enter 提交后 blur 再触发一次回调
  const settledRef = useRef(false);
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    const input = inputRef.current;

    if (!input) return;

    input.focus();
    // 选中主文件名，保留扩展名（与资源管理器一致）
    const dotIndex = defaultValue.lastIndexOf(".");

    if (dotIndex > 0) {
      input.setSelectionRange(0, dotIndex);
    } else {
      input.select();
    }
  }, [defaultValue]);

  const finish = (commit: boolean) => {
    if (settledRef.current) return;

    settledRef.current = true;

    // 先撤销焦点，再回调，避免 blur 产生第二次调用
    inputRef.current?.blur();

    if (commit) {
      const next = value.trim();

      if (next && next !== defaultValue) {
        onCommit(next);
      } else {
        onCancel();
      }
    } else {
      onCancel();
    }
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      aria-label="重命名"
      className={className}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.stopPropagation();
          finish(true);
        } else if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          finish(false);
        }
      }}
      onBlur={() => {
        // 已经通过 Enter/Escape 结束时不再处理 blur
        if (settledRef.current) return;

        settledRef.current = true;
        onCancel();
      }}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
    />
  );
};

export default RenameInput;
