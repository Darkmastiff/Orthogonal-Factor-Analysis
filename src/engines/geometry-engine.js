import { updateSvgAttributes, disposeSvgBindings } from "./svg-binding.js";

export function disposeGeometry() { disposeSvgBindings(); }

export function renderGeometry(host, derived, step, options = {}) {
  if (!host.querySelector("svg")) host.innerHTML = `<svg class="svg-stage rotation-diagram" viewBox="0 0 400 290" role="img"
    aria-label="教学模拟：世界向量固定，正交坐标轴旋转，投影和旋转坐标实时变化">
    <line data-role="axis-x" class="axis axis-x"/>
    <line data-role="axis-y" class="axis axis-y"/>
    <line data-role="world-vector" class="world-vector" x1="200" y1="145" x2="310" y2="145"/>
    <line data-role="projection-x" class="projection projection-x"/>
    <line data-role="guide-x" class="guide"/>
    <line data-role="projection-y" class="projection projection-y"/>
    <line data-role="guide-y" class="guide"/>
    <circle class="fixed-point" cx="310" cy="145" r="6"/>
    <circle data-role="foot-x" class="foot" r="4"/>
    <circle data-role="foot-y" class="foot" r="4"/>
    <text data-role="label-x" class="axis-label">x′</text>
    <text data-role="label-y" class="axis-label">y′</text>
    <text x="314" y="139">v（固定）</text>
    <text x="16" y="279" class="diagram-caption">旋转坐标系 / 固定向量 · 教学模拟</text>
  </svg>`;
  const { origin: o, unitX: ex, unitY: ey, scale, vectorTip: v, xFoot: fx, yFoot: fy } = derived;
  const worldPoint = (unit, multiplier) => ({
    x: o.x + scale * multiplier * unit[0],
    y: o.y - scale * multiplier * unit[1]
  });
  const xPositive = worldPoint(ex, 1.15);
  const xNegative = worldPoint(ex, -1.15);
  const yPositive = worldPoint(ey, 1);
  const yNegative = worldPoint(ey, -1);
  const line = (a, b) => ({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
  updateSvgAttributes(host, {
    "axis-x": line(xNegative, xPositive),
    "axis-y": line(yNegative, yPositive),
    "world-vector": line(o, v),
    "projection-x": line(o, fx),
    "projection-y": line(o, fy),
    "guide-x": line(fx, v),
    "guide-y": line(fy, v),
    "foot-x": { cx: fx.x, cy: fx.y },
    "foot-y": { cx: fy.x, cy: fy.y },
    "label-x": { x: xPositive.x + 5, y: Math.max(25, xPositive.y - 22) },
    "label-y": { x: yPositive.x + 5, y: yPositive.y + (derived.angle === -90 ? 23 : -5) }
  }, options);
  const svg = host.querySelector("svg");
  svg.dataset.step = String(step);
  svg.dataset.angle = String(derived.angle);
}
