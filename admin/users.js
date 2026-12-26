const session = window.AQRoute.requireRole("admin");
if (session) {
  renderSidebar(session, "users", () => window.AQRoute.signOut());
  renderHeader(session);

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = AQIcons.svg(el.dataset.icon);
  });

  const Store = window.AQStore;
  let search = "";
  let roleFilter = "all";

  function initials(name) {
    return (name || "").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  }

  function roleBadge(role) {
    const map = { Admin: "red", HR: "amber", Mentor: "blue" };
    return `<span class="pill ${map[role] || "gray"}">${role}</span>`;
  }

  function assignedCount(user) {
    if (user.role !== "Mentor") return "—";
    return String(Store.getMentorInterns(user.name).length);
  }

  /* ---------- Summary strip ---------- */
  function paintStrip() {
    const users = Store.getUsers();
    document.getElementById("us-total").textContent = users.length;
    document.getElementById("us-admins").textContent = users.filter((u) => u.role === "Admin").length;
    document.getElementById("us-hr").textContent = users.filter((u) => u.role === "HR").length;
    document.getElementById("us-mentors").textContent = users.filter((u) => u.role === "Mentor").length;
  }

  /* ---------- Table ---------- */
  function filtered() {
    return Store.getUsers().filter((u) => {
      const q = search.toLowerCase();
      const matchQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return matchQ && (roleFilter === "all" || u.role === roleFilter);
    });
  }

  function paint() {
    document.getElementById("us-body").innerHTML =
      filtered()
        .map(
          (u) => `<tr>
            <td><div class="cell-user"><span class="avatar sm">${initials(u.name)}</span><div><strong>${u.name}</strong><span>${u.email}</span></div></div></td>
            <td>${roleBadge(u.role)}</td>
            <td>${u.department || "—"}</td>
            <td>${assignedCount(u)}</td>
            <td><span class="pill ${u.status === "Active" ? "green" : "gray"}">${u.status}</span></td>
            <td>
              <div class="row-actions">
                <button class="icon-btn" data-edit="${u.id}" title="Edit role / details">${AQIcons.svg("clipboard")}</button>
                <button class="icon-btn ${u.status === "Active" ? "danger" : ""}" data-toggle="${u.id}" title="${u.status === "Active" ? "Deactivate" : "Activate"}">${AQIcons.svg(u.status === "Active" ? "clock" : "check")}</button>
              </div>
            </td>
          </tr>`
        )
        .join("") ||
      `<tr><td colspan="6" style="text-align:center;color:var(--text-faint);padding:30px 0">No users match your filters.</td></tr>`;
  }

  function repaint() {
    paintStrip();
    paint();
  }
  repaint();

  document.getElementById("us-search").addEventListener("input", (e) => {
    search = e.target.value;
    paint();
  });
  document.getElementById("us-role").addEventListener("change", (e) => {
    roleFilter = e.target.value;
    paint();
  });

  /* ---------- Add / Edit modal ---------- */
  const modal = document.getElementById("us-modal");
  const ROLES = ["Admin", "HR", "Mentor"];
  const DEPARTMENTS = ["Executive", "Human Resources", "Engineering", "Data Science", "Design", "Operations"];

  function formFields(prefix, user = {}) {
    return `
      <div class="field"><label for="${prefix}-name">Full Name</label>
        <input id="${prefix}-name" type="text" value="${user.name || ""}" placeholder="e.g. Meera Iyer" /></div>
      <div class="field"><label for="${prefix}-email">Email</label>
        <input id="${prefix}-email" type="email" value="${user.email || ""}" placeholder="name@aqvero.com" /></div>
      <div class="field"><label for="${prefix}-phone">Phone</label>
        <input id="${prefix}-phone" type="tel" value="${user.phone || ""}" placeholder="+91 ..." /></div>
      <div class="field"><label for="${prefix}-role">Role</label>
        <select id="${prefix}-role">${ROLES.map((r) => `<option ${user.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
      <div class="field"><label for="${prefix}-dept">Department</label>
        <select id="${prefix}-dept">${DEPARTMENTS.map((d) => `<option ${user.department === d ? "selected" : ""}>${d}</option>`).join("")}</select></div>
      <div class="field"><label for="${prefix}-spec">Specialization (Mentors)</label>
        <input id="${prefix}-spec" type="text" value="${user.specialization || ""}" placeholder="e.g. AI & Machine Learning" /></div>`;
  }

  function readForm(prefix) {
    const val = (id) => document.getElementById(id).value.trim();
    return {
      name: val(`${prefix}-name`),
      email: val(`${prefix}-email`),
      phone: val(`${prefix}-phone`),
      role: val(`${prefix}-role`),
      department: val(`${prefix}-dept`),
      specialization: val(`${prefix}-spec`),
    };
  }

  let editId = null;

  document.getElementById("us-add").addEventListener("click", () => {
    editId = null;
    document.getElementById("us-modal-title").textContent = "Add Company User";
    document.getElementById("us-modal-sub").textContent = "Creates a staff account with a role.";
    document.getElementById("us-modal-body").innerHTML = formFields("f");
    modal.classList.add("open");
  });

  document.getElementById("us-cancel").addEventListener("click", () => modal.classList.remove("open"));

  document.getElementById("us-save").addEventListener("click", () => {
    const data = readForm("f");
    if (!data.name || !data.email) {
      showPortalToast("Name and email are required.", "error");
      return;
    }
    if (editId) {
      Store.updateUser(editId, data);
      showPortalToast(`${data.name}'s account updated.`, "success");
    } else {
      Store.addUser(data);
      showPortalToast(`${data.name} added as ${data.role}.`, "success");
    }
    modal.classList.remove("open");
    repaint();
  });

  document.getElementById("us-body").addEventListener("click", (e) => {
    const edit = e.target.closest("[data-edit]");
    const toggle = e.target.closest("[data-toggle]");
    const users = Store.getUsers();

    if (edit) {
      const user = users.find((u) => u.id === edit.dataset.edit);
      if (!user) return;
      editId = user.id;
      document.getElementById("us-modal-title").textContent = "Edit User";
      document.getElementById("us-modal-sub").textContent = `${user.name} — ${user.email}`;
      document.getElementById("us-modal-body").innerHTML = formFields("f", user);
      modal.classList.add("open");
    } else if (toggle) {
      const user = Store.toggleUserStatus(toggle.dataset.toggle);
      if (user) {
        repaint();
        showPortalToast(`${user.name}'s account is now ${user.status}.`, "success");
      }
    }
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
}
