import { node, panel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, content) => {
  const element = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, String(value));
  if (content !== undefined) element.textContent = content;
  return element;
};
const text = (x, y, content, className = "t003-white", size = 19) => {
  const element = svg("text", { x, y, class: className }, content);
  element.style.fontSize = `${size}px`;
  return element;
};
const box = (x, y, width, height, className) => svg("rect", {
  x, y, width, height, rx: 6, class: className
});
const link = (x1, y1, x2, y2, color) => svg("line", {
  x1, y1, x2, y2, class: color
});
const setOpacity = (target, value) => { target.style.opacity = String(value); };
const clamp = value => Math.max(0, Math.min(1, value));
function base(host, scene, title) {
  const root = node("div", `formal-scene t003-group03 formal-${scene.id}`);
  const canvas = panel("formal-canvas visual-panel", title);
  const chart = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": title });
  canvas.append(chart);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", "原报告截图载荷 · 原 Excel 相关阵"));
  const readout = node("p", "t003-readout");
  const indicator = node("div", "formal-step-indicator");
  side.append(readout, indicator);
  root.append(canvas, side);
  host.append(root);
  return { root, chart, side, readout, indicator, pos: 0, tween: null, step: 0 };
}
function tween(view, step, paint, options) {
  view.tween?.kill();
  view.step = step;
  if (options.animate && Math.abs(view.pos - step) > .001 &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, { pos: step, duration: .85, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = step; paint(); }
}
export function renderS09(host, scene, context) {
  const view = base(host, scene, "10×3 打印载荷热图与同一行的因子网络");
  const names = context.data.variable_names, L = context.data.report_printed_loadings;
  const groups = [svg("g"), svg("g"), svg("g")], cells = [], edges = [];
  view.chart.append(text(22, 28, "原报告 · cutoff=0.30 的打印载荷", "t003-title-small", 20));
  groups.forEach((group, j) => {
    const name = text(281 + j * 165, 56, `PA${j + 1}`, ["t003-blue", "t003-green", "t003-gold"][j], 22);
    group.append(name);
    view.chart.append(group);
  });
  names.forEach((name, i) => {
    const rowLabel = text(194, 88 + i * 33, name, "t003-white", 16);
    rowLabel.setAttribute("text-anchor", "end");
    view.chart.append(rowLabel);
    L[i].forEach((value, j) => {
      const x = 218 + j * 165, y = 66 + i * 33;
      const tile = box(x, y, 145, 28, value === null ? "t003-unknown" : "t003-matrix-cell");
      const label = text(x + 15, y + 20, value === null ? "" : (value >= 0 ? "+" : "") + value.toFixed(3),
        value === null ? "t003-muted" : "t003-white", 15);
      if (value !== null) tile.style.fillOpacity = String(.2 + .75 * Math.abs(value));
      groups[j].append(tile, label);
      cells.push({ value, label, tile });
    });
  });
  const network = svg("g");
  network.append(text(827, 44, "载荷网络", "t003-muted", 18));
  const xs = [722, 826, 927], ys = [95, 185, 275];
  names.forEach((name, i) => {
    const y = 45 + i * 37;
    network.append(text(742, y + 13, name, "t003-muted", 12));
    L[i].forEach((v, j) => {
      if (v === null) return;
      const edge = link(805, y + 8, xs[j], ys[j],
        j === 0 ? "t003-axis-blue" : j === 1 ? "t003-axis-green" : "t003-link-gold");
      edge.style.strokeWidth = String(1 + Math.abs(v) * 5);
      edge.dataset.factor = String(j);
      network.append(edge);
      edges.push(edge);
    });
  });
  xs.forEach((x, j) => network.append(box(x - 27, ys[j] - 20, 54, 39, "t003-goal"),
    text(x - 24, ys[j] + 6, `PA${j + 1}`, "t003-white", 16)));
  view.chart.append(network, text(155, 458, "灰格是打印阈值隐藏项，不是零；共同度须使用完整载荷", "t003-gold", 17));
  view.root.t003 = { ...view, groups, cells, edges, data: context.data };
  updateS09(host, 0);
}
export function updateS09(host, step, options = {}) {
  const view = host.querySelector(".formal-s09")?.t003;
  if (!view) return;
  tween(view, step, () => {
    const focus = Math.round(view.pos);
    view.groups.forEach((group, j) => setOpacity(group, view.pos < .35 || j === focus - 1 ? 1 : .25));
    view.edges.forEach(edge => setOpacity(edge, view.pos < .35 || Number(edge.dataset.factor) === focus - 1 ? 1 : .12));
    view.readout.textContent = step === 0
      ? "原报告打印 15 个载荷；其余被阈值隐藏，不能当作零。"
      : `聚焦 PA${step}：观察已打印载荷的相对结构。`;
    view.indicator.textContent = `${step + 1} / 4 · ${["三列概览", "PA1 焦点", "PA2 焦点", "PA3 焦点"][step]}`;
  }, options);
}
export function renderS10(host, scene, context) {
  const view = base(host, scene, "F3 三项报告打印载荷：1500 米、400 米与撑竿跳高");
  const indices = [9, 4, 7], bars = [], labels = [], notes = [];
  view.chart.append(text(70, 45, "PA3 · 原报告打印载荷", "t003-title-small", 23));
  indices.forEach((index, i) => {
    const value = context.data.report_printed_loadings[index][2], y = 100 + i * 100;
    view.chart.append(text(90, y + 32, context.data.variable_names[index], "t003-white", 25),
      box(285, y, 510, 48, "t003-psi-track"));
    const bar = box(285, y, 510 * value, 48, "t003-psi-fill");
    const label = text(298 + 510 * value, y + 32, `+${value.toFixed(3)}`, "t003-gold", 21);
    const note = text(290, y + 82,
       ["1500 米：这一列打印值最高", "400 米：存在一定关联", "撑竿跳高：非耐力项目，不能轻率命名"][i],
      i === 2 ? "t003-gold" : "t003-muted", 18);
    view.chart.append(bar, label, note);
    bars.push(bar); labels.push(label); notes.push(note);
  });
  view.chart.append(text(130, 457, "研究问题：为什么技术性项目也出现在这一列？命名只能是探索性假设", "t003-gold", 17));
  view.root.t003 = { ...view, bars, labels, notes };
  updateS10(host, 0);
}
export function updateS10(host, step, options = {}) {
  const view = host.querySelector(".formal-s10")?.t003;
  if (!view) return;
  tween(view, step, () => {
    view.bars.forEach((bar, i) => {
      const revealed = clamp(view.pos - i + 1);
      bar.style.transformBox = "fill-box";
      bar.style.transformOrigin = "left center";
      bar.style.transform = `scaleX(${revealed})`;
      setOpacity(view.labels[i], revealed);
      setOpacity(view.notes[i], clamp(view.pos - i));
    });
    view.readout.textContent = step === 0 ? "第三列最大打印载荷出现在 1500 米。"
      : step === 1 ? "400 米也有关联；不能仅凭这两项命名。"
        : "撑竿跳高不是耐力项目；不能将统计结构直接写成生理因果。";
    view.indicator.textContent = `${step + 1} / 3 · ${["1500米", "400米", "撑竿跳高疑问"][step]}`;
  }, options);
}
export function renderS11(host, scene, context) {
  const view = base(host, scene, "载荷证据 → 平方项（只对已打印值）→ 原相关格 → 探索性命名");
  const indices = [9, 4, 7], L = context.data.report_printed_loadings;
  const graph = svg("g"), lines = [], bars = [], squareLabels = [];
  graph.append(box(420, 55, 160, 58, "t003-goal"), text(463, 93, "PA3 ?", "t003-gold", 27));
  indices.forEach((index, i) => {
    const x = 165 + 330 * i, value = L[index][2];
    const connection = link(500, 111, x, 218, "t003-link-gold");
    connection.style.strokeWidth = String(2 + value * 7);
    graph.append(connection, box(x - 135, 220, 270, 55, "t003-variable"),
      text(x - 70, 255, `${context.data.variable_names[index]}  +${value.toFixed(3)}`, "t003-white", 20));
    const square = value ** 2, bar = box(x - 105, 312, 210 * square / .5, 18, "t003-psi-fill");
    const squareLabel = text(x - 105, 350, `打印项平方 ${square.toFixed(3)}`, "t003-muted", 15);
    graph.append(bar, squareLabel);
    lines.push(connection); bars.push(bar);
    squareLabels.push(squareLabel);
  });
  const correlations = svg("g");
  correlations.append(text(260, 390, `原 Excel：400 米—1500 米 r=${context.data.excel_correlations["400米—1500米"].toFixed(2)}`, "t003-green", 19),
    text(260, 421, `原 Excel：撑竿跳高—1500 米 r=${context.data.excel_correlations["撑竿跳高—1500米"].toFixed(2)}`, "t003-green", 19));
  const suggestion = svg("g");
  suggestion.append(box(250, 438, 505, 29, "t003-goal"),
    text(276, 459, "建议：速度耐力因子（探索性；撑竿跳高是局限）", "t003-gold", 18));
  view.chart.append(graph, correlations, suggestion);
  view.root.t003 = { ...view, lines, bars, squareLabels, correlations, suggestion };
  updateS11(host, 0);
}
export function updateS11(host, step, options = {}) {
  const view = host.querySelector(".formal-s11")?.t003;
  if (!view) return;
  tween(view, step, () => {
    const squares = clamp(view.pos - 1), correlations = clamp(view.pos - 2), conclusion = clamp(view.pos - 3);
    view.lines.forEach((edge, i) => setOpacity(edge, clamp(view.pos + 1 - i * .5)));
    view.bars.forEach(bar => {
      bar.style.transformBox = "fill-box";
      bar.style.transformOrigin = "left center";
      bar.style.transform = `scaleX(${squares})`;
    });
    view.squareLabels.forEach(label => setOpacity(label, squares));
    setOpacity(view.correlations, correlations);
    setOpacity(view.suggestion, conclusion);
    view.readout.textContent = ["问题：PA3 如何命名？先看三项报告打印载荷。",
      "三条网络线表示打印关联；隐藏载荷不补造。",
      "平方仅对三项已打印数作演算，不能据此算完整共同度；相关 .39/.17 来自原 Excel。",
      "探索性建议：速度耐力；撑竿跳高关联提示解释局限，不是因果结论。"][step];
    view.indicator.textContent = `${step + 1} / 4 · ${["命名问题", "载荷关系", "平方与原相关", "探索性建议"][step]}`;
  }, options);
}
export function disposeGroup03(host) {
  host.querySelector(".t003-group03")?.t003?.tween?.kill();
}
