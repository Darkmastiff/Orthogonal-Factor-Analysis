import { node, panel } from "./shared.js";

export function renderE(host, scene) {
  for (const entry of scene.summary) {
    const card = panel("primary", entry.label);
    card.append(node("p", "", entry.text));
    host.append(card);
  }
  host.style.display = "grid";
  host.style.gridTemplateColumns = "repeat(2, minmax(0, 1fr))";
  host.style.gridTemplateRows = "repeat(2, minmax(0, 1fr))";
}
