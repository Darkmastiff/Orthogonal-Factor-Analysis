import { node, panel, parameterPanel } from "../../templates/shared.js";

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
const box = (x, y, width, height, className = "t003-psi-track") =>
  svg("rect", { x, y, width, height, rx: 5, class: className });
const line = (x1, y1, x2, y2) => svg("line", { x1, y1, x2, y2, class: "t003-axis-blue" });
const visible = (element, value) => { element.style.opacity = String(Math.max(0, Math.min(1, value))); };
const clamp = value => Math.max(0, Math.min(1, value));
function create(host, scene, context, title) {
  const root = node("div", `formal-scene formal-${scene.id} t003-group04`);
  const canvas = panel("formal-canvas visual-panel", title);
  const chart = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": title });
  canvas.append(chart);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", scene.id === "s12" ? "数学示例 · 报告共同度对照" : "原报告截图已核"));
  const control = scene.parameter
    ? parameterPanel(scene, context.state, context.onParameter, context.onReset) : null;
  if (control) side.append(control);
  const readout = node("p", "t003-readout"), indicator = node("div", "formal-step-indicator");
  side.append(readout, indicator);
  root.append(canvas, side);
  host.append(root);
  return { root, chart, control, readout, indicator, pos: 0, tween: null };
}
function animate(view, step, paint, options) {
  view.tween?.kill();
  view.step = step;
  if (options.animate && Math.abs(view.pos - step) > .001 &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, { pos: step, duration: .8, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = step; paint(); }
}

export function renderS12(host, scene, context) {
  const view = create(host, scene, context, "三项教学载荷平方逐个归入 h²；特殊方差补足到 1");
  view.chart.append(text(70, 43, "教学模拟 · 非原实验载荷", "t003-title-small", 22));
  const parts = [0, 1, 2].map((_, i) => {
    const x = 75 + i * 290;
    const label = text(x, 105, `b${i + 1}²`, ["t003-blue", "t003-green", "t003-gold"][i], 23);
    const number = text(x, 147, "", "t003-white", 29);
    const bar = box(x, 162, 250, 32, "t003-psi-fill");
    const arrow = line(x + 110, 205, 480, 248);
    view.chart.append(label, number, bar, arrow);
    return { label, number, bar, arrow };
  });
  const h = text(78, 295, "", "t003-green", 26);
  const psi = text(510, 295, "", "t003-gold", 26);
  const shared = box(80, 315, 0, 37, "t003-psi-fill"), unique = box(80, 315, 0, 37, "t003-psi-track");
   view.chart.append(h, psi, shared, unique, text(80, 388, "两项报告共同度（固定对照，不随数学示例的滑块变化）", "t003-muted", 16));
   const comparisons = [0, 7].map((index, i) => {
     const h2 = context.data.report_verified_communalities[index];
     const name = index === 0 ? "100米" : "撑竿跳高";
     const label = text(85 + i * 480, 435, `${name}  h²=${h2.toFixed(7)} · ψ=${(1 - h2).toFixed(7)}（报告）`,
      "t003-white", 17);
    view.chart.append(label);
    return label;
  });
  view.root.t003 = { ...view, parts, h, psi, shared, unique, comparisons };
  updateS12(host, context.derived, 0);
}
export function updateS12(host, derived, step, options = {}) {
  const view = host.querySelector(".formal-s12")?.t003;
  if (!view || !derived) return;
  animate(view, step, () => {
    const share = clamp(view.pos), remaining = clamp(view.pos - 1);
    view.parts.forEach(({ number, bar, arrow }, i) => {
      number.textContent = `${derived.loadings[i].toFixed(2)}² = ${derived.squared[i].toFixed(4)}`;
      bar.setAttribute("width", String(230 * derived.squared[i]));
      visible(number, 1);
      visible(arrow, share);
    });
    view.h.textContent = `h² = ${derived.communality.toFixed(4)}`;
    view.psi.textContent = `ψ = 1 − h² = ${derived.uniqueness.toFixed(4)}`;
    visible(view.h, share);
    visible(view.psi, remaining);
    view.shared.setAttribute("width", String(800 * derived.communality * share));
    view.unique.setAttribute("x", String(80 + 800 * derived.communality * share));
    view.unique.setAttribute("width", String(800 * derived.uniqueness * remaining));
    view.comparisons.forEach(label => visible(label, clamp(view.pos - 2)));
    view.readout.textContent = step < 2
      ? `数学示例：载荷平方和 ${derived.communality.toFixed(4)}，特殊方差 ${derived.uniqueness.toFixed(4)}。`
      : "原报告打印两项共同度；它们不是可调示例的输出。";
    view.indicator.textContent = `${step + 1} / 3 · ${["载荷平方→共同度", "特殊方差补足 1", "报告共同度对照"][step]}`;
  }, options);
}

export function renderS13(host, scene, context) {
  const view = create(host, scene, context, "原报告列平方和 → 方差贡献率 → 累计");
  const sums = context.data.report_verified_ss, columns = [];
  view.chart.append(text(48, 33, "十项变量的载荷平方求和（完整载荷未打印）", "t003-title-small", 20));
  sums.forEach((value, i) => {
    const x = 100 + 300 * i;
    const group = svg("g");
    group.append(text(x, 88, `PA${i + 1}`, "t003-white", 27),
      text(x, 143, `SS${i + 1} = ∑ᵢ₌₁¹⁰ bᵢ${i + 1}²`, "t003-blue", 24),
      text(x, 187, `= ${value.toFixed(6)}`, "t003-gold", 27));
    const arrow = line(x + 100, 200, x + 100, 239);
    const bar = box(x, 247, 0, 42, "t003-psi-fill");
    const percentage = text(x, 329, `SS / 10 = ${(value * 10).toFixed(2)}%`, "t003-white", 23);
    group.append(arrow, bar, percentage);
    view.chart.append(group);
    columns.push({ group, arrow, bar, percentage });
  });
  const total = sums.reduce((a, b) => a + b, 0);
  const cumulative = text(220, 387, `三因子累计贡献率 ${(total * 10).toFixed(2)}%（原报告）`, "t003-gold", 26);
  const distinction = text(240, 439, "不同于原相关矩阵前三特征值累计 64.18%（独立复算）", "t003-muted", 19);
  view.chart.append(cumulative, distinction);
  view.root.t003 = { ...view, sums, columns, cumulative, distinction };
  updateS13(host, 0);
}
export function updateS13(host, step, options = {}) {
  const view = host.querySelector(".formal-s13")?.t003;
  if (!view) return;
  animate(view, step, () => {
    view.columns.forEach(({ arrow, bar, percentage }, i) => {
      visible(arrow, clamp(view.pos));
      bar.setAttribute("width", String(240 * view.sums[i] / 2.3 * clamp(view.pos)));
      visible(percentage, clamp(view.pos));
    });
    visible(view.cumulative, clamp(view.pos - 1));
    visible(view.distinction, clamp(view.pos - 1));
    view.readout.textContent = step === 0
      ? "每列完整载荷逐项平方后求和；打印阈值只隐藏小载荷。"
      : step === 1 ? "报告列平方和除以十项变量，得到各因子贡献率。"
        : "报告累计 51.46%；原矩阵前三特征值占比 64.18%，定义不同。";
    view.indicator.textContent = `${step + 1} / 3 · ${["平方和公式", "三列贡献率", "累计与特征值区别"][step]}`;
  }, options);
}

export function renderS14(host, scene) {
  const view = create(host, scene, {}, "第一题：原 Excel 相关阵 → 3 因子 PAF → Varimax → 探索性解释");
  const labels = [
    ["10×10 R", "原 Excel 已核"],
    ["特征值", "独立复算"],
    ["PAF 三因子", "脚本方法已核"],
    ["Varimax", "脚本旋转已核"],
    ["解释", "报告载荷已核"]
  ], nodes = [], arrows = [], sub = [];
  labels.forEach(([title, kind], i) => {
    const x = 22 + i * 195;
    const card = svg("g");
    card.append(box(x, 90, 174, 106, "t003-variable"),
      text(x + 13, 134, title, "t003-white", 20),
      text(x + 13, 165, kind, "t003-muted", 15));
    view.chart.append(card);
    nodes.push(card);
    if (i > 0) {
      const arrow = line(x - 21, 141, x - 2, 141);
      view.chart.append(arrow);
      arrows.push(arrow);
    }
  });
  const branches = [
    ["相关矩阵", "原 Excel 100 格"],
    ["3 个方向", "脚本指定 nfactors=3"],
    ["载荷/共同度", "报告打印值已核"]
  ];
  branches.forEach(([title, detail], i) => {
    const x = 100 + i * 300, group = svg("g");
    group.append(box(x, 296, 260, 80, "t003-goal"),
      text(x + 13, 328, title, "t003-white", 20),
      text(x + 13, 354, detail, "t003-muted", 15));
    view.chart.append(group);
    sub.push(group);
  });
  const caveat = text(137, 442, "“速度耐力”只是探索性名称；原报告 PAF 累计贡献率为 51.46%", "t003-gold", 19);
  view.chart.append(caveat);
  view.root.t003 = { ...view, nodes, arrows, sub, caveat };
  updateS14(host, 0);
}
export function updateS14(host, step, options = {}) {
  const view = host.querySelector(".formal-s14")?.t003;
  if (!view) return;
  animate(view, step, () => {
    view.nodes.forEach((node, i) => visible(node, .18 + .82 * clamp(view.pos * 1.2 + 2 - i)));
    view.arrows.forEach((arrow, i) => {
      visible(arrow, clamp(view.pos * 1.2 + 1 - i));
      arrow.style.strokeDasharray = "50";
      arrow.style.strokeDashoffset = String(50 * (1 - clamp(view.pos * 1.2 + 1 - i)));
    });
    view.sub.forEach((group, i) => visible(group, clamp(view.pos - i * .7)));
    visible(view.caveat, clamp(view.pos - 2.2));
    view.readout.textContent = ["输入：原 Excel 的 10×10 相关阵；R 脚本选三因子。",
      "原矩阵特征值与 PAF 提取方法分开；不要把 PCA 特征值贡献当 PAF 贡献。",
      "Varimax 旋转不改变共同度；报告只打印超过阈值的载荷。",
      "解释应区分核实的脚本方法、独立计算与探索性命名。"][step];
    view.indicator.textContent = `${step + 1} / 4 · ${["输入与维数", "PAF 方法", "正交旋转", "解释边界"][step]}`;
  }, options);
}
export function disposeGroup04(host) {
  host.querySelector(".t003-group04")?.t003?.tween?.kill();
}
