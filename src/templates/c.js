import { node, panel, stepList, activateStep } from "./shared.js";

export function renderC(host, scene, context) {
  const visual = panel("primary", "问题与证据边界");
  visual.append(stepList(scene.steps));
  const aside = panel("secondary", "研究支线 / Branch");
  aside.append(node("p", "", "本页只验证 C → D 导航，不构成针对原报告的统计结论。"));
  const button = node("button", "", "进入解决思路 →");
  button.onclick = () => context.onBranch(scene.branch_to, false);
  aside.append(button);
  host.append(visual, aside);
  updateC(host, context.step);
}
export function updateC(host, step) { activateStep(host, step); }
