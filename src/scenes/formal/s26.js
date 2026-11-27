import { node, panel, parameterPanel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const svgNode = (tag, attributes = {}, text) => {
  const element = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (text !== undefined) element.textContent = text;
  return element;
};
const put = (element, attributes) => {
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
};
const clamp = n => Math.min(1, Math.max(0, n));
const fixed = n => (Math.abs(n) < .0005 ? 0 : n).toFixed(2);
const bracket = (x, y, width, height) =>
  `M${x + 13},${y} H${x} V${y + height} H${x + 13} M${x + width - 13},${y} H${x + width} V${y + height} H${x + width - 13}`;

export function renderS26(host, scene, context) {
  const root = node("div", "formal-scene formal-s26");
  const canvas = panel("primary visual-panel formal-canvas", "行 × 列 → 乘积 → Σ / Matrix product");
  const svg = svgNode("svg", { class: "formal-svg s26-svg", viewBox: "0 0 1000 500", role: "img",
    "aria-label": "三项教学模拟：带括号的行向量与列向量对应相乘，生成三个乘积，再连续累计求和" });
  svg.append(
    svgNode("text", { x: 62, y: 59, class: "s26-heading" }, "Zᵢ  /  标准化观测行"),
    svgNode("text", { x: 494, y: 59, class: "s26-heading" }, "W·ₖ  /  得分系数列"),
    svgNode("text", { x: 713, y: 59, class: "s26-heading" }, "逐项乘积  →  累计"),
    svgNode("text", { x: 62, y: 86, class: "s26-dimension" }, "原型结构 55×7 · 这里只取三项"),
    svgNode("text", { x: 494, y: 86, class: "s26-dimension" }, "7×2 结构 · 真实 W 待核"),
    svgNode("path", { d: bracket(62, 193, 378, 90), class: "s26-bracket s26-row-bracket" }),
    svgNode("path", { d: bracket(494, 119, 135, 310), class: "s26-bracket s26-column-bracket" }),
    svgNode("path", { d: bracket(692, 119, 103, 310), class: "s26-bracket s26-product-bracket" }),
    svgNode("text", { x: 453, y: 248, class: "s26-symbol s26-times" }, "×"),
    svgNode("text", { x: 646, y: 248, class: "s26-symbol s26-times" }, "="),
    svgNode("text", { x: 819, y: 248, class: "s26-symbol s26-times" }, "Σ")
  );
  const parts = [];
  context.derived.terms.forEach((term, index) => {
    const zx = 98 + index * 112, wy = 135 + index * 103;
    const linePath = svgNode("path", {
      class: "s26-link", d: `M${zx + 37},232 C${zx + 148},232 431,${wy + 39} 529,${wy + 39}`,
      pathLength: "1"
    });
    const resultPath = svgNode("path", {
      class: "s26-link s26-result-link", d: `M603,${wy + 39} C646,${wy + 39} 660,${wy + 39} 699,${wy + 39}`,
      pathLength: "1"
    });
    svg.append(linePath, resultPath);
    const zCell = svgNode("g", { class: `s26-cell s26-z-cell term-${index + 1}` });
    zCell.append(
      svgNode("rect", { x: zx, y: 210, width: 73, height: 53, rx: 14 }),
      svgNode("text", { x: zx + 36.5, y: 245, "text-anchor": "middle" }, fixed(term.z))
    );
    const wCell = svgNode("g", { class: `s26-cell s26-w-cell term-${index + 1}` });
    wCell.append(
      svgNode("rect", { x: 527, y: wy, width: 74, height: 77, rx: 15 }),
      svgNode("text", { x: 564, y: wy + 47, "text-anchor": "middle" }, fixed(term.w))
    );
    const product = svgNode("text", {
      x: 742, y: wy + 48, class: "s26-product", "text-anchor": "middle"
    }, fixed(term.product));
    const running = svgNode("text", { x: 921, y: wy + 48,
      class: "s26-accumulated", "text-anchor": "middle" }, fixed(term.running));
    const sumLink = svgNode("line", { x1: 797, y1: wy + 38, x2: 864, y2: wy + 38, class: "s26-sum-link" });
    svg.append(zCell, wCell, product, sumLink, running);
    parts.push({ zCell, wCell, linePath, resultPath, product, running, sumLink, term });
    for (const cell of [zCell, wCell]) {
      cell.addEventListener("pointerenter", () => {
        zCell.classList.add("hovered"); wCell.classList.add("hovered");
        svg.dataset.hoverTerm = String(index + 1);
      });
      cell.addEventListener("pointerleave", () => {
        zCell.classList.remove("hovered"); wCell.classList.remove("hovered");
        svg.dataset.hoverTerm = "";
      });
    }
  });
  const live = svgNode("text", { x: 65, y: 466, class: "s26-equation" });
  const total = svgNode("text", { x: 688, y: 466, class: "s26-final" }, "三项教学模拟得分  =  …");
  svg.append(
    svgNode("line", { x1: 65, y1: 442, x2: 965, y2: 442, class: "s26-baseline" }),
    live, total
  );
  canvas.append(svg);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", "三项教学模拟 · 非原国家得分"));
  side.append(node("div", "formal-step-indicator"));
  const parameter = parameterPanel(scene, context.state, context.onParameter, context.onReset);
  parameter.classList.add("s26-parameter");
  side.append(parameter);
  side.append(node("div", "s26-weight-note", "w₂ = −0.20 · w₃ = 0.40 固定；仅改变模拟的 w₁。"));
  root.append(canvas, side);
  host.append(root);
  root.s26 = {
    svg, parts, live, total, parameter, step: 0, productProgress: 0, sumProgress: 0,
    initialized: false, tween: null
  };
  updateS26(host, context.derived, 0);
}

export function updateS26(host, derived, step, options = {}) {
  const root = host.querySelector(".formal-s26");
  if (!root || !derived) return;
  const view = root.s26;
  view.tween?.kill();
  view.parts.forEach((part, index) => { part.term = derived.terms[index]; });
  const stageChanged = view.initialized && step !== view.step;
  view.step = step;
  view.initialized = true;
  root.classList.toggle("weight-exploration", step === 4);
  view.parameter.hidden = step < 4;
  root.querySelector(".s26-weight-note").hidden = step < 4;
  const stageLabel = `${step + 1} / 5 · ${[
    "识别 Z 行、W 列与括号", "对齐三组对应元素", "逐项生成有符号乘积",
    "连续累计三项模拟得分", "探索首项权重 w₁ 对得分的作用"
  ][step]}`;
  root.querySelector(".formal-step-indicator").textContent = stageLabel;
  root.querySelector(".formal-canvas h2").textContent = `行 × 列 → 乘积 → Σ  /  ${stageLabel}`;
  const targets = { productProgress: step >= 2 ? 3 : 0, sumProgress: step >= 3 ? 3 : 0 };
  const paint = () => {
    let running = 0;
    view.parts.forEach(({ zCell, wCell, linePath, resultPath, product, running: subtotal, sumLink, term }, index) => {
      const p = clamp(view.productProgress - index), q = clamp(view.sumProgress - index);
      const selected = step >= 1;
      const current = step === 2 && p > 0 && p < 1 || step >= 3 && q > 0 && q < 1;
      zCell.classList.toggle("selected", selected);
      wCell.classList.toggle("selected", selected);
      zCell.classList.toggle("computing", current);
      wCell.classList.toggle("computing", current);
      wCell.querySelector("text").textContent = fixed(term.w);
      linePath.style.opacity = String(step >= 1 ? .25 + p * .65 : 0);
      resultPath.style.opacity = String(p);
      resultPath.style.strokeDashoffset = String(1 - p);
      product.style.opacity = String(p);
      product.style.transform = `translate(${(1 - p) * -27}px,0)`;
      product.textContent = fixed(term.product);
      sumLink.style.opacity = String(q);
      running += term.product * q;
      subtotal.textContent = fixed(running);
      subtotal.style.opacity = String(q);
    });
    const sum = view.parts.reduce((amount, part, index) =>
      amount + part.term.product * clamp(view.sumProgress - index), 0);
    view.total.textContent = step >= 3
      ? `三项教学模拟得分 = ${fixed(sum)}` : "三项教学模拟得分 = …";
    const terms = derived.terms;
    const activeIndex = Math.min(2, Math.max(0, Math.floor(view.productProgress - 1e-6)));
    const activeTerm = terms[activeIndex];
    view.live.textContent = step < 2
      ? "逐项对应：z₁w₁ + z₂w₂ + z₃w₃"
      : step === 2
        ? `第${activeIndex + 1}项：(${fixed(activeTerm.z)}) × (${fixed(activeTerm.w)}) ${clamp(view.productProgress - activeIndex) >= 1 ? `= ${fixed(activeTerm.product)}` : "→ 乘积"}`
        : `三项输入：${fixed(terms[0].product)} ${terms[1].product < 0 ? "−" : "+"} ${fixed(Math.abs(terms[1].product))} ${terms[2].product < 0 ? "−" : "+"} ${fixed(Math.abs(terms[2].product))}`;
    view.svg.dataset.step = String(step);
    view.svg.dataset.productProgress = String(view.productProgress);
    view.svg.dataset.sumProgress = String(view.sumProgress);
    view.svg.dataset.total = String(sum);
  };
  if (stageChanged && options.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, {
      ...targets, duration: 1.06, ease: "power2.inOut", overwrite: true,
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); }
    });
  } else {
    Object.assign(view, targets);
    paint();
  }
}

export function disposeS26(host) {
  host.querySelector(".formal-s26")?.s26?.tween?.kill();
}
