import { node, panel, parameterPanel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const s = (tag, attrs = {}, content) => {
  const result = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key, value]) => result.setAttribute(key, String(value)));
  if (content !== undefined) result.textContent = content;
  return result;
};
const txt = (x, y, value, className, size = 16) => {
  const result = s("text", { x, y, class: className }, value);
  result.style.fontSize = `${size}px`;
  return result;
};
const rect = (x, y, width, height, className) => s("rect", { x, y, width, height, rx: 5, class: className });
const line = (x1, y1, x2, y2, className) => s("line", { x1, y1, x2, y2, class: className });
const fixed = (value, digits = 2) => (Math.abs(value) < 1e-8 ? 0 : value).toFixed(digits);
const opacity = (element, value) => { element.style.opacity = String(value); };
const lerp = (a, b, t) => a + (b - a) * t;

function create(host, scene, context, heading, source) {
  const root = node("div", `formal-scene formal-${scene.id} t003-group02`);
  const canvas = panel("formal-canvas visual-panel", heading);
  const chart = s("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": heading });
  canvas.append(chart);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", source));
  const parameter = scene.parameter ? parameterPanel(scene, context.state, context.onParameter, context.onReset) : null;
  if (parameter) side.append(parameter);
  const readout = node("p", "t003-readout");
  const indicator = node("div", "formal-step-indicator");
  side.append(readout, indicator);
  root.append(canvas, side);
  host.append(root);
  return { root, chart, side, parameter, readout, indicator, pos: 0, step: 0, tween: null };
}
function animate(view, step, paint, options) {
  view.tween?.kill();
  view.step = step;
  if (options.animate && Math.abs(view.pos - step) > .001 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, { pos: step, duration: .85, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = step; paint(); }
}
function matrixGrid(group, values, names, x, y, dx, dy, prefix) {
  const cells = [];
  names.forEach((name, i) => {
    const row = txt(x - 10, y + i * dy + dy * .67, name, "t003-muted", 12);
    row.setAttribute("text-anchor", "end");
    const column = txt(x + i * dx + dx * .18, y - 9, name, "t003-muted", 11);
    column.setAttribute("transform", `rotate(-28 ${x + i * dx + dx * .18} ${y - 9})`);
    group.append(row, column);
    for (let j = 0; j < names.length; j++) {
      const tile = rect(x + j * dx, y + i * dy, dx - 2, dy - 2, "t003-matrix-cell");
      const label = txt(x + j * dx + 7, y + i * dy + dy * .66, fixed(values[i][j]), "t003-white", 11);
      tile.dataset.cell = `${i},${j}`;
      tile.dataset.source = prefix;
      group.append(tile, label);
      cells.push({ tile, label, i, j });
    }
  });
  return cells;
}

export function renderS05(host, scene, context) {
  const view = create(host, scene, context, "教学散点与原 Excel 10×10 矩阵分区", "原 Excel 相关阵 · 32 点教学模拟");
  const scatter = s("g");
  scatter.append(
    txt(42, 37, "教学散点 · 非原始运动员观测", "t003-title-small", 21),
    line(65, 236, 480, 236, "t003-axis-blue"), line(265, 45, 265, 423, "t003-axis-green"),
    txt(440, 265, "X−均值", "t003-muted"), txt(80, 66, "Y−均值", "t003-muted"),
    txt(570, 100, "偏差乘积形成协方差", "t003-title-small", 21)
  );
  const dots = Array.from({ length: 32 }, () => {
    const circle = s("circle", { r: 5, class: "t003-dot-blue" });
    scatter.append(circle);
    return circle;
  });
  const hx = line(265, 236, 265, 236, "t003-axis-blue");
  const hy = line(265, 236, 265, 236, "t003-axis-green");
  const productBars = Array.from({ length: 8 }, (_, i) => {
    const bar = rect(570 + i * 44, 260, 31, 0, "t003-psi-fill");
    scatter.append(bar);
    return bar;
  });
   const readoutBox = rect(548, 357, 425, 89, "t003-psi-track");
   const rho = txt(565, 393, "", "t003-gold", 28);
   const products = txt(565, 428, "", "t003-white", 20);
   scatter.append(hx, hy, readoutBox, rho, products,
     txt(570, 462, "原矩阵示例：100米 × 400米 = 0.63", "t003-muted", 15));
  const heatmap = s("g");
  heatmap.append(txt(205, 35, "原 Excel · Sheet1!A1:J10 · 100 格", "t003-title-small", 22));
  const cells = matrixGrid(heatmap, context.data.original_matrix,
    context.data.variable_names, 215, 68, 56, 36, "original-excel");
  heatmap.append(txt(200, 456, "固定原表：拖动教学系数不改动任何真实矩阵格", "t003-muted", 17));
  view.chart.append(scatter, heatmap);
  view.root.t003 = { ...view, scatter, heatmap, dots, hx, hy, productBars, rho, products, cells };
  updateS05(host, context.derived, 0);
}
export function updateS05(host, derived, step, options = {}) {
  const view = host.querySelector(".formal-s05")?.t003;
  if (!view || !derived) return;
  animate(view, step, () => {
    const showHeat = Math.max(0, Math.min(1, view.pos - 1));
    opacity(view.scatter, 1 - showHeat);
    opacity(view.heatmap, showHeat);
    const detail = Math.max(0, Math.min(1, view.pos));
    derived.x.forEach((value, i) => {
      view.dots[i].setAttribute("cx", String(265 + 85 * value));
      view.dots[i].setAttribute("cy", String(236 - 85 * derived.y[i]));
    });
    const x = 265 + 85 * derived.x[0], y = 236 - 85 * derived.y[0];
    view.hx.setAttribute("x2", String(lerp(265, x, detail)));
    view.hy.setAttribute("x1", String(x));
    view.hy.setAttribute("x2", String(x));
    view.hy.setAttribute("y2", String(lerp(236, y, detail)));
    view.productBars.forEach((bar, i) => {
      const value = derived.product[i];
      const h = Math.min(76, Math.abs(value) * 40) * detail;
      bar.setAttribute("y", String(value >= 0 ? 270 - h : 270));
      bar.setAttribute("height", String(h));
      bar.classList.toggle("t003-negative", value < 0);
    });
    view.rho.textContent = `r = ${fixed(derived.covariance / (derived.sx * derived.sy))}`;
    view.products.textContent = `Cov=${fixed(derived.covariance, 3)}   sₓ=${fixed(derived.sx, 2)}   sᵧ=${fixed(derived.sy, 2)}`;
    view.readout.textContent = showHeat > .995 ? "原表 100 格固定；其中 100米×400米=0.63。"
      : `教学系数 ρ=${fixed(derived.rho)}；中心化的偏差乘积汇成 Cov=${fixed(derived.covariance, 3)}。`;
    view.indicator.textContent = `${step + 1} / 3 · ${["中心与离差", "协方差与相关", "原 Excel 矩阵"][step]}`;
    view.parameter.hidden = step === 2;
    view.chart.dataset.step = String(step);
  }, options);
}

export function renderS06(host, scene, context) {
  const view = create(host, scene, context, "特征方向 → 十个碎石点 → 保留数量与累计占比", "原 Excel 矩阵 · 独立特征分解");
  const geometry = s("g");
  geometry.append(
    txt(75, 35, "二维教学几何 · 非原实验特征向量", "t003-title-small", 22),
    line(95, 250, 510, 250, "t003-divider"), line(290, 65, 290, 440, "t003-divider"),
    s("ellipse", { cx: 290, cy: 250, rx: 195, ry: 85, transform: "rotate(-32 290 250)",
      class: "t003-ellipse" }),
    line(290, 250, 450, 149, "t003-axis-blue"),
    line(290, 250, 231, 155, "t003-axis-green"),
    txt(470, 147, "v₁", "t003-blue", 23), txt(205, 149, "v₂", "t003-green", 23),
    txt(605, 125, "Rvᵢ = λᵢvᵢ", "t003-white", 30),
    txt(605, 207, "vᵢ：统计方向", "t003-blue", 23),
    txt(605, 269, "λᵢ：该方向上的总方差", "t003-green", 23),
    txt(605, 382, "椭圆仅解释概念；非原矩阵二维投影", "t003-muted", 17)
  );
  const scree = s("g");
  scree.append(txt(95, 39, "独立复算 · 原 10×10 相关矩阵特征值", "t003-title-small", 21),
    line(110, 375, 930, 375, "t003-divider"), line(110, 77, 110, 375, "t003-divider"),
    line(110, 300, 930, 300, "t003-cutoff"),
    txt(125, 290, "λ=1", "t003-gold", 16));
  const points = context.data.independent_eigenvalues.map((value, i) => {
    const x = 142 + i * 82, y = 375 - value * 75;
    const dot = s("circle", { cx: x, cy: y, r: 9, class: "t003-dot-blue" });
    const number = txt(x - 23, y - 18, fixed(value, 3), "t003-white", 14);
    scree.append(dot, number, txt(x - 5, 408, String(i + 1), "t003-muted", 17));
    if (i > 0) scree.append(line(x - 82, 375 - context.data.independent_eigenvalues[i - 1] * 75,
      x, y, "t003-axis-blue"));
    return dot;
  });
  const summary = txt(134, 453, "", "t003-gold", 20);
  scree.append(summary);
  view.chart.append(geometry, scree);
  view.root.t003 = { ...view, geometry, scree, points, summary };
  updateS06(host, context.derived, 0);
}
export function updateS06(host, derived, step, options = {}) {
  const view = host.querySelector(".formal-s06")?.t003;
  if (!view || !derived) return;
  animate(view, step, () => {
    const t = Math.max(0, Math.min(1, view.pos));
    opacity(view.geometry, 1 - t);
    opacity(view.scree, t);
    view.points.forEach((point, i) => point.classList.toggle("t003-selected", i < derived.retained));
    view.summary.textContent = `展示前 ${derived.retained} 个 · ∑λ/10 = ${fixed(100 * derived.share, 2)}%（独立复算）`;
    view.readout.textContent = step === 0 ? "二维椭圆示意方向与方差；不是原实验向量。"
      : step === 1 ? `原矩阵前三 λ=${derived.eigenvalues.slice(0, 3).map(value => fixed(value, 3)).join("、")}；仅三项 >1。`
        : `当前 m=${derived.retained}：特征值占比 ${fixed(100 * derived.share, 2)}%；与报告 PAF 贡献率定义不同。`;
    view.indicator.textContent = `${step + 1} / 3 · ${["方向与尺度", "碎石图及 λ=1", "保留数量与占比"][step]}`;
    view.parameter.hidden = step !== 2;
    view.chart.dataset.step = String(step);
  }, options);
}

export function renderS07(host, scene, context) {
  const view = create(host, scene, context, "初始 SMC → 约化阵 → 特征方向 → 共同度平方和回写", "原 Excel R + 独立补充计算；非原 R 迭代日志");
  const matrix = s("g");
  matrix.append(txt(38, 33, "R 对角：原始 1 → SMC / 更新后 h²", "t003-title-small", 20));
  const cells = matrixGrid(matrix, context.data.original_matrix,
    context.data.variable_names, 155, 70, 40, 35, "original-offdiagonal");
  const bars = context.data.variable_names.map((name, i) => {
    const y = 76 + i * 34;
    matrix.append(txt(578, y + 15, name, "t003-muted", 13),
      rect(674, y, 220, 20, "t003-psi-track"));
    const bar = rect(674, y, 220, 20, "t003-psi-fill");
    const label = txt(904, y + 16, "", "t003-white", 13);
    matrix.append(bar, label);
    return { bar, label };
  });
  const flow = txt(425, 461, "", "t003-gold", 18);
  matrix.append(flow);
  view.chart.append(matrix);
  view.root.t003 = { ...view, cells, bars, flow, data: context.data };
  updateS07(host, null, 0);
}
export function updateS07(host, _derived, step, options = {}) {
  const view = host.querySelector(".formal-s07")?.t003;
  if (!view) return;
  const values = view.data.independent_smc_and_updates;
  animate(view, step, () => {
    const lo = Math.floor(view.pos), hi = Math.ceil(view.pos), t = view.pos - lo;
    const at = (index, i) => index === 0 ? 1 : values[index - 1][i];
    const h = i => lerp(at(lo, i), at(hi, i), t);
    view.cells.forEach(({ tile, label, i, j }) => {
      if (i !== j) return;
      label.textContent = fixed(h(i));
      tile.classList.add("t003-diagonal");
      tile.style.fillOpacity = String(.25 + .65 * h(i));
    });
    view.bars.forEach(({ bar, label }, i) => {
      bar.setAttribute("width", String(220 * h(i)));
      label.textContent = fixed(h(i), 3);
    });
    view.flow.textContent = step === 0 ? "原始 R 对角为 1；非对角来自原 Excel"
      : "独立补充计算：R* = R − I + diag(h²) → 前三特征对 → ∑载荷平方回写";
    const transition = Math.abs(view.pos - Math.round(view.pos)) > .005;
    view.readout.textContent = transition
      ? `补充计算过渡状态：暂时插值 h₁²=${fixed(h(0), 3)}，不是算法迭代值。`
      : step === 0 ? "原 Excel 10×10 相关阵：对角 1，非对角保持原值。"
        : `补充计算 ${step === 1 ? "SMC 初值" : `更新 ${step - 1}`}：首项 h₁²=${fixed(h(0), 3)}；不是 psych::fa 迭代日志。`;
    view.indicator.textContent = `${step + 1} / 5 · ${["原始相关阵", "SMC 初值", "特征方向→回写①", "回写②", "回写③"][step]}`;
    view.chart.dataset.step = String(step);
  }, options);
}
export function disposeGroup02(host) {
  host.querySelector(".t003-group02")?.t003?.tween?.kill();
}
