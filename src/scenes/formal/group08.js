import { node, panel } from "../../templates/shared.js";
import { renderS28Comparison } from "./s28-comparison.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, content) => {
  const element = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, String(value));
  if (content !== undefined) element.textContent = content;
  return element;
};
const txt = (x, y, content, cls = "t003-white", size = 17) => {
  const el = svg("text", { x, y, class: cls }, content);
  el.style.fontSize = `${size}px`;
  return el;
};
const rect = (x, y, w, h, cls = "t003-psi-track") =>
  svg("rect", { x, y, width: w, height: h, rx: 5, class: cls });
const line = (x1, y1, x2, y2, cls = "t003-divider") =>
  svg("line", { x1, y1, x2, y2, class: cls });
const clamp = value => Math.max(0, Math.min(1, value));
const opacity = (el, value) => { el.style.opacity = String(clamp(value)); };
function create(host, scene, title) {
  const root = node("div", `formal-scene formal-${scene.id} t003-group08`);
  const canvas = panel("formal-canvas visual-panel", title);
  const chart = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": title });
  canvas.append(chart);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", scene.id === "s27"
    ? "原报告截图 · 前十与中国名次"
    : "原 Excel 比较 · 独立复算载荷"));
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
    view.tween = gsap.to(view, { pos: step, duration: .8, ease: "power2.inOut",
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); } });
  } else { view.pos = step; paint(); }
}
export function renderS25(host, scene, context) {
  const view = create(host, scene, "同一独立复算 B：RC1/RC2 双载荷、差值与 45° 几何参照");
  const data = context.data, bars = [], deltas = [], points = [];
  view.chart.append(txt(25, 34, "独立复算 B · 45° 只比较两列大小", "t003-title-small", 19));
  const ox = 735, oy = 374, scale = 180;
  view.chart.append(line(ox, oy, 960, oy), line(ox, oy, ox, 142),
    line(ox, oy, ox + 185, oy - 185, "t003-cutoff"),
    txt(866, 157, "RC2=RC1", "t003-gold", 17),
    txt(863, 414, "RC1", "t003-muted", 18), txt(690, 170, "RC2", "t003-muted", 18));
  data.B.forEach((row, i) => {
    const y = 79 + i * 46;
    view.chart.append(txt(25, y + 22, data.r_column_names[i], "t003-white", 17));
    const b1 = rect(160, y, 320 * row[0], 15, "t003-psi-fill");
    const b2 = rect(160, y + 18, 320 * row[1], 15, "t003-matrix-cell");
    const delta = txt(500, y + 25, `Δ=${(row[0] - row[1]).toFixed(3)}`,
      row[0] > row[1] ? "t003-green" : "t003-blue", 17);
    const dot = svg("circle", { cx: ox + scale * row[0], cy: oy - scale * row[1], r: 7,
      class: i < 3 ? "t003-dot-blue" : "t003-dot-green" });
    view.chart.append(b1, b2, delta, dot);
    bars.push([b1, b2]); deltas.push(delta); points.push(dot);
  });
  const label = txt(230, 458, "探索性命名：长跑相对优势与短跑相对优势", "t003-gold", 18);
  view.chart.append(label);
  view.root.t003 = { ...view, bars, deltas, points, label, data };
  updateS25(host, 0);
}
export function updateS25(host, step, options = {}) {
  const view = host.querySelector(".formal-s25")?.t003;
  if (!view) return;
  animate(view, step, () => {
    const t = clamp(view.pos), d = clamp(view.pos - 1);
    view.bars.forEach(([a, b], i) => {
      const row = view.data.B[i];
      a.setAttribute("width", String(320 * row[0]));
      b.setAttribute("width", String(320 * row[1] * t));
      opacity(b, t);
    });
    view.deltas.forEach(item => opacity(item, t));
    view.points.forEach(item => opacity(item, t));
    opacity(view.label, d);
    view.readout.textContent = step === 0 ? "第一列：各项目的相对载荷结构。"
      : step === 1 ? "45° 是两列大小的几何参照，不是显著性阈值。"
        : "命名描述相对结构；独立复算与报告载荷有差异。";
    view.indicator.textContent = `${step + 1} / 3 · ${["第一列与变量", "第二列及差值", "探索性命名"][step]}`;
  }, options);
}
export function renderS27(host, scene, context) {
  const view = create(host, scene, "原报告打印：升序前十与中国第 13 名");
  const data = context.data, entries = [];
  view.chart.append(txt(22, 28, "原报告第一成分得分（打印部分）",
    "t003-title-small", 18));
  data.report_verified_rank.forEach(([name, score, rank], i) => {
    const y = 42 + i * 33;
    const group = svg("g");
    const slot = txt(36, y + 22, `#${rank}`, i === 10 ? "t003-gold" : "t003-muted", 17);
    const label = txt(115, y + 22, name, "t003-white", 17);
    const track = rect(260, y + 4, 254, 24);
    const bar = rect(260, y + 4, Math.abs(score) * 185, 24, "t003-psi-fill");
    const number = txt(541, y + 22, score.toFixed(7), "t003-white", 16);
    group.append(slot, label, track, bar, number);
    view.chart.append(group);
    entries.push({ group, bar, i });
  });
  view.chart.append(txt(680, 54, "55 个位置（仅示意序位）", "t003-muted", 17));
  const dots = Array.from({ length: 55 }, (_, i) => {
    const col = i % 11, row = Math.floor(i / 11);
    const dot = svg("circle", { cx: 706 + col * 24, cy: 105 + row * 35, r: 5, class: "t003-dot-blue" });
    view.chart.append(dot);
    return dot;
  });
  const note = txt(705, 317, "", "t003-gold", 15);
  view.chart.append(note, txt(40, 457, "报告只打印前十与中国；第 11–12 名未列出", "t003-gold", 17));
  view.root.t003 = { ...view, entries, dots, note };
  updateS27(host, 0);
}
export function updateS27(host, step, options = {}) {
  const view = host.querySelector(".formal-s27")?.t003;
  if (!view) return;
  animate(view, step, () => {
    const china = clamp(view.pos), locate = clamp(view.pos - 1);
    view.entries.forEach(({ group, bar, i }) => {
      opacity(group, i < 10 ? 1 : china);
      bar.style.transformBox = "fill-box";
      bar.style.transformOrigin = "left center";
      bar.style.transform = `scaleX(${clamp(view.pos * 9 - i + 10)})`;
    });
    view.dots.forEach((dot, i) => {
      dot.classList.toggle("t003-rank-china", i === 12 && locate > .5);
      opacity(dot, i < 10 ? 1 : i === 12 ? locate : .22);
    });
    view.note.textContent = step === 2 ? "中国 #13 / 55（原报告打印）" : "报告未列第 11–12 名";
    view.readout.textContent = step === 0 ? "原报告打印前十名的第一成分得分。"
      : step === 1 ? "报告另外打印中国第 13 名；第 11–12 名未列出。"
        : "第一成分序位反映统计方向，不能直接视为综合实力。";
    view.indicator.textContent = `${step + 1} / 3 · ${["报告前十", "中国单列", "55 位中的位置"][step]}`;
  }, options);
}
export function renderS28(host, scene, context) {
  const view = create(host, scene, "原 Excel 七项时间：美国逐项短于 dprkorea（不是 korea）");
  const comparison = renderS28Comparison(view.chart, context.data);
  const diffs = context.data.events.map((_, i) => {
    const y = 86 + i * 42;
    const delta = context.data.countries.dprkorea.values[i] - context.data.countries.usa.values[i];
    const label = txt(790, y + 23, delta.toFixed(2), "t003-gold", 16);
    label.setAttribute("text-anchor", "middle");
    view.chart.append(label);
    return label;
  });
  const callout = Array.from(view.chart.querySelectorAll(".s29-callout, .s29-callout-title, .s29-callout-body"));
  view.root.t003 = { ...view, comparison, diffs, callout };
  updateS28(host, 0);
}
export function updateS28(host, step, options = {}) {
  const view = host.querySelector(".formal-s28")?.t003;
  if (!view) return;
  animate(view, step, () => {
    view.comparison.pairBars.forEach(({ group, usaBar }, i) => {
      const progress = clamp((view.pos + 1) * 3 - i);
      opacity(group, progress);
      opacity(view.diffs[i], progress);
      usaBar.style.transformBox = "fill-box";
      usaBar.style.transformOrigin = "left center";
      usaBar.style.transform = `scaleX(${progress})`;
    });
    view.callout.forEach(element => opacity(element, clamp(view.pos - 1)));
    view.readout.textContent = step === 0 ? "原 Excel 前三项：美国用时比朝鲜更短。"
      : step === 1 ? "七项差值均为正；“dprkorea”与“korea”是不同数据行。"
        : "七项逐项支配与报告成分名次不同：得分系数的方向值得追问。";
    view.indicator.textContent = `${step + 1} / 3 · ${["前三项", "七项差额与比值", "帕累托支配"][step]}`;
  }, options);
}
export function disposeGroup08(host) {
  host.querySelector(".t003-group08")?.t003?.tween?.kill();
}
