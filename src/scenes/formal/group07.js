import { node, panel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, content) => {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  if (content !== undefined) el.textContent = content;
  return el;
};
const text = (x, y, content, cls = "t003-white", size = 19) => {
  const el = svg("text", { x, y, class: cls }, content);
  el.style.fontSize = `${size}px`;
  return el;
};
const rect = (x, y, width, height, cls = "t003-psi-track") =>
  svg("rect", { x, y, width, height, rx: 5, class: cls });
const line = (x1, y1, x2, y2, cls = "t003-divider") =>
  svg("line", { x1, y1, x2, y2, class: cls });
const clamp = t => Math.max(0, Math.min(1, t));
const opacity = (item, value) => { item.style.opacity = String(clamp(value)); };
function create(host, scene, title) {
  const root = node("div", `formal-scene formal-${scene.id} t003-group07`);
  const canvas = panel("formal-canvas visual-panel", title);
  const chart = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": title });
  canvas.append(chart);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", "原 Excel 独立复算 A/B/T · 非原 R 载荷"));
  const readout = node("p", "t003-readout"), indicator = node("div", "formal-step-indicator");
  side.append(readout, indicator);
  root.append(canvas, side);
  host.append(root);
  return { root, chart, readout, indicator, pos: 0, tween: null };
}
function move(view, step, paint, options) {
  view.tween?.kill();
  view.step = step;
  if (options.animate && Math.abs(view.pos - step) > .001 &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, { pos: step, duration: .95, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = step; paint(); }
}
const plot = (chart, x, title, data, labelOpacity = 1) => {
  const origin = { x, y: 252 }, scale = 157, marks = [];
  const label = text(x - 103, 79, title, "t003-title-small", 21);
  chart.append(label, line(x - 160, origin.y, x + 160, origin.y),
    line(x, 84, x, 418));
  data.A.forEach((_, i) => {
    const edge = line(x, origin.y, x, origin.y, i < 3 ? "t003-axis-blue" : "t003-axis-green");
    const point = svg("circle", { cx: x, cy: origin.y, r: 6,
      class: i < 3 ? "t003-dot-blue" : "t003-dot-green" });
    const labelX = x - 205, labelY = 116 + i * 44;
    const leader = line(x - 107, labelY - 5, x, origin.y, "t005-label-leader");
    const name = text(labelX, labelY, data.r_column_names[i].replace(/^m(\d+)$/, "$1m"),
      "t003-white", 16);
    name.style.opacity = String(labelOpacity);
    leader.style.opacity = String(labelOpacity);
    chart.append(edge, leader, point, name);
    marks.push({ edge, leader, point, name, i });
  });
  return { label, origin, scale, marks };
};
function setPoint(plot, mark, vector) {
  const x = plot.origin.x + vector[0] * plot.scale;
  const y = plot.origin.y - vector[1] * plot.scale;
  mark.edge.setAttribute("x2", String(x));
  mark.edge.setAttribute("y2", String(y));
  mark.point.setAttribute("cx", String(x));
  mark.point.setAttribute("cy", String(y));
  mark.leader.setAttribute("x2", String(x));
  mark.leader.setAttribute("y2", String(y));
}
export function renderS22(host, scene, context) {
  const data = context.data, view = create(host, scene, "原 Excel 独立复算：两列 A → 正交变换 T → B（非原 R）");
  view.chart.append(text(35, 35, "A=V₂√Λ₂，B=AT；原型 T 已与 Excel 复算 A 逐项核对", "t003-title-small", 18));
  const original = plot(view.chart, 260, "未旋转载荷 A", data);
  const rotated = plot(view.chart, 735, "变换后的 B（独立复算）", data, 0);
  const arrow = text(484, 230, "⟶", "t003-gold", 48);
  const angle = Math.atan2(data.T[0][1], data.T[0][0]) * 180 / Math.PI;
  const note = text(335, 457, `T 为正交矩阵；投影坐标旋转约 ${angle.toFixed(1)}°，行范数不变`, "t003-gold", 18);
  view.chart.append(arrow, note);
  view.root.t003 = { ...view, data, original, rotated, arrow, note, angle };
  updateS22(host, 0);
}
export function updateS22(host, step, options = {}) {
  const view = host.querySelector(".formal-s22")?.t003;
  if (!view) return;
  move(view, step, () => {
    const t = clamp(view.pos);
    view.original.marks.forEach((mark, i) => setPoint(view.original, mark, view.data.A[i]));
    view.rotated.marks.forEach((mark, i) => {
      // Use exact orthogonal rotation at every intermediate point rather than a norm-shrinking lerp.
      const radians = Math.atan2(view.data.T[0][1], view.data.T[0][0]) * t;
      const [a, b] = view.data.A[i];
      setPoint(view.rotated, mark, [a * Math.cos(radians) - b * Math.sin(radians),
        a * Math.sin(radians) + b * Math.cos(radians)]);
      opacity(mark.edge, t);
      opacity(mark.leader, t);
      opacity(mark.point, t);
      opacity(mark.name, t);
    });
    opacity(view.rotated.label, t);
    opacity(view.arrow, t);
    view.readout.textContent = step === 0
      ? "A 来自原 Excel 相关阵独立特征分解；不是原 R 打印载荷。"
      : step === 1 ? `展示正交坐标变换，TᵀT=I；连续阶段始终保持每行载荷平方和。`
        : "B=A T 经逐项复核；原 psych::principal 旋转输出仍待对照。";
    view.indicator.textContent = `${step + 1} / 3 · ${["原矩阵独立 A", "连续正交变换", "独立 B"][step]}`;
  }, options);
}
export function renderS23(host, scene, context) {
  const data = context.data, view = create(host, scene, "B 的 14 个格逐项平方 → 两列 SS → 旋转前后总和相等");
  const labels = [], squares = [], bars = [], contributions = [];
  view.chart.append(text(90, 38, "B=AT · 原 Excel 独立复算；与报告打印载荷不同", "t003-title-small", 20));
  data.r_column_names.forEach((name, i) => {
    const y = 85 + i * 43;
    view.chart.append(text(50, y + 19, name, "t003-white", 17));
    data.B[i].forEach((value, j) => {
      const x = 205 + j * 310;
      const tile = rect(x, y, 240, 32, "t003-matrix-cell");
      const label = text(x + 12, y + 23, `b=${value.toFixed(3)}`, "t003-white", 17);
      const square = text(x + 147, y + 23, `→ ${value ** 2 < 1 ? (value * value).toFixed(3) : "?"}`, "t003-gold", 16);
      tile.style.fillOpacity = String(.2 + .7 * Math.abs(value));
      view.chart.append(tile, label, square);
      labels.push(label); squares.push(square);
    });
  });
  data.ss_after.forEach((value, i) => {
    const x = 205 + 310 * i, bar = rect(x, 401, 0, 31, "t003-psi-fill");
    const contribution = text(x + 16, 425, `SS${i + 1}=${value.toFixed(4)} · ${(value / 7 * 100).toFixed(2)}%`,
      "t003-white", 17);
    view.chart.append(bar, contribution);
    bars.push(bar); contributions.push(contribution);
  });
  const total = text(161, 463, "", "t003-gold", 18);
  view.chart.append(total);
  view.root.t003 = { ...view, data, labels, squares, bars, contributions, total };
  updateS23(host, 0);
}
export function updateS23(host, step, options = {}) {
  const view = host.querySelector(".formal-s23")?.t003;
  if (!view) return;
  move(view, step, () => {
    view.squares.forEach((number, index) => opacity(number, clamp(view.pos * 14 - index)));
    view.bars.forEach((bar, i) => {
      bar.setAttribute("width", String(260 * view.data.ss_after[i] / 4 * clamp(view.pos - .3)));
      opacity(view.contributions[i], clamp(view.pos - .3));
    });
    view.total.textContent = `SS₁+SS₂ = ${(view.data.ss_after[0] + view.data.ss_after[1]).toFixed(6)} = 旋转前总和（独立复算）`;
    opacity(view.total, clamp(view.pos - 1));
    view.readout.textContent = ["B 数值来自 Excel 独立复算 A 与原型 T；不是原 R 打印。",
      "每一格 bᵢₖ 平方后按列汇总为 SS₁/SS₂；未按阈值丢失小项。",
      "正交变换保留各行 h² 和全部 SS 总和，但会重新分配到各列。"][step];
    view.indicator.textContent = `${step + 1} / 3 · ${["B 的 14 格", "逐格平方汇入 SS", "旋转前后总和相等"][step]}`;
  }, options);
}
export function renderS24(host, scene, context) {
  const data = context.data, view = create(host, scene, "RC2 整列乘 −1：绝对载荷与方差不变，得分方向反转");
  const bars = [], labels = [];
   view.chart.append(text(42, 36, "独立 B 与原报告 RC2 均为同号；数值不同", "t003-title-small", 20));
  data.B.forEach((row, i) => {
    const y = 75 + i * 48;
    const value = row[1];
    view.chart.append(text(48, y + 22, data.r_column_names[i].replace(/^m(\d+)$/, "$1m"), "t003-white", 18));
    const bar = rect(540, y, 300 * value, 34, "t003-psi-fill");
    const label = text(860, y + 24, "", "t003-gold", 18);
    view.chart.append(bar, label);
    bars.push(bar); labels.push(label);
  });
  view.chart.append(line(540, 66, 540, 414, "t003-cutoff"));
  const result = text(42, 455, "", "t003-gold", 18);
  view.chart.append(result);
  view.root.t003 = { ...view, bars, labels, result, data };
  updateS24(host, 0);
}
export function updateS24(host, step, options = {}) {
  const view = host.querySelector(".formal-s24")?.t003;
  if (!view) return;
  move(view, step, () => {
    const flipping = clamp(view.pos - 1), sign = 1 - 2 * flipping;
    view.bars.forEach((bar, i) => {
      const value = view.data.B[i][1] * sign;
      const width = Math.abs(value) * 300;
      bar.setAttribute("x", String(value >= 0 ? 540 : 540 - width));
      bar.setAttribute("width", String(width));
      view.labels[i].textContent = `${value >= 0 ? "+" : ""}${value.toFixed(3)}`;
    });
    view.result.textContent = flipping > .005 && flipping < .995
      ? "符号翻转的过渡帧仅作视觉插值，不代表新的有效正交模型"
      : flipping > .99 ? "|b|、共同度、同号结构与解释方差不变；得分方向及数值顺序反转"
         : "独立 B 的 RC2 七项同正；报告打印同号但逐项值不同";
    view.readout.textContent = flipping > .99
      ? "整列乘 −1 不改变载荷绝对值、共同度、同号结构与该成分解释的方差；对应成分得分变号，数值大小顺序反转。"
      : view.result.textContent;
    view.indicator.textContent = `${step + 1} / 3 · ${["同号结构", "独立 B 的符号", "整列与得分同向翻转"][step]}`;
  }, options);
}
export function disposeGroup07(host) {
  host.querySelector(".t003-group07")?.t003?.tween?.kill();
}
