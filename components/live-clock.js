/* ============================================================
   AQVERO TECHNOLOGIES — components/live-clock.js
   Shared Royal Blue live clock banner for all dashboards.
   Renders into #live-clock-root; auto-ticks every second.
   ============================================================ */

function initLiveClock() {
  const root = document.getElementById("live-clock-root");
  if (!root) return;

  const session = window.AQStore ? window.AQStore.getSession() : null;
  if (!session) return;

  const isIntern = session.role === "intern";

  root.innerHTML = `
    <section class="card live-clock-card">
      <div class="lc-left">
        <div class="lc-main">
          <span class="lc-time" id="lc-time">--:--:--</span>
          <span class="lc-ampm" id="lc-ampm"></span>
        </div>
        <span class="lc-sub" id="lc-sub"></span>
      </div>
      <div class="lc-right">
        <div class="lc-greet">
          <strong id="lc-greeting"></strong>
          <span>${session.title}</span>
        </div>
        <span class="pill" id="lc-status-pill"></span>
      </div>
    </section>`;

  const timeEl = root.querySelector("#lc-time");
  const ampmEl = root.querySelector("#lc-ampm");
  const subEl = root.querySelector("#lc-sub");
  const greetEl = root.querySelector("#lc-greeting");
  const statusPill = root.querySelector("#lc-status-pill");

  const pad = (n) => String(n).padStart(2, "0");

  function fmtClockTime(iso) {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function paint() {
    const now = new Date();
    let h = now.getHours();
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    timeEl.textContent = `${pad(h)}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    ampmEl.textContent = ampm;

    subEl.textContent =
      now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) +
      " · Pakistan Standard Time";

    greetEl.textContent = `Good ${now.getHours() < 12 ? "Morning" : now.getHours() < 17 ? "Afternoon" : "Evening"}, ${session.name.split(" ")[0]}`;

    if (isIntern) {
      const open = window.AQStore.openTimeLog();
      if (open) {
        statusPill.textContent = `Checked In since ${fmtClockTime(open.in)}`;
        statusPill.className = "pill green";
      } else {
        statusPill.textContent = "Ready to Check In";
        statusPill.className = "pill blue";
      }
    } else {
      statusPill.textContent = "Portal Active";
      statusPill.className = "pill green";
    }
  }

  paint();
  setInterval(paint, 1000);
  window.AQLiveClock = { refresh: paint };
}

initLiveClock();
