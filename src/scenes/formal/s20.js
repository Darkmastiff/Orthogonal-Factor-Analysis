import { node, panel } from "../../templates/shared.js";
import { gaussianKde } from "../../engines/kde.js";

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
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const fixed = (value, digits = 2) => (Math.abs(value) < .0005 ? 0 : value).toFixed(digits);
const domains = [[10.5, 13.0], [-1.5, 1.5], [-3, 3]];
const domainStage = stage => stage < .5 ? 0 : stage < 1.5 ? 1 : 2;
const stageNames = [
  "原始数据：55 行 × 7 项",
  "中心化：每列减去均值",
  "标准化：再除以样本标准差",
  "核对：均值≈0，方差≈1"
];

export function renderS20(host, scene, context) {
  const root = node("div", "formal-scene formal-s20");
  const canvas = panel("primary visual-panel formal-canvas s20-canvas", "原始 → 中心化 → 标准化");
   const svg = svgNode("svg", { class: "formal-svg s20-svg", viewBox: "0 0 1000 360", role: "img",
     "aria-label": "原表 55 个 100 米观测值计算的高斯核经验密度曲线及样本散点；中心化平移、标准化缩放时密度按变量变换保持积分为一" });
   const grid = svgNode("g", { class: "s20-grid" });
   const band = svgNode("rect", { class: "s20-sd-band", y: 65, height: 246, rx: 12 });
   const densityFill = svgNode("path", { class: "s20-density-fill" });
   const densityLine = svgNode("path", { class: "s20-density-line" });
   const meanLine = svgNode("line", { class: "s20-mean-line", y1: 64, y2: 310 });
   const zeroLine = svgNode("line", { class: "s20-zero-line", y1: 64, y2: 310 });
   const axis = svgNode("line", { class: "s20-axis", x1: 90, y1: 324, x2: 910, y2: 324 });
   const ticks = svgNode("g", { class: "s20-ticks" });
   const dots = svgNode("g", { class: "s20-dots" });
   const meanLabel = svgNode("text", { class: "s20-mean-label", y: 54 });
   const bandLabel = svgNode("text", { class: "s20-band-label", y: 92 });
   const heading = svgNode("text", { class: "s20-heading", x: 90, y: 27 }, "100 m（秒）· 55 个观测");
   const densityCaption = svgNode("text", { class: "s20-density-caption", x: 910, y: 27, "text-anchor": "end" });
   const densityAxis = svgNode("text", { class: "s20-density-axis", x: 91, y: 111 }, "密度");
   const rugLabel = svgNode("text", { class: "s20-rug-label", x: 90, y: 308 }, "55 个样本");
   svg.append(grid, band, densityFill, densityLine, zeroLine, meanLine, axis, ticks, dots,
     meanLabel, bandLabel, heading, densityCaption, densityAxis, rugLabel);
  const table = node("div", "s20-table");
  const tableNote = node("div", "s20-table-note");
  canvas.append(svg, tableNote, table);
  const side = node("aside", "formal-side s20-side");
  side.append(node("div", "formal-source", "原表数据 · 独立标准化复算"));
  const metric = node("div", "s20-metrics");
  const metricMean = node("div", "s20-metric");
  const metricSd = node("div", "s20-metric");
  const metricZ = node("div", "s20-metric");
  const metricVar = node("div", "s20-metric");
  metric.append(metricMean, metricSd, metricZ, metricVar);
  const stageText = node("p", "s20-stage-text");
  side.append(metric, stageText, node("div", "formal-step-indicator"));
  root.append(canvas, side);
  host.append(root);

  const dotsByIndex = context.derived.distribution.map((point, index) => {
     const dot = svgNode("circle", { class: "s20-dot", r: 3.7 });
    dot.dataset.index = String(index);
    dots.append(dot);
    return { dot, point };
  });
  const tableRows = context.data.table_rows.map((row, rowIndex) => {
    const cells = [node("div", "s20-cell s20-country", context.data.table_countries[rowIndex])];
    for (let column = 0; column < row.length; column++) {
      cells.push(node("div", "s20-cell"));
    }
    tableRowsAppend(table, cells);
    return { cells, rowIndex };
  });
  const header = [node("div", "s20-cell s20-header", "国家 / 项目")];
  context.data.short_events.forEach(event => header.push(node("div", "s20-cell s20-header", event)));
  table.prepend(...header);

  root.s20 = {
     svg, heading, densityCaption, densityFill, densityLine, dotsByIndex, tableRows, meanLine, zeroLine, band, meanLabel, bandLabel, ticks,
     metricMean, metricSd, metricZ, metricVar, stageText, tableNote,
     kde: gaussianKde(context.derived.distribution.map(point => point.raw)),
     stagePos: 0, initialized: false, tween: null, step: 0, render: null
  };
  updateS20(host, context.derived, 0);
}

function tableRowsAppend(table, cells) {
  for (const cell of cells) table.append(cell);
}

export function updateS20(host, derived, step, options = {}) {
  const root = host.querySelector(".formal-s20");
  if (!root || !derived) return;
  const view = root.s20;
  view.tween?.kill();
  const stageChanged = view.initialized && step !== view.step;
  view.step = step;
  view.initialized = true;
  const target = Math.min(step, 2);
  const paint = () => {
    const stagePos = view.stagePos;
    const nearest = domainStage(stagePos);
    view.svg.dataset.stage = String(nearest);
    view.svg.dataset.step = String(step);
    const meanRaw = derived.distribution.reduce((sum, point) => sum + point.raw, 0) / derived.distribution.length;
    const sdRaw = Math.sqrt(derived.distribution.reduce((sum, point) => sum + (point.raw - meanRaw) ** 2, 0) / (derived.distribution.length - 1));
    const centeredMean = derived.distribution.reduce((sum, point) => sum + point.centered, 0) / derived.distribution.length;
    const zMean = derived.means[0], zVar = derived.variances[0];
    const lo = Math.floor(stagePos), hi = Math.ceil(stagePos), t = stagePos - lo;
    const interpolate = values => values[lo] + (values[hi] - values[lo]) * t;
     const [domainLo, domainHi] = [0, 1].map(index => interpolate(domains.map(domain => domain[index])));
     const mapNow = value => 90 + (value - domainLo) / (domainHi - domainLo) * 820;
     const scale = stagePos <= 1 ? 1 : 1 + (1 / sdRaw - 1) * (stagePos - 1);
     const shift = -meanRaw * Math.min(1, stagePos) * scale;
     const samples = Array.from({ length: 241 }, (_, index) => {
       const originalX = 10.5 + index * (13 - 10.5) / 240;
       const transformed = view.kde.transform(originalX, shift, scale);
       return [mapNow(transformed.x), 247 - 125 * transformed.density];
     });
     const curve = samples.map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
     view.densityLine.setAttribute("d", curve);
     view.densityFill.setAttribute("d", `${curve} L${samples.at(-1)[0].toFixed(2)},247 L${samples[0][0].toFixed(2)},247 Z`);
     view.densityCaption.textContent = stagePos <= 1.005
       ? `原表 55 值 · 高斯核 KDE · h=${fixed(view.kde.bandwidth, 3)} s`
       : stagePos < 1.995 ? `高斯核 KDE · 当前带宽 ${fixed(view.kde.bandwidth * scale, 3)}（过渡）`
         : `高斯核 KDE · z 带宽 ${fixed(view.kde.bandwidth * scale, 3)}`;
    const currentMean = interpolate([meanRaw, centeredMean, zMean]);
    const currentSd = stagePos <= 1 ? sdRaw : sdRaw + (Math.sqrt(zVar) - sdRaw) * (stagePos - 1);
    const [bandLeft, bandRight] = [currentMean - currentSd, currentMean + currentSd].map(mapNow);
    const inTransition = Math.abs(stagePos - Math.round(stagePos)) > .005;
    put(view.band, { x: bandLeft, width: Math.max(2, bandRight - bandLeft) });
    put(view.meanLine, { x1: mapNow(currentMean), x2: mapNow(currentMean) });
    put(view.zeroLine, { x1: mapNow(0), x2: mapNow(0) });
    view.zeroLine.style.opacity = domainLo <= 0 && domainHi >= 0 ? ".55" : "0";
    put(view.meanLabel, { x: clamp(mapNow(currentMean), 100, 890) });
    view.meanLabel.textContent = Math.abs(currentMean) < .005 ? "均值 = 0" : `均值 ${fixed(currentMean)}`;
    put(view.bandLabel, { x: bandLeft + 12 });
    view.bandLabel.textContent = stagePos < .995 ? "±1 个样本标准差"
      : stagePos < 1.005 ? `±s = ${fixed(sdRaw, 2)} s`
        : stagePos < 1.995 ? `±${fixed(currentSd, 2)}（过渡中）` : "±1 个标准差";
    view.heading.textContent = stagePos < 1.005 ? "100 m（秒）· 55 个观测"
      : stagePos < 1.995 ? "100 m · 标准化过渡中" : "100 m（z，无量纲）· 55 个观测";
    view.ticks.replaceChildren();
    for (let index = 0; index <= 4; index++) {
      const value = domainLo + (domainHi - domainLo) * index / 4;
      const x = mapNow(value);
      view.ticks.append(
         svgNode("line", { x1: x, y1: 322, x2: x, y2: 330, class: "s20-tick" }),
         svgNode("text", { x, y: 350, class: "s20-tick-label", "text-anchor": "middle" }, fixed(value, 1))
      );
    }
    view.dotsByIndex.forEach(({ dot, point }, index) => {
      const x = mapNow(interpolate([point.raw, point.centered, point.z]));
       const lane = 272 + (index % 4) * 6 + Math.sin(index * 1.7) * 2;
      put(dot, { cx: x, cy: lane });
    });
    view.tableRows.forEach(({ cells, rowIndex }) => {
      cells.slice(1).forEach((cell, column) => {
        const point = derived.rows[rowIndex][column];
        const value = interpolate([point.raw, point.centered, point.z]);
        cell.textContent = fixed(value, 2);
        cell.classList.toggle("positive", stagePos >= 1 && value > .0005);
        cell.classList.toggle("negative", stagePos >= 1 && value < -.0005);
        cell.classList.toggle("neutral", stagePos < 1);
      });
    });
    const rawValues = derived.distribution.map(point => point.raw);
    const rawMin = Math.min(...rawValues), rawMax = Math.max(...rawValues);
    const metricSets = [
      [["原始均值 μ", `${fixed(meanRaw, 3)} s`], ["原始样本标准差 s", `${fixed(sdRaw, 3)} s`],
        ["样本量 n", String(derived.distribution.length)], ["原始极差 max − min", `${fixed(rawMax - rawMin, 2)} s`]],
      [["中心化后均值", `${fixed(centeredMean, 3)} s`], ["中心化后标准差", `${fixed(sdRaw, 3)} s`],
        ["平移量 −μ", `${fixed(-meanRaw, 3)} s`], ["样本量 n", String(derived.distribution.length)]],
      [["标准化后均值", `${fixed(zMean, 3)}`], ["标准化后标准差", `${fixed(Math.sqrt(zVar), 3)}`],
        ["缩放因子 1/s", `${fixed(1 / sdRaw, 3)} /s`], ["标准化后方差", `${fixed(zVar, 3)}`]]
    ];
    const metrics = inTransition
      ? [["过渡中均值", `${fixed(currentMean, 3)}${stagePos < 1 ? " s" : ""}`],
        ["过渡中标准差", `${fixed(currentSd, 3)}${stagePos < 1 ? " s" : ""}`],
        ["当前变换", stagePos < 1 ? "逐项减去均值" : "逐项除以标准差"],
        ["进度", `${Math.round(t * 100)}%`]]
      : metricSets[nearest];
    [view.metricMean, view.metricSd, view.metricZ, view.metricVar].forEach((card, index) => {
      const [label, value] = metrics[index];
      card.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
    });
    view.stageText.textContent = inTransition
       ? "变换中：经验密度、样本点、横轴、均值与标准差带同步；密度按尺度倒数调整。"
      : step === 0 ? "原始数据保持原单位；分布中心在样本均值处。"
      : step === 1 ? "整体平移：每个观测减去所在列的均值，中心移到 0。"
        : step === 2 ? "再按列标准差缩放：离散程度变为 1，量纲被消除。"
          : "全 55 行核对：每列标准化后均值≈0、样本方差≈1。";
    view.tableNote.textContent = inTransition ? "前 5 行 · 变换中的临时数值；横轴与读数同步"
      : nearest === 0 ? "前 5 行 · 原始单位；均值与标准差按全部 55 行计算"
      : nearest === 1 ? "前 5 行 · 中心化值 x − μ；单位仍保留"
        : "前 5 行 · 标准化值 z；全部 55 行用于核对";
    root.querySelector(".formal-step-indicator").textContent = `${step + 1} / 4 · ${stageNames[step]}`;
    root.querySelector(".formal-canvas h2").textContent = `原始 → 中心化 → 标准化  /  ${stageNames[step]}`;
  };
  view.render = paint;
  if (stageChanged && options.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, {
      stagePos: target, duration: .95, ease: "power2.inOut", overwrite: true,
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); }
    });
  } else {
    view.stagePos = target;
    paint();
  }
}

export function disposeS20(host) {
  host.querySelector(".formal-s20")?.s20?.tween?.kill();
}
