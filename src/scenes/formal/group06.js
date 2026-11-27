import { node, panel, parameterPanel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, content) => {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  if (content !== undefined) el.textContent = content;
  return el;
};
const txt = (x, y, content, cls = "t003-white", size = 20) => {
  const el = svg("text", { x, y, class: cls }, content);
  el.style.fontSize = `${size}px`;
  return el;
};
const rect = (x, y, w, h, cls = "t003-matrix-cell") =>
  svg("rect", { x, y, width: w, height: h, rx: 5, class: cls });
const line = (x1, y1, x2, y2, cls = "t003-axis-blue") =>
  svg("line", { x1, y1, x2, y2, class: cls });
const clamp = value => Math.max(0, Math.min(1, value));
const opacity = (element, value) => { element.style.opacity = String(clamp(value)); };
function base(host, scene, context, heading) {
  const root = node("div", `formal-scene formal-${scene.id} t003-group06`);
  const canvas = panel("formal-canvas visual-panel", heading);
  const stage = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": heading });
  canvas.append(stage);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", "原 Excel 55×7 · 独立复算"));
  const parameter = scene.parameter
    ? parameterPanel(scene, context.state, context.onParameter, context.onReset) : null;
  if (parameter) side.append(parameter);
  const readout = node("p", "t003-readout"), indicator = node("div", "formal-step-indicator");
  side.append(readout, indicator);
  root.append(canvas, side);
  host.append(root);
  return { root, stage, side, parameter, readout, indicator, pos: 0, tween: null };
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
function determinant(matrix) {
  const values = matrix.map(row => [...row]), n = values.length;
  let det = 1;
  for (let j = 0; j < n; j++) {
    let pivot = j;
    for (let i = j + 1; i < n; i++)
      if (Math.abs(values[i][j]) > Math.abs(values[pivot][j])) pivot = i;
    if (pivot !== j) { [values[pivot], values[j]] = [values[j], values[pivot]]; det *= -1; }
    const value = values[j][j];
    det *= value;
    for (let i = j + 1; i < n; i++) {
      const factor = values[i][j] / value;
      for (let k = j + 1; k < n; k++) values[i][k] -= factor * values[j][k];
    }
  }
  return det;
}
export function renderS18(host, scene, context) {
  const view = base(host, scene, context, "H₀: R=I → |R| → ln|R| → χ² / df / p");
  const R = context.data.independent_correlation, cells = [];
  view.stage.append(txt(70, 34, "H₀: 7 个变量总体不相关；原 Excel 55×7 输入", "t003-title-small", 20));
  R.forEach((row, i) => row.forEach((_, j) => {
    const x = 55 + j * 67, y = 69 + i * 46;
    const tile = rect(x, y, 59, 39);
    const number = txt(x + 8, y + 27, "", "t003-white", 16);
    view.stage.append(tile, number);
    cells.push({ tile, number, i, j });
  }));
  const marks = [
    txt(572, 91, "", "t003-blue", 21),
    txt(572, 158, "", "t003-green", 21),
    txt(572, 225, "", "t003-gold", 21),
    txt(572, 292, "", "t003-white", 21),
    txt(572, 359, "", "t003-gold", 21)
  ];
  view.stage.append(...marks, txt(575, 430, "拒绝 H₀ ≠ 证明因子模型适合", "t003-muted", 19));
  view.root.t003 = { ...view, cells, marks, R, metrics: context.data.bartlett };
  updateS18(host, 0);
}
export function updateS18(host, step, options = {}) {
  const view = host.querySelector(".formal-s18")?.t003;
  if (!view) return;
  tween(view, step, () => {
    const a = clamp(view.pos), b = view.metrics;
    const blended = view.R.map((row, i) => row.map((v, j) => (i === j ? 1 : 0) * (1 - a) + v * a));
    view.cells.forEach(({ tile, number, i, j }) => {
      const value = blended[i][j];
      number.textContent = value.toFixed(2);
      tile.style.fillOpacity = String(.2 + .7 * Math.abs(value));
    });
    const liveDet = determinant(blended);
    view.marks[0].textContent = `|R(α)| = ${liveDet.toExponential(4)}`;
    view.marks[1].textContent = `ln|R| = ${b.log_determinant.toFixed(4)}`;
    view.marks[2].textContent = `χ² = −[55−1−(2×7+5)/6] ln|R|`;
    view.marks[3].textContent = `χ² = ${b.statistic.toFixed(3)} · df=${b.df}`;
    view.marks[4].textContent = `p = ${b.p_value.toExponential(3)}`;
    view.marks.forEach((mark, i) => opacity(mark, i === 0 ? clamp(view.pos) : clamp(view.pos - i)));
    view.readout.textContent = step === 0
      ? "H₀ 为总体相关阵 I；图从 I 到样本 R 的连续插值仅是展示，不是原抽样过程。"
      : step === 1 ? `原 Excel 相关阵行列式 ${b.determinant.toExponential(6)}（独立复算）。`
        : step === 2 ? `对数行列式 ${b.log_determinant.toFixed(4)}；负对数乘 Bartlett 校正因子。`
          : step === 3 ? `n=55、p=7，独立复算 χ²=${b.statistic.toFixed(3)}，df=${b.df}。`
            : `p=${b.p_value.toExponential(3)}，拒绝 H₀；不等同于证明模型适用。`;
    view.indicator.textContent = `${step + 1} / 5 · ${["I 到原 R", "行列式", "对数行列式", "卡方与自由度", "p 值与结论"][step]}`;
  }, options);
}
export function renderS19(host, scene, context) {
  const view = base(host, scene, context, "马拉松分钟→秒：样本 SD 和协方差按 c 缩放，相关保持");
  view.stage.append(txt(45, 42, "原 Excel：100 米（秒）/ 马拉松（分钟）；展示尺度不改写原数据", "t003-title-small", 20));
  const names = ["马拉松样本标准差", "100米×马拉松样本协方差", "Pearson 相关 r"];
  const bars = [], values = [], tracks = [];
  names.forEach((name, i) => {
    const y = 112 + i * 105;
    view.stage.append(txt(75, y, name, "t003-white", 22));
    const track = rect(75, y + 20, 660, 40, "t003-psi-track");
    const bar = rect(75, y + 20, 0, 40, "t003-psi-fill");
    const value = txt(758, y + 49, "", "t003-gold", 19);
    view.stage.append(track, bar, value);
    tracks.push(track); bars.push(bar); values.push(value);
  });
  const legend = txt(75, 457, "c=1 为原分钟尺度；c=60 为秒尺度；中间值仅示意正比例缩放", "t003-muted", 18);
  view.stage.append(legend);
  view.root.t003 = { ...view, bars, values, tracks, legend };
  updateS19(host, context.derived, 0);
}
export function updateS19(host, derived, step, options = {}) {
  const view = host.querySelector(".formal-s19")?.t003;
  if (!view || !derived) return;
  tween(view, step, () => {
    const scaleProgress = clamp(view.pos);
    const effective = 1 + (derived.scale - 1) * scaleProgress;
    const value = derived.covariance * effective / derived.scale;
    const sd = derived.sdMarathon * effective / derived.scale;
    const numbers = [sd, value, derived.correlation];
    view.bars.forEach((bar, i) => {
      const proportion = i === 2 ? Math.min(1, Math.abs(numbers[i])) : Math.min(1, Math.abs(numbers[i]) / (i === 0 ? 720 : 220));
      bar.setAttribute("width", String(650 * proportion));
      view.values[i].textContent = numbers[i].toFixed(i === 2 ? 4 : 2);
    });
    view.readout.textContent = step === 0
      ? "原 Excel 单位：100 米为秒，马拉松为分钟；样本协方差有复合量纲。"
      : step === 1 ? `教学倍率 c=${derived.scale}；若 c=60 对应分钟换秒；SD 和协方差同比例变化。`
        : `相关 r=${derived.correlation.toFixed(4)} 保持，因 c>0 在分子与分母约去；原记录不变。`;
    view.indicator.textContent = `${step + 1} / 3 · ${["原始量纲", "正比例单位缩放", "相关系数保持"][step]}`;
    view.parameter.hidden = step === 0;
    view.stage.dataset.scale = String(derived.scale);
    opacity(view.tracks[2], 1);
  }, options);
}
export function renderS21(host, scene, context) {
  const view = base(host, scene, context, "七特征值碎石图：λ>1 仅一个，原脚本仍取两成分");
  const eig = context.data.independent_eigenvalues, points = [];
  view.stage.append(txt(52, 35, "原 Excel 相关阵独立特征分解 · R 脚本 principal(..., nfactors=2)", "t003-title-small", 20),
    line(70, 365, 933, 365, "t003-divider"), line(70, 61, 70, 365, "t003-divider"),
    line(70, 315, 933, 315, "t003-cutoff"), txt(82, 306, "λ=1", "t003-gold", 18));
  eig.forEach((value, i) => {
    const x = 125 + i * 125, y = 365 - 50 * value;
    const point = svg("circle", { cx: x, cy: y, r: 11, class: "t003-dot-blue" });
    const number = txt(x - 28, y - 21, value.toFixed(3), "t003-white", 16);
    const axisLabel = txt(x - 6, 401, String(i + 1), "t003-muted", 18);
    if (i > 0) view.stage.append(line(x - 125, 365 - 50 * eig[i - 1], x, y));
    view.stage.append(point, number, axisLabel);
    points.push({ point, number });
  });
  const label = txt(75, 451, "", "t003-gold", 21);
  view.stage.append(label);
  view.root.t003 = { ...view, points, eig, label, share: context.data.retained_two_share };
  updateS21(host, 0);
}
export function updateS21(host, step, options = {}) {
  const view = host.querySelector(".formal-s21")?.t003;
  if (!view) return;
  tween(view, step, () => {
    view.points.forEach(({ point, number }, i) => {
      const isSelected = i === 0 || (i === 1 && view.pos >= 1);
      point.classList.toggle("t003-selected", isSelected);
      opacity(number, .35 + .65 * clamp(view.pos * 7 - i + 1));
    });
    view.label.textContent = step === 0 ? `λ₁=${view.eig[0].toFixed(3)} > 1；其余六个 < 1（原矩阵独立复算）`
      : step === 1 ? "原脚本明确设 nfactors=2：第二成分是研究选择，而非 λ>1 规则的推论"
        : `前两特征值累计 ${(100 * view.share).toFixed(2)}%；原脚本选择保留二成分。`;
    view.readout.textContent = view.label.textContent;
    view.indicator.textContent = `${step + 1} / 3 · ${["λ>1 仅一项", "脚本取两项", "累计比例与依据边界"][step]}`;
  }, options);
}
export function disposeGroup06(host) {
  host.querySelector(".t003-group06")?.t003?.tween?.kill();
}
