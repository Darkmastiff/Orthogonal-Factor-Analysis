export function renderCode(host, scene, mode, step) {
  const lines = scene.code.split("\n");
  if (host.dataset.codeId !== scene.id) {
    host.replaceChildren();
    host.dataset.codeId = scene.id;
    lines.forEach((line, index) => {
      const row = document.createElement("div");
      row.className = "code-line";
      row.dataset.line = String(index + 1);
      const number = document.createElement("span");
      number.className = "line-number";
      number.textContent = String((scene.source_line_start ?? 1) + index).padStart(2, "0");
      const code = document.createElement("code");
      code.className = "hljs language-r";
      code.innerHTML = hljs.highlight(line || " ", { language: "r" }).value;
      row.append(number, code);
      host.append(row);
    });
  }
  const activeBlock = mode === "block" ? scene.blocks[step]
    : scene.blocks.find(block => step + 1 >= block.start && step + 1 <= block.end);
  host.querySelectorAll(".code-line").forEach((row, index) => {
    const inBlock = activeBlock && index + 1 >= activeBlock.start && index + 1 <= activeBlock.end;
    row.classList.toggle("block-active", Boolean(inBlock));
    row.classList.toggle("active", mode === "line" ? index === step : index + 1 === activeBlock?.start);
  });
  host.querySelector(".code-line.active, .code-line.block-active")?.scrollIntoView({ block: "nearest" });
}
