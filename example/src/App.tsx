import { useCallback, useMemo, useRef, useState, useEffect } from "react";
import {
  FileManager,
  type CustomIcon,
  type FileItem,
  type FileManagerAction,
  type MenuItems,
  type ViewMode,
} from "react-file-mng";

/** 组件库暂未导出该类型，这里按 onError 的签名本地声明 */
type ActionName =
  | "navigate"
  | "paste"
  | "delete"
  | "createFolder"
  | "move"
  | "rename"
  | "upload"
  | "reload";

/** 日志标签更宽松，允许展示 download 等不进 action 枚举的操作 */
type LogTag = ActionName | "download" | string;
import { files } from "./data";
import { useIsolationAssertions } from "./useIsolationAssertions";

const now = () => new Date().toLocaleTimeString("zh-CN", { hour12: false });

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [logs, setLogs] = useState<string[]>([]);
  const [openedKey, setOpenedKey] = useState("root");
  const actionRef = useRef<FileManagerAction>();

  const log = useCallback((message: string) => {
    setLogs((prev) => [`[${now()}] ${message}`, ...prev].slice(0, 60));
  }, []);

  // 组件库所有异步回调都走这里，方便观察调用时机与参数
  const report = (action: LogTag, payload?: unknown) => {
    log(`${action}${payload === undefined ? "" : ` → ${JSON.stringify(payload)}`}`);
  };

  const onError = useCallback(
    (error: unknown, action: ActionName) => {
      log(`❌ ${action} 失败: ${String(error)}`);
    },
    [log]
  );

  /* ---------------- 数据操作：全部模拟异步接口 ---------------- */
  const delay = (ms = 260) => new Promise((r) => window.setTimeout(r, ms));

  const onNavigate = async (file: FileItem | null, path: string) => {
    await delay();
    if (file) setOpenedKey(file.id);
    report("navigate", { path, folder: file?.name ?? "(根)" });
  };

  const onDoubleClickItem = async (file: FileItem | null, path: string) => {
    await delay();
    report("navigate", { path, folder: file?.name ?? "(根)" });
  };

  const onRename = async (file: FileItem, value: string) => {
    await delay();
    if (!value.trim()) throw new Error("名称不能为空");
    report("rename", { from: file.name, to: value });
  };

  const onDelete = async (from: FileItem, ids: string[], items: FileItem[]) => {
    await delay();
    report("delete", { folder: from.name, count: ids.length, names: items.map((i) => i.name) });
  };

  const onCreateFolder = async (from: FileItem) => {
    await delay();
    report("createFolder", { folder: from.name });
  };

  const onUpload = async (to: FileItem, picked: unknown[]) => {
    await delay(400);
    report("upload", { folder: to.name, count: picked.length });
  };

  const onDownload = (file: FileItem) => {
    report("download", { name: file.name, size: file.size });
  };

  const onPaste = async (to: FileItem, items: FileItem[]) => {
    await delay();
    report("paste", { folder: to.name, count: items.length });
  };

  const onMove = async (from: FileItem, to: FileItem, items: FileItem[]) => {
    await delay();
    report("move", { from: from.name, to: to.name, count: items.length });
  };

  const onReload = async (folder: FileItem) => {
    await delay(500);
    report("reload", { folder: folder.name });
  };

  /* ---------------- 自定义右键菜单 ---------------- */
  // 组件库的 disabled 回调只拿到 (selectedItems, currentFolder, item)，
  // 拿不到 actions，所以「粘贴」的可用性由页面自己维护
  const [clipboardAvailable, setClipboardAvailable] = useState(false);

  /* ---------------- 图标：默认表 / 自定义 / 关闭 ---------------- */
  // 默认开启内置扩展名图标表，这里提供一个开关便于对比
  const [useDefaultIcons, setUseDefaultIcons] = useState(true);

  // 自定义图标优先级高于内置表：这里故意用 .xyz 覆盖，验证「自定义赢」
  const customIcons = useMemo<CustomIcon[]>(
    () => [
      {
        extension: ["xyz"],
        render: () => (
          <span
            data-testid="custom-xyz-icon"
            style={{ fontSize: 16, lineHeight: 1 }}
          >
            🧪
          </span>
        ),
      },
    ],
    []
  );

  const contextMenuItems = useMemo<MenuItems>(
    () => [
      {
        key: "inspect",
        label: "查看选中项（自定义）",
        onClick: (selected) => {
          report("自定义菜单", selected.map((s) => s.name));
        },
      },
      { type: "separator" },
      {
        key: "selectAll",
        label: "全选",
        shortcut: "Ctrl+A",
        onClick: (_s, _f, _i, actions) => actions.onSelectAll?.(),
      },
      {
        key: "copy",
        label: "复制",
        shortcut: "Ctrl+C",
        disabled: (selected) => selected.length === 0,
        onClick: (_s, _f, _i, actions) => {
          actions.onCopy?.();
          setClipboardAvailable(true);
        },
      },
      {
        key: "paste",
        label: "粘贴",
        shortcut: "Ctrl+V",
        disabled: () => !clipboardAvailable,
        onClick: (_s, _f, _i, actions) => actions.onPaste?.(),
      },
      { type: "separator" },
      {
        key: "rename",
        label: "重命名",
        shortcut: "F2",
        disabled: (selected) => selected.length !== 1,
        onClick: (_s, _f, _i, actions) => actions.onRename?.(),
      },
      {
        key: "delete",
        label: "删除",
        shortcut: "Delete",
        danger: true,
        disabled: (selected) => selected.length === 0,
        onClick: (_s, _f, _i, actions) => actions.onDelete?.(),
      },
    ],
    [clipboardAvailable]
  );

  /* ---------------- 命令式 API ---------------- */
  const callApi = (label: string, fn: () => unknown) => {
    try {
      report(label, fn());
    } catch (e) {
      log(`❌ ${label}: ${String(e)}`);
    }
  };

  const { groups, runCount } = useIsolationAssertions([viewMode, openedKey]);
  const realGroup = groups.find((g) => g.category === "real");
  const passed = realGroup?.items.filter((r) => r.pass).length ?? 0;
  const total = realGroup?.items.length ?? 0;
  const failed = total - passed;
  const [selectorOpen, setSelectorOpen] = useState(true);

  // 把结果同步到页面标题，便于外部脚本直接读取
  useEffect(() => {
    if (total) {
      document.title = failed
        ? `隔离异常 ${failed} 项 - react-file-mng`
        : `隔离通过 ${passed}/${total} - react-file-mng`;
    }
  }, [total, passed, failed]);

  return (
    <div className="page">
      <h1 className="page-title">react-file-mng 前缀隔离验证</h1>
      <p className="page-desc">
        宿主页面模拟为「另一个 Tailwind 项目」：页面上存在{" "}
        <code>.flex</code> / <code>.h-5</code> / <code>.gap-2</code> 等无前缀工具类。
        组件库改用 <code>fm-</code> 前缀后，这些规则应完全命中不到组件内部。
      </p>

      {/* ================= 断言面板 ================= */}
      <div className="card">
        <div className={`summary ${failed ? "has-fail" : ""}`}>
          <strong>{failed ? `${failed} 项异常` : `隔离生效`}</strong>
          <span>
            A 组通过 {passed} / {total}
          </span>
          <span className="tag">第 {runCount} 次检测</span>
        </div>

        {groups.map((group) => (
          <div key={group.category} style={{ marginBottom: 18 }}>
            <h3
              style={{
                fontSize: 13,
                fontWeight: 600,
                margin: "0 0 2px",
                color: group.category === "real" ? "#166534" : "#92400e",
              }}
            >
              {group.title}
            </h3>
            <p
              style={{
                fontSize: 11.5,
                color: "#6b7280",
                margin: "0 0 8px",
                lineHeight: 1.5,
              }}
            >
              {group.desc}
            </p>
            <table className="assert-table">
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>检查项</th>
                  <th style={{ width: "22%" }}>期望</th>
                  <th style={{ width: "24%" }}>实际</th>
                  <th style={{ width: "14%" }}>结果</th>
                </tr>
              </thead>
              <tbody>
                {group.items.map((r) => (
                  <tr key={r.name}>
                    <td>
                      {r.name}
                      {r.hint && (
                        <div
                          style={{
                            fontSize: 11,
                            color: "#b45309",
                            marginTop: 4,
                            lineHeight: 1.45,
                          }}
                        >
                          ⚠ {r.hint}
                        </div>
                      )}
                    </td>
                    <td className="mono">{r.expected}</td>
                    <td className="mono">{r.actual}</td>
                    <td>
                      <span
                        className={`tag ${
                          r.pass ? "tag-pass" : "tag-fail"
                        }`}
                      >
                        {r.pass
                          ? "PASS"
                          : group.category === "adversarial"
                          ? "预期内"
                          : "FAIL"}
                      </span>
                    </td>
                  </tr>
                ))}
                {!group.items.length && (
                  <tr>
                    <td colSpan={4} style={{ color: "#9ca3af" }}>
                      正在检测…
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      {/* ================= 视图切换 ================= */}
      <div className="toolbar">
        <button
          className={`btn ${viewMode === "list" ? "btn-active" : ""}`}
          onClick={() => {
            setViewMode("list");
            actionRef.current?.setViewMode("list");
          }}
        >
          列表视图
        </button>
        <button
          className={`btn ${viewMode === "grid" ? "btn-active" : ""}`}
          onClick={() => {
            setViewMode("grid");
            actionRef.current?.setViewMode("grid");
          }}
        >
          网格视图
        </button>
        <button
          className="btn"
          onClick={() => setOpenedKey("design")}
          title="切到含图片的子目录，验证多级导航"
        >
          进入「设计稿」
        </button>
        <button className="btn" onClick={() => setOpenedKey("root")}>
          回到根目录
        </button>
      </div>

      {/* ================= 文件管理器 ================= */}
      <div className="card">
        <h2 className="card-title">
          组件实例
          <span className="tag">{viewMode === "list" ? "list" : "grid"}</span>
          <label style={{ marginLeft: 12, fontSize: 12, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={useDefaultIcons}
              onChange={(e) => setUseDefaultIcons(e.target.checked)}
            />{" "}
            使用内置扩展名图标
          </label>
        </h2>
        <div className="fm-host">
          <FileManager
            files={files}
            openedKey={openedKey}
            defaultViewMode={viewMode}
            actionRef={actionRef}
            contextMenuItems={contextMenuItems}
            customIcons={customIcons}
            defaultIcons={useDefaultIcons}
            onNavigate={onNavigate}
            onDoubleClickItem={onDoubleClickItem}
            onRename={onRename}
            onDelete={onDelete}
            onCreateFolder={onCreateFolder}
            onUpload={onUpload}
            onDownload={onDownload}
            onPaste={onPaste}
            onMove={onMove}
            onReload={onReload}
            onError={onError}
          />
        </div>
      </div>

      {/* ================= 命令式 API ================= */}
      <div className="card">
        <h2 className="card-title">命令式 API（actionRef）</h2>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <button
            className="btn"
            onClick={() =>
              callApi("getPath", () => actionRef.current?.getPath())
            }
          >
            getPath()
          </button>
          <button
            className="btn"
            onClick={() =>
              callApi("getSelectedItems", () =>
                actionRef.current?.getSelectedItems().map((i) => i.name)
              )
            }
          >
            获取选中项
          </button>
          <button
            className="btn"
            onClick={() =>
              callApi("getFlatRealFiles", () => ({
                total: actionRef.current?.getFlatRealFiles().length,
              }))
            }
          >
            获取全部节点数
          </button>
          <button
            className="btn"
            onClick={() => {
              actionRef.current?.setSelectedFileIds(["f-pdf", "f-xlsx"]);
              log("已通过 API 选中 2 个文件");
            }}
          >
            选中 2 个文件
          </button>
          <button
            className="btn"
            onClick={() => {
              actionRef.current?.setViewMode(
                actionRef.current.getViewMode() === "list" ? "grid" : "list"
              );
              setViewMode(
                actionRef.current?.getViewMode() === "list" ? "grid" : "list"
              );
            }}
          >
            切换视图
          </button>
        </div>
      </div>

      {/* ================= 操作日志 ================= */}
      <div className="card">
        <h2 className="card-title">
          操作日志
          <button
            className="btn"
            style={{ marginLeft: "auto", padding: "2px 10px", fontSize: 12 }}
            onClick={() => setLogs([])}
          >
            清空
          </button>
        </h2>
        <pre className="log">
          {logs.length ? logs.join("\n") : "（尝试双击文件名、按 F2 重命名、右键菜单…）"}
        </pre>
      </div>

      {/* ================= 手工测试清单 ================= */}
      <div className="card">
        <h2
          className="card-title"
          style={{ cursor: "pointer" }}
          onClick={() => setSelectorOpen((v) => !v)}
        >
          手工测试清单 {selectorOpen ? "▾" : "▸"}
        </h2>
        {selectorOpen && (
          <table className="assert-table">
            <thead>
              <tr>
                <th style={{ width: "34%" }}>操作</th>
                <th>预期结果</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>单击文件名</td>
                <td>选中并高亮（背景变蓝），底部状态栏显示选中数量</td>
              </tr>
              <tr>
                <td>Ctrl + 单击多个文件</td>
                <td>多选，逐个追加/取消</td>
              </tr>
              <tr>
                <td>Shift + 单击</td>
                <td>从锚点到当前项的区间选择</td>
              </tr>
              <tr>
                <td>双击文件夹</td>
                <td>进入该文件夹，地址栏路径同步，后退按钮可用</td>
              </tr>
              <tr>
                <td>双击文件名（非文件夹）</td>
                <td>日志出现 navigate 记录</td>
              </tr>
              <tr>
                <td>
                  按 F2 后，在输入框里按 <strong>Ctrl+A</strong>
                </td>
                <td>
                  <strong>只全选输入框内文字</strong>，不会全选文件列表（历史 bug
                  回归点）
                </td>
              </tr>
              <tr>
                <td>重命名时按 Enter</td>
                <td>
                  只触发一次 <code>onRename</code>（日志里只有 1 条）
                </td>
              </tr>
              <tr>
                <td>重命名时按 Esc</td>
                <td>取消编辑，不触发 onRename</td>
              </tr>
              <tr>
                <td>右键空白处 / 右键文件</td>
                <td>菜单出现在鼠标位置，不偏移</td>
              </tr>
              <tr>
                <td>把页面滚动后右键</td>
                <td>菜单仍精确跟随鼠标（历史 bug 回归点）</td>
              </tr>
              <tr>
                <td>删除/重命名空名称</td>
                <td>onError 被调用，日志出现 ❌ 记录</td>
              </tr>
              <tr>
                <td>网格视图</td>
                <td>切到 grid 后图标变大，图片文件显示缩略图</td>
              </tr>
              <tr>
                <td>拖拽外部文件进窗口</td>
                <td>出现拖放蒙层（DropZone），松手触发 onUpload</td>
              </tr>
              <tr>
                <td>进入「归档」</td>
                <td>40 条记录可滚动，表头吸顶</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
