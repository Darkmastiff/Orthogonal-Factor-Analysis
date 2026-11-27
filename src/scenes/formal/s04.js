import { node } from "../../templates/shared.js";

function codeHtml(line) {
  const text = line.length ? line : " ";
  return hljs.highlight(text, { language: "r" }).value;
}

export function renderS04(host, scene, _context) {
  const root = node("div", "formal-scene formal-s04");
  const stage = node("section", "s04-stage");
  const head = node("div", "s04-code-head");
  head.append(
    node("div", "s04-file", "实验报告4.R · 第 1–24 行"),
    node("div", "s04-legend", "技术块整体高亮 + 当前行二级高亮")
  );
  const scroller = node("div", "s04-code-scroll");
  const lines = scene.code.split("\n");
  const blocks = scene.blocks.map((block, index) => {
    const wrapper = node("div", "s04-code-block");
    wrapper.dataset.block = String(index);
    wrapper.append(node("div", "s04-block-label", `${block.name} · ${block.start}–${block.end} 行`));
    const body = node("div", "s04-block-lines");
    for (let line = block.start; line <= block.end; line++) {
      const row = node("div", "s04-line");
      row.dataset.line = String(line);
      const number = node("span", "s04-line-number", String(line).padStart(2, "0"));
      const code = document.createElement("code");
      code.className = "hljs language-r";
      code.innerHTML = codeHtml(lines[line - 1] ?? "");
      row.append(number, code);
      body.append(row);
    }
    wrapper.append(body);
    scroller.append(wrapper);
    return wrapper;
  });
  scroller.append(node("div", "s04-code-tail"));
  const caption = node("div", "s04-caption");
  stage.append(head, scroller, caption);
  const side = node("aside", "formal-side s04-side");
  side.append(node("div", "formal-source", "原 R 脚本 · 公开版路径脱敏 · 非重算"));
  const title = node("div", "s04-step-title");
  const technical = node("p", "s04-explain-text");
  const math = node("p", "s04-explain-text");
  const techCard = node("div", "s04-explain-card");
  techCard.append(node("span", "s04-explain-label", "技术作用"), technical);
  const mathCard = node("div", "s04-explain-card math");
  mathCard.append(node("span", "s04-explain-label", "数学作用"), math);
  side.append(title, techCard, mathCard);
  side.append(node("div", "s04-code-meta", "4 个技术块 · 15 个讲解步骤 · 源行号不重排"));
  side.append(node("div", "formal-step-indicator"));
  root.append(stage, side);
  host.append(root);
  root.s04 = { root, blocks, scroller, caption, title, technical, math, step: -1 };
  updateS04(host, scene, 0);
}

export function updateS04(host, scene, step) {
  const root = host.querySelector(".formal-s04");
  if (!root) return;
  const view = root.s04;
  const entry = scene.code_steps[step] ?? scene.code_steps[0];
  const changed = step !== view.step;
  view.step = step;
  view.blocks.forEach((block, index) => {
    block.classList.toggle("active-block", index === entry.block);
  });
  root.querySelectorAll(".s04-line").forEach(line => {
    const number = Number(line.dataset.line);
    line.classList.toggle("current", number >= entry.lines[0] && number <= entry.lines[1]);
  });
  view.title.textContent = entry.title;
  view.technical.textContent = entry.technical;
  view.math.textContent = entry.math;
  view.caption.textContent = `${step + 1} / ${scene.code_steps.length} · ${entry.title}`;
  root.querySelector(".formal-step-indicator").textContent = `${step + 1} / ${scene.code_steps.length} · ${entry.title}`;
  root.dataset.step = String(step);
  root.dataset.block = String(entry.block);
  root.dataset.lines = entry.lines.join("-");
  if (changed) {
    if (view.scroller.scrollHeight <= view.scroller.clientHeight + 2) {
      view.scroller.scrollTop = 0;
      return;
    }
    const block = view.blocks[entry.block];
    if (block) {
      const scrollerRect = view.scroller.getBoundingClientRect();
      const blockRect = block.getBoundingClientRect();
      const fullyVisible = blockRect.top >= scrollerRect.top - 1 && blockRect.bottom <= scrollerRect.bottom + 1;
      if (!fullyVisible) {
        const blockTop = blockRect.top - scrollerRect.top + view.scroller.scrollTop;
        view.scroller.scrollTo({ top: Math.max(0, blockTop - 6), behavior: "auto" });
      }
    }
  }
}

export function disposeS04() {}
