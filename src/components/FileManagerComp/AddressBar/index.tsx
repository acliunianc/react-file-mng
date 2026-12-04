import { FolderIcon } from "@heroicons/react/24/outline";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn, normalizePath } from "../../../utils";
import type { FileItem } from "../types";

interface AddressBarProps {
  path: string;
  folders: FileItem[];
  onNavigate: (path: string) => void;
}

const MAX_SUGGESTIONS = 50;

const AddressBar: React.FC<AddressBarProps> = ({ path, folders, onNavigate }) => {
  const [inputValue, setInputValue] = useState(path);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(path);
  }, [path]);

  const suggestions = useMemo(() => {
    const keyword = inputValue.trim().toLowerCase();

    const matched = folders.filter((folder) => {
      if (!keyword) return true;

      return (
        folder.path.toLowerCase().includes(keyword) ||
        folder.name.toLowerCase().includes(keyword)
      );
    });

    return matched.slice(0, MAX_SUGGESTIONS);
  }, [folders, inputValue]);

  const closeDropdown = useCallback(() => {
    setShowDropdown(false);
    setSelectedIndex(-1);
  }, []);

  const commit = useCallback(
    (target: string) => {
      const next = normalizePath(target);

      onNavigate(next);
      setInputValue(next);
      closeDropdown();
      inputRef.current?.blur();
    },
    [onNavigate, closeDropdown]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "Enter": {
        event.preventDefault();
        const picked = suggestions[selectedIndex];
        commit(picked ? picked.path : inputValue);
        break;
      }
      case "Escape": {
        event.preventDefault();
        setInputValue(path);
        closeDropdown();
        inputRef.current?.blur();
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        setShowDropdown(true);
        setSelectedIndex((prev) =>
          suggestions.length === 0 ? -1 : (prev + 1) % suggestions.length
        );
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        setSelectedIndex((prev) =>
          suggestions.length === 0
            ? -1
            : (prev - 1 + suggestions.length) % suggestions.length
        );
        break;
      }
      case "Tab": {
        const picked = suggestions[selectedIndex];
        if (picked) {
          event.preventDefault();
          setInputValue(picked.path);
        }
        break;
      }
      default:
        break;
    }
  };

  // 点击外部关闭
  useEffect(() => {
    if (!showDropdown) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        !dropdownRef.current?.contains(target) &&
        !inputRef.current?.contains(target)
      ) {
        closeDropdown();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown, closeDropdown]);

  // 选中项滚动到可见区域
  useEffect(() => {
    const active = dropdownRef.current?.querySelector<HTMLElement>(
      "[data-active='true']"
    );

    active?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex]);

  const activeOptionId =
    selectedIndex >= 0 ? `address-option-${selectedIndex}` : undefined;

  return (
    <div className="relative flex-1">
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={(event) => {
          setInputValue(event.target.value);
          setShowDropdown(true);
          setSelectedIndex(-1);
        }}
        onFocus={() => setShowDropdown(true)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={showDropdown}
        aria-autocomplete="list"
        aria-controls="address-listbox"
        aria-activedescendant={activeOptionId}
        aria-label="路径"
        className="w-full rounded border bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        placeholder="输入路径或搜索文件夹..."
      />

      {showDropdown && (
        <div
          ref={dropdownRef}
          id="address-listbox"
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-md border bg-white shadow-lg"
        >
          {suggestions.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-500">
              没有找到匹配的文件夹
            </div>
          ) : (
            suggestions.map((folder, index) => (
              <div
                key={folder.id}
                role="option"
                aria-selected={index === selectedIndex}
                data-active={index === selectedIndex}
                tabIndex={-1}
                className={cn(
                  "flex cursor-pointer items-center px-3 py-2 transition-colors",
                  index === selectedIndex ? "bg-blue-50 text-blue-700" : "hover:bg-gray-100"
                )}
                onClick={() => commit(folder.path)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <FolderIcon
                  className={cn(
                    "mr-2 h-4 w-4",
                    index === selectedIndex ? "text-blue-500" : "text-yellow-500"
                  )}
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate text-sm">{folder.name}</span>
                  <span
                    className={cn(
                      "truncate text-xs",
                      index === selectedIndex ? "text-blue-500" : "text-gray-500"
                    )}
                  >
                    {folder.path}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AddressBar;
