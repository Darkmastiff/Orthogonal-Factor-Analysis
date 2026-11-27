import { SceneManager } from "./core/scene-manager.js";
import { StateManager } from "./core/state-manager.js";
import { AnimationManager } from "./core/animation-manager.js";
import { stageTransition } from "./core/stage-navigation.js";
import { renderFormula, highlightFormula } from "./engines/formula-engine.js";
import { disposeChart, resizeChart } from "./engines/chart-engine.js";
import { disposeGeometry } from "./engines/geometry-engine.js";
import { calculateScene } from "./engines/parameter-engine.js";
import { renderA, updateA } from "./templates/a.js";
import { renderB, updateB } from "./templates/b.js";
import { renderC, updateC } from "./templates/c.js";
import { renderD, updateD } from "./templates/d.js";
import { renderE } from "./templates/e.js";
import { renderS08, updateS08, disposeS08 } from "./scenes/formal/s08.js";
import { renderS26, updateS26, disposeS26 } from "./scenes/formal/s26.js";
import { renderS04, updateS04, disposeS04 } from "./scenes/formal/s04.js";
import { renderS20, updateS20, disposeS20 } from "./scenes/formal/s20.js";
import { renderS29, updateS29, disposeS29 } from "./scenes/formal/s29.js";
import { renderS01, renderS02, updateS02, renderS03, updateS03, disposeGroup01 } from "./scenes/formal/group01.js";
import { renderS05, updateS05, renderS06, updateS06, renderS07, updateS07, disposeGroup02 } from "./scenes/formal/group02.js";
import { renderS09, updateS09, renderS10, updateS10, renderS11, updateS11, disposeGroup03 } from "./scenes/formal/group03.js";
import { renderS12, updateS12, renderS13, updateS13, renderS14, updateS14, disposeGroup04 } from "./scenes/formal/group04.js";
import { renderS15, updateS15, renderS16, updateS16, renderS17, updateS17, disposeGroup05 } from "./scenes/formal/group05.js";
import { renderS18, updateS18, renderS19, updateS19, renderS21, updateS21, disposeGroup06 } from "./scenes/formal/group06.js";
import { renderS22, updateS22, renderS23, updateS23, renderS24, updateS24, disposeGroup07 } from "./scenes/formal/group07.js";
import { renderS25, updateS25, renderS27, updateS27, renderS28, updateS28, disposeGroup08 } from "./scenes/formal/group08.js";
import { renderS30, updateS30, renderS31, updateS31, renderS32, updateS32, disposeGroup09 } from "./scenes/formal/group09.js";

const $ = id => document.getElementById(id);
const catalog = await fetch("./src/scenes/catalog.json").then(response => response.json());
const simulation = await fetch("./data/simulation/framework-test.json").then(response => response.json());
const s08Data = await fetch("./data/simulation/s08-rotation.json").then(response => response.json());
const s26Data = await fetch("./data/simulation/s26-score.json").then(response => response.json());
const s04Data = await fetch("./data/simulation/s04-code.json").then(response => response.json());
const s20Data = await fetch("./data/simulation/s20-standardization.json").then(response => response.json());
const s29Data = await fetch("./data/simulation/s29-ranking.json").then(response => response.json());
const group01Data = await fetch("./data/simulation/t003-group01.json").then(response => response.json());
const factorModelData = await fetch("./data/simulation/t003-factor-model.json").then(response => response.json());
const group02Data = await fetch("./data/extended/t003-group02.json").then(response => response.json());
const group03Data = await fetch("./data/extended/t003-group03.json").then(response => response.json());
const group04Data = await fetch("./data/simulation/t003-group04.json").then(response => response.json());
const group05Data = await fetch("./data/extended/t003-group05.json").then(response => response.json());
const group06Data = await fetch("./data/extended/t003-group06.json").then(response => response.json());
const group07Data = await fetch("./data/extended/t003-group07.json").then(response => response.json());
const group08Data = await fetch("./data/extended/t003-group08.json").then(response => response.json());
const group09Data = await fetch("./data/extended/t003-group09.json").then(response => response.json());
const sources = { "framework-test": simulation, "s08-rotation": s08Data, "s26-score": s26Data,
  "s04-code": s04Data, "s20-standardization": s20Data, "s29-ranking": s29Data,
  "t003-group01-structure": group01Data, "t003-factor-model": factorModelData,
  "t003-group02": group02Data, "t003-group03": group03Data, "t003-group04": group04Data,
  "t003-group05": group05Data, "t003-group06": group06Data, "t003-group07": group07Data,
  "t003-group08": group08Data, "t003-group09": group09Data };
const manager = new SceneManager(catalog.demos, catalog.planned, catalog.formal);
const states = new StateManager();
for (const scene of [...catalog.demos, ...catalog.formal]) states.register(scene, sources[scene.data_ref]);
let mode = "line";
let currentScene = manager.get();
let currentDerived = null;
let formulaExpanded = false;
const timeline = new AnimationManager(updateStep);

function stepsFor(scene) {
  if (scene.module === "s04" || scene.module === "s15") return scene.code_steps;
  if (scene.type === "A" && scene.code) return mode === "line" ? scene.lines : scene.blocks;
  return scene.steps ?? (scene.formula_terms ?? []);
}
function updateStep(index, total, playing) {
  const scene = currentScene;
  $("step-count").textContent = total ? `${index + 1} / ${total} 步` : "无动画";
  $("touch-step").textContent = total ? `${index + 1} / ${total}` : "—";
  $("touch-prev").disabled = manager.index() === 0 && index <= 0;
  $("touch-next").disabled = manager.index() === manager.all.length - 1 && index >= total - 1;
  $("play").textContent = playing ? "暂停" : "播放";
  for (const id of ["play", "step-back", "step-next", "replay"]) $(id).disabled = !total;
  if (scene.calculator) refreshDerived({ animate: true });
  else highlightFormula($("formula"), scene, index);
  if (scene.module === "s04") updateS04($("content"), scene, index);
  if (scene.module === "s02") updateS02($("content"), index, { animate: true });
  if (scene.module === "s07") updateS07($("content"), null, index, { animate: true });
  if (scene.module === "s09") updateS09($("content"), index, { animate: true });
  if (scene.module === "s10") updateS10($("content"), index, { animate: true });
  if (scene.module === "s11") updateS11($("content"), index, { animate: true });
  if (scene.module === "s13") updateS13($("content"), index, { animate: true });
  if (scene.module === "s14") updateS14($("content"), index, { animate: true });
  if (scene.module === "s15") updateS15($("content"), scene, index);
  if (scene.module === "s16") updateS16($("content"), index, { animate: true });
  if (scene.module === "s18") updateS18($("content"), index, { animate: true });
  if (scene.module === "s21") updateS21($("content"), index, { animate: true });
  if (scene.module === "s22") updateS22($("content"), index, { animate: true });
  if (scene.module === "s23") updateS23($("content"), index, { animate: true });
  if (scene.module === "s24") updateS24($("content"), index, { animate: true });
  if (scene.module === "s25") updateS25($("content"), index, { animate: true });
  if (scene.module === "s27") updateS27($("content"), index, { animate: true });
  if (scene.module === "s28") updateS28($("content"), index, { animate: true });
  if (scene.module === "s30") updateS30($("content"), index, { animate: true });
  if (scene.module === "s31") updateS31($("content"), index, { animate: true });
  if (scene.module === "s32") updateS32($("content"), index, { animate: true });
  if (scene.type === "A" && scene.code && scene.module !== "s04") updateA($("content"), scene, mode, index);
  if (scene.type === "C" && scene.steps) updateC($("content"), index);
}
function refreshDerived(options = {}) {
  const scene = currentScene;
  if (!scene.calculator) return;
  currentDerived = calculateScene(scene, sources[scene.data_ref], states.get(scene.id));
  if (scene.module === "s26" && !formulaExpanded) {
    currentDerived.formulas.core = currentDerived.formulas.steps[timeline.index];
  }
  renderFormula($("formula"), scene, formulaExpanded, currentDerived);
  highlightFormula($("formula"), scene, timeline.index);
  const renderers = { B: updateB, D: updateD, s08: updateS08, s26: updateS26, s20: updateS20, s29: updateS29,
    s03: updateS03, s05: updateS05, s06: updateS06, s12: updateS12, s17: updateS17, s19: updateS19 };
  renderers[scene.module ?? scene.type]?.($("content"), currentDerived, timeline.index, options);
}
function onParameter(key, value) {
  if (!states.set(currentScene.id, key, value)) return;
  refreshDerived({ input: true });
}
function resetParameters() {
  const values = states.reset(currentScene.id);
  $("content").querySelectorAll("[data-param-key]").forEach(input => {
    input.value = values[input.dataset.paramKey];
    const output = $("content").querySelector(`output[data-for="${input.dataset.paramKey}"]`);
    if (output) output.textContent = `${input.value}${input.dataset.unit}`;
  });
  refreshDerived({ input: true });
}
function toggleFormula() {
  formulaExpanded = !formulaExpanded;
  if (currentScene.module === "s26" && !formulaExpanded) {
    currentDerived.formulas.core = currentDerived.formulas.steps[timeline.index];
  }
  renderFormula($("formula"), currentScene, formulaExpanded, currentDerived);
  highlightFormula($("formula"), currentScene, timeline.index);
  requestAnimationFrame(resizeChart);
}
function toggleFocus() {
  $("app").classList.toggle("focus-mode");
  requestAnimationFrame(resizeChart);
}
function navigateStage(direction) {
  const transition = stageTransition(timeline.index, timeline.steps.length, direction);
  if (transition.sceneOffset === 0) return timeline.seek(transition.step);
  if (!manager.move(transition.sceneOffset)) return;
  renderScene(transition.step);
}
function toggleCatalog(open = $("catalog").hidden) {
  $("catalog").hidden = !open;
  $("catalog-toggle").setAttribute("aria-expanded", String(open));
}
function go(id, branch = false) {
  if (!manager.go(id, { branch })) return;
  renderScene();
}
function renderScene(initialStep = 0) {
  timeline.destroy();
  disposeS08($("content"));
  disposeS26($("content"));
  disposeS04($("content"));
  disposeS20($("content"));
  disposeS29($("content"));
  disposeGroup01($("content"));
  disposeGroup02($("content"));
  disposeGroup03($("content"));
  disposeGroup04($("content"));
  disposeGroup05($("content"));
  disposeGroup06($("content"));
  disposeGroup07($("content"));
  disposeGroup08($("content"));
  disposeGroup09($("content"));
  disposeChart();
  disposeGeometry();
  currentScene = manager.get();
  const scene = currentScene;
  const planned = scene.id.startsWith("planned-");
   document.querySelector(".brand span").textContent = "正交因子分析 · 课堂演示";
   $("eyebrow").textContent = planned ? `场景 ${scene.number}`
     : scene.module ? `S${scene.number} · ${scene.english}`
       : `教学示例 · ${scene.english}`;
  $("title").textContent = scene.title;
  $("source-badge").textContent = planned ? "待核实 · 尚未实现"
     : scene.badge ?? (scene.module ? "数学示例" : "教学示例");
  $("source-badge").classList.toggle("placeholder", planned);
  $("takeaway").textContent = scene.takeaway;
  $("position").textContent = `${manager.index() + 1} / ${manager.all.length}`;
  $("prev").disabled = manager.index() === 0;
  $("next").disabled = manager.index() === manager.all.length - 1;
  $("return").hidden = !manager.returnPoint;
  $("reset").hidden = !scene.parameter && !scene.parameters?.length;
  const data = sources[scene.data_ref];
  currentDerived = calculateScene(scene, data, states.get(scene.id));
  if (scene.module === "s26" && !formulaExpanded) {
    currentDerived.formulas.core = currentDerived.formulas.steps[0];
  }
  $("source-panel").replaceChildren();
  const provenance = planned
    ? "规划依据：02_GPT架构设计区/32场景总体目录.md。状态：待设计、待核实；没有图表或原实验结论。"
    : `数据层：${data.display_label}。来源：${data.source_file}，定位：${data.source_locator}；提取方式：${data.extraction_method}；核实状态：${data.verification}。`;
  $("source-panel").textContent = provenance;
  $("source-panel").hidden = true;
  $("source-toggle").setAttribute("aria-expanded", "false");
  renderFormula($("formula"), scene, formulaExpanded, currentDerived);
  const host = $("content");
  host.replaceChildren();
  host.removeAttribute("style");
  const context = {
    mode, step: 0, state: states.get(scene.id), data, derived: currentDerived,
    setMode: next => { mode = next; renderScene(); },
    onParameter, onReset: resetParameters, onBranch: go
  };
  if (planned) {
    const empty = document.createElement("div");
    empty.className = "placeholder-body";
    empty.innerHTML = "<div>规划占位 · 待核实<small>该场景尚无原件快照、公式审查或正式交互，不能当作实验结果。</small></div>";
    host.append(empty);
  } else if (scene.module === "s01") renderS01(host, scene, context);
  else if (scene.module === "s02") renderS02(host, scene, context);
  else if (scene.module === "s03") renderS03(host, scene, context);
  else if (scene.module === "s05") renderS05(host, scene, context);
  else if (scene.module === "s06") renderS06(host, scene, context);
  else if (scene.module === "s07") renderS07(host, scene, context);
  else if (scene.module === "s09") renderS09(host, scene, context);
  else if (scene.module === "s10") renderS10(host, scene, context);
  else if (scene.module === "s11") renderS11(host, scene, context);
  else if (scene.module === "s12") renderS12(host, scene, context);
  else if (scene.module === "s13") renderS13(host, scene, context);
  else if (scene.module === "s14") renderS14(host, scene, context);
  else if (scene.module === "s15") renderS15(host, scene, context);
  else if (scene.module === "s16") renderS16(host, scene, context);
  else if (scene.module === "s17") renderS17(host, scene, context);
  else if (scene.module === "s18") renderS18(host, scene, context);
  else if (scene.module === "s19") renderS19(host, scene, context);
  else if (scene.module === "s21") renderS21(host, scene, context);
  else if (scene.module === "s22") renderS22(host, scene, context);
  else if (scene.module === "s23") renderS23(host, scene, context);
  else if (scene.module === "s24") renderS24(host, scene, context);
  else if (scene.module === "s25") renderS25(host, scene, context);
  else if (scene.module === "s27") renderS27(host, scene, context);
  else if (scene.module === "s28") renderS28(host, scene, context);
  else if (scene.module === "s30") renderS30(host, scene, context);
  else if (scene.module === "s31") renderS31(host, scene, context);
  else if (scene.module === "s32") renderS32(host, scene, context);
  else if (scene.module === "s08") renderS08(host, scene, context);
  else if (scene.module === "s26") renderS26(host, scene, context);
  else if (scene.module === "s04") renderS04(host, scene, context);
  else if (scene.module === "s20") renderS20(host, scene, context);
  else if (scene.module === "s29") renderS29(host, scene, context);
  else if (scene.type === "A") renderA(host, scene, context);
  else if (scene.type === "B") renderB(host, scene, context);
  else if (scene.type === "C") renderC(host, scene, context);
  else if (scene.type === "D") renderD(host, scene, context);
  else if (scene.type === "E") renderE(host, scene, context);
  timeline.load(stepsFor(scene));
  if (initialStep === "last" && timeline.steps.length) timeline.seek(timeline.steps.length - 1);
  document.querySelectorAll(".catalog-list button").forEach(button => {
    if (button.dataset.scene === scene.id) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  toggleCatalog(false);
  if (location.hash !== `#${scene.id}`) history.replaceState(null, "", `#${scene.id}`);
  requestAnimationFrame(resizeChart);
}
function buildCatalog() {
  for (const scene of manager.demos) addCatalogButton("demo-list", scene, `模板 ${scene.type} · ${scene.title}`);
   for (const scene of manager.planned) addCatalogButton("planned-list", scene,
     `${scene.number} · ${scene.title.split(" / ")[0]}`);
}
function addCatalogButton(target, scene, label) {
  const button = document.createElement("button");
  button.dataset.scene = scene.id;
  button.textContent = label;
  button.onclick = () => go(scene.id);
  $(target).append(button);
}
buildCatalog();
const hash = location.hash.slice(1);
if (manager.get(hash)) manager.go(hash);
renderScene();
$("prev").onclick = () => navigateStage(-1);
$("next").onclick = () => navigateStage(1);
$("touch-prev").onclick = () => navigateStage(-1);
$("touch-next").onclick = () => navigateStage(1);
$("touch-formula").onclick = toggleFormula;
$("touch-focus").onclick = toggleFocus;
$("play").onclick = () => timeline.playing ? timeline.pause() : timeline.play();
$("step-back").onclick = () => timeline.previous();
$("step-next").onclick = () => timeline.next();
$("replay").onclick = () => timeline.replay();
$("reset").onclick = resetParameters;
$("return").onclick = () => { if (manager.returnToMain()) renderScene(); };
$("catalog-toggle").onclick = () => toggleCatalog();
$("catalog-close").onclick = () => toggleCatalog(false);
$("source-toggle").onclick = () => {
  $("source-panel").hidden = !$("source-panel").hidden;
  $("source-toggle").setAttribute("aria-expanded", String(!$("source-panel").hidden));
};
$("fullscreen").onclick = toggleFocus;
$("content").addEventListener("jump-step", event => timeline.seek(event.detail));
window.addEventListener("resize", resizeChart);
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1);
  if (manager.get(id) && id !== manager.current) go(id);
});
document.addEventListener("keydown", event => {
  // Capture before a focused native range input can change its value. Each
  // physical keypress advances exactly one stage (key-repeat is ignored).
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) navigateStage(event.key === "ArrowLeft" ? -1 : 1);
    return;
  }
  const active = document.activeElement;
  if (["INPUT", "SELECT", "TEXTAREA"].includes(active?.tagName)) {
    if (active.matches('input[type="range"], select')) {
      const actions = { r: resetParameters, f: toggleFormula, m: toggleFocus };
      const action = actions[event.key.toLowerCase()];
      if (action) { event.preventDefault(); action(); }
    }
    return;
  }
  // Space on a focused button should retain the button's native activation.
  if (event.key === " " && document.activeElement.tagName === "BUTTON") return;
  const actions = {
    ArrowUp: () => timeline.previous(), ArrowDown: () => timeline.next(),
    " ": () => $("play").click(), f: toggleFormula, F: toggleFormula,
    m: toggleFocus, M: toggleFocus, r: resetParameters, R: resetParameters,
    Escape: () => toggleCatalog(false)
  };
  if (actions[event.key]) { event.preventDefault(); actions[event.key](); }
}, true);
