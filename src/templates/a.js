import { node, panel } from "./shared.js";
import { renderCode } from "../engines/code-engine.js";

export function renderA(host, scene, { mode, step, setMode }) {
  const layout = node("div", "code-layout");
  const codePanel = panel("code-view", "完整示例代码 · 行号与注释保留");
  const codeHost = node("pre", "code-lines");
  codePanel.append(codeHost);
  renderCode(codeHost, scene, mode, step);
  const aside = panel("code-aside", "逐行数学作用 / 技术分块");
  const switcher = node("div", "mode-switch");
  for (const [value, title] of [["line", "逐行"], ["block", "分块"]]) {
    const button = node("button", "", title);
    button.type = "button";
    button.setAttribute("aria-pressed", String(mode === value));
    button.onclick = () => setMode(value);
    switcher.append(button);
  }
  aside.append(switcher);
  const description = node("p", "code-description");
  const list = node("ol", "step-list");
  const entries = mode === "line" ? scene.lines : scene.blocks.map(block => `${block.name} · ${block.start}–${block.end} 行`);
  entries.forEach((entry, index) => {
    const item = node("li", "", entry);
    item.onclick = () => aside.dispatchEvent(new CustomEvent("jump-step", { bubbles: true, detail: index }));
    list.append(item);
  });
  aside.append(description, list, node("p", "warning", "此代码为人工测试脚本，不是 01 区原 R 脚本。"));
  layout.append(codePanel, aside);
  host.append(layout);
}
export function updateA(host, scene, mode, step) {
  renderCode(host.querySelector(".code-lines"), scene, mode, step);
  host.querySelector(".code-description").textContent = mode === "line"
    ? (scene.lines[step] ?? "") : (scene.blocks[step]?.description ?? "");
  host.querySelectorAll(".step-list li").forEach((item, index) => item.classList.toggle("active", step === index));
}
