const session = window.AQRoute.requireRole("admin", "intern");
if (session) {
  const AQ = window.AQCharts;
  const Store = window.AQStore;
  AQ.defaults();

  renderSidebar(session, "dashboard", () => window.AQRoute.signOut());
  renderHeader(session);

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = AQIcons.svg(el.dataset.icon);
  });

  /* ---------- Profile (session intern, seeded fallback) ---------- */
  const me = Store.getInternProfile() || {};
  const initials = (me.name || session.name || "IN")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  document.getElementById("i-avatar").textContent = initials;
  document.getElementById("i-name").textContent = me.name || session.name;
  document.getElementById("i-position").textContent = me.position || "Internship / Web Development";
  document.getElementById("i-meta").innerHTML = [
    ["Department", me.department || "Web Development"],
    ["Mentor", me.mentor || "Hamza Siddiqui"],
    ["Joining Date", me.joiningDate || "2025-10-01"],
    ["Duration", me.duration || "3 Months"],
  ]
    .map(([k, v]) => `<span>${k}: <strong>${v}</strong></span>`)
    .join("") + `<span>Status: <strong><span class="pill green">${me.status || "Active"}</span></strong></span>`;

  /* ---------- Live clock (shared Royal Blue banner handles ticking + status pill) ---------- */
  function fmtTime(iso) {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  const clockBtn = document.getElementById("clock-btn");

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function paintClock() {
    const open = Store.openTimeLog();
    if (open) {
      clockBtn.textContent = `Check Out · since ${fmtTime(open.in)}`;
      clockBtn.classList.add("clocked-in");
    } else {
      clockBtn.textContent = "Check In";
      clockBtn.classList.remove("clocked-in");
    }
  }
  paintClock();

  clockBtn.addEventListener("click", () => {
    const open = Store.openTimeLog();
    if (open) {
      const entry = Store.clockOut(new Date().toISOString());
      const hours = ((new Date(entry.out) - new Date(entry.in)) / 3600000).toFixed(1);
      markTodayPresent(fmtTime(entry.in), fmtTime(entry.out), Number(hours));
      showPortalToast(`Checked out at ${fmtTime(entry.out)} · ${hours} hours logged.`, "success");
    } else {
      const entry = Store.clockIn(new Date().toISOString());
      markTodayPresent(fmtTime(entry.in), "Not checked out", "");
      showPortalToast(`Checked in at ${fmtTime(entry.in)}. Have a productive day!`, "success");
    }
    paintClock();
    paintCalendar();
    paintMonthSummary();
  });

  function markTodayPresent(inTime, outTime, hours) {
    const logs = Store.getAttendanceLogs();
    const date = todayStr();
    const existing = logs.find((l) => l.date === date);
    if (existing) {
      existing.status = "Present";
      if (inTime && inTime !== "—") existing.in = inTime;
      if (outTime && outTime !== "Not checked out") existing.out = outTime;
      if (hours) existing.hours = hours;
      Store.updateAttendanceLog(existing);
    } else {
      Store.addAttendanceLog({ date, in: inTime, out: outTime, hours: hours || 0, status: "Present" });
    }
  }

  /* ---------- KPIs (profile attendance + task list) ---------- */
  const myTasks = Store.getTaskList().filter((t) => t.assignedTo === (me.name || session.name));
  const done = myTasks.filter((t) => t.status === "Completed").length;

  function refreshKPIs() {
    const logs = Store.getAttendanceLogs();
    const present = logs.filter((l) => l.status === "Present").length;
    const completedTasks = done || Number(me.completedTasks) || 4;
    const pendingTasks = myTasks.filter((t) => t.status !== "Completed").length || Number(me.pendingTasks) || 3;
    document.getElementById("i-kpi-att").textContent = `${me.attendancePct || 92}%`;
    document.getElementById("i-kpi-present").textContent = Math.max(present, Number(me.presentDays) || 22);
    document.getElementById("i-kpi-done").textContent = completedTasks;
    document.getElementById("i-kpi-pending").textContent = pendingTasks;
  }
  refreshKPIs();

  /* ---------- Attendance calendar ---------- */
  const CAL_COLORS = { Present: "#34d399", "On Leave": "#f59e0b", Absent: "#f87171" };
  let calYear, calMonth; // calMonth 0-indexed

  function resetCalToToday() {
    const now = new Date();
    calYear = now.getFullYear();
    calMonth = now.getMonth();
  }
  resetCalToToday();

  function logFor(dateStr) {
    return Store.getAttendanceLogs().find((l) => l.date === dateStr) || null;
  }

  function dateStrOf(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function paintCalendar() {
    const grid = document.getElementById("cal-days");
    document.getElementById("cal-label").textContent = new Date(calYear, calMonth, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

    const first = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const today = new Date();
    const todayStr = dateStrOf(today.getFullYear(), today.getMonth(), today.getDate());

    let html = "";
    for (let i = 0; i < first; i++) html += `<span class="cal-day empty"></span>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = dateStrOf(calYear, calMonth, d);
      const dow = new Date(calYear, calMonth, d).getDay();
      const isWeekend = dow === 0 || dow === 6;
      const log = logFor(dateStr);
      const color = log ? CAL_COLORS[log.status] || "var(--royal-400)" : "";

      let cls = "cal-day";
      if (!log && isWeekend) cls += " weekend";
      if (dateStr === todayStr) cls += " today";
      if (log) cls += " colored";

      html += `<button type="button" class="${cls}" data-date="${dateStr}" aria-label="${dateStr}${log ? `, ${log.status}` : isWeekend ? ", Weekend" : ", No attendance record"}" ${color ? `style="background:${color};border-color:${color};color:#fff"` : ""}>
        <span class="cal-num">${d}</span>
        ${log ? `<span class="cal-state">${log.status}</span>` : isWeekend ? `<span class="cal-state">Weekend</span>` : ""}
      </button>`;
    }
    grid.innerHTML = html;
  }

  function paintMonthSummary() {
    document.getElementById("cal-sum-label").textContent = new Date(calYear, calMonth, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const logs = Store.getAttendanceLogs().filter((l) => {
      const [y, m] = l.date.split("-").map(Number);
      return y === calYear && m - 1 === calMonth;
    });
    const present = logs.filter((l) => l.status === "Present").length;
    const leave = logs.filter((l) => l.status === "On Leave").length;
    const absent = logs.filter((l) => l.status === "Absent").length;
    const weekends = Array.from({ length: new Date(calYear, calMonth + 1, 0).getDate() }, (_, i) => new Date(calYear, calMonth, i + 1).getDay()).filter((d) => d === 0 || d === 6).length;
    const workingDays = logs.length || 1;
    const pct = Math.round((present / workingDays) * 100);

    document.getElementById("cal-summary").innerHTML = `
      <div class="cal-sum-row"><span>Present</span><strong style="color:#12805c">${present}</strong></div>
      <div class="cal-sum-row"><span>On Leave</span><strong style="color:#b54708">${leave}</strong></div>
      <div class="cal-sum-row"><span>Absent</span><strong style="color:#d92d20">${absent}</strong></div>
      <div class="cal-sum-row"><span>Weekends</span><strong style="color:var(--royal-600)">${weekends}</strong></div>
      <div class="cal-sum-row cal-sum-total"><span>Attendance</span><strong>${pct}%</strong></div>`;
  }

  document.getElementById("cal-prev").addEventListener("click", () => {
    calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; }
    paintCalendar(); paintMonthSummary();
  });
  document.getElementById("cal-next").addEventListener("click", () => {
    calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; }
    paintCalendar(); paintMonthSummary();
  });
  document.getElementById("cal-today").addEventListener("click", () => {
    resetCalToToday();
    paintCalendar(); paintMonthSummary();
  });

  /* ---------- Day detail modal ---------- */
  const calModal = document.getElementById("cal-modal");
  document.getElementById("cal-days").addEventListener("click", (e) => {
    const cell = e.target.closest("[data-date]");
    if (!cell) return;
    const dateStr = cell.dataset.date;
    const log = logFor(dateStr);
    const [y, m, d] = dateStr.split("-").map(Number);
    const pretty = new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

    document.getElementById("cal-modal-title").textContent = pretty;
    document.getElementById("cal-modal-sub").textContent = "Attendance record for this day";
    document.getElementById("cal-modal-rows").innerHTML = log
      ? [
          ["Check-In", log.in || "Not recorded"],
          ["Check-Out", log.out || "Not recorded"],
          ["Total Working Hours", log.hours ? `${log.hours} hrs` : "Not recorded"],
          ["Status", `<span class="pill ${log.status === "Present" ? "green" : log.status === "On Leave" ? "amber" : "red"}">${log.status}</span>`],
        ].map(([k, v]) => `<div class="detail-row"><span>${k}</span><strong>${v}</strong></div>`).join("")
      : `<div class="detail-row"><span>Status</span><strong>No record</strong></div>`;
    calModal.classList.add("open");
  });
  document.getElementById("cal-modal-close").addEventListener("click", () => calModal.classList.remove("open"));
  calModal.addEventListener("click", (e) => {
    if (e.target === calModal) calModal.classList.remove("open");
  });

  paintCalendar();
  paintMonthSummary();

  /* ---------- My Things To Do (status cycle) ---------- */
  const checklistEl = document.getElementById("i-checklist");
  const STATUS_FLOW = ["To Do", "In Progress", "Submitted"];

  function paintChecklist() {
    checklistEl.innerHTML =
      Store.getChecklist()
        .map((t) => {
          const stage = t.done ? 2 : t.stage || 0;
          return `<div class="check-item ${stage === 2 ? "done" : ""}">
            <span class="check-box ${stage === 2 ? "checked" : ""}" data-advance="${t.id}" role="button" tabindex="0" title="Advance status">
              ${AQIcons.svg("check")}
            </span>
            <div class="check-text"><strong>${t.title}</strong><span>${STATUS_FLOW[stage]}</span></div>
            <span class="day-pill ${t.due === "Today" ? "" : "soon"}">${t.due}</span>
          </div>`;
        })
        .join("") || `<p style="font-size:.8rem;color:var(--text-faint)">No tasks yet. Your workspace is clear.</p>`;
  }
  paintChecklist();

  checklistEl.addEventListener("click", (e) => {
    const box = e.target.closest("[data-advance]");
    if (!box) return;
    const task = Store.getChecklist().find((t) => t.id === box.dataset.advance);
    if (!task) return;
    const stage = task.done ? 2 : task.stage || 0;
    const next = (stage + 1) % 3;
    Store.setChecklistStage(task.id, next);
    showPortalToast(`"${task.title}" moved to ${STATUS_FLOW[next]}.`, "success");
    paintChecklist();
  });

  /* ---------- Leave balance ---------- */
  document.getElementById("i-leave-left").textContent = me.leaveBalance || 0;
  document.getElementById("i-leave-used").textContent = me.leaveUsed || 0;

  /* ---------- Announcements ---------- */
  document.getElementById("i-announcements").innerHTML =
    Store.getAnnouncements()
      .map(
        (a) => `<div class="announce-item">
          <span class="announce-icon">${AQIcons.svg("megaphone")}</span>
          <div><h4>${a.title}</h4><p>${a.body}</p><time>${a.time}</time></div>
        </div>`
      )
      .join("") || `<p style="font-size:.8rem;color:var(--text-faint)">No announcements yet.</p>`;
}
