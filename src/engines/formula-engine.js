export function renderFormula(host, scene, expanded = false, derived = null) {
  host.replaceChildren();
  const formula = derived?.formulas
    ? (expanded ? derived.formulas.full : derived.formulas.core)
    : (expanded ? (scene.fullFormula ?? scene.formula) : scene.formula);
  host.classList.toggle("expanded", expanded);
  if (!formula) {
    host.textContent = "核心公式待 GPT 场景设计与数据核实";
    return;
  }
  const expression = document.createElement("div");
  katex.render(formula, expression, {
    throwOnError: false, trust: context => context.command === "\\htmlClass", strict: "ignore"
  });
  host.append(expression);
  const label = document.createElement("small");
  label.textContent = scene.purpose;
  host.append(label);
}
export function highlightFormula(host, scene, index) {
  host.querySelectorAll(".formula .enclosing").forEach(node => node.classList.remove("active"));
  const term = scene.formula_terms?.[index % scene.formula_terms.length];
  if (term) host.querySelectorAll(`.term-${term}`).forEach(node => node.classList.add("active"));
}
