const session = window.AQRoute.requireRole("admin", "mentor");
if (session) {
  renderSidebar(session, "interns", () => window.AQRoute.signOut());
  renderHeader(session);

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = AQIcons.svg(el.dataset.icon);
  });

  const Store = window.AQStore;
  const interns = Store.getMentorInterns(session.name);

  /* ---------- Summary strip ---------- */
  document.getElementById("mi-total").textContent = interns.length;
  document.getElementById("mi-active").textContent = interns.filter((i) => i.status === "Active").length;
  document.getElementById("mi-avg").textContent = interns.length
    ? Math.round(interns.reduce((a, i) => a + (i.score || 0), 0) / interns.length) + "/100"
    : "—";
  document.getElementById("mi-att").textContent = interns.length
    ? Math.round(interns.reduce((a, i) => a + (i.attendancePct || 0), 0) / interns.length) + "%"
    : "—";

  /* ---------- Filters ---------- */
  const departments = [...new Set(interns.map((i) => i.department))];
  const deptSel = document.getElementById("mi-dept");
  deptSel.innerHTML = `<option value="all">All Departments</option>` + departments.map((d) => `<option>${d}</option>`).join("");
  let search = "";
  let dept = "all";

  function filtered() {
    return interns.filter((i) => {
      const q = search.toLowerCase();
      const matchQ = !q || i.name.toLowerCase().includes(q) || (i.email || "").toLowerCase().includes(q);
      return matchQ && (dept === "all" || i.department === dept);
    });
  }

  function pillFor(status) {
    const map = { Active: "green", Approved: "blue", Pending: "amber", Inactive: "gray", Completed: "green" };
    return `<span class="pill ${map[status] || "gray"}">${status}</span>`;
  }

  function initials(name) {
    return (name || "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  }

  function paint() {
    const rows = filtered();
    document.getElementById("mi-body").innerHTML =
      rows
        .map(
          (i) => `<tr>
            <td><div class="cell-user"><span class="avatar sm">${initials(i.name)}</span><div><strong>${i.name}</strong></div></div></td>
            <td>${i.department}</td>
            <td>${i.batch}</td>
            <td><strong style="color:var(--text-strong)">${i.score}/100</strong></td>
            <td>${i.attendancePct || "—"}%</td>
            <td>${pillFor(i.status)}</td>
            <td><button class="btn-mini" data-view="${i.id}">View Profile</button></td>
          </tr>`
        )
        .join("") ||
      `<tr><td colspan="7" style="text-align:center;color:var(--text-faint);padding:30px 0">No interns match your search.</td></tr>`;
  }
  paint();

  document.getElementById("mi-search").addEventListener("input", (e) => {
    search = e.target.value;
    paint();
  });
  deptSel.addEventListener("change", () => {
    dept = deptSel.value;
    paint();
  });

  /* ---------- Profile modal ---------- */
  const viewModal = document.getElementById("mi-view-modal");
  document.getElementById("mi-body").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-view]");
    if (!btn) return;
    const intern = interns.find((i) => i.id === btn.dataset.view);
    if (!intern) return;
    document.getElementById("mi-view-name").textContent = intern.name;
    document.getElementById("mi-view-sub").textContent = `${intern.department} · ${intern.batch}`;
    document.getElementById("mi-view-rows").innerHTML = [
      ["Status", intern.status],
      ["Avg Score", `${intern.score}/100`],
      ["Attendance", `${intern.attendancePct || "—"}%`],
      ["Batch", intern.batch],
      ["Department", intern.department],
    ]
      .map(([k, v]) => `<div class="detail-row"><span>${k}</span><strong>${v}</strong></div>`)
      .join("");
    viewModal.classList.add("open");
  });
  viewModal.addEventListener("click", (e) => {
    if (e.target === viewModal) viewModal.classList.remove("open");
  });
}
