import { node, panel, stepList, parameterPanel, activateStep } from "./shared.js";
import { renderChart } from "../engines/chart-engine.js";

export function renderD(host, scene, context) {
  const visual = panel("primary visual-panel", "ECharts 统计图接口 · 人工示意数据");
  visual.append(node("div", "chart"));
  const aside = parameterPanel(scene, context.state, context.onParameter, context.onReset);
  aside.append(node("p", "derived-readout"));
  aside.append(node("h2", "", "先解释，后交互"), stepList(scene.steps));
  host.append(visual, aside);
  updateD(host, context.derived, context.step);
}
export function updateD(host, derived, step) {
  const chart = host.querySelector(".chart");
  if (chart && derived) renderChart(chart, derived);
  const readout = host.querySelector(".derived-readout");
  if (readout && derived) readout.textContent = derived.readout;
  activateStep(host, step);
}
