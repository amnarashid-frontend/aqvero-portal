/* Shared team attendance calendar for HR and management dashboards. */
const teamCalendarStore = window.AQStore;
const teamCalendarColors = { Present: "#34d399", "On Leave": "#f59e0b", Absent: "#f87171" };
let teamCalendarYear = new Date().getFullYear();
let teamCalendarMonth = new Date().getMonth();

function teamDateString(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function teamLogFor(date) {
  return teamCalendarStore.getAttendanceLogs().find((entry) => entry.date === date) || null;
}

function paintTeamCalendar() {
  const grid = document.getElementById("cal-days");
  if (!grid) return;

  const label = document.getElementById("cal-label");
  const summaryLabel = document.getElementById("cal-sum-label");
  const current = new Date(teamCalendarYear, teamCalendarMonth, 1);
  const monthName = current.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  label.textContent = monthName;
  summaryLabel.textContent = monthName;

  const firstDay = current.getDay();
  const daysInMonth = new Date(teamCalendarYear, teamCalendarMonth + 1, 0).getDate();
  const today = new Date();
  const todayKey = teamDateString(today.getFullYear(), today.getMonth(), today.getDate());
  let html = "";

  for (let index = 0; index < firstDay; index += 1) html += '<span class="cal-day empty"></span>';
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = teamDateString(teamCalendarYear, teamCalendarMonth, day);
    const weekday = new Date(teamCalendarYear, teamCalendarMonth, day).getDay();
    const log = teamLogFor(date);
    const weekend = weekday === 0 || weekday === 6;
    const status = log ? log.status : weekend ? "Weekend" : "No record";
    const color = log ? teamCalendarColors[log.status] || "" : "";
    const classes = `cal-day${weekend && !log ? " weekend" : ""}${date === todayKey ? " today" : ""}${log ? " colored" : ""}`;
    html += `<button type="button" class="${classes}" data-date="${date}" aria-label="${date}, ${status}" ${color ? `style="background:${color};border-color:${color};color:#fff"` : ""}>
      <span class="cal-num">${day}</span><span class="cal-state">${status}</span>
    </button>`;
  }
  grid.innerHTML = html;

  const logs = teamCalendarStore.getAttendanceLogs().filter((entry) => entry.date.startsWith(`${teamCalendarYear}-${String(teamCalendarMonth + 1).padStart(2, "0")}-`));
  const present = logs.filter((entry) => entry.status === "Present").length;
  const leave = logs.filter((entry) => entry.status === "On Leave").length;
  const absent = logs.filter((entry) => entry.status === "Absent").length;
  const weekends = Array.from({ length: daysInMonth }, (_, index) => new Date(teamCalendarYear, teamCalendarMonth, index + 1).getDay()).filter((day) => day === 0 || day === 6).length;
  const totalTracked = present + leave + absent || 1;
  document.getElementById("cal-summary").innerHTML = `
    <div class="cal-sum-row"><span>Present</span><strong style="color:#12805c">${present}</strong></div>
    <div class="cal-sum-row"><span>On Leave</span><strong style="color:#b54708">${leave}</strong></div>
    <div class="cal-sum-row"><span>Absent</span><strong style="color:#d92d20">${absent}</strong></div>
    <div class="cal-sum-row"><span>Weekends</span><strong style="color:var(--royal-600)">${weekends}</strong></div>
    <div class="cal-sum-row cal-sum-total"><span>Attendance</span><strong>${Math.round((present / totalTracked) * 100)}%</strong></div>`;
}

document.getElementById("cal-prev")?.addEventListener("click", () => {
  teamCalendarMonth -= 1;
  if (teamCalendarMonth < 0) { teamCalendarMonth = 11; teamCalendarYear -= 1; }
  paintTeamCalendar();
});
document.getElementById("cal-next")?.addEventListener("click", () => {
  teamCalendarMonth += 1;
  if (teamCalendarMonth > 11) { teamCalendarMonth = 0; teamCalendarYear += 1; }
  paintTeamCalendar();
});
document.getElementById("cal-today")?.addEventListener("click", () => {
  const today = new Date();
  teamCalendarYear = today.getFullYear();
  teamCalendarMonth = today.getMonth();
  paintTeamCalendar();
});

document.getElementById("cal-days")?.addEventListener("click", (event) => {
  const cell = event.target.closest("[data-date]");
  const modal = document.getElementById("cal-modal");
  if (!cell || !modal) return;
  const log = teamLogFor(cell.dataset.date);
  document.getElementById("cal-modal-title").textContent = new Date(`${cell.dataset.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  document.getElementById("cal-modal-sub").textContent = "Team attendance record for this day";
  document.getElementById("cal-modal-rows").innerHTML = log
    ? `<div class="detail-row"><span>Check-In</span><strong>${log.in || "Not recorded"}</strong></div><div class="detail-row"><span>Check-Out</span><strong>${log.out || "Not recorded"}</strong></div><div class="detail-row"><span>Status</span><strong>${log.status}</strong></div>`
    : '<div class="detail-row"><span>Status</span><strong>No attendance record</strong></div>';
  modal.classList.add("open");
});
document.getElementById("cal-modal-close")?.addEventListener("click", () => document.getElementById("cal-modal").classList.remove("open"));
document.getElementById("cal-modal")?.addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.classList.remove("open");
});

paintTeamCalendar();
