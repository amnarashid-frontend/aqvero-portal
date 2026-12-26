/* ============================================================
   AQVERO TECHNOLOGIES — batches.js
   Shared Batches Management module for Admin & HR pages.
   Exposes: window.AQBatches.init()
   ============================================================ */

window.AQBatches = {
  init() {
    const Store = window.AQStore;
    const state = { search: "", dept: "all", status: "all" };

    const els = {
      strip: {
        total: document.getElementById("bm-total"),
        active: document.getElementById("bm-active"),
        upcoming: document.getElementById("bm-upcoming"),
        interns: document.getElementById("bm-interns"),
      },
      search: document.getElementById("bm-search"),
      dept: document.getElementById("bm-dept"),
      status: document.getElementById("bm-status"),
      addBtn: document.getElementById("bm-add"),
      body: document.getElementById("bm-body"),
      count: document.getElementById("bm-count"),
      createModal: document.getElementById("bm-create-modal"),
      editModal: document.getElementById("bm-edit-modal"),
      internsModal: document.getElementById("bm-interns-modal"),
    };

    const DEPARTMENTS = ["Web Development", "AI & Machine Learning", "UI/UX Design", "App Development"];
    const MENTORS = ["Hamza Siddiqui", "Meera Iyer", "Vikram Singh"];
    const STATUSES = ["Active", "Upcoming", "Completed"];

    els.dept.innerHTML = `<option value="all">All Departments</option>` + DEPARTMENTS.map((d) => `<option>${d}</option>`).join("");
    els.status.innerHTML = `<option value="all">All Statuses</option>` + STATUSES.map((s) => `<option>${s}</option>`).join("");

    function pillFor(status) {
      const map = { Active: "green", Upcoming: "blue", Completed: "gray" };
      return `<span class="pill ${map[status] || "gray"}">${status}</span>`;
    }

    function fmtDate(d) {
      if (!d) return "—";
      return new Date(d + "T00:00:00").toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
    }

    function internsInBatch(batchName) {
      return Store.getInterns().filter((i) => i.batch === batchName);
    }

    /* Live enrolled count: stored count + any intern records pointing at the batch */
    function enrolledCount(batch) {
      const live = internsInBatch(batch.batchName).length;
      return Math.max(batch.internCount || 0, live);
    }

    /* ---------- KPI strip ---------- */
    function paintStrip() {
      const batches = Store.getBatches();
      els.strip.total.textContent = batches.length;
      els.strip.active.textContent = batches.filter((b) => b.status === "Active").length;
      els.strip.upcoming.textContent = batches.filter((b) => b.status === "Upcoming").length;
      els.strip.interns.textContent = batches.reduce((sum, b) => sum + enrolledCount(b), 0);
    }

    /* ---------- Filtering ---------- */
    function filtered() {
      return Store.getBatches().filter((b) => {
        const q = state.search.toLowerCase();
        const matchQ = !q || (b.batchName || "").toLowerCase().includes(q) || (b.assignedMentor || "").toLowerCase().includes(q);
        const matchDept = state.dept === "all" || b.department === state.dept;
        const matchStatus = state.status === "all" || b.status === state.status;
        return matchQ && matchDept && matchStatus;
      });
    }

    /* ---------- Table ---------- */
    function paintTable() {
      const rows = filtered();
      els.count.textContent = `${rows.length} batch${rows.length === 1 ? "" : "es"} found`;
      els.body.innerHTML =
        rows
          .map(
            (b) => `<tr>
              <td><strong style="color:var(--text-strong)">${b.batchName}</strong></td>
              <td>${b.department}</td>
              <td>${b.assignedMentor || "—"}</td>
              <td style="white-space:nowrap">${fmtDate(b.startDate)} <span style="color:var(--text-faint)">–</span> ${fmtDate(b.endDate)}</td>
              <td><span class="pill blue">${enrolledCount(b)} interns</span></td>
              <td>${pillFor(b.status)}</td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn" data-view="${b.id}" title="View interns">${AQIcons.svg("users")}</button>
                  <button class="icon-btn" data-edit="${b.id}" title="Edit / assign mentor">${AQIcons.svg("clipboard")}</button>
                  <button class="icon-btn" data-toggle="${b.id}" title="${b.status === "Completed" ? "Reopen batch" : "Complete / archive"}">${AQIcons.svg(b.status === "Completed" ? "check" : "folder")}</button>
                </div>
              </td>
            </tr>`
          )
          .join("") ||
        `<tr><td colspan="7" style="text-align:center;color:var(--text-faint);padding:30px 0">No batches match your filters.</td></tr>`;
    }

    function repaint() {
      paintStrip();
      paintTable();
    }

    /* ---------- Filter events ---------- */
    els.search.addEventListener("input", () => {
      state.search = els.search.value;
      paintTable();
    });
    [els.dept, els.status].forEach((sel) =>
      sel.addEventListener("change", () => {
        state.dept = els.dept.value;
        state.status = els.status.value;
        paintTable();
      })
    );

    /* ---------- Create modal ---------- */
    function batchFormFields(prefix, batch = {}) {
      return `
        <div class="field"><label for="${prefix}-name">Batch Code</label>
          <input id="${prefix}-name" type="text" value="${batch.batchName || ""}" placeholder="e.g. B-2026-02" /></div>
        <div class="field"><label for="${prefix}-dept">Department</label>
          <select id="${prefix}-dept">${DEPARTMENTS.map((d) => `<option ${batch.department === d ? "selected" : ""}>${d}</option>`).join("")}</select></div>
        <div class="field"><label for="${prefix}-mentor">Assigned Mentor</label>
          <select id="${prefix}-mentor">${MENTORS.map((m) => `<option ${batch.assignedMentor === m ? "selected" : ""}>${m}</option>`).join("")}</select></div>
        <div class="grid-2" style="gap:10px">
          <div class="field"><label for="${prefix}-start">Start Date</label>
            <input id="${prefix}-start" type="date" value="${batch.startDate || ""}" /></div>
          <div class="field"><label for="${prefix}-end">End Date</label>
            <input id="${prefix}-end" type="date" value="${batch.endDate || ""}" /></div>
        </div>
        <div class="field"><label for="${prefix}-status">Status</label>
          <select id="${prefix}-status">${STATUSES.map((s) => `<option ${batch.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>`;
    }

    function readBatchForm(prefix) {
      const val = (id) => document.getElementById(id).value.trim();
      return {
        batchName: val(`${prefix}-name`),
        department: val(`${prefix}-dept`),
        assignedMentor: val(`${prefix}-mentor`),
        startDate: val(`${prefix}-start`),
        endDate: val(`${prefix}-end`),
        status: val(`${prefix}-status`),
      };
    }

    function closeModals() {
      [els.createModal, els.editModal, els.internsModal].forEach((m) => m.classList.remove("open"));
    }

    [els.createModal, els.editModal, els.internsModal].forEach((m) =>
      m.addEventListener("click", (e) => {
        if (e.target === m) closeModals();
      })
    );

    els.addBtn.addEventListener("click", () => {
      document.getElementById("bm-create-body").innerHTML = batchFormFields("nb");
      els.createModal.classList.add("open");
    });

    document.getElementById("bm-create-cancel").addEventListener("click", closeModals);
    document.getElementById("bm-create-save").addEventListener("click", () => {
      const data = readBatchForm("nb");
      if (!data.batchName) {
        showPortalToast("Batch code is required.", "error");
        return;
      }
      if (Store.getBatches().some((b) => b.batchName.toLowerCase() === data.batchName.toLowerCase())) {
        showPortalToast("A batch with this code already exists.", "error");
        return;
      }
      Store.addBatch({ ...data, internCount: 0 });
      closeModals();
      repaint();
      showPortalToast(`Batch "${data.batchName}" created.`, "success");
    });

    /* ---------- Table actions (event delegation) ---------- */
    els.body.addEventListener("click", (e) => {
      const view = e.target.closest("[data-view]");
      const edit = e.target.closest("[data-edit]");
      const toggle = e.target.closest("[data-toggle]");
      const id = (view || edit || toggle).dataset.view || (view || edit || toggle).dataset.edit || (view || edit || toggle).dataset.toggle;
      const batch = Store.getBatches().find((b) => b.id === id);
      if (!batch) return;

      if (view) {
        const interns = internsInBatch(batch.batchName);
        document.getElementById("bm-interns-title").textContent = `Interns in ${batch.batchName}`;
        document.getElementById("bm-interns-rows").innerHTML = interns.length
          ? interns
              .map(
                (i) => `<div class="detail-row">
                  <span>${i.name}</span>
                  <strong>${i.department} · <span class="pill ${i.status === "Active" ? "green" : i.status === "Pending" ? "amber" : "blue"}">${i.status}</span></strong>
                </div>`
              )
              .join("")
          : `<p style="font-size:.8rem;color:var(--text-faint);text-align:center;padding:14px 0">No interns enrolled in this batch yet.</p>`;
        els.internsModal.classList.add("open");
      } else if (edit) {
        document.getElementById("bm-edit-title").textContent = `Edit ${batch.batchName}`;
        document.getElementById("bm-edit-body").innerHTML = batchFormFields("eb", batch);
        document.getElementById("bm-edit-save").dataset.id = batch.id;
        els.editModal.classList.add("open");
      } else if (toggle) {
        const next = batch.status === "Completed" ? "Active" : "Completed";
        Store.updateBatch(batch.id, { status: next });
        repaint();
        showPortalToast(`${batch.batchName} is now ${next}.`, "success");
      }
    });

    document.getElementById("bm-interns-close").addEventListener("click", closeModals);
    document.getElementById("bm-edit-cancel").addEventListener("click", closeModals);
    document.getElementById("bm-edit-save").addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.id;
      const data = readBatchForm("eb");
      if (!data.batchName) {
        showPortalToast("Batch code is required.", "error");
        return;
      }
      Store.updateBatch(id, data);
      closeModals();
      repaint();
      showPortalToast(`${data.batchName} updated.`, "success");
    });

    repaint();
  },
};
