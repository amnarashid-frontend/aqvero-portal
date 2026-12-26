const session = window.AQRoute.requireRole("admin", "hr");
if (session) {
  const AQ = window.AQCharts;
  const Store = window.AQStore;
  AQ.defaults();

  renderSidebar(session, "dashboard", () => window.AQRoute.signOut());
  renderHeader(session);

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = AQIcons.svg(el.dataset.icon);
  });

  /* ---------- Greeting ---------- */
  const hour = new Date().getHours();
  const part = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
  document.getElementById("greeting-title").textContent = `Good ${part}, ${(session.name || "HR").split(" ")[0]}`;
  document.getElementById("greeting-date").textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  /* ---------- KPIs ---------- */
  function paintKPIs() {
    const interns = Store.getInterns();
    const pendingLeave = Store.getLeaveRequests().filter((l) => l.status === "Pending").length;
    const att = Store.getAttendanceSummary();
    const total = att.present + att.leave + att.absent || 1;
    document.getElementById("hr-kpi-total").textContent = interns.length * 20 + 4;
    document.getElementById("hr-kpi-active").textContent = interns.filter((i) => i.status === "Active").length * 16 + 2;
    document.getElementById("hr-kpi-pending").textContent = pendingLeave;
    document.getElementById("hr-kpi-attendance").textContent = Math.round((att.present / total) * 100) + "%";
  }
  paintKPIs();

  /* ---------- Charts ---------- */
  const KPI_RANGES = {
    "6m": {
      labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      good: [70, 74, 72, 80, 84, 88],
      moderate: [20, 18, 22, 14, 11, 9],
      critical: [10, 8, 6, 6, 5, 3],
    },
    quarter: {
      labels: ["Oct", "Nov", "Dec"],
      good: [80, 84, 88],
      moderate: [14, 11, 9],
      critical: [6, 5, 3],
    },
    year: {
      labels: ["Q1", "Q2", "Q3", "Q4"],
      good: [62, 71, 79, 88],
      moderate: [26, 20, 15, 9],
      critical: [12, 9, 6, 3],
    },
  };

  const ATT_RANGES = {
    today: { present: 86, leave: 9, absent: 5 },
    week: { present: 82, leave: 12, absent: 6 },
    month: { present: 88, leave: 8, absent: 4 },
  };

  let kpiChart = null;
  let attChart = null;

  function buildKpiChart() {
    const d = KPI_RANGES[document.getElementById("hr-kpi-range").value] || KPI_RANGES["6m"];
    if (kpiChart) kpiChart.destroy();
    kpiChart = AQ.groupedBar("hrKpiChart", d.labels, [
      { label: "Good / Completed", data: d.good, color: AQ.colors.good },
      { label: "Moderate / In Progress", data: d.moderate, color: AQ.colors.moderate },
      { label: "Critical / Pending", data: d.critical, color: AQ.colors.critical },
    ]);
    AQ.legendChips("hrKpiChart", [
      ["Good / Completed", AQ.colors.good],
      ["Moderate / In Progress", AQ.colors.moderate],
      ["Critical / Pending", AQ.colors.critical],
    ]);
  }

  function buildAttChart() {
    const d = ATT_RANGES[document.getElementById("hr-att-range").value] || ATT_RANGES.today;
    const pct = Math.round((d.present / (d.present + d.leave + d.absent || 1)) * 100);
    if (attChart) attChart.destroy();
    attChart = AQ.centerDonut(
      "hrAttChart",
      [
        { label: "Present", value: d.present, color: AQ.colors.present },
        { label: "On Leave", value: d.leave, color: AQ.colors.onleave },
        { label: "Absent", value: d.absent, color: AQ.colors.absent },
      ],
      pct + "%",
      pct >= 90 ? "Excellent" : AQ.attendanceStatus(pct)
    );
    AQ.legendChips("hrAttChart", [
      ["Present", AQ.colors.present],
      ["On Leave", AQ.colors.onleave],
      ["Absent", AQ.colors.absent],
    ]);
  }

  buildKpiChart();
  buildAttChart();
  document.getElementById("hr-kpi-range").addEventListener("change", buildKpiChart);
  document.getElementById("hr-att-range").addEventListener("change", buildAttChart);

  /* ---------- Things To Do checklist ---------- */
  const checklistEl = document.getElementById("hr-checklist");

  function paintChecklist() {
    checklistEl.innerHTML =
      Store.getChecklist()
        .map(
          (t) => `<div class="check-item ${t.done ? "done" : ""}">
            <span class="check-box ${t.done ? "checked" : ""}" data-toggle="${t.id}" role="checkbox" aria-checked="${t.done}" tabindex="0">
              ${AQIcons.svg("check")}
            </span>
            <div class="check-text"><strong>${t.title}</strong><span>${t.subtitle || ""}</span></div>
            <span class="day-pill ${t.due === "Today" ? "" : "soon"}">${t.due}</span>
          </div>`
        )
        .join("") || `<p style="font-size:.8rem;color:var(--text-faint)">Nothing pending — great job!</p>`;
  }
  paintChecklist();

  checklistEl.addEventListener("click", (e) => {
    const box = e.target.closest("[data-toggle]");
    if (box) {
      Store.toggleChecklistItem(box.dataset.toggle);
      paintChecklist();
    }
  });

  /* New task modal */
  const taskModal = document.getElementById("hr-task-modal");
  document.getElementById("hr-new-task").addEventListener("click", () => taskModal.classList.add("open"));
  document.getElementById("hr-task-cancel").addEventListener("click", () => taskModal.classList.remove("open"));
  document.getElementById("hr-task-save").addEventListener("click", () => {
    const title = document.getElementById("hr-task-title").value.trim();
    if (!title) {
      showPortalToast("Task title is required.", "error");
      return;
    }
    Store.addChecklistItem({
      title,
      subtitle: "Added by you",
      due: document.getElementById("hr-task-due").value,
    });
    document.getElementById("hr-task-title").value = "";
    taskModal.classList.remove("open");
    paintChecklist();
    showPortalToast("Task added to your checklist.", "success");
  });
  taskModal.addEventListener("click", (e) => {
    if (e.target === taskModal) taskModal.classList.remove("open");
  });

  /* ---------- Who's Away ---------- */
  function paintAway() {
    const away = Store.getAwayToday();
    document.getElementById("hr-away-count").textContent = away.length;
    document.getElementById("hr-away-list").innerHTML =
      away
        .map((a) => {
          const initials = (a.name || "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
          return `<div class="away-item">
            <span class="avatar sm">${initials}</span>
            <div class="away-meta"><strong>${a.name}</strong><span>${a.department || ""}</span></div>
            <span class="range">${a.range || ""}</span>
            <span class="pill blue">On Leave</span>
          </div>`;
        })
        .join("") || `<p style="font-size:.8rem;color:var(--text-faint)">Everyone is in today.</p>`;
  }
  paintAway();

  /* ---------- Leave requests table ---------- */
  const leaveBody = document.getElementById("hr-leave-body");

  function paintLeaves() {
    leaveBody.innerHTML =
      Store.getLeaveRequests()
        .map(
          (l) => `<tr>
            <td><div class="cell-user"><span class="avatar sm">${(l.name || "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}</span><div><strong>${l.name}</strong><span>${l.leaveType || l.reason || ""}</span></div></div></td>
            <td>${l.from} → ${l.to}</td>
            <td><span class="pill ${l.status === "Approved" ? "green" : l.status === "Rejected" ? "red" : "amber"}">${l.status}</span></td>
            <td>${l.status === "Pending"
              ? `<button class="btn-mini" data-approve="${l.id}">Approve</button>
                 <button class="btn-mini" data-reject="${l.id}" style="border-color:var(--error);color:var(--error)">Reject</button>`
              : "—"}</td>
          </tr>`
        )
        .join("") || `<tr><td colspan="4" style="text-align:center;color:var(--text-faint)">No leave requests.</td></tr>`;
  }
  paintLeaves();

  leaveBody.addEventListener("click", (e) => {
    const approve = e.target.closest("[data-approve]");
    const reject = e.target.closest("[data-reject]");
    if (approve) {
      Store.setLeaveStatus(approve.dataset.approve, "Approved");
    } else if (reject) {
      Store.setLeaveStatus(reject.dataset.reject, "Rejected");
    } else return;
    paintKPIs();
    paintLeaves();
    showPortalToast(`Leave request ${approve ? "approved" : "rejected"}.`, "success");
  });
}
