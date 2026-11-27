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
const BASE_X = 480, BASE_Y = 214, SCALE = 202, VB_HEIGHT = 430;
const frame = { x: BASE_X, y: BASE_Y, scale: SCALE };
const pos = ([x, y]) => ({ x: frame.x + x * frame.scale, y: frame.y - y * frame.scale });
const segment = (element, a, b) => put(element, { x1: a.x, y1: a.y, x2: b.x, y2: b.y });
const number = value => (Math.abs(value) < .0005 ? 0 : value).toFixed(3);
const stageNames = [
  "固定六个载荷点与原始轴",
  "旋转正交基底，投影 A",
  "读取新坐标 B = A T",
  "平方范数与内积保持"
];

export function renderS08(host, scene, context) {
  const root = node("div", "formal-scene formal-s08");
  const canvas = panel("primary visual-panel formal-canvas", "固定载荷向量 · 旋转基底与正交投影");
  const svg = svgNode("svg", {
    class: "formal-svg s08-svg", viewBox: `0 0 960 ${VB_HEIGHT}`, role: "img",
    "aria-label": "六个固定载荷点、灰色原始坐标轴、旋转的蓝绿正交轴、A 点的正交投影与角度弧、平方范数保持"
  });
  const plot = svgNode("g", { class: "s08-plot" });
  const grid = svgNode("g", { class: "s08-grid" });
  for (const k of [-1, -.5, .5, 1]) {
    const v = SCALE * k;
    grid.append(svgNode("line", { x1: BASE_X + v, y1: BASE_Y - SCALE, x2: BASE_X + v, y2: BASE_Y + SCALE }));
    grid.append(svgNode("line", { x1: BASE_X - SCALE, y1: BASE_Y - v, x2: BASE_X + SCALE, y2: BASE_Y - v }));
  }
  const rings = svgNode("g", { class: "s08-rings" });
  for (const radius of [.5, 1]) {
    rings.append(svgNode("circle", { cx: BASE_X, cy: BASE_Y, r: radius * SCALE }));
  }
  const invariantRing = svgNode("circle", { cx: BASE_X, cy: BASE_Y,
    r: Math.hypot(context.data.points[0].x, context.data.points[0].y) * SCALE,
    class: "s08-invariant-ring" });
  rings.append(invariantRing);
  const originalAxes = svgNode("g", { class: "s08-original-axes" });
  originalAxes.append(
    svgNode("line", { x1: BASE_X - 1.2 * SCALE, y1: BASE_Y, x2: BASE_X + 1.2 * SCALE, y2: BASE_Y }),
    svgNode("line", { x1: BASE_X, y1: BASE_Y - 1.03 * SCALE, x2: BASE_X, y2: BASE_Y + 1.03 * SCALE })
  );
  plot.append(grid, rings, originalAxes);
  const halo = svgNode("circle", { class: "s08-halo" });
  const haloData = context.data.points[0];
  put(halo, { cx: BASE_X + haloData.x * SCALE, cy: BASE_Y - haloData.y * SCALE, r: 14 });
  plot.append(halo);
  for (const p of context.data.points) {
    const end = { x: BASE_X + p.x * SCALE, y: BASE_Y - p.y * SCALE };
    plot.append(svgNode("line", { x1: BASE_X, y1: BASE_Y, x2: end.x, y2: end.y,
      class: `s08-vector group-${p.group}${p.name === "A" ? " selected" : ""}` }));
    plot.append(svgNode("circle", { cx: end.x, cy: end.y, r: p.name === "A" ? 8 : 4.6,
      class: `s08-dot group-${p.group}${p.name === "A" ? " selected" : ""}` }));
    if (p.name === "A") {
      plot.append(svgNode("text", { x: end.x + 9, y: end.y + 24, class: "s08-fixed-label" }, "A"));
    }
  }
  const origXLabel = svgNode("text", { class: "s08-orig-label" }, "F₁");
  const origYLabel = svgNode("text", { class: "s08-orig-label" }, "F₂");
  const axisX = svgNode("line", { class: "s08-axis s08-axis-x" });
  const axisY = svgNode("line", { class: "s08-axis s08-axis-y" });
  const xLabel = svgNode("text", { class: "s08-axis-label s08-blue" }, "F₁′");
  const yLabel = svgNode("text", { class: "s08-axis-label s08-green" }, "F₂′");
  const arc = svgNode("path", { class: "s08-angle-arc" });
  const arcLabel = svgNode("text", { class: "s08-angle-label", "text-anchor": "middle" });
  const projections = [
    svgNode("line", { class: "s08-projection s08-projection-x" }),
    svgNode("line", { class: "s08-projection s08-projection-y" }),
    svgNode("line", { class: "s08-guide" }),
    svgNode("line", { class: "s08-guide" })
  ];
  svg.append(plot, origXLabel, origYLabel, axisX, axisY, xLabel, yLabel, arc, arcLabel, ...projections);
  canvas.append(svg);
  const side = node("aside", "formal-side");
  side.append(node("div", "formal-source", "教学模拟 · 非原实验载荷"));
  side.append(parameterPanel(scene, context.state, context.onParameter, context.onReset));
  side.append(node("div", "formal-matrix-label", "旋转矩阵 T(θ)"));
  side.append(node("div", "formal-matrix-values"));
  side.append(node("p", "formal-metric"));
  side.append(node("div", "formal-coordinate s08-coordinate-b"));
  side.append(node("div", "formal-invariant-line"));
  side.append(node("div", "formal-step-indicator"));
  root.append(canvas, side);
  host.append(root);
  root.s08 = {
    svg, plot, origXLabel, origYLabel, axisX, axisY, xLabel, yLabel, arc, arcLabel, projections,
    coordinateB: side.querySelector(".s08-coordinate-b"),
    invariant: side.querySelector(".formal-invariant-line"),
    width: 0, step: 0, axisAngle: 0, initialized: false, tween: null, render: null, observer: null
  };
  if (typeof ResizeObserver !== "undefined") {
    const view = root.s08;
    view.observer = new ResizeObserver(() => view.render?.());
    view.observer.observe(svg);
  }
  updateS08(host, context.derived, 0);
}

export function updateS08(host, derived, step, options = {}) {
  const root = host.querySelector(".formal-s08");
  if (!root || !derived) return;
  const view = root.s08;
  view.tween?.kill();
  const stageChanged = view.initialized && step !== view.step;
  view.initialized = true;
  view.step = step;
  const targets = { axisAngle: step >= 1 ? derived.angle : 0 };
  if (options.input) targets.axisAngle = derived.angle;
  const render = () => {
    const box = view.svg;
    const aspect = box.clientHeight > 0 ? box.clientWidth / box.clientHeight : 2;
    const width = Math.max(520, Math.round(VB_HEIGHT * aspect));
    if (width !== view.width) {
      view.width = width;
      box.setAttribute("viewBox", `0 0 ${width} ${VB_HEIGHT}`);
    }
    frame.x = width / 2;
    put(view.plot, { transform: `translate(${(frame.x - BASE_X).toFixed(2)} 0)` });
    const radians = view.axisAngle * Math.PI / 180;
    const c = Math.cos(radians), s = Math.sin(radians);
    segment(view.axisX, pos([-1.02 * c, -1.02 * s]), pos([1.02 * c, 1.02 * s]));
    segment(view.axisY, pos([1.02 * s, -1.02 * c]), pos([-1.02 * s, 1.02 * c]));
    const xe = pos([1.06 * c, 1.06 * s]);
    const ye = pos([-1.0 * s, 1.0 * c]);
    put(view.xLabel, { x: Math.max(62, Math.min(xe.x + 6, width - 30)), y: Math.max(34, xe.y - 10) });
    put(view.yLabel, { x: Math.max(62, Math.min(ye.x + 10, width - 30)), y: Math.max(34, ye.y - 6) });
    put(view.origXLabel, { x: Math.max(62, frame.x - 1.2 * SCALE - 22), y: frame.y + 22 });
    put(view.origYLabel, { x: frame.x + 10, y: frame.y + .96 * SCALE });
    const radius = 74;
    const end = pos([radius / SCALE * c, radius / SCALE * s]);
    put(view.arc, { d: `M${frame.x + radius},${frame.y} A${radius},${radius} 0 0 0 ${end.x},${end.y}` });
    const labelAngle = radians / 2 + 55 * Math.PI / 180;
    const mid = pos([102 / SCALE * Math.cos(labelAngle), 102 / SCALE * Math.sin(labelAngle)]);
    put(view.arcLabel, { x: mid.x, y: mid.y - 5 });
    view.arcLabel.textContent = `${number(view.axisAngle)}°`;
    const a = derived.points[0];
    const tip = pos([a.x, a.y]);
    const px = a.x * c + a.y * s, py = -a.x * s + a.y * c;
    const xFoot = pos([px * c, px * s]);
    const yFoot = pos([-py * s, py * c]);
    segment(view.projections[0], pos([0, 0]), xFoot);
    segment(view.projections[1], pos([0, 0]), yFoot);
    segment(view.projections[2], xFoot, tip);
    segment(view.projections[3], yFoot, tip);
    view.coordinateB.textContent = `B₁ = (${number(px)}, ${number(py)})`;
    view.coordinateB.hidden = step < 2;
    view.invariant.textContent = `‖A₁‖² = ‖B₁‖² = ${number(a.normSquared)}`;
    view.invariant.hidden = step < 3;
    root.querySelector(".formal-matrix-values").innerHTML =
      `<span>${number(c)}</span><span>${number(-s)}</span><span>${number(s)}</span><span>${number(c)}</span>`;
    root.querySelector(".formal-metric").textContent =
      `θ = ${number(view.axisAngle)}° · A₁ = (0.750, 0.250)`;
    view.svg.dataset.axisAngle = String(view.axisAngle);
    view.svg.dataset.step = String(step);
    view.svg.classList.toggle("show-rotated", step >= 1 || !!options.input);
    view.svg.classList.toggle("show-angle", step >= 1 || !!options.input);
    view.svg.classList.toggle("show-projections", step >= 1 || !!options.input);
    view.svg.classList.toggle("show-coordinates", step >= 2);
    view.svg.classList.toggle("show-proof", step >= 3);
  };
  view.render = render;
  const moved = Math.abs(targets.axisAngle - view.axisAngle) > .001;
  if (stageChanged && options.animate && moved && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    view.tween = gsap.to(view, {
      ...targets, duration: .9, ease: "power2.inOut", overwrite: true,
      onUpdate: render, onComplete: () => { view.tween = null; render(); }
    });
  } else {
    Object.assign(view, targets);
    render();
  }
  root.querySelector(".formal-step-indicator").textContent = `${step + 1} / 4 · ${stageNames[step]}`;
}

export function disposeS08(host) {
  const view = host.querySelector(".formal-s08")?.s08;
  view?.tween?.kill();
  view?.observer?.disconnect();
}
