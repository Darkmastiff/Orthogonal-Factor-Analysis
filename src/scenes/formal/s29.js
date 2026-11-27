import { node, panel, parameterPanel } from "../../templates/shared.js";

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
const fixed = (value, digits = 3) => (Math.abs(value) < .0005 ? 0 : value).toFixed(digits);
const stageNames = [
  "问题承接：负权重会改变评价方向吗？",
  "负权重机制：R⁻¹B 可产生负得分系数",
  "单调性：非负归一权重下美国仍更低",
   "边界：报告名次已核，原权重未打印"
];
const bracket = (x, y, width, height) =>
  `M${x + 12},${y} H${x} V${y + height} H${x + 12} M${x + width - 12},${y} H${x + width} V${y + height} H${x + width - 12}`;

function matrixCard(svg, { x, y, width, height, label, rows, columns, values, negative = [] }) {
  const group = svgNode("g", { class: "s29-matrix-card" });
  group.append(
    svgNode("text", { x: x + width / 2, y: y - 14, class: "s29-matrix-label", "text-anchor": "middle" }, label),
    svgNode("path", { d: bracket(x, y, width, height), class: "s29-bracket" })
  );
  const cellWidth = width / columns, cellHeight = height / rows;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column;
      const value = values[index];
      if (value === undefined) continue;
      group.append(svgNode("text", {
        x: x + cellWidth * (column + .5), y: y + cellHeight * (row + .64),
        class: `s29-matrix-value${negative.includes(index) ? " negative" : ""}`,
        "text-anchor": "middle"
      }, value));
    }
  }
  svg.append(group);
  return group;
}

export function renderS29(host, scene, context) {
  const root = node("div", "formal-scene formal-s29");
   const canvas = panel("primary visual-panel formal-canvas s29-canvas", "负权重 → R⁻¹B 机制 → 非负权重模型");
  const svg = svgNode("svg", { class: "formal-svg s29-svg", viewBox: "0 0 1000 500", role: "img",
     "aria-label": "负权重单调性教学示例、R 逆矩阵求得得分系数、非负权重评价模型与结论边界" });
  const stage0 = svgNode("g", { class: "s29-stage s29-stage-0" });
  const stage1 = svgNode("g", { class: "s29-stage s29-stage-1" });
  const stage2 = svgNode("g", { class: "s29-stage s29-stage-2" });
  const stage3 = svgNode("g", { class: "s29-stage s29-stage-3" });
  svg.append(stage0, stage1, stage2, stage3);

   // Stage 0: bridge from S28 without duplicating its seven-event evidence.
   stage0.append(
     svgNode("text", { x: 40, y: 34, class: "s29-title" }, "从逐项成绩比较，转向评价机制"),
      svgNode("text", { x: 960, y: 34, class: "s29-note", "text-anchor": "end" }, "承接 S28 的原表与报告排名"),
     svgNode("text", { x: 90, y: 112, class: "s29-bridge-title" }, "S28 提出的问题：成绩与综合评价能否出现方向冲突？"),
     svgNode("text", { x: 90, y: 170, class: "s29-bridge-formula" }, "f = w · z"),
     svgNode("text", { x: 90, y: 212, class: "s29-bridge-explain" }, "z 是单项标准化观测；w 是教学可调系数。"),
     svgNode("line", { x1: 180, y1: 363, x2: 850, y2: 363, class: "s29-axis" }),
     svgNode("line", { x1: 500, y1: 258, x2: 500, y2: 420, class: "s29-axis" }),
     svgNode("text", { x: 850, y: 403, class: "s29-axis-label", "text-anchor": "end" }, "z（用时越短，z 越小）"),
     svgNode("text", { x: 516, y: 268, class: "s29-axis-label" }, "f"),
     svgNode("text", { x: 90, y: 465, class: "s29-bridge-explain" }, "改变 w 的符号，观察斜率及两点得分方向；这不是原实验权重。")
   );
   const bridgeLine = svgNode("line", { class: "s29-neg-line" });
   const bridgeA = svgNode("circle", { r: 7, class: "s29-point usa" });
   const bridgeB = svgNode("circle", { r: 7, class: "s29-point dprk" });
   const bridgeRead = svgNode("text", { x: 500, y: 435, class: "s29-neg-read", "text-anchor": "middle" });
   stage0.append(bridgeLine, bridgeA, bridgeB, bridgeRead);

  // Stage 1: R^-1 B mechanism and sign reversal.
  stage1.append(
    svgNode("text", { x: 40, y: 34, class: "s29-title" }, "教学示例：正载荷也能产生负得分系数"),
    svgNode("text", { x: 960, y: 34, class: "s29-note", "text-anchor": "end" }, "R⁻¹B 教学例；点 A/B 为任意取值，不是原 fa$weights")
  );
  matrixCard(stage1, { x: 54, y: 92, width: 150, height: 104, label: "R（示例相关阵）", rows: 2, columns: 2, values: ["1.000", "0.800", "0.800", "1.000"] });
  matrixCard(stage1, { x: 250, y: 92, width: 198, height: 104, label: "R⁻¹", rows: 2, columns: 2, values: ["2.778", "−2.222", "−2.222", "2.778"] });
  matrixCard(stage1, { x: 496, y: 92, width: 96, height: 104, label: "B", rows: 2, columns: 1, values: ["0.900", "0.600"] });
  matrixCard(stage1, { x: 640, y: 92, width: 198, height: 104, label: "W = R⁻¹B", rows: 2, columns: 1, values: ["1.167", "−0.333"], negative: [1] });
  stage1.append(
    svgNode("text", { x: 227, y: 150, class: "s29-operator", "text-anchor": "middle" }, "→"),
    svgNode("text", { x: 464, y: 150, class: "s29-operator", "text-anchor": "middle" }, "×"),
    svgNode("text", { x: 608, y: 150, class: "s29-operator", "text-anchor": "middle" }, "="),
    svgNode("text", { x: 54, y: 220, class: "s29-matrix-note" }, "R⁻¹ 的负非对角元，把正载荷 B 转成含负号的 W。"),
    svgNode("text", { x: 54, y: 248, class: "s29-chart-title" }, "得分方向：f = w · z"),
    svgNode("line", { x1: 100, y1: 390, x2: 930, y2: 390, class: "s29-axis" }),
    svgNode("line", { x1: 500, y1: 270, x2: 500, y2: 450, class: "s29-axis" }),
    svgNode("text", { x: 930, y: 416, class: "s29-axis-label", "text-anchor": "end" }, "z"),
    svgNode("text", { x: 514, y: 278, class: "s29-axis-label" }, "f")
  );
  const negLine = svgNode("line", { class: "s29-neg-line" });
  const negA = svgNode("circle", { r: 7, class: "s29-point usa" });
  const negB = svgNode("circle", { r: 7, class: "s29-point dprk" });
  const negALabel = svgNode("text", { class: "s29-point-label", "text-anchor": "middle" });
  const negBLabel = svgNode("text", { class: "s29-point-label", "text-anchor": "middle" });
  const negRead = svgNode("text", { x: 500, y: 478, class: "s29-neg-read", "text-anchor": "middle" });
  stage1.append(negLine, negA, negB, negALabel, negBLabel, negRead);

  // Stage 2: nonnegative simplex model and monotonicity.
  stage2.append(
    svgNode("text", { x: 40, y: 34, class: "s29-title" }, "非负归一权重：任意份额下美国模型得分仍更低"),
    svgNode("text", { x: 960, y: 34, class: "s29-note", "text-anchor": "end" }, "研究延伸模型（独立复算），不替换原排名")
  );
  const scoreA = svgNode("rect", { x: 180, y: 92, width: 0, height: 38, rx: 10, class: "s29-score-usa" });
  const scoreB = svgNode("rect", { x: 180, y: 158, width: 0, height: 38, rx: 10, class: "s29-score-dprk" });
  const scoreAText = svgNode("text", { x: 850, y: 117, class: "s29-score-value usa" });
  const scoreBText = svgNode("text", { x: 850, y: 183, class: "s29-score-value dprk" });
  stage2.append(
    svgNode("text", { x: 36, y: 117, class: "s29-event" }, "美国"),
    svgNode("text", { x: 36, y: 183, class: "s29-event" }, "朝鲜"),
    svgNode("rect", { x: 180, y: 92, width: 680, height: 38, rx: 10, class: "s29-score-track" }),
    svgNode("rect", { x: 180, y: 158, width: 680, height: 38, rx: 10, class: "s29-score-track" }),
    scoreA, scoreB, scoreAText, scoreBText
  );
  const weightSegments = context.data.events.map((_, index) => {
    const segment = svgNode("rect", { y: 238, height: 28, rx: 6, class: index < 3 ? "s29-weight-sprint" : "s29-weight-endurance" });
    stage2.append(segment);
    return segment;
  });
  const weightSprintLabel = svgNode("text", { x: 180, y: 296, class: "s29-weight-label sprint" }, "ωs");
  const weightEnduranceLabel = svgNode("text", { x: 500, y: 296, class: "s29-weight-label endurance" }, "1 − ωs");
  stage2.append(
    svgNode("text", { x: 180, y: 232, class: "s29-chart-title" }, "权重单纯形：短跑 3 项 + 耐力 4 项，组内等权"),
    weightSprintLabel,
    weightEnduranceLabel,
    svgNode("text", { x: 180, y: 334, class: "s29-chart-title" }, "得分差 ΔS = S美国 − S朝鲜（跨全部份额）"),
    svgNode("rect", { x: 120, y: 382, width: 810, height: 66, class: "s29-negative-region" }),
    svgNode("line", { x1: 120, y1: 448, x2: 930, y2: 448, class: "s29-axis" }),
    svgNode("line", { x1: 120, y1: 360, x2: 120, y2: 448, class: "s29-axis" }),
    svgNode("line", { x1: 120, y1: 382, x2: 930, y2: 382, class: "s29-zero-line" }),
    svgNode("text", { x: 104, y: 386, class: "s29-axis-label", "text-anchor": "end" }, "0"),
    svgNode("text", { x: 104, y: 432, class: "s29-axis-label", "text-anchor": "end" }, "−0.1"),
    svgNode("text", { x: 930, y: 470, class: "s29-axis-label", "text-anchor": "end" }, "ωs"),
    svgNode("text", { x: 96, y: 366, class: "s29-axis-label", "text-anchor": "middle" }, "ΔS")
  );
  const diffPath = svgNode("path", { class: "s29-diff-path" });
  const diffMarker = svgNode("line", { y1: 360, y2: 448, class: "s29-diff-marker" });
  const diffDot = svgNode("circle", { r: 7, class: "s29-diff-dot" });
  const diffLabel = svgNode("text", { x: 500, y: 492, class: "s29-diff-label", "text-anchor": "middle" });
  stage2.append(diffPath, diffMarker, diffDot, diffLabel,
    svgNode("text", { x: 920, y: 414, class: "s29-diff-note", "text-anchor": "end" }, "全部份额 ΔS < 0"));

  // Stage 3: boundary cards.
  stage3.append(
    svgNode("text", { x: 40, y: 34, class: "s29-title" }, "结论边界：可以说明机制，不能冒充已证明原因"),
     svgNode("text", { x: 960, y: 34, class: "s29-note", "text-anchor": "end" }, "报告名次已核；原 fa$weights 未打印")
  );
  const cards = [
     { x: 40, title: "原表与报告", body: ["七项用时已核", "朝鲜 #1 原报告已核"], tone: "original" },
    { x: 360, title: "教学模拟", body: ["R⁻¹B 可产生负权重", "不是原 fa$weights"], tone: "simulation" },
    { x: 680, title: "研究延伸", body: ["非负归一模型保持逐项优势", "不替换原实验排名"], tone: "extended" }
  ];
  cards.forEach(card => {
    stage3.append(
      svgNode("rect", { x: card.x, y: 96, width: 280, height: 180, rx: 20, class: `s29-card ${card.tone}` }),
      svgNode("text", { x: card.x + 24, y: 136, class: "s29-card-title" }, card.title),
      svgNode("text", { x: card.x + 24, y: 184, class: "s29-card-body" }, card.body[0]),
      svgNode("text", { x: card.x + 24, y: 216, class: "s29-card-body" }, card.body[1])
    );
  });
  stage3.append(
    svgNode("rect", { x: 40, y: 320, width: 920, height: 110, rx: 20, class: "s29-boundary" }),
    svgNode("text", { x: 64, y: 360, class: "s29-boundary-title" }, "因此本页只能说："),
    svgNode("text", { x: 64, y: 396, class: "s29-boundary-body" }, "负权重机制可以反转评价方向；非负权重模型可以保持逐项优势。"),
     svgNode("text", { x: 64, y: 420, class: "s29-boundary-body" }, "报告名次可核，但缺少真实 fa$weights，不能断言具体得分机制。")
  );

  canvas.append(svg);
  const side = node("aside", "formal-side s29-side");
   side.append(node("div", "formal-source", "原表参照 + 教学模拟 + 研究延伸"));
  side.append(node("div", "formal-step-indicator"));
  const parameter = parameterPanel(scene, context.state, context.onParameter, context.onReset);
  parameter.querySelector("h2").textContent = "教学参数";
  side.append(parameter);
  const readout = node("div", "s29-readout");
   side.append(readout, node("div", "s29-boundary-note", "报告打印前十与中国名次已核；原 fa$weights 未打印。"));
  root.append(canvas, side);
  host.append(root);

  root.s29 = {
     svg, stage0, stage1, stage2, stage3, bridgeLine, bridgeA, bridgeB, bridgeRead,
     negLine, negA, negB, negALabel, negBLabel, negRead,
    scoreA, scoreB, scoreAText, scoreBText, weightSegments, weightSprintLabel, weightEnduranceLabel,
    diffPath, diffMarker, diffDot, diffLabel,
    parameter, readout, stage: -1, reveal: 1, tween: null
  };
  updateS29(host, context.derived, 0);
}

export function updateS29(host, derived, step, options = {}) {
  const root = host.querySelector(".formal-s29");
  if (!root || !derived) return;
  const view = root.s29;
  view.tween?.kill();
  const changed = step !== view.stage;
  view.stage = step;
  const targetReveal = 1;
  const paint = () => {
    const reveal = view.reveal;
    [view.stage0, view.stage1, view.stage2, view.stage3].forEach((group, index) => {
      group.classList.toggle("active", index === step);
    });
    view.stage0.style.opacity = step === 0 ? "1" : "0";
    view.stage1.style.opacity = step === 1 ? "1" : "0";
    view.stage2.style.opacity = step === 2 ? "1" : "0";
    view.stage3.style.opacity = step === 3 ? "1" : "0";
    // Stage 1 line f = w z.
    const zA = derived.z?.[0] ?? -.8;
    const zB = derived.z?.[1] ?? .9;
    const scaleX = 210, scaleY = 82;
    const xA = 500 + zA * scaleX, xB = 500 + zB * scaleX;
    const fA = derived.w * zA, fB = derived.w * zB;
     const yA = 390 - fA * scaleY, yB = 390 - fB * scaleY;
     put(view.bridgeLine, { x1: xA, y1: 363 - fA * scaleY, x2: xB, y2: 363 - fB * scaleY });
     put(view.bridgeA, { cx: xA, cy: 363 - fA * scaleY });
     put(view.bridgeB, { cx: xB, cy: 363 - fB * scaleY });
     view.bridgeRead.textContent = derived.w < 0 ? `w=${fixed(derived.w, 2)} < 0：用时越短，f 反而越高`
       : derived.w > 0 ? `w=${fixed(derived.w, 2)} > 0：用时越短，f 越低`
         : "w=0：两点得分相同，不区分用时";
    put(view.negLine, { x1: xA, y1: yA, x2: xB, y2: yB });
    put(view.negA, { cx: xA, cy: yA });
    put(view.negB, { cx: xB, cy: yB });
    put(view.negALabel, { x: xA, y: yA - 14 });
    put(view.negBLabel, { x: xB, y: yB - 14 });
    view.negALabel.textContent = `示例点 A z=${fixed(zA, 2)} → f=${fixed(fA, 2)}`;
    view.negBLabel.textContent = `示例点 B z=${fixed(zB, 2)} → f=${fixed(fB, 2)}`;
    view.negRead.textContent = derived.w < 0
      ? "w < 0：较低时间 z 得到较高 f；若按 f 升序排名，方向被反转。"
      : derived.w > 0
        ? "w > 0：较低时间 z 得到较低 f；方向与“用时越短越好”一致。"
        : "w = 0：两点 f 均为 0，不能凭此系数区分用时优劣。";
    // Stage 2 scores and weights.
    const maxScore = Math.max(derived.usaScore, derived.dprkScore) * 1.05;
    const widthA = 680 * derived.usaScore / maxScore, widthB = 680 * derived.dprkScore / maxScore;
    const scoreReveal = step === 2 ? reveal : 1;
    view.scoreA.setAttribute("width", String(widthA * scoreReveal));
    view.scoreB.setAttribute("width", String(widthB * scoreReveal));
    view.scoreAText.textContent = `S = ${fixed(derived.usaScore, 4)}`;
    view.scoreBText.textContent = `S = ${fixed(derived.dprkScore, 4)}`;
    view.scoreAText.setAttribute("x", String(180 + widthA * scoreReveal + 14));
    view.scoreBText.setAttribute("x", String(180 + widthB * scoreReveal + 14));
    let cursor = 180;
    const totalWidth = 680;
    derived.weights.forEach((weight, index) => {
      const segment = view.weightSegments[index];
      const width = totalWidth * weight;
      put(segment, { x: cursor, width: Math.max(0, width * (step === 2 ? reveal : 1)) });
      cursor += width;
    });
    put(view.weightSprintLabel, { x: 180 + totalWidth * derived.share / 2 });
    put(view.weightEnduranceLabel, { x: 180 + totalWidth * derived.share + totalWidth * (1 - derived.share) / 2 });
    const diffY = value => 448 - (value + .15) / .2 * 88;
    const points = derived.differences.map((value, index) => {
      const x = 120 + index / (derived.differences.length - 1) * 810;
      return { x, y: diffY(value), value };
    });
    const d = points.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ");
    view.diffPath.setAttribute("d", d);
    view.diffPath.style.opacity = step === 2 ? String(reveal) : "0";
    const markerX = 120 + derived.share * 810;
    put(view.diffMarker, { x1: markerX, x2: markerX });
    const markerValue = derived.scoreDifference;
    put(view.diffDot, { cx: markerX, cy: diffY(markerValue) });
    view.diffMarker.style.opacity = step === 2 ? "1" : "0";
    view.diffDot.style.opacity = step === 2 ? "1" : "0";
    view.diffLabel.textContent = `当前 ΔS = ${fixed(markerValue, 4)} < 0：美国模型得分更低`;
     view.readout.textContent = step === 0
       ? `承接 S28 的逐项比较；教学 w=${fixed(derived.w, 2)}，${derived.w < 0 ? "负权重可能反转排序方向" : derived.w > 0 ? "正权重保持排序方向" : "零权重不区分观测"}。不代表原 fa$weights。`
      : step === 1
        ? `教学 w=${fixed(derived.w, 2)} → 示例点 A f=${fixed(fA, 2)}，示例点 B f=${fixed(fB, 2)}；${derived.w < 0 ? "负权重使评价方向反转" : derived.w > 0 ? "正权重保持评价方向" : "零权重不区分两点"}。示例点不对应原表国家得分。`
        : step === 2
          ? `研究延伸模型：短跑份额 ${Math.round(derived.share * 100)}% → 美国 S=${fixed(derived.usaScore, 4)}，朝鲜 S=${fixed(derived.dprkScore, 4)}；ΔS=${fixed(derived.scoreDifference, 4)} < 0。`
           : "报告打印前十与中国名次已核；原 fa$weights 未打印。";
    root.querySelector(".formal-step-indicator").textContent = `${step + 1} / 4 · ${stageNames[step]}`;
     root.querySelector(".formal-canvas h2").textContent = `负权重 → R⁻¹B 机制 → 非负权重模型  /  ${stageNames[step]}`;
     view.parameter.querySelector('[data-parameter-key="w"]').hidden = step !== 0 && step !== 1;
    view.parameter.querySelector('[data-parameter-key="share"]').hidden = step !== 2;
     view.parameter.hidden = step !== 0 && step !== 1 && step !== 2;
    view.svg.dataset.step = String(step);
    view.svg.dataset.w = String(derived.w);
    view.svg.dataset.share = String(derived.share);
  };
  if (changed && options.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.reveal = 0;
    view.tween = gsap.to(view, {
      reveal: targetReveal, duration: .9, ease: "power2.out", overwrite: true,
      onUpdate: paint, onComplete: () => { view.tween = null; paint(); }
    });
  } else {
    view.reveal = targetReveal;
    paint();
  }
}

export function disposeS29(host) {
  host.querySelector(".formal-s29")?.s29?.tween?.kill();
}
