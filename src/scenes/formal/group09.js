import { node, panel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, content) => {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  if (content !== undefined) el.textContent = content;
  return el;
};
const txt = (x, y, content, cls = "t003-white", size = 18) => {
  const el = svg("text", { x, y, class: cls }, content);
  el.style.fontSize = `${size}px`;
  return el;
};
const rect = (x, y, width, height, cls = "t003-matrix-cell") =>
  svg("rect", { x, y, width, height, rx: 5, class: cls });
const line = (x1, y1, x2, y2, cls = "t003-divider") =>
  svg("line", { x1, y1, x2, y2, class: cls });
const clamp = value => Math.max(0, Math.min(1, value));
const opacity = (el, value) => { el.style.opacity = String(clamp(value)); };
function create(host, scene, context, title) {
  const root = node("div", `formal-scene formal-${scene.id} t003-group09`);
  const canvas = panel("formal-canvas visual-panel", title);
  const chart = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": title });
  canvas.append(chart);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", scene.id === "s30" || scene.id === "s32"
    ? "脚本方法 · 独立复算 · 报告结果"
    : "脚本方法已核 · 数值分层"));
  const readout = node("p", "t003-readout"), indicator = node("div", "formal-step-indicator");
  side.append(readout, indicator);
  root.append(canvas, side);
  host.append(root);
  return { root, chart, readout, indicator, pos: 0, tween: null };
}
function animate(view, step, paint, options) {
  view.tween?.kill();
  view.step = step;
  if (options.animate && Math.abs(view.pos - step) > .001 &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, { pos: step, duration: .88, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = step; paint(); }
}
export function renderS30(host, scene, context) {
  const data = context.data, view = create(host, scene, context,
    "第二题：55×7 → 标准化 → 7×7 相关 → 两主成分 → 旋转 → 得分 → 排名");
  const nodes = [], arrows = [];
  data.flow.forEach(([label, dim, desc], i) => {
    const x = 22 + i * 136;
    const group = svg("g");
    const color = i < 3 ? "t003-variable" : i < 5 ? "t003-goal" : "t003-future";
    const centered = (y, content, cls, size) => {
      const text = txt(x + 61, y, content, cls, size);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "middle");
      return text;
    };
    group.append(rect(x, 70, 122, 96, color),
      centered(101, label, i < 3 ? "t003-blue" : i < 5 ? "t003-green" : "t003-gold", 25),
      centered(125, dim, "t003-white", 16),
      centered(149, desc, "t003-muted", 13));
    view.chart.append(group);
    nodes.push(group);
    if (i < 6) {
      const arrow = txt(x + 124, 124, "›", "t003-muted", 22);
      view.chart.append(arrow);
      arrows.push(arrow);
    }
  });
  const formulas = [
    "X：原 Excel 55 行 × 7 列（只读）",
    "Z：按列减均值、除样本标准差",
    "R = ZᵀZ/(55−1)：7×7 独立复算",
    "A：前两个特征对的 V₂Λ₂¹ᐟ²",
    "B = AT，TᵀT = I（原型 T 已复算核对）",
    "F = ZW：真实 W 与原 R 得分尚未取得",
    "Rank：升序；原报告中国 #13"
  ];
  const formula = txt(40, 232, "", "t003-gold", 22);
  view.chart.append(formula);
  const bypass = svg("g");
  bypass.append(txt(40, 300, "辅助判断：适合分解，不等于评价合理", "t003-title-small", 19),
    rect(40, 318, 290, 66, "t003-goal"),
    txt(56, 346, "KMO ≈ 0.837964", "t003-green", 18),
    txt(56, 371, "原 Excel 55×7 独立复算", "t003-muted", 14),
    rect(350, 318, 290, 66, "t003-goal"),
    txt(366, 346, "Bartlett χ² ≈ 605.335", "t003-green", 18),
    txt(366, 371, "df=21，p≈1.21e−114 独立复算", "t003-muted", 14),
    rect(660, 318, 300, 66, "t003-variable"),
    txt(676, 346, "特征值 >1 仅 1 项", "t003-gold", 18),
    txt(676, 371, "脚本实际取 2 成分", "t003-muted", 14));
  const bottom = txt(40, 442, "", "t003-gold", 19);
  view.chart.append(bypass, bottom);
  view.root.t003 = { ...view, data, nodes, arrows, formula, bypass, bottom };
  updateS30(host, 0);
}
export function updateS30(host, step, options = {}) {
  const view = host.querySelector(".formal-s30")?.t003;
  if (!view) return;
  animate(view, step, () => {
    const t = clamp(view.pos / 6);
    view.nodes.forEach((group, i) => opacity(group, .18 + .82 * clamp(view.pos * 1.4 + 1 - i)));
    view.arrows.forEach((arrow, i) => opacity(arrow, clamp(view.pos * 1.4 + 1 - i)));
    opacity(view.bypass, clamp(view.pos - 2));
    const d = view.data;
    view.formula.textContent = [
      `X：${d.second_question.rows}×${d.second_question.variables}，原 Excel 输入`,
      "Z：每列 (x−x̄)/s；标准化不改变国家行对应",
      "R：7×7 Pearson 阵，原 Excel 独立复算",
      "A：两主成分方向；不是原 psych 对象",
      "B：独立旋转载荷；与原报告打印值不同",
      "F：55×2；报告只打印前十与中国得分",
      "Rank：按第一成分升序；报告中中国第 13"
    ][step];
    view.bottom.textContent = step === 6
      ? "统计降维 ≠ 综合实力评价；KMO/Bartlett 只说明相关结构可分解，不证明评价目的"
      : "七阶段逐步传递：数据 → 结构 → 得分 → 排名；无节点独立跳转";
    opacity(view.bottom, t > .9 ? 1 : .75);
    const layer = { "original-excel": "原 Excel", independent: "独立复算",
      "independent-prototype-checked": "独立复算", "report-partial": "原报告部分打印" };
    view.readout.textContent = step === 6
      ? `第二题：${d.second_question.rows} 个国家/地区 × ${d.second_question.variables} 项 → ${d.second_question.components} 成分；原报告中国第 13。`
      : `当前节点：${d.flow[step][0]}（${d.flow[step][1]}）；来源：${layer[d.flow[step][3]]}。`;
    view.indicator.textContent = `${step + 1} / 7 · ${d.flow[step][2]}`;
    view.root.dataset.node = String(step);
  }, options);
}
export function renderS31(host, scene, context) {
  const view = create(host, scene, context, "同是 Varimax，PAF 的约化对角与 PCA 的完整对角不同");
  const blocks = [];
  [0, 1].forEach(k => {
    const x = 75 + k * 470, group = svg("g");
    group.append(txt(x + 180, 38, k ? "PCA · principal" : "PAF · fa(fm=\"pa\")",
      k ? "t003-green" : "t003-blue", 22));
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 5; j++) {
        const diagonal = i === j;
        const tile = rect(x + j * 66, 62 + i * 50, 60, 44,
          diagonal ? (k ? "t003-matrix-cell" : "t003-diagonal") : "t003-variable");
        const label = txt(x + j * 66 + 30, 90 + i * 50,
          diagonal ? (k ? "1" : "h²") : "r", "t003-white", 15);
        group.append(tile, label);
      }
    }
    group.append(txt(x + 155, 337, k ? "完整相关阵 R" : "约化相关阵 R − I + diag(h²)",
      k ? "t003-green" : "t003-blue", 18));
    view.chart.append(group);
    blocks.push(group);
  });
  const formulaA = txt(145, 383, "", "t003-blue", 21);
  const formulaB = txt(575, 383, "", "t003-green", 21);
  const note = txt(74, 442, "", "t003-gold", 18);
  view.chart.append(formulaA, formulaB, note);
  view.root.t003 = { ...view, blocks, formulaA, formulaB, note };
  updateS31(host, 0);
}
export function updateS31(host, step, options = {}) {
  const view = host.querySelector(".formal-s31")?.t003;
  if (!view) return;
  animate(view, step, () => {
    const t = clamp(view.pos);
    view.blocks.forEach((block, k) => opacity(block, clamp(view.pos * 2 - k + 2)));
    view.formulaA.textContent = step >= 1 ? "R* = R − Ψ ≈ LLᵀ；对角 h²" : "";
    view.formulaB.textContent = step >= 1 ? "R = VΛVᵀ；对角 1" : "";
    view.note.textContent = step === 0
      ? "两边形制相同、对角线含义不同：共同方差 vs 全部方差"
      : step === 1 ? "PAF 只解释公共方差；PCA 保留全方差，残差定义不同"
        : "第一题 10→3（PAF）；第二题 7→2（旋转 PCA）；两种残差不可混同";
    opacity(view.formulaA, clamp(view.pos));
    opacity(view.formulaB, clamp(view.pos));
    opacity(view.note, t);
    view.readout.textContent = ["PAF 对角为 h²，PCA 对角保持 1；都不是原始数值。",
      "PAF 的 ψ 是特殊方差；PCA 的未保留方差是另一概念。",
      "脚本可核：第一题 fa(pa) 取 3；第二题 principal 取 2；均 Varimax。"][step];
    view.indicator.textContent = `${step + 1} / 3 · ${["对角线含义", "模型与残差", "两题路径"][step]}`;
  }, options);
}
export function renderS32(host, scene, context) {
  const data = context.data, view = create(host, scene, context,
    "两题回顾：报告打印结果与独立复算分开");
  const cards = [];
  [0, 1].forEach(k => {
    const x = 32 + k * 478, group = svg("g");
    const q = k ? data.second_question : data.first_question;
    group.append(rect(x, 52, 458, 182, k ? "t003-goal" : "t003-variable"),
      txt(x + 24, 86, k ? "第二题 · PCA + Varimax" : "第一题 · PAF + Varimax",
        k ? "t003-green" : "t003-blue", 21),
      txt(x + 24, 137, k ? `${q.variables} → ${q.components}` : `${q.variables} → ${q.factors}`,
        k ? "t003-green" : "t003-blue", 44),
      txt(x + 24, 174, k ? `特征值占比 ${(100 * q.eigen_share_two).toFixed(2)}%（独立复算）`
        : `前三特征值占比 ${(100 * q.eigen_share_three).toFixed(2)}%（独立复算）`, "t003-white", 17),
      txt(x + 24, 203, k ? "KMO .838 · Bartlett p≈1.2e−114" : "PAF 贡献 51.46%（原报告）",
        "t003-muted", 16));
    view.chart.append(group);
    cards.push(group);
  });
  const layers = [0, 1, 2].map((i) => {
    const x = 32 + i * 315, group = svg("g");
    group.append(rect(x, 258, 292, 62, "t003-variable"),
      txt(x + 16, 285, ["计算 · 矩阵与旋转", "解释 · 载荷与命名", "应用 · 排名与局限"][i],
        "t003-white", 19),
      txt(x + 16, 308, ["脚本与独立复算", "报告载荷、命名仍需审慎", "中国 #13 原报告已核"][i],
        "t003-muted", 14));
    view.chart.append(group);
    return group;
  });
  const conclusion = txt(55, 382, "统计结构 ≠ 实际评价目标", "t003-gold", 33);
  const footnote = txt(55, 419, "理解数学结构，解释统计结果，再检验实际意义；GROUP 04 · Q&A", "t003-muted", 18);
  const boundary = txt(55, 452, "报告打印值与独立复算分开；完整得分系数尚未取得。", "t003-green", 17);
  view.chart.append(conclusion, footnote, boundary);
  view.root.t003 = { ...view, cards, layers, conclusion, footnote, boundary };
  updateS32(host, 0);
}
export function updateS32(host, step, options = {}) {
  const view = host.querySelector(".formal-s32")?.t003;
  if (!view) return;
  animate(view, step, () => {
    view.cards.forEach((card, i) => opacity(card, clamp(view.pos * 2 - i + 2)));
    view.layers.forEach((layer, i) => opacity(layer, clamp(view.pos * 1.5 - 1 - i * .5)));
    opacity(view.conclusion, clamp((view.pos - 1) * 2));
    opacity(view.footnote, clamp(view.pos - 2));
    opacity(view.boundary, clamp(view.pos - 2));
    view.readout.textContent = step === 0 ? "两条路径：10→3 的 PAF 与 7→2 的旋转 PCA；数字来源分层。"
      : step === 1 ? "解释层：报告打印值已核；F3 命名仍是探索性，独立 B 与报告不同。"
        : "终帧：统计结构帮助理解数据，但不等同于实际评价目标；实验无 S33。";
    view.indicator.textContent = `${step + 1} / 3 · ${["两条路径", "解释与应用边界", "最终结论"][step]}`;
  }, options);
}
export function disposeGroup09(host) {
  host.querySelector(".t003-group09")?.t003?.tween?.kill();
}
