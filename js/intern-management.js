/* ============================================================
   AQVERO TECHNOLOGIES — intern-management.js
   Shared CRUD table + filters + modals for Admin & HR
   "Intern Management" pages.
   Exposes: window.AQInternManagement.init(config)
   ============================================================ */

window.AQInternManagement = {
  init(config) {
    const Store = window.AQStore;
    const AQ = window.AQCharts;
    const state = { search: "", dept: "all", batch: "all", status: "all", page: 1, perPage: 6 };

    const els = {
      strip: {
        total: document.getElementById("im-total"),
        active: document.getElementById("im-active"),
        pending: document.getElementById("im-pending"),
        completed: document.getElementById("im-completed"),
      },
      search: document.getElementById("im-search"),
      dept: document.getElementById("im-dept"),
      batch: document.getElementById("im-batch"),
      status: document.getElementById("im-status"),
      addBtn: document.getElementById("im-add"),
      body: document.getElementById("im-body"),
      count: document.getElementById("im-count"),
      prev: document.getElementById("im-prev"),
      next: document.getElementById("im-next"),
      pages: document.getElementById("im-pages"),
      addModal: document.getElementById("im-add-modal"),
      editModal: document.getElementById("im-edit-modal"),
      viewModal: document.getElementById("im-view-modal"),
      confirmModal: document.getElementById("im-confirm-modal"),
    };

    const DEPARTMENTS = ["Web Development", "AI & Machine Learning", "UI/UX Design", "App Development"];
    const BATCHES = ["B-2025-01", "B-2025-02", "B-2025-03"];
    const MENTORS = ["Hamza Siddiqui", "Meera Iyer", "Vikram Singh"];
    const STATUSES = ["Active", "Pending", "Approved", "Inactive", "Completed"];

    /* Populate filter dropdowns */
    els.dept.innerHTML = `<option value="all">All Departments</option>` + DEPARTMENTS.map((d) => `<option>${d}</option>`).join("");
    els.batch.innerHTML = `<option value="all">All Batches</option>` + BATCHES.map((b) => `<option>${b}</option>`).join("");
    els.status.innerHTML = ["all", "Active", "Pending", "Inactive"].map((s) => `<option value="${s}">${s === "all" ? "All Statuses" : s}</option>`).join("");

    function pillFor(status) {
      const map = { Active: "green", Approved: "blue", Pending: "amber", Inactive: "gray", Completed: "green" };
      return `<span class="pill ${map[status] || "gray"}">${status}</span>`;
    }

    function initials(name) {
      return (name || "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
    }

    /* ---------- Summary strip ---------- */
    function paintStrip() {
      const interns = Store.getInterns();
      els.strip.total.textContent = interns.length;
      els.strip.active.textContent = interns.filter((i) => i.status === "Active").length;
      els.strip.pending.textContent = interns.filter((i) => i.status === "Pending").length;
      els.strip.completed.textContent = interns.filter((i) => i.status === "Completed").length;
    }

    /* ---------- Filtering + pagination ---------- */
    function filtered() {
      return Store.getInterns().filter((i) => {
        const q = state.search.toLowerCase();
        const matchQ = !q || (i.name || "").toLowerCase().includes(q) || (i.email || "").toLowerCase().includes(q);
        const matchDept = state.dept === "all" || i.department === state.dept;
        const matchBatch = state.batch === "all" || i.batch === state.batch;
        const matchStatus =
          state.status === "all" ||
          i.status === state.status ||
          (state.status === "Inactive" && i.status === "Inactive");
        return matchQ && matchDept && matchBatch && matchStatus;
      });
    }

    function paintTable() {
      const all = filtered();
      const totalPages = Math.max(1, Math.ceil(all.length / state.perPage));
      state.page = Math.min(state.page, totalPages);
      const rows = all.slice((state.page - 1) * state.perPage, state.page * state.perPage);

      els.count.textContent = `${all.length} intern${all.length === 1 ? "" : "s"} found`;
      els.body.innerHTML =
        rows
          .map(
            (i) => `<tr>
              <td><div class="cell-user"><span class="avatar sm">${initials(i.name)}</span><div><strong>${i.name}</strong><span>${i.email}</span></div></div></td>
              <td><strong style="color:var(--text-strong)">${i.department}</strong><br /><span style="font-size:.7rem;color:var(--text-faint)">${i.position || "Intern"}</span></td>
              <td>${i.batch}</td>
              <td>${i.mentor || i.assignedMentor || "—"}</td>
              <td>${i.joiningDate || i.joined || "—"}<br /><span style="font-size:.7rem;color:var(--text-faint)">to ${i.endingDate || "present"}</span></td>
              <td>${pillFor(i.status)}</td>
              <td>
                <div class="row-actions">
                  <button class="icon-btn" data-view="${i.id}" title="View profile">${AQIcons.svg("file")}</button>
                  <button class="icon-btn" data-edit="${i.id}" title="Edit">${AQIcons.svg("clipboard")}</button>
                  <button class="icon-btn" data-toggle="${i.id}" title="${i.status === "Inactive" ? "Activate" : "Deactivate"}">${AQIcons.svg(i.status === "Inactive" ? "check" : "clock")}</button>
                  <button class="icon-btn danger" data-delete="${i.id}" title="Delete">${AQIcons.svg("logout")}</button>
                </div>
              </td>
            </tr>`
          )
          .join("") ||
        `<tr><td colspan="7" style="text-align:center;color:var(--text-faint);padding:30px 0">No interns match your filters.</td></tr>`;

      /* Pagination controls */
      els.prev.disabled = state.page <= 1;
      els.next.disabled = state.page >= totalPages;
      els.pages.innerHTML = Array.from({ length: totalPages }, (_, idx) => {
        const p = idx + 1;
        return `<button class="page-btn ${p === state.page ? "current" : ""}" data-page="${p}">${p}</button>`;
      }).join("");
    }

    function repaint() {
      paintStrip();
      paintTable();
    }

    /* ---------- Filter events ---------- */
    els.search.addEventListener("input", () => {
      state.search = els.search.value;
      state.page = 1;
      paintTable();
    });
    [els.dept, els.batch, els.status].forEach((sel) =>
      sel.addEventListener("change", () => {
        state.dept = els.dept.value;
        state.batch = els.batch.value;
        state.status = els.status.value;
        state.page = 1;
        paintTable();
      })
    );
    els.prev.addEventListener("click", () => {
      state.page--;
      paintTable();
    });
    els.next.addEventListener("click", () => {
      state.page++;
      paintTable();
    });
    els.pages.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (btn) {
        state.page = Number(btn.dataset.page);
        paintTable();
      }
    });

    /* ---------- Form fields shared by Add / Edit ---------- */
    function formFields(prefix, intern = {}) {
      return `
        <div class="field"><label for="${prefix}-name">Full Name</label>
          <input id="${prefix}-name" type="text" value="${intern.name || ""}" placeholder="e.g. Amna Tariq" /></div>
        <div class="field"><label for="${prefix}-email">Email</label>
          <input id="${prefix}-email" type="email" value="${intern.email || ""}" placeholder="name@aqvero.com" /></div>
        <div class="field"><label for="${prefix}-phone">Phone</label>
          <input id="${prefix}-phone" type="tel" value="${intern.phone || ""}" placeholder="+91 ..." /></div>
        <div class="field"><label for="${prefix}-dept">Department</label>
          <select id="${prefix}-dept">${DEPARTMENTS.map((d) => `<option ${intern.department === d ? "selected" : ""}>${d}</option>`).join("")}</select></div>
        <div class="field"><label for="${prefix}-position">Position</label>
          <input id="${prefix}-position" type="text" value="${intern.position || "Intern"}" /></div>
        <div class="field"><label for="${prefix}-batch">Batch</label>
          <select id="${prefix}-batch">${BATCHES.map((b) => `<option ${intern.batch === b ? "selected" : ""}>${b}</option>`).join("")}</select></div>
        <div class="field"><label for="${prefix}-mentor">Assigned Mentor</label>
          <select id="${prefix}-mentor">${MENTORS.map((m) => `<option ${intern.mentor === m ? "selected" : ""}>${m}</option>`).join("")}</select></div>
        <div class="field"><label for="${prefix}-status">Status</label>
          <select id="${prefix}-status">${STATUSES.map((s) => `<option ${intern.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        <div class="grid-2" style="gap:10px">
          <div class="field"><label for="${prefix}-join">Joining Date</label>
            <input id="${prefix}-join" type="date" value="${intern.joiningDate || intern.joined || ""}" /></div>
          <div class="field"><label for="${prefix}-end">Ending Date</label>
            <input id="${prefix}-end" type="date" value="${intern.endingDate || ""}" /></div>
        </div>`;
    }

    function readForm(prefix) {
      const val = (id) => document.getElementById(id).value.trim();
      return {
        name: val(`${prefix}-name`),
        email: val(`${prefix}-email`),
        phone: val(`${prefix}-phone`),
        department: val(`${prefix}-dept`),
        position: val(`${prefix}-position`),
        batch: val(`${prefix}-batch`),
        mentor: val(`${prefix}-mentor`),
        status: val(`${prefix}-status`),
        joiningDate: val(`${prefix}-join`),
        endingDate: val(`${prefix}-end`),
      };
    }

    function closeModal() {
      [els.addModal, els.editModal, els.viewModal, els.confirmModal].forEach((m) => m.classList.remove("open"));
    }

    [els.addModal, els.editModal, els.viewModal, els.confirmModal].forEach((m) =>
      m.addEventListener("click", (e) => {
        if (e.target === m) closeModal();
      })
    );

    /* ---------- Add intern ---------- */
    els.addBtn.addEventListener("click", () => {
      document.getElementById("im-add-body").innerHTML = formFields("add");
      els.addModal.classList.add("open");
    });

    document.getElementById("im-add-cancel").addEventListener("click", closeModal);
    document.getElementById("im-add-save").addEventListener("click", () => {
      const data = readForm("add");
      if (!data.name || !data.email) {
        showPortalToast("Name and email are required.", "error");
        return;
      }
      Store.addIntern({ ...data, joined: data.joiningDate });
      closeModal();
      repaint();
      showPortalToast(`${data.name} added to Intern Management.`, "success");
    });

    /* ---------- Table actions (event delegation) ---------- */
    let deleteTarget = null;

    els.body.addEventListener("click", (e) => {
      const view = e.target.closest("[data-view]");
      const edit = e.target.closest("[data-edit]");
      const toggle = e.target.closest("[data-toggle]");
      const del = e.target.closest("[data-delete]");
      const internId = (view || edit || toggle || del).dataset.view || (view || edit || toggle || del).dataset.edit || (view || edit || toggle || del).dataset.toggle || (view || edit || toggle || del).dataset.delete;
      const intern = Store.getInterns().find((i) => i.id === internId);
      if (!intern) return;

      if (view) {
        document.getElementById("im-view-rows").innerHTML = [
          ["Name", intern.name],
          ["Email", intern.email],
          ["Phone", intern.phone || "—"],
          ["Department", intern.department],
          ["Position", intern.position || "Intern"],
          ["Batch", intern.batch],
          ["Mentor", intern.mentor || intern.assignedMentor || "—"],
          ["Joining", intern.joiningDate || intern.joined || "—"],
          ["Ending", intern.endingDate || "Present"],
          ["Status", intern.status],
          ["Avg Score", `${intern.avgScore || intern.score || "—"}/100`],
        ]
          .map(([k, v]) => `<div class="detail-row"><span>${k}</span><strong>${v}</strong></div>`)
          .join("");
        els.viewModal.classList.add("open");
      } else if (edit) {
        document.getElementById("im-edit-body").innerHTML = formFields("edit", intern);
        document.getElementById("im-edit-save").dataset.id = intern.id;
        els.editModal.classList.add("open");
      } else if (toggle) {
        const next = intern.status === "Inactive" ? "Active" : "Inactive";
        Store.updateIntern(intern.id, { status: next });
        repaint();
        showPortalToast(`${intern.name} is now ${next}.`, "success");
      } else if (del) {
        deleteTarget = intern;
        document.getElementById("im-confirm-text").textContent = `Delete ${intern.name}'s record permanently? This cannot be undone.`;
        els.confirmModal.classList.add("open");
      }
    });

    document.getElementById("im-edit-cancel").addEventListener("click", closeModal);
    document.getElementById("im-edit-save").addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.id;
      const data = readForm("edit");
      if (!data.name || !data.email) {
        showPortalToast("Name and email are required.", "error");
        return;
      }
      Store.updateIntern(id, data);
      closeModal();
      repaint();
      showPortalToast(`${data.name}'s record updated.`, "success");
    });

    document.getElementById("im-confirm-cancel").addEventListener("click", closeModal);
    document.getElementById("im-confirm-delete").addEventListener("click", () => {
      if (deleteTarget) {
        Store.deleteIntern(deleteTarget.id);
        showPortalToast(`${deleteTarget.name}'s record deleted.`, "success");
        deleteTarget = null;
      }
      closeModal();
      repaint();
    });

    repaint();
    config && config.onReady && config.onReady();
  },
};
