export function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
export function panel(className, heading) {
  const element = node("div", `panel ${className}`);
  element.append(node("h2", "", heading));
  return element;
}
export function stepList(items) {
  const list = node("ol", "step-list");
  items.forEach(text => list.append(node("li", "", text)));
  return list;
}
export function activateStep(host, index) {
  host.querySelectorAll(".step-list li").forEach((item, i) => item.classList.toggle("active", i === index));
}
export function parameterPanel(scene, state, onChange, onReset) {
  const panelElement = panel("secondary", "参数 / Parameters");
  for (const parameter of parametersOf(scene)) {
    const wrapper = node("div", "parameter");
    wrapper.dataset.parameterKey = parameter.key;
    const label = node("label");
    const output = node("output", "metric");
    const input = node(parameter.type === "enum" ? "select" : "input");
    input.id = `param-${parameter.key}`;
    input.dataset.paramKey = parameter.key;
    input.dataset.unit = parameter.unit ?? "";
    if (parameter.type === "enum") {
      parameter.options.forEach(value => {
        const option = node("option", "", value);
        option.value = value;
        input.append(option);
      });
    } else {
      input.type = "range";
      input.min = String(parameter.min);
      input.max = String(parameter.max);
      input.step = String(parameter.step);
    }
    input.value = String(state[parameter.key]);
    label.htmlFor = input.id;
    label.textContent = parameter.label;
    label.title = parameter.affects;
    output.dataset.for = parameter.key;
    output.textContent = `${input.value}${parameter.unit ?? ""}`;
    input.addEventListener(parameter.type === "enum" ? "change" : "input", () => {
      output.textContent = `${input.value}${parameter.unit ?? ""}`;
      onChange(parameter.key, parameter.type === "enum" ? input.value : Number(input.value));
    });
    wrapper.append(label, output, input);
    panelElement.append(wrapper);
  }
  const reset = node("button", "parameter-reset", "复原参数");
  reset.type = "button";
  reset.onclick = onReset;
  panelElement.append(reset);
  return panelElement;
}
import { parametersOf } from "../core/state-manager.js";
