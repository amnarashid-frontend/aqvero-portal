const session = window.AQRoute.requireRole("admin", "mentor");
if (session) {
  const AQ = window.AQCharts;
  const Store = window.AQStore;
  AQ.defaults();

  renderSidebar(session, "dashboard", () => window.AQRoute.signOut());
  renderHeader(session);

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = AQIcons.svg(el.dataset.icon);
  });

  const hour = new Date().getHours();
  const part = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
  document.getElementById("greeting-title").textContent = `Good ${part}, ${(session.name || "Mentor").split(" ")[0]}`;
  document.getElementById("greeting-date").textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  /* Interns assigned to this mentor (admins see the first group) */
  const myInterns = Store.getMentorInterns(session.name);
  const submissions = Store.getSubmissions(session.name);

  /* ---------- KPIs ---------- */
  document.getElementById("m-kpi-interns").textContent = myInterns.length;
  document.getElementById("m-kpi-reviews").textContent = submissions.filter((s) => s.status === "Pending").length;
  const avg = myInterns.length
    ? Math.round(myInterns.reduce((a, i) => a + (i.score || 0), 0) / myInterns.length)
    : 0;
  document.getElementById("m-kpi-score").textContent = avg + "/100";

  /* ---------- Charts ---------- */
  const KPI_RANGES = {
    "6m": {
      labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      good: [66, 70, 74, 78, 82, 85],
      moderate: [24, 21, 18, 15, 12, 10],
      critical: [10, 9, 8, 7, 6, 5],
    },
    quarter: {
      labels: ["Oct", "Nov", "Dec"],
      good: [78, 82, 85],
      moderate: [15, 12, 10],
      critical: [7, 6, 5],
    },
    year: {
      labels: ["Q1", "Q2", "Q3", "Q4"],
      good: [58, 67, 76, 85],
      moderate: [30, 24, 17, 10],
      critical: [12, 9, 7, 5],
    },
  };

  const ATT_RANGES = {
    today: { present: 84, leave: 11, absent: 5 },
    week: { present: 80, leave: 14, absent: 6 },
    month: { present: 87, leave: 9, absent: 4 },
  };

  let kpiChart = null;
  let attChart = null;

  function buildKpiChart() {
    const d = KPI_RANGES[document.getElementById("m-kpi-range").value] || KPI_RANGES["6m"];
    if (kpiChart) kpiChart.destroy();
    kpiChart = AQ.groupedBar("mKpiChart", d.labels, [
      { label: "Good / Completed", data: d.good, color: AQ.colors.good },
      { label: "Moderate / In Progress", data: d.moderate, color: AQ.colors.moderate },
      { label: "Critical / Pending", data: d.critical, color: AQ.colors.critical },
    ]);
    AQ.legendChips("mKpiChart", [
      ["Good / Completed", AQ.colors.good],
      ["Moderate / In Progress", AQ.colors.moderate],
      ["Critical / Pending", AQ.colors.critical],
    ]);
  }

  function buildAttChart() {
    const d = ATT_RANGES[document.getElementById("m-att-range").value] || ATT_RANGES.today;
    const pct = Math.round((d.present / (d.present + d.leave + d.absent || 1)) * 100);
    if (attChart) attChart.destroy();
    attChart = AQ.centerDonut(
      "mAttChart",
      [
        { label: "Present", value: d.present, color: AQ.colors.present },
        { label: "On Leave", value: d.leave, color: AQ.colors.onleave },
        { label: "Absent", value: d.absent, color: AQ.colors.absent },
      ],
      pct + "%",
      pct >= 90 ? "Excellent" : AQ.attendanceStatus(pct)
    );
    AQ.legendChips("mAttChart", [
      ["Present", AQ.colors.present],
      ["On Leave", AQ.colors.onleave],
      ["Absent", AQ.colors.absent],
    ]);
  }

  buildKpiChart();
  buildAttChart();
  document.getElementById("m-kpi-range").addEventListener("change", buildKpiChart);
  document.getElementById("m-att-range").addEventListener("change", buildAttChart);

  /* ---------- Submissions table + review modal ---------- */
  const subBody = document.getElementById("m-sub-body");
  const reviewModal = document.getElementById("m-review-modal");
  let activeSubmission = null;

  function paintSubmissions() {
    const pending = submissions.filter((s) => s.status === "Pending");
    subBody.innerHTML =
      pending
        .map(
          (s) => `<tr>
            <td><div class="cell-user"><span class="avatar sm">${(s.intern || "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}</span><div><strong>${s.intern}</strong></div></div></td>
            <td>${s.task}</td>
            <td>${s.submitted}</td>
            <td><button class="btn-mini" data-review="${s.id}">Review</button></td>
          </tr>`
        )
        .join("") ||
      `<tr><td colspan="4" style="text-align:center;color:var(--text-faint)">No pending submissions — all caught up.</td></tr>`;
    document.getElementById("m-kpi-reviews").textContent = pending.length;
  }
  paintSubmissions();

  subBody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-review]");
    if (!btn) return;
    activeSubmission = submissions.find((s) => s.id === btn.dataset.review);
    if (!activeSubmission) return;
    document.getElementById("m-review-title").textContent = `Review — ${activeSubmission.intern}`;
    document.getElementById("m-review-sub").textContent = activeSubmission.task;
    document.getElementById("m-review-notes").value = activeSubmission.notes || "";
    reviewModal.classList.add("open");
  });

  document.getElementById("m-review-cancel").addEventListener("click", () => reviewModal.classList.remove("open"));
  document.getElementById("m-review-approve").addEventListener("click", () => decide("Approved", ""));
  document.getElementById("m-review-revision").addEventListener("click", () => {
    const notes = document.getElementById("m-review-notes").value.trim();
    if (!notes) {
      showPortalToast("Please add feedback notes before requesting a revision.", "error");
      return;
    }
    decide("Revision Requested", notes);
  });

  function decide(status, notes) {
    Store.setSubmissionStatus(activeSubmission.id, status, notes);
    activeSubmission.status = status;
    reviewModal.classList.remove("open");
    paintSubmissions();
    showPortalToast(`${activeSubmission.intern}'s task: ${status.toLowerCase()}.`, "success");
  }

  reviewModal.addEventListener("click", (e) => {
    if (e.target === reviewModal) reviewModal.classList.remove("open");
  });

  /* ---------- Who's Away (my interns only) ---------- */
  const away = Store.getAwayToday().filter((a) => myInterns.some((i) => i.id === a.id));
  document.getElementById("m-away-count").textContent = away.length;
  document.getElementById("m-away-list").innerHTML =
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
      .join("") ||
    `<p style="font-size:.8rem;color:var(--text-faint);padding:8px 0">None of your interns are away today.</p>`;
}
