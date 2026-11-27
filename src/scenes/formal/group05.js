import { node, panel, parameterPanel } from "../../templates/shared.js";

const NS = "http://www.w3.org/2000/svg";
const svg = (tag, attrs = {}, content) => {
  const item = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, String(value));
  if (content !== undefined) item.textContent = content;
  return item;
};
const txt = (x, y, content, className = "t003-white", size = 18) => {
  const item = svg("text", { x, y, class: className }, content);
  item.style.fontSize = `${size}px`;
  return item;
};
const rect = (x, y, width, height, className = "t003-matrix-cell") =>
  svg("rect", { x, y, width, height, rx: 4, class: className });
const show = (element, amount) => { element.style.opacity = String(Math.max(0, Math.min(1, amount))); };
const clamp = value => Math.max(0, Math.min(1, value));
function base(host, scene, context, heading) {
  const root = node("div", `formal-scene formal-${scene.id} t003-group05`);
  const canvas = panel("formal-canvas visual-panel", heading);
  const chart = svg("svg", { class: "formal-svg t003-svg", viewBox: "0 0 1000 470",
    role: "img", "aria-label": heading });
  canvas.append(chart);
  const aside = node("aside", "formal-side");
  aside.append(node("div", "formal-source", "原 Excel 55×7 / 独立复算 · 模拟另列"));
  const parameter = scene.parameter ? parameterPanel(scene, context.state, context.onParameter, context.onReset) : null;
  if (parameter) aside.append(parameter);
  const readout = node("p", "t003-readout"), indicator = node("div", "formal-step-indicator");
  aside.append(readout, indicator);
  root.append(canvas, aside);
  host.append(root);
  return { root, chart, parameter, readout, indicator, pos: 0, tween: null };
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
// Reuse the established two-layer code visual vocabulary without modifying accepted S04.
export function renderS15(host, scene, context) {
  const root = node("div", "formal-scene formal-s15");
  const stage = node("section", "s04-stage");
  const head = node("div", "s04-code-head");
  head.append(node("div", "s04-file", "实验报告4.R · 第 26–64 行"),
    node("div", "s04-legend", "技术块持续高亮 · 源行二级高亮"));
  const scroller = node("div", "s04-code-scroll");
  const lines = context.data.script.split("\n");
  const blocks = scene.blocks.map((block, index) => {
    const wrapper = node("div", "s04-code-block");
    wrapper.dataset.block = String(index);
    wrapper.append(node("div", "s04-block-label", `${block.name} · ${block.start}–${block.end} 行`));
    const body = node("div", "s04-block-lines");
    for (let number = block.start; number <= block.end; number++) {
      const row = node("div", "s04-line");
      row.dataset.line = String(number);
      const code = document.createElement("code");
      code.className = "hljs language-r";
      code.innerHTML = hljs.highlight(lines[number - context.data.script_start_line] || " ", { language: "r" }).value;
      row.append(node("span", "s04-line-number", String(number).padStart(2, "0")), code);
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
  side.append(node("div", "formal-source", "原脚本 26–64 行 · 公开版路径脱敏 · 含空行"));
  const title = node("div", "s04-step-title");
  const technical = node("p", "s04-explain-text"), math = node("p", "s04-explain-text");
  const technicalCard = node("div", "s04-explain-card");
  technicalCard.append(node("span", "s04-explain-label", "技术作用"), technical);
  const mathCard = node("div", "s04-explain-card math");
  mathCard.append(node("span", "s04-explain-label", "数学作用"), math);
  side.append(title, technicalCard, mathCard,
    node("div", "s04-code-meta", "源行号 26–64 · 注释与空行均保留"),
    node("div", "formal-step-indicator"));
  root.append(stage, side);
  host.append(root);
  root.t003 = { blocks, scroller, caption, title, technical, math, step: -1 };
  updateS15(host, scene, 0);
}
export function updateS15(host, scene, step) {
  const root = host.querySelector(".formal-s15");
  if (!root) return;
  const view = root.t003, entry = scene.code_steps[step];
  const changed = view.step !== step;
  view.step = step;
  view.blocks.forEach((block, i) => block.classList.toggle("active-block", i === entry.block));
  root.querySelectorAll(".s04-line").forEach(row => {
    const number = Number(row.dataset.line);
    row.classList.toggle("current", number >= entry.lines[0] && number <= entry.lines[1]);
  });
  view.title.textContent = entry.title;
  view.technical.textContent = entry.technical;
  view.math.textContent = entry.math;
  view.caption.textContent = `${step + 1} / ${scene.code_steps.length} · ${entry.title}`;
  root.querySelector(".formal-step-indicator").textContent = view.caption.textContent;
  root.dataset.step = String(step);
  root.dataset.lines = entry.lines.join("-");
  if (changed) {
    const row = root.querySelector(`.s04-line[data-line="${entry.lines[0]}"]`);
    if (row) view.scroller.scrollTo({
      top: Math.max(0, row.getBoundingClientRect().top -
        view.scroller.getBoundingClientRect().top + view.scroller.scrollTop - 45),
      behavior: "auto"
    });
  }
}
export function renderS16(host, scene, context) {
  const view = base(host, scene, context, "原 Excel 55×7：前四行 → 列标准化 → 7×7 相关矩阵");
  const data = context.data, headers = data.r_column_names;
  const table = svg("g");
  table.append(txt(35, 34, "Sheet1!A2:H5 · 仅展示前四行（原件总计 55 行）", "t003-title-small", 20));
  headers.forEach((name, j) => table.append(txt(175 + j * 112, 88, name, "t003-blue", 17)));
  const items = [];
  data.original_rows.slice(0, 4).forEach((row, i) => {
    table.append(txt(25, 136 + i * 70, data.country_names[i], "t003-white", 18));
    row.forEach((value, j) => {
      const label = txt(175 + j * 112, 136 + i * 70, value.toFixed(2), "t003-white", 19);
      table.append(label);
      items.push({ label, i, j });
    });
  });
  table.append(txt(96, 447, "每列减均值并除以样本标准差；只用这 55 行计算成对相关", "t003-muted", 19));
  const means = headers.map((_, j) => data.original_rows.reduce((sum, row) => sum + row[j], 0) / 55);
  const sds = headers.map((_, j) => Math.sqrt(data.original_rows.reduce((sum, row) =>
    sum + (row[j] - means[j]) ** 2, 0) / 54));
  const matrix = svg("g");
  matrix.append(txt(185, 34, "独立复算相关矩阵 R = cor(X) · 7×7", "t003-title-small", 21));
  const cells = [];
  headers.forEach((name, i) => {
    matrix.append(txt(162 + i * 104, 74, name, "t003-muted", 16),
      txt(30, 106 + i * 49, name, "t003-muted", 16));
    headers.forEach((_, j) => {
      const x = 144 + j * 104, y = 78 + i * 49;
      const tile = rect(x, y, 94, 42);
      const label = txt(x + 13, y + 28, data.independent_correlation[i][j].toFixed(3),
        "t003-white", 17);
      tile.style.fillOpacity = String(.2 + .7 * Math.abs(data.independent_correlation[i][j]));
      matrix.append(tile, label);
      cells.push({ tile, label, i, j });
    });
  });
  matrix.append(txt(180, 454, "未添加国家搜索；保留原 Excel 列顺序与全部 49 个相关格", "t003-gold", 18));
  view.chart.append(table, matrix);
  view.root.t003 = { ...view, table, matrix, items, cells, means, sds, data };
  updateS16(host, 0);
}
export function updateS16(host, step, options = {}) {
  const view = host.querySelector(".formal-s16")?.t003;
  if (!view) return;
  animate(view, step, () => {
    const t = clamp(view.pos), reveal = clamp(view.pos - 1);
    show(view.table, 1 - reveal);
    show(view.matrix, reveal);
    view.items.forEach(({ label, i, j }) => {
      const original = view.data.original_rows[i][j];
      const normalized = (original - view.means[j]) / view.sds[j];
      label.textContent = step === 0 ? original.toFixed(2)
        : (original + t * (normalized - original)).toFixed(2);
    });
    view.cells.forEach(({ tile, label }, i) => {
      const progress = clamp(reveal * 49 - i);
      show(tile, progress);
      show(label, progress);
    });
    view.readout.textContent = step === 0 ? "55×7 原 Excel；只显示前四行，未改变源数据。"
      : step === 1 ? `均值与样本 SD 由 55 行计算：m100 均值 ${view.means[0].toFixed(3)}、SD ${view.sds[0].toFixed(3)}。`
        : "7×7 独立复算相关矩阵；Pearson r 不随各列正向单位缩放改变。";
    view.indicator.textContent = `${step + 1} / 3 · ${["原表前四行", "列中心化与尺度", "相关阵 49 格"][step]}`;
  }, options);
}
export function renderS17(host, scene, context) {
  const view = base(host, scene, context, "教学三变量偏相关推导 + 原 Excel 55×7 KMO 独立复算");
  view.chart.append(txt(25, 38, "教学模拟：三变量等相关矩阵 · 非原 Excel", "t003-title-small", 20));
  const connecting = [], values = [];
  [[130, 100], [390, 100], [260, 290]].forEach(([x, y], i) =>
    view.chart.append(rect(x - 39, y - 27, 78, 54, "t003-variable"),
      txt(x - 13, y + 8, `X${i + 1}`, "t003-white", 22)));
  [[130, 100, 390, 100], [130, 100, 260, 290], [390, 100, 260, 290]]
    .forEach(([x1, y1, x2, y2], i) => {
      const edge = svg("line", { x1, y1, x2, y2, class: "t003-axis-blue" });
      const label = txt((x1 + x2) / 2, (y1 + y2) / 2, "", "t003-gold", 18);
      view.chart.prepend(edge);
      view.chart.append(label);
      connecting.push(edge);
      values.push(label);
    });
  const partial = txt(55, 365, "", "t003-green", 22);
  const simulated = txt(55, 409, "", "t003-gold", 23);
  const separator = svg("line", { x1: 525, x2: 525, y1: 30, y2: 440, class: "t003-divider" });
  const real = svg("g");
  real.append(txt(566, 42, "原 Excel 55×7 · 独立复算", "t003-title-small", 20),
    txt(566, 128, "∑ rᵢⱼ²", "t003-blue", 27),
    txt(566, 179, `= ${context.data.independent_sum_r2.toFixed(6)}`, "t003-white", 22),
    txt(566, 230, "∑ qᵢⱼ²", "t003-green", 27),
    txt(566, 279, `= ${context.data.independent_sum_q2.toFixed(6)}`, "t003-white", 22),
    txt(566, 354, `KMO = ${context.data.independent_kmo.toFixed(6)}`, "t003-gold", 27),
    txt(566, 404, "原 R 输出与报告仍待核", "t003-muted", 18));
  view.chart.append(partial, simulated, separator, real);
  view.root.t003 = { ...view, connecting, values, partial, simulated, real };
  updateS17(host, context.derived, 0);
}
export function updateS17(host, derived, step, options = {}) {
  const view = host.querySelector(".formal-s17")?.t003;
  if (!view || !derived) return;
  animate(view, step, () => {
    const correlation = clamp(view.pos), partial = clamp(view.pos - 1), square = clamp(view.pos - 2);
    view.connecting.forEach(line => {
      line.style.strokeWidth = String(2 + 6 * derived.teaching_t * correlation);
      show(line, correlation);
    });
    view.values.forEach(label => {
      label.textContent = `r=${derived.teaching_t.toFixed(2)}`;
      show(label, correlation);
    });
    view.partial.textContent = `控制第三变量：q = t/(1+t) = ${derived.partial.toFixed(3)}`;
    view.simulated.textContent = derived.kmo === null ? "t=0：分子分母均为 0，KMO 未定义"
      : `教学 KMO = ${derived.kmo.toFixed(4)}`;
    show(view.partial, partial);
    show(view.simulated, square);
    show(view.real, clamp(view.pos - 3));
    view.readout.textContent = step === 4
      ? `原 Excel 独立复算 KMO=${derived.real.toFixed(6)}；原 R 与报告待核。`
      : `三变量教学 t=${derived.teaching_t.toFixed(2)}：${derived.kmo === null ? "KMO 未定义" : `KMO=${derived.kmo.toFixed(4)}`}；与原 Excel 分区。`;
    view.indicator.textContent = `${step + 1} / 5 · ${["相关网络", "控制变量与偏相关", "两组平方和", "模拟 KMO", "原 Excel 复算"][step]}`;
    view.parameter.hidden = step === 4;
  }, options);
}
export function disposeGroup05(host) {
  host.querySelector(".t003-group05")?.t003?.tween?.kill();
}
