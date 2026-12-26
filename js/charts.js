/* ============================================================
   AQVERO TECHNOLOGIES — charts.js
   Shared HRMS chart builders used by HR/Mentor/Intern
   dashboards. Expects Chart.js + chartjs-plugin-datalabels
   loaded via CDN before this file.
   ============================================================ */

const AQ_CHART_COLORS = {
  good: "#12805c",
  moderate: "#2a5fd9",
  critical: "#F97316",
  present: "#12805c",
  onleave: "#2a5fd9",
  absent: "#d92d20",
  text: "#101828",
  faint: "#98a2b3",
  grid: "rgba(11,30,75,0.06)",
};

function aqChartDefaults() {
  if (window.ChartDataLabels) Chart.register(ChartDataLabels);
  Chart.defaults.font.family = "Poppins";
  Chart.defaults.color = AQ_CHART_COLORS.faint;
  Chart.defaults.plugins.tooltip.backgroundColor = "#0b1e4b";
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 10;
  Chart.defaults.plugins.tooltip.titleFont = { weight: "700" };
  Chart.defaults.plugins.legend.display = false;
}

/* Shared bottom legend chips */
function aqLegendChips(canvasId, chips) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  let box = canvas.closest(".card").querySelector(".aq-legend");
  if (!box) {
    box = document.createElement("div");
    box.className = "aq-legend";
    canvas.closest(".card").appendChild(box);
  }
  box.innerHTML = chips
    .map(
      ([label, color]) =>
        `<span class="aq-legend-chip"><i style="background:${color}"></i>${label}</span>`
    )
    .join("");
}

/* Grouped vertical bar chart with bold % labels above bars */
function buildGroupedBarChart(canvasId, labels, series, opts = {}) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  return new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: series.map((s) => ({
        label: s.label,
        data: s.data,
        backgroundColor: s.color,
        borderRadius: 6,
      })),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      layout: { padding: { top: 24 } },
      scales: {
        x: { grid: { display: false } },
        y: {
          min: 0,
          max: 100,
          ticks: { callback: (v) => v + "%" },
          grid: { color: AQ_CHART_COLORS.grid },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: (c) => ` ${c.dataset.label}: ${c.parsed.y}%`,
          },
        },
        datalabels: {
          anchor: "end",
          align: "end",
          offset: -4,
          color: AQ_CHART_COLORS.text,
          font: { family: "Poppins", weight: "700", size: 11 },
          formatter: (v) => v + "%",
        },
        ...(opts.plugins || {}),
      },
    },
  });
}

/* Donut with bold center % + status subtitle */
function buildCenterDonut(canvasId, segments, centerPct, subtitle) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;
  return new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: segments.map((s) => s.label),
      datasets: [
        {
          data: segments.map((s) => s.value),
          backgroundColor: segments.map((s) => s.color),
          borderWidth: 3,
          borderColor: "#ffffff",
          hoverOffset: 10,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        tooltip: { callbacks: { label: (c) => ` ${c.label}: ${c.parsed}` } },
      },
    },
    plugins: [
      {
        id: "aqCenterText",
        afterDraw(chart) {
          const { ctx, chartArea } = chart;
          const cx = chartArea.left + chartArea.width / 2;
          const cy = chartArea.top + chartArea.height / 2;
          ctx.save();
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = AQ_CHART_COLORS.text;
          ctx.font = "800 26px Poppins";
          ctx.fillText(centerPct, cx, cy - 10);
          ctx.fillStyle = AQ_CHART_COLORS.faint;
          ctx.font = "600 11px Poppins";
          ctx.fillText(subtitle, cx, cy + 15);
          ctx.restore();
        },
      },
    ],
  });
}

function aqAttendanceStatus(pct) {
  return pct >= 75 ? "Good Standing" : "Moderate Concern";
}

window.AQCharts = {
  colors: AQ_CHART_COLORS,
  defaults: aqChartDefaults,
  groupedBar: buildGroupedBarChart,
  centerDonut: buildCenterDonut,
  legendChips: aqLegendChips,
  attendanceStatus: aqAttendanceStatus,
};

