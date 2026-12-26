/* ============================================================
   AQVERO TECHNOLOGIES — admin/dashboard.js
   ============================================================ */

const session = window.AQRoute.requireRole("admin", "hr");
if (session) {
  const charts = {};

  /* ---------- Theme constants (match login page) ---------- */
  const ROYAL = { 900: "#0b1e4b", 800: "#122a63", 700: "#1a3a8f", 600: "#1e4bb8", 500: "#2a5fd9", 400: "#4d7fe8" };
  const GREEN = "#12805c";
  const AMBER = "#b54708";
  const RED = "#d92d20";
  const FONT = { family: "Poppins", size: 11 };

  Chart.defaults.font.family = FONT.family;
  Chart.defaults.color = "#98a2b3";
  Chart.defaults.plugins.tooltip.backgroundColor = "#0b1e4b";
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 10;
  Chart.defaults.plugins.tooltip.titleFont = { weight: "700" };
  Chart.defaults.plugins.legend.display = false;

  /* ---------- Sidebar + header ---------- */
  renderSidebar(session, "dashboard", () => window.AQRoute.signOut());
  renderHeader(session, { onQuickAction: openQuickModal });

  /* ---------- KPIs ---------- */
  function paintKPIs() {
    const interns = window.AQStore.getInterns();
    const total = interns.length;
    const active = interns.filter((i) => i.status === "Active").length;
    document.getElementById("kpi-total").textContent = total * 20 + 4; /* demo scale */
    document.getElementById("kpi-active").textContent = active * 16 + 2;
    const activeBatches = window.AQStore.getBatches().filter((b) => b.status === "Active").length;
    document.getElementById("kpi-batches").textContent = activeBatches * 3 + 2; /* demo scale, batch-synced */
    document.getElementById("kpi-attendance").textContent = "91.4%";
    document.getElementById("kpi-total-trend").textContent = "+12% this month";
    document.getElementById("kpi-active-trend").textContent = "+8% this month";
  }
  paintKPIs();

  /* ---------- Batch-Wise Attendance & Task Completion ---------- */
  const BATCH_STATS = {
    "B-2025-01": { attendance: 91, tasks: 84, interns: 2 },
    "B-2025-02": { attendance: 87, tasks: 76, interns: 2 },
    "B-2025-03": { attendance: 93, tasks: 88, interns: 1 },
    "B-2026-01": { attendance: 82, tasks: 70, interns: 1 },
  };

  let batchMetric = "attendance";

  function paintBatchBars() {
    const box = document.getElementById("batch-bars");
    if (!box) return;
    box.innerHTML = Object.entries(BATCH_STATS)
      .map(([batch, stats]) => {
        const pct = stats[batchMetric];
        return `<div class="batch-bar-row">
          <div class="batch-bar-label"><strong>${batch}</strong><span>${stats.interns} intern${stats.interns > 1 ? "s" : ""}</span></div>
          <div class="batch-bar-track"><div class="batch-bar-fill ${batchMetric === "tasks" ? "alt" : ""}" style="width:${pct}%"></div></div>
          <span class="batch-bar-badge">${pct}%</span>
        </div>`;
      })
      .join("");
  }

  function setBatchMetric(metric) {
    batchMetric = metric;
    const attBtn = document.getElementById("batch-metric-att");
    const taskBtn = document.getElementById("batch-metric-task");
    attBtn.style.cssText = metric === "attendance"
      ? "border-color: var(--royal-600); background: var(--royal-600); color: #fff"
      : "";
    taskBtn.style.cssText = metric === "tasks"
      ? "border-color: var(--royal-600); background: var(--royal-600); color: #fff"
      : "";
    paintBatchBars();
  }

  const attBtn = document.getElementById("batch-metric-att");
  const taskBtn = document.getElementById("batch-metric-task");
  if (attBtn) attBtn.addEventListener("click", () => setBatchMetric("attendance"));
  if (taskBtn) taskBtn.addEventListener("click", () => setBatchMetric("tasks"));
  paintBatchBars();

  /* ---------- Chart 2: Department donut ---------- */
  const deptCanvas = document.getElementById("deptChart");
  const DEPT_COLORS = [ROYAL[600], ROYAL[400], "#0ea5a4", AMBER];

  function buildDeptChart() {
    const interns = window.AQStore.getInterns();
    const departments = ["Web Development", "AI & Machine Learning", "UI/UX Design", "App Development"];
    const counts = departments.map((d) => interns.filter((i) => i.department === d).length);
    const active = interns.filter((i) => i.status === "Active").length;
    const pct = Math.round((active / (interns.length || 1)) * 100);

    if (charts.dept) charts.dept.destroy();
    charts.dept = new Chart(deptCanvas, {
      type: "doughnut",
      data: {
        labels: departments,
        datasets: [{ data: counts, backgroundColor: DEPT_COLORS, borderWidth: 3, borderColor: "#ffffff", hoverOffset: 10 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed} interns`,
            },
          },
        },
      },
      plugins: [
        {
          id: "centerText",
          afterDraw(chart) {
            const { ctx, chartArea } = chart;
            ctx.save();
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#101828";
            ctx.font = "800 26px Poppins";
            ctx.fillText(`${pct}%`, chartArea.left + chartArea.width / 2, chartArea.top + chartArea.height / 2 - 10);
            ctx.fillStyle = "#98a2b3";
            ctx.font = "600 11px Poppins";
            ctx.fillText("Active", chartArea.left + chartArea.width / 2, chartArea.top + chartArea.height / 2 + 14);
            ctx.restore();
          },
        },
      ],
    });

    document.getElementById("dept-legend").innerHTML = departments
      .map((label, idx) => {
        const total = counts.reduce((a, b) => a + b, 0) || 1;
        return `<span style="display:inline-flex;align-items:center;gap:6px;margin:4px 12px 4px 0;font-size:.72rem;font-weight:600;color:var(--text-body)">
          <i style="width:10px;height:10px;border-radius:50%;background:${DEPT_COLORS[idx]}"></i>${label} · ${Math.round((counts[idx] / total) * 100)}%
        </span>`;
      })
      .join("");
  }
  buildDeptChart();

  /* ---------- Chart 3: Trend area chart ---------- */
  const trendCanvas = document.getElementById("trendChart");

  function buildTrendChart() {
    const metric = document.getElementById("trend-metric").value;
    const labels = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const scores = [72, 75, 74, 79, 83, 86];
    const completion = [64, 68, 70, 74, 80, 84];

    const datasets = [];
    if (metric === "both" || metric === "score")
      datasets.push({
        label: "Avg Evaluation Score",
        data: scores,
        borderColor: ROYAL[600],
        backgroundColor: (ctx) => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height || 300);
          g.addColorStop(0, "rgba(30,75,184,0.28)");
          g.addColorStop(1, "rgba(30,75,184,0)");
          return g;
        },
        fill: true,
        tension: 0.45,
        borderWidth: 2.5,
        pointRadius: 3,
      });
    if (metric === "both" || metric === "completion")
      datasets.push({
        label: "Task Completion %",
        data: completion,
        borderColor: GREEN,
        backgroundColor: (ctx) => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height || 300);
          g.addColorStop(0, "rgba(18,128,92,0.22)");
          g.addColorStop(1, "rgba(18,128,92,0)");
          return g;
        },
        fill: true,
        tension: 0.45,
        borderWidth: 2.5,
        pointRadius: 3,
      });

    if (charts.trend) charts.trend.destroy();
    charts.trend = new Chart(trendCanvas, {
      type: "line",
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        scales: {
          x: { grid: { display: false } },
          y: { min: 50, max: 100, grid: { color: "rgba(11,30,75,0.06)" } },
        },
        plugins: {
          legend: {
            display: true,
            position: "top",
            align: "end",
            labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, font: FONT },
          },
        },
      },
    });
  }
  buildTrendChart();
  document.getElementById("trend-metric").addEventListener("change", buildTrendChart);

  /* ---------- Interns table ---------- */
  const tableBody = document.getElementById("intern-table-body");

  function statusBadge(status) {
    const cls = status === "Active" ? "active" : status.toLowerCase();
    return `<span class="badge ${cls}">${status}</span>`;
  }

  function paintTable() {
    const interns = window.AQStore.getInterns();
    tableBody.innerHTML = interns
      .slice(-6)
      .reverse()
      .map((i) => {
        const initials = i.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
        return `<tr>
          <td><div class="cell-user"><span class="avatar sm">${initials}</span><div><strong>${i.name}</strong><span>${i.email}</span></div></div></td>
          <td>${i.department}</td>
          <td style="white-space:nowrap">${i.batch}</td>
          <td>${statusBadge(i.status)}</td>
          <td style="white-space:nowrap"><button class="btn-mini" data-review="${i.id}">${i.status === "Pending" ? "Review" : "Take Action"}</button></td>
        </tr>`;
      })
      .join("");
  }
  paintTable();

  /* ---------- Review modal ---------- */
  const reviewModal = document.getElementById("review-modal");

  tableBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-review]");
    if (btn) openReviewModal(btn.dataset.review);
  });

  function openReviewModal(id) {
    const intern = window.AQStore.getInterns().find((i) => i.id === id);
    if (!intern) return;

    document.getElementById("review-title").textContent = intern.name;
    document.getElementById("review-sub").textContent = `Intern ID ${intern.id} · joined ${intern.joined}`;
    document.getElementById("review-rows").innerHTML = [
      ["Email", intern.email],
      ["Department", intern.department],
      ["Batch", intern.batch],
      ["Status", intern.status],
      ["Avg Score", `${intern.score}/100`],
    ]
      .map(([k, v]) => `<div class="detail-row"><span>${k}</span><strong>${v}</strong></div>`)
      .join("");

    const actions = document.getElementById("review-actions");
    if (intern.status === "Pending") {
      actions.innerHTML = `<button class="btn btn-danger" data-act="Rejected">Reject</button>
        <button class="btn btn-success" data-act="Approved">Approve</button>`;
    } else {
      const nextStatus = intern.status === "Active" ? "Inactive" : "Active";
      actions.innerHTML = `<button class="btn btn-ghost" data-act="Pending">Mark Pending</button>
        <button class="btn btn-primary" data-act="${nextStatus}">${intern.status === "Active" ? "Deactivate" : "Activate"}</button>`;
    }

    actions.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosenStatus = btn.dataset.act;
        window.AQStore.setInternStatus(id, chosenStatus);
        paintKPIs();
        paintTable();
        buildDeptChart();
        closeModals();
        showPortalToast(`${intern.name} is now marked "${chosenStatus}".`, "success");
      });
    });

    reviewModal.classList.add("open");
  }

  /* ---------- Quick action modal ---------- */
  const quickModal = document.getElementById("quick-modal");
  const quickBody = document.getElementById("quick-modal-body");

  const QUICK_FORMS = {
    intern: {
      title: "Add Intern",
      sub: "Creates a pending intern record visible to HR.",
      fields: [
        { id: "qa-name", label: "Full Name", type: "text" },
        { id: "qa-email", label: "Email", type: "email" },
        { id: "qa-dept", label: "Department", type: "select", options: ["Web Development", "AI & Machine Learning", "UI/UX Design", "App Development"] },
        { id: "qa-batch", label: "Batch", type: "select", options: window.AQStore.getBatches().map((b) => b.batchName) },
      ],
      save() {
        const name = document.getElementById("qa-name").value.trim();
        const email = document.getElementById("qa-email").value.trim();
        if (!name || !email) {
          showPortalToast("Name and email are required.", "error");
          return false;
        }
        window.AQStore.addIntern({
          name,
          email,
          department: document.getElementById("qa-dept").value,
          batch: document.getElementById("qa-batch").value,
          joined: new Date().toISOString().slice(0, 10),
        });
        paintKPIs();
        paintTable();
        buildDeptChart();
        showPortalToast(`${name} added as a pending intern.`, "success");
        return true;
      },
    },
    task: {
      title: "Create Task",
      sub: "Assigns a task to the selected batch.",
      fields: [
        { id: "qa-task-title", label: "Task Title", type: "text" },
        { id: "qa-task-batch", label: "Assign to Batch", type: "select", options: window.AQStore.getBatches().map((b) => b.batchName) },
        { id: "qa-task-due", label: "Due Date", type: "date" },
      ],
      save() {
        const title = document.getElementById("qa-task-title").value.trim();
        if (!title) {
          showPortalToast("Task title is required.", "error");
          return false;
        }
        showPortalToast(`Task "${title}" created.`, "success");
        return true;
      },
    },
    batch: {
      title: "Create Batch",
      sub: "Opens a new internship batch.",
      fields: [
        { id: "qa-batch-name", label: "Batch Name", type: "text", placeholder: "e.g. B-2026-01" },
        { id: "qa-batch-dept", label: "Department Focus", type: "select", options: ["Web Development", "AI & Machine Learning", "UI/UX Design", "App Development"] },
        { id: "qa-batch-start", label: "Start Date", type: "date" },
      ],
      save() {
        const name = document.getElementById("qa-batch-name").value.trim();
        if (!name) {
          showPortalToast("Batch name is required.", "error");
          return false;
        }
        window.AQStore.addBatch({
          batchName: name,
          department: document.getElementById("qa-batch-dept").value,
          startDate: document.getElementById("qa-batch-start").value || new Date().toISOString().slice(0, 10),
          assignedMentor: "Hamza Siddiqui",
        });
        paintKPIs();
        showPortalToast(`Batch "${name}" created.`, "success");
        return true;
      },
    },
  };

  function openQuickModal(kind) {
    const form = QUICK_FORMS[kind];
    document.getElementById("quick-modal-title").textContent = form.title;
    document.getElementById("quick-modal-sub").textContent = form.sub;
    quickBody.innerHTML = form.fields
      .map((f) => {
        if (f.type === "select")
          return `<div class="field"><label for="${f.id}">${f.label}</label>
            <select id="${f.id}">${f.options.map((o) => `<option>${o}</option>`).join("")}</select></div>`;
        return `<div class="field"><label for="${f.id}">${f.label}</label>
          <input id="${f.id}" type="${f.type}" ${f.placeholder ? `placeholder="${f.placeholder}"` : ""} /></div>`;
      })
      .join("");
    quickBody.dataset.kind = kind;
    quickModal.classList.add("open");
  }

  document.getElementById("quick-save").addEventListener("click", () => {
    const form = QUICK_FORMS[quickBody.dataset.kind];
    if (form && form.save()) closeModals();
  });

  document.getElementById("quick-cancel").addEventListener("click", closeModals);

  function closeModals() {
    quickModal.classList.remove("open");
    reviewModal.classList.remove("open");
  }

  [quickModal, reviewModal].forEach((m) =>
    m.addEventListener("click", (e) => {
      if (e.target === m) closeModals();
    })
  );

  /* ---------- Quick actions + announcements ---------- */
  const quickGrid = document.getElementById("quick-grid");
  quickGrid.innerHTML = `
    <button class="quick-btn" data-quick="intern">${AQIcons.svg("userplus")}Add Intern</button>
    <button class="quick-btn" data-quick="task">${AQIcons.svg("check")}Create Task</button>
    <button class="quick-btn" data-quick="batch">${AQIcons.svg("layers")}Create Batch</button>`;
  quickGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-quick]");
    if (btn) openQuickModal(btn.dataset.quick);
  });

  function paintAnnouncements() {
    document.getElementById("announce-feed").innerHTML = window.AQStore
      .getAnnouncements()
      .map(
        (a) => `<div class="announce-item">
          <span class="announce-icon">${AQIcons.svg("megaphone")}</span>
          <div><h4>${a.title}</h4><p>${a.body}</p><time>${a.time}</time></div>
        </div>`
      )
      .join("");
  }
  paintAnnouncements();

  /* ---------- Pending Account Registrations ---------- */
  const pendingList = document.getElementById("pending-reg-list");
  const pendingCount = document.getElementById("pending-reg-count");

  const REG_ROLE_PILL = { Intern: "blue", Mentor: "green", HR: "amber" };

  function paintPendingRegistrations() {
    const requests = window.AQStore.getPendingRegistrations();
    pendingCount.textContent = requests.length;
    pendingCount.style.display = requests.length ? "inline-block" : "none";

    pendingList.innerHTML =
      requests
        .map(
          (r) => `<div class="away-item">
          <span class="avatar sm">${r.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}</span>
          <div class="away-meta">
            <strong>${r.name} <span class="pill ${REG_ROLE_PILL[r.role] || "gray"}">${r.role}</span></strong>
            <span>${r.email} · @${r.username}${r.batch ? " · " + r.batch : ""}${r.department ? " · " + r.department : ""}</span>
          </div>
          <div class="row-actions">
            <button class="btn-mini" data-approve-reg="${r.id}">Approve</button>
            <button class="btn-mini" data-reject-reg="${r.id}" style="border-color:var(--error);color:var(--error)">Reject</button>
          </div>
        </div>`
        )
        .join("") || `<p style="font-size:.8rem;color:var(--text-faint)">No pending registration requests.</p>`;
  }
  paintPendingRegistrations();

  pendingList.addEventListener("click", (e) => {
    const approveBtn = e.target.closest("[data-approve-reg]");
    const rejectBtn = e.target.closest("[data-reject-reg]");
    if (!approveBtn && !rejectBtn) return;

    const id = (approveBtn || rejectBtn).dataset.approveReg || (approveBtn || rejectBtn).dataset.rejectReg;
    const request = window.AQStore.getPendingRegistrations().find((r) => r.id === id);
    if (!request) return;

    if (approveBtn) {
      window.AQAuth.approveRegistration(id);
      /* Role-specific sync so approved users appear in every module immediately */
      const acct = {
        name: request.name,
        email: request.email,
        role: request.role,
        department: request.department || "",
        batch: request.batch || "",
      };
      if (acct.role === "intern") {
        const dept = acct.department || "Web Development";
        window.AQStore.addIntern({
          name: acct.name,
          email: acct.email,
          department: dept,
          batch: acct.batch || "B-2025-01",
          status: "Active",
          joined: new Date().toISOString().slice(0, 10),
          mentor: "Hamza Siddiqui",
          position: dept + " Intern",
          duration: "3 Months",
          score: 80,
        });
      } else {
        window.AQStore.addUser({
          name: acct.name,
          email: acct.email,
          role: acct.role,
          department: acct.department || "General",
          status: "Active",
        });
      }
      window.AQStore.addNotification({
        text: `Registration approved: ${request.name} can now sign in as ${request.role}.`,
        time: "Just now",
        unread: true,
      });
      showPortalToast(`${request.name} approved — they can now sign in.`, "success");
      paintKPIs();
      paintTable();
      buildDeptChart();
    } else {
      window.AQStore.removePendingRegistration(id);
      showPortalToast(`${request.name}'s registration request was rejected.`, "success");
    }
    paintPendingRegistrations();
  });

  /* ---------- Full-Width Recent Interns & Stack Quick Actions Below ---------- */
  (function stackBottomOperations() {
    const opsGrid = document.querySelector(".grid-ops");
    if (opsGrid) {
      opsGrid.style.display = "grid";
      opsGrid.style.gridTemplateColumns = "1fr";
      opsGrid.style.gap = "22px";
      opsGrid.style.width = "100%";
    }
  })();

  /* ---------- KPI Icons, Trend Pills & Chart Toolbar Polish ---------- */
  (function polishKPIsAndToolbar() {
    document.querySelectorAll(".trend").forEach((el) => {
      el.style.whiteSpace = "nowrap";
    });

    const barBtn = document.getElementById("mode-bar");
    const lineBtn = document.getElementById("mode-line");
    const typeSel = document.getElementById("attendance-type");
    const rangeSel = document.getElementById("attendance-range");

    if (barBtn && lineBtn && typeSel && rangeSel) {
      const card = barBtn.closest(".card");
      const head = card?.querySelector(".card-head");
      if (head) {
        head.style.display = "flex";
        head.style.alignItems = "center";
        head.style.justifyContent = "space-between";
        head.style.flexWrap = "wrap";
        head.style.gap = "12px";
      }

      const controls = document.createElement("div");
      controls.style.cssText =
        "display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-left:auto;";

      [barBtn, lineBtn].forEach((btn) => {
        btn.style.padding = "7px 12px";
        btn.style.fontSize = "0.75rem";
        btn.style.whiteSpace = "nowrap";
        controls.appendChild(btn);
      });

      [typeSel, rangeSel].forEach((sel) => {
        sel.style.padding = "7px 30px 7px 11px";
        sel.style.fontSize = "0.75rem";
        controls.appendChild(sel);
      });

      if (head) head.appendChild(controls);
    }

    const kpiIcons = [
      `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1e4bb8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
      `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#12805c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>`,
      `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#b54708" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
      `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#12805c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/></svg>`
    ];

    const kpiIds = ["kpi-total", "kpi-active", "kpi-batches", "kpi-attendance"];
    kpiIds.forEach((id, idx) => {
      const valEl = document.getElementById(id);
      if (!valEl) return;
      const card = valEl.closest(".kpi, .kpi-card, .stat-card, .card") || valEl.parentElement?.parentElement;
      if (!card) return;
      const iconBox = card.querySelector(".kpi-icon") || Array.from(card.children).find(
        (child) => !child.contains(valEl) && (child.className.includes("icon") || child.children.length === 0)
      );
      if (iconBox && !iconBox.innerHTML.trim()) {
        iconBox.innerHTML = kpiIcons[idx];
      }
    });
  })();
}
