import { node, panel, parameterPanel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, text) => {
  const result = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) result.setAttribute(key, String(value));
  if (text !== undefined) result.textContent = text;
  return result;
};
const put = (element, attrs) => {
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, String(value));
};
const text = (x, y, value, className, size = 18) => {
  const element = svg("text", { x, y, class: className }, value);
  element.style.fontSize = `${size}px`;
  return element;
};
const box = (x, y, width, height, className) =>
  svg("rect", { x, y, width, height, rx: 10, class: className });
const centeredText = (rect, value, className, size) => {
  const label = text(
    Number(rect.getAttribute("x")) + Number(rect.getAttribute("width")) / 2,
    Number(rect.getAttribute("y")) + Number(rect.getAttribute("height")) / 2,
    value, className, size
  );
  label.setAttribute("text-anchor", "middle");
  label.setAttribute("dominant-baseline", "central");
  return label;
};
const line = (x1, y1, x2, y2, className) =>
  svg("line", { x1, y1, x2, y2, class: className });
const lerp = (a, b, t) => a + (b - a) * t;
const opacity = (element, amount) => { element.style.opacity = String(amount); };

export function renderS01(host) {
  const root = node("div", "formal-scene formal-s01 t003-scene t003-cover");
  const canvas = panel("formal-canvas visual-panel", "");
  const stage = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470", role: "img",
    "aria-label": "实验四封面；蓝绿正交坐标轴缓慢旋转，固定点不随轴旋转，仅为教学示意" });
  stage.append(
    text(40, 70, "EXPERIMENT IV", "t003-blue", 26),
    text(40, 153, "正交因子分析", "t003-title", 58),
    text(40, 195, "Orthogonal Factor Analysis", "t003-muted", 30),
    line(40, 223, 445, 223, "t003-axis-blue"),
    text(40, 275, "徐默", "t003-white", 29),
    text(40, 305, "实验汇报与交互可视化", "t003-muted", 20),
    text(40, 364, "韩愈飞", "t003-white", 29),
    text(40, 395, "实验分析与代码开发", "t003-muted", 20),
    text(40, 447, "实验组 04 · 多元统计分析（双语）", "t003-muted", 19)
  );
  const axes = svg("g", { class: "t003-cover-axes" });
  axes.append(
    line(505, 230, 900, 230, "t003-axis-blue"),
    line(700, 45, 700, 415, "t003-axis-green"),
    svg("path", { d: "M700 208 H722 V230", class: "t003-right-angle" }),
    text(895, 215, "F₁", "t003-blue", 21),
    text(714, 65, "F₂", "t003-green", 21)
  );
  stage.append(axes);
  [[760, 136], [792, 168], [827, 120], [850, 190], [615, 104], [580, 159], [610, 194], [644, 137]]
    .forEach(([cx, cy], index) => stage.append(svg("circle", {
      cx, cy, r: 6, class: index < 4 ? "t003-dot-blue" : "t003-dot-green"
    })));
  stage.append(text(730, 454, "正交轴与固定点 · 教学示意", "t003-muted", 16));
  canvas.append(stage);
  root.append(canvas);
  host.append(root);
}

const paths = [
  { name: "第一题 · 十项运动成绩", x: 20, variables: "courses", factors: "factor_names", tag: "10 → 3 公共因子",
    goal: "解释运动项目中的共同能力结构" },
  { name: "第二题 · 女子径赛记录", x: 515, variables: "races", factors: "component_names", tag: "7 → 2 旋转成分",
    goal: "概括国家成绩结构，评价目标另审" }
];
export function renderS02(host, scene, context) {
  const root = node("div", "formal-scene formal-s02 t003-scene t003-s02");
  const canvas = panel("formal-canvas visual-panel", "两道题：观测变量如何收束为少数维度");
  const stage = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 440", role: "img",
    "aria-label": "十项运动成绩收束为三个公共因子；七项女子径赛收束为两个旋转成分；连线只表示概念维度" });
  const moving = [];
  const links = [], goals = [], factors = [], tags = [], questions = [];
  for (const path of paths) {
    const { x } = path;
    stage.append(
      text(x + 15, 32, path.name, "t003-title-small", 24),
      text(x + 15, 63, `${context.data[path.variables].length} 个原始观测变量`, "t003-muted", 16)
    );
    const names = context.data[path.variables];
    names.forEach((name, index) => {
      const col = index % 2, row = Math.floor(index / 2);
       const x0 = x + 16 + col * 119, y0 = 86 + row * 42;
       const item = svg("g");
       const itemBox = box(0, 0, 109, 32, "t003-variable");
       item.append(itemBox, centeredText(itemBox, name, "t003-variable-text", 14));
      stage.append(item);
      moving.push({ item, x0, y0, x1: x + 16 + col * 111, y1: 108 + row * 29 });
    });
    const factorGroup = svg("g", { class: "t003-factor-group" });
     context.data[path.factors].forEach((name, index) => {
       const y = 106 + index * 67;
       const factorBox = box(x + 314, y, 132, 48, index % 2 ? "t003-factor-green" : "t003-factor-blue");
       factorGroup.append(factorBox, centeredText(factorBox, name, "t003-white", 24));
      const link = line(x + 248, 166, x + 314, y + 23, "t003-concept-link");
      stage.append(link);
      links.push(link);
    });
    const tag = text(x + 290, 340, path.tag, "t003-gold", 19);
    const question = text(x + 347, 205, "?", "t003-muted", 42);
    stage.append(factorGroup, tag, question);
    factors.push(factorGroup);
    tags.push(tag);
    questions.push(question);
     const goal = svg("g");
     const goalBox = box(x + 15, 361, 449, 57, "t003-goal");
     goal.append(goalBox, centeredText(goalBox, path.goal, "t003-white", 18));
    stage.append(goal);
    goals.push(goal);
  }
  stage.append(line(500, 24, 500, 428, "t003-divider"));
  const aside = node("aside", "formal-side");
  aside.append(node("div", "formal-source", "原 R 脚本维数 · 连线为概念示意"));
  const readout = node("p", "t003-readout");
  const indicator = node("div", "formal-step-indicator");
  aside.append(readout, indicator);
  canvas.append(stage);
  root.append(canvas, aside);
  host.append(root);
  root.t003 = { scene: "s02", moving, links, factors, tags, questions, goals, readout, indicator, stage, pos: 0, step: 0, tween: null };
  updateS02(host, 0);
}

export function updateS02(host, step, options = {}) {
  const view = host.querySelector(".t003-s02")?.t003;
  if (!view) return;
  view.tween?.kill();
  const target = step;
  const paint = () => {
    const t = Math.min(1, view.pos);
    view.moving.forEach(({ item, x0, y0, x1, y1 }) =>
      put(item, { transform: `translate(${lerp(x0, x1, t)} ${lerp(y0, y1, t)})` }));
    view.links.forEach(link => opacity(link, t));
    view.factors.forEach(group => opacity(group, t));
    view.tags.forEach(tag => opacity(tag, t));
    view.questions.forEach(question => opacity(question, 1 - t));
    view.goals.forEach(goal => opacity(goal, Math.max(0, view.pos - 1)));
    view.readout.textContent = view.pos < .95 ? "先辨认两题的原始变量；此处不绘制真实载荷。"
      : view.pos < 1.95 ? "原 R：第一题 nfactors=3；第二题 7 项、nfactors=2。"
        : "研究问题：哪些共同结构可解释成绩？统计降维不自动决定实际评价。";
    view.indicator.textContent = `${step + 1} / 3 · ${["观测变量", "维度收束", "研究目标"][step]}`;
    view.stage.dataset.step = String(step);
  };
  if (options.animate && Math.abs(target - view.pos) > .001 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, { pos: target, duration: .85, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = target; paint(); }
  view.step = step;
}

export function renderS03(host, scene, context) {
  const root = node("div", "formal-scene formal-s03 t003-scene t003-s03");
  const canvas = panel("formal-canvas visual-panel", "L 的每行 → 共同度 h² → Ψ → 相关矩阵 R");
  const stage = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470", role: "img",
    "aria-label": "三变量正交公共因子教学模型；拖动单一载荷时连线宽度、平方贡献、特殊方差和相关矩阵同步更新" });
  const network = svg("g", { class: "t003-network" });
  network.append(text(40, 37, "教学载荷 L（非原实验）", "t003-title-small", 22));
  [220, 500].forEach((x, i) => {
    network.append(svg("circle", { cx: x, cy: 110, r: 40, class: i ? "t003-factor-green" : "t003-factor-blue" }),
      text(x - 17, 117, `F${i + 1}`, "t003-white", 23));
  });
  const wires = [], wireLabels = [];
  context.data.variables.forEach((label, i) => {
    const x = 170 + i * 290;
    for (let j = 0; j < 2; j++) {
      const edge = line(j ? 500 : 220, 146, x, 285, j ? "t003-axis-green" : "t003-axis-blue");
      network.insertBefore(edge, network.firstChild);
      wires.push(edge);
      const value = text(250 + i * 165 + j * 48, 215 + j * 20, "", j ? "t003-green" : "t003-blue", 16);
      network.append(value);
      wireLabels.push(value);
    }
    network.append(box(x - 68, 278, 136, 47, "t003-variable"),
      text(x - 42, 307, label, "t003-white", 20));
  });
  const hBoxes = [], hLabels = [], psiBars = [];
  context.data.variables.forEach((_, i) => {
    const x = 80 + i * 298;
    network.append(text(x, 367, "", "t003-gold", 18));
    hLabels.push(network.lastChild);
    const bar = box(x, 388, 245, 13, "t003-psi-track");
    const fill = box(x, 388, 0, 13, "t003-psi-fill");
    network.append(bar, fill);
    psiBars.push(fill);
    const label = text(x, 428, "", "t003-muted", 16);
    network.append(label);
    hBoxes.push(label);
  });
  const matrix = svg("g", { class: "t003-matrix-group" });
  matrix.append(text(48, 45, "相关矩阵 R = LLᵀ + Ψ（教学模拟）", "t003-title-small", 24));
  const cells = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const x = 205 + j * 195, y = 100 + i * 99;
    const tile = box(x, y, 175, 85, "t003-matrix-cell");
    const number = text(x + 47, y + 49, "", "t003-white", 22);
    matrix.append(tile, number);
    cells.push({ tile, number, i, j });
  }
  matrix.append(text(205, 445, "rᵢⱼ = Σₖ lᵢₖ lⱼₖ；对角元含 ψᵢ，始终为 1", "t003-muted", 19));
  stage.append(network, matrix);
  canvas.append(stage);
  const aside = node("aside", "formal-side");
  aside.append(node("div", "formal-source", "教学模拟 · 不是原实验的载荷"));
  const parameter = parameterPanel(scene, context.state, context.onParameter, context.onReset);
  aside.append(parameter);
  const readout = node("p", "t003-readout");
  const indicator = node("div", "formal-step-indicator");
  aside.append(readout, indicator);
  root.append(canvas, aside);
  host.append(root);
  root.t003 = { scene: "s03", stage, network, matrix, wires, wireLabels, hLabels, hBoxes, psiBars,
    cells, readout, indicator, pos: 0, step: 0, tween: null };
  updateS03(host, context.derived, 0);
}

export function updateS03(host, derived, step, options = {}) {
  const view = host.querySelector(".t003-s03")?.t003;
  if (!view || !derived) return;
  view.tween?.kill();
  const paint = () => {
    const t = Math.max(0, Math.min(1, view.pos));
    const reveal = Math.max(0, Math.min(1, view.pos - 1));
    opacity(view.network, 1 - reveal);
    opacity(view.matrix, reveal);
    view.network.style.pointerEvents = reveal > .5 ? "none" : "auto";
    view.matrix.style.pointerEvents = reveal > .5 ? "auto" : "none";
    view.wires.forEach((wire, index) => {
      const value = derived.L[Math.floor(index / 2)][index % 2];
      wire.setAttribute("stroke-width", String(1.2 + value * 6));
      view.wireLabels[index].textContent = value.toFixed(2);
    });
    view.hLabels.forEach((label, index) => {
      label.textContent = `h${index + 1}² = ${derived.communalities[index].toFixed(3)}`;
      view.hBoxes[index].textContent = `ψ${index + 1} = ${derived.uniqueness[index].toFixed(3)}`;
      view.psiBars[index].setAttribute("width", String(245 * derived.uniqueness[index]));
    });
    view.cells.forEach(({ tile, number, i, j }) => {
      number.textContent = derived.R[i][j].toFixed(3);
      tile.style.fillOpacity = String(.16 + .45 * Math.abs(derived.R[i][j]) * reveal);
    });
    view.readout.textContent = view.pos < .95 ? "载荷是教学示意；两因子正交，Cov(F)=I。"
      : view.pos < 1.95 ? `${derived.readout}；每项 ψᵢ=1−hᵢ²≥0。`
        : `R 对角为 1；r₁₂=${derived.R[0][1].toFixed(3)}，r₁₃=${derived.R[0][2].toFixed(3)}，r₂₃=${derived.R[1][2].toFixed(3)}。`;
    view.indicator.textContent = `${step + 1} / 3 · ${["载荷网络", "平方与特殊方差", "相关矩阵"][step]}`;
    view.stage.dataset.step = String(step);
    view.stage.dataset.loading = String(derived.loading);
  };
  if (options.animate && Math.abs(step - view.pos) > .001 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, { pos: step, duration: .85, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = step; paint(); }
  view.step = step;
}

export function disposeGroup01(host) {
  host.querySelector(".t003-scene")?.t003?.tween?.kill();
}
