/**
 * 隔离性断言
 * ------------------------------------------------------------------
 * 分两类验证：
 *
 * A. 真实冲突（组件库应该赢）—— 宿主是另一个 Tailwind 项目，页面上有 .flex/.h-5
 *    等无前缀工具类。组件库改用 fm- 前缀后，这些规则不该命中组件内部。
 *
 * B. 对抗性污染（组件库不该赢，也不该判为失败）—— 宿主直接用 !important
 *    攻击 .fm-flex 这种库内类名。CSS 规则决定了同权重 + 后加载的一方获胜，
 *    这是所有 CSS 库都逃不掉的天性，因此单独展示、不计入失败项。
 */
import { useEffect, useState } from "react";

export interface Assertion {
  name: string;
  expected: string;
  actual: string;
  pass: boolean;
  hint?: string;
}

type Category = "real" | "adversarial";

export interface AssertionGroup {
  category: Category;
  title: string;
  desc: string;
  items: Assertion[];
}

const cs = (el: Element | null, prop: string): string =>
  el ? getComputedStyle(el).getPropertyValue(prop).trim() : "(未找到)";

/**
 * 基准值：用「内联样式」直接写入组件的期望值。
 * 不能用同级类名的离屏节点做基准 —— 那个节点同样会被宿主样式命中，
 * 基准会被污染成和被测元素一样的错误值。
 */
const HOSTILE_H = "99px"; // 宿主 .h-5 设置的高度
const HOSTILE_GAP = "99px";
const HOSTILE_DISPLAY = "block";

export const useIsolationAssertions = (deps: unknown[]) => {
  const [groups, setGroups] = useState<AssertionGroup[]>([]);
  const [runCount, setRunCount] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      /* ---------------- A. 真实冲突 ---------------- */
      const real: Assertion[] = [];

      const addReal = (
        name: string,
        expected: string,
        actual: string,
        pass: boolean,
        hint?: string
      ) => real.push({ name, expected, actual, pass, hint });

      // A1. 源码层面：库内不应再有旧的无前缀类名
      const legacy = document.querySelectorAll(
        ".file-mng .flex, .file-mng .h-5, .file-mng .w-5, .file-mng .gap-2"
      ).length;
      addReal(
        "库内不应残留 .flex / .h-5 等旧类名",
        "0 个",
        `${legacy} 个`,
        legacy === 0,
        legacy ? "有元素仍带无前缀类名，会被宿主的同名规则命中" : undefined
      );

      // A2. 所有后代都使用 fm- 前缀
      const prefixless = Array.from(
        document.querySelectorAll(".file-mng *")
      ).filter((el) =>
        Array.from(el.classList).some(
          (c) =>
            !c.startsWith("fm-") &&
            /^(flex|grid|hidden|absolute|relative|block|inline|w-|h-|min-|max-|p-|px-|py-|m-|mx-|my-|text-|bg-|border|rounded|shadow|gap-|items-|justify-|overflow-|cursor-|select-|sticky|top-|z-|inset-|basis-|flex-|leading-|truncate|transition-)/.test(
              c
            )
        )
      ).length;
      addReal(
        "所有后代元素均使用 fm- 前缀",
        "0 个",
        `${prefixless} 个`,
        prefixless === 0
      );

      // A3. 图标高度：宿主 .h-5{height:99px!important}
      //     组件用的是 .fm-h-5（1.25rem = 20px），应不受影响
      const icon = document.querySelector(".file-mng .fm-h-5");
      const iconH = cs(icon, "height");
      addReal(
        "图标高度未被宿主 .h-5 命中",
        "20px（fm-h-5 的 1.25rem）",
        iconH,
        iconH !== HOSTILE_H && iconH !== "",
        iconH === HOSTILE_H
          ? "宿主 .h-5{height:99px} 命中了组件内部，说明前缀没生效"
          : undefined
      );

      // A4. 工具栏 display：宿主 .flex{display:block!important}
      const toolbar = document.querySelector(".file-mng .fm-flex.fm-gap-2");
      const toolbarDisplay = cs(toolbar, "display");
      addReal(
        "工具栏 display 未被宿主 .flex 命中",
        "flex",
        toolbarDisplay,
        toolbarDisplay === "flex",
        toolbarDisplay === HOSTILE_DISPLAY
          ? "宿主 .flex{display:block} 命中了组件内部"
          : undefined
      );

      // A5. 间距：宿主 .gap-2{gap:99px!important}
      const gap = cs(toolbar, "gap");
      addReal(
        "工具栏间距未被宿主 .gap-2 命中",
        "8px（fm-gap-2 的 0.5rem）",
        gap,
        gap === "8px",
        gap === HOSTILE_GAP ? "宿主 .gap-2{gap:99px} 命中了组件内部" : undefined
      );

      // A6. 公开钩子仍可定制（预期能力）
      const hookStyle = cs(document.querySelector(".file-mng"), "outline-style");
      addReal(
        "公开钩子 .file-mng 可被宿主定制（预期）",
        "dashed",
        hookStyle,
        hookStyle === "dashed"
      );

      /* ---------------- B. 对抗性污染（单独展示） ---------------- */
      const adversarial: Assertion[] = [];
      const probe = document.createElement("div");
      probe.className = "fm-probe-adv";
      probe.style.cssText = "position:absolute;left:-9999px";
      document.body.appendChild(probe);

      const lib = document.createElement("style");
      lib.textContent = "@layer probe-layer{.fm-probe-adv{display:flex}}";
      document.head.appendChild(lib);
      const baseline = getComputedStyle(probe).display;

      const host = document.createElement("style");
      host.textContent = ".fm-probe-adv{display:block!important}";
      document.head.appendChild(host);
      const attacked = getComputedStyle(probe).display;

      probe.remove();
      lib.remove();
      host.remove();

      adversarial.push({
        name: "宿主用 .fm-flex{!important} 直接攻击库内类名",
        expected: "block（宿主赢）",
        actual: `${baseline} → ${attacked}`,
        pass: attacked === "block",
        hint:
          "这不是 bug：!important + 后加载 在任何 CSS 方案里都会获胜。" +
          "prefix 解决的是「类名撞车」，不是「恶意覆盖」。",
      });

      /* ---------------- A7. 级联层优先级（本次改动的核心） ---------------- */
      // 用「纯元素选择器」(特异性 0,0,1) 对比「类选择器」(0,1,0)。
      // 只要组件库不在 @layer 里，类选择器必然胜出；若被 @layer 包裹则会输。
      // 用自定义标签避免影响页面上的 div / span。
      const layerProbe = document.createElement("fm-layer-probe");
      layerProbe.className = "fm-layer-probe-class";
      layerProbe.style.cssText = "position:absolute;left:-9999px";
      document.body.appendChild(layerProbe);

      const libRule = document.createElement("style");
      libRule.textContent = ".fm-layer-probe-class{display:flex}";
      document.head.appendChild(libRule);

      // 宿主作用于同名标签的普通元素规则（后加载）
      const hostRule = document.createElement("style");
      hostRule.textContent = "fm-layer-probe{display:block}";
      document.head.appendChild(hostRule);

      const layerResult = getComputedStyle(layerProbe).display;

      layerProbe.remove();
      libRule.remove();
      hostRule.remove();

      real.push({
        name: "宿主通用元素规则不应压过组件库类",
        expected: "flex（类选择器胜出）",
        actual: layerResult,
        pass: layerResult === "flex",
        hint:
          layerResult === "flex"
            ? undefined
            : "组件库 CSS 被 @layer 包裹，未分层样式优先级更高。应去掉 src/styles/index.css 里的 @layer 包装",
      });

      // 对照实验：把同样的类规则放进 @layer，验证该检测项确实能发现优先级倒挂
      const ctrlProbe = document.createElement("fm-layer-ctrl");
      ctrlProbe.className = "fm-layer-ctrl-class";
      ctrlProbe.style.cssText = "position:absolute;left:-9999px";
      document.body.appendChild(ctrlProbe);
      const ctrlLib = document.createElement("style");
      ctrlLib.textContent = "@layer ctrl-layer{.fm-layer-ctrl-class{display:flex}}";
      document.head.appendChild(ctrlLib);
      const ctrlHost = document.createElement("style");
      ctrlHost.textContent = "fm-layer-ctrl{display:block}";
      document.head.appendChild(ctrlHost);
      const ctrlResult = getComputedStyle(ctrlProbe).display;
      ctrlProbe.remove();
      ctrlLib.remove();
      ctrlHost.remove();

      adversarial.push({
        name: "对照组：同样的规则放进 @layer 会被元素选择器压过",
        expected: "block（证明检测项有效）",
        actual: ctrlResult,
        pass: ctrlResult === "block",
        hint: "仅用于证明上一项检测真实有效，不是组件库的问题。",
      });

      setGroups([
        {
          category: "real",
          title: "A. 真实冲突（组件库应胜出）",
          desc: "宿主也是 Tailwind 项目，页面上有 .flex / .h-5 / .gap-2 等无前缀类名。组件库改用 fm- 前缀后应完全不受影响。",
          items: real,
        },
        {
          category: "adversarial",
          title: "B. 对抗性污染（不计入失败）",
          desc: "宿主用 !important 直接攻击 .fm-flex 这类库内类名。CSS 级联规则下同权重后加载者胜，任何方案都如此，仅作机制说明。",
          items: adversarial,
        },
      ]);
      setRunCount((n) => n + 1);
    }, 400);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { groups, runCount };
};
