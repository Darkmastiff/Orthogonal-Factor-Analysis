let instance;
// Scene calculators may supply a fresh option; never mutate the original data.
export function updateChartOption(host, option) {
  if (!instance) instance = echarts.init(host, null, { renderer: "svg" });
  instance.setOption(option, true);
  instance.resize();
}
export function renderChart(host, derived) {
  const { rows, threshold } = derived;
  updateChartOption(host, {
    backgroundColor: "transparent",
    grid: { left: 45, right: 22, top: 35, bottom: 48 },
    xAxis: { type: "category", data: rows.map(row => row.name), axisLabel: { color: "#d5e4ee", fontSize: 16 } },
    yAxis: { type: "value", min: 0, max: 6, axisLabel: { color: "#d5e4ee" }, splitLine: { lineStyle: { color: "#35516c" } } },
    series: [{ type: "bar", data: rows.map(row => ({
      value: row.value, itemStyle: { color: row.selected ? "#69b79f" : "#53657a" }
    })), barWidth: "48%", label: { show: true, position: "top", color: "#f4f6fa", fontSize: 17 },
      markLine: { silent: true, symbol: "none",
        lineStyle: { color: "#d6a34d", type: "dashed", width: 2 },
        label: { show: true, formatter: `t = ${threshold}`, color: "#ffe1a6", position: "insideEndTop" },
        data: [{ yAxis: threshold }] } }],
    tooltip: { trigger: "item", formatter: "人工示意值：{c}" },
    animationDuration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320,
    // A rapidly dragged range emits many input events: do not queue outdated tween frames.
    animationDurationUpdate: 0
  });
}
export function resizeChart() { instance?.resize(); }
export function disposeChart() { instance?.dispose(); instance = null; }
