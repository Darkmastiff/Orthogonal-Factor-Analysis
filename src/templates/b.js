import { node, panel, stepList, parameterPanel, activateStep } from "./shared.js";
import { renderGeometry } from "../engines/geometry-engine.js";

export function renderB(host, scene, context) {
  const visual = panel("primary visual-panel", "SVG 数学图元 / Simulated geometry");
  const geometry = node("div", "svg-stage");
  visual.append(geometry);
  const controls = parameterPanel(scene, context.state, context.onParameter, context.onReset);
  controls.append(node("p", "derived-readout"));
  controls.append(node("h2", "", "演算步骤"), stepList(scene.steps));
  const branch = node("button", "", "进入研究支线 ↗");
  branch.onclick = () => context.onBranch(scene.branch_to, true);
  controls.append(branch);
  host.append(visual, controls);
  updateB(host, context.derived, context.step);
}
export function updateB(host, derived, step, options = {}) {
  const element = host.querySelector(".svg-stage");
  if (element && derived) renderGeometry(element, derived, step, options);
  const readout = host.querySelector(".derived-readout");
  if (readout && derived) readout.textContent = derived.readout;
  activateStep(host, step);
}
