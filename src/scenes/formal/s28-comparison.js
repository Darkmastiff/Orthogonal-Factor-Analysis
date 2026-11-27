// The original Excel observations and independently computed comparisons.
const NS = "http://www.w3.org/2000/svg";
const svgNode = (tag, attributes = {}, text) => {
  const element = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (text !== undefined) element.textContent = text;
  return element;
};
const fixed = (value, digits = 2) => value.toFixed(digits);

export function renderS28Comparison(stage, data) {
  stage.append(
    svgNode("text", { x: 40, y: 32, class: "s29-title" }, "七项用时：美国与朝鲜"),
    ...[
      [570, "朝鲜"], [680, "美国"], [790, "差值"], [909, "美国/朝鲜"]
    ].map(([x, title]) => svgNode("text", {
      x, y: 67, class: "s29-legend s28-column-head", "text-anchor": "middle"
    }, title))
  );
  const pairBars = data.events.map((event, index) => {
    const y = 86 + index * 42;
    const group = svgNode("g", { class: "s29-pair" });
    const dprk = data.countries.dprkorea.values[index];
    const usa = data.countries.usa.values[index];
    const ratio = usa / dprk;
    const dprkBar = svgNode("rect", { x: 145, y: y + 1, width: 350, height: 12, rx: 6, class: "s29-bar-dprk" });
    const usaBar = svgNode("rect", { x: 145, y: y + 18, width: 350 * ratio, height: 12, rx: 6, class: "s29-bar-usa" });
    group.append(
      svgNode("text", { x: 36, y: y + 22, class: "s29-event" }, data.short_events[index]),
      dprkBar, usaBar,
      svgNode("text", { x: 570, y: y + 23, class: "s29-value dprk", "text-anchor": "middle" }, fixed(dprk)),
      svgNode("text", { x: 680, y: y + 23, class: "s29-value usa", "text-anchor": "middle" }, fixed(usa)),
      svgNode("text", { x: 909, y: y + 23, class: "s29-ratio", "text-anchor": "middle" }, `${(ratio * 100).toFixed(1)}%`)
    );
    stage.append(group);
    return { group, usaBar, ratio };
  });
  stage.append(
    svgNode("rect", { x: 36, y: 392, width: 924, height: 65, rx: 14, class: "s29-callout" }),
    svgNode("text", { x: 58, y: 420, class: "s29-callout-title" }, "七项严格更短：美国逐项支配朝鲜"),
    svgNode("text", { x: 58, y: 443, class: "s29-callout-body" }, "成分得分排序反映权重与相关结构，不等于逐项支配关系。")
  );
  return { pairBars };
}
