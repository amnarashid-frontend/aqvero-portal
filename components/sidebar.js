/* ============================================================
   AQVERO TECHNOLOGIES — components/sidebar.js
   Renders the shared sidebar into #sidebar-root.
   Requires: session from routing, AQIcons from icons.js
   ============================================================ */

const ADMIN_MENU = [
  { id: "dashboard", label: "Dashboard", icon: "grid", href: "dashboard.html" },
  { id: "users", label: "Users & Roles", icon: "users", href: "users.html" },
  { id: "interns", label: "Intern Management", icon: "graduation", href: "interns.html" },
  { id: "recruitment", label: "Recruitment", icon: "clipboard" },
  { id: "batches", label: "Batches", icon: "layers", href: "batches.html" },
  { id: "attendance", label: "Attendance", icon: "calendar" },
  { id: "tasks", label: "Tasks", icon: "check", href: "tasks.html" },
  { id: "projects", label: "Projects", icon: "folder", href: "projects.html" },
  { id: "performance", label: "Performance", icon: "trending", href: "performance.html" },
  { id: "training", label: "Training", icon: "book" },
  { id: "documents", label: "Documents", icon: "file" },
  { id: "announcements", label: "Announcements", icon: "megaphone" },
  { id: "reports", label: "Reports", icon: "chart" },
  { id: "certificates", label: "Certificates", icon: "award" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const HR_MENU = [
  { id: "dashboard", label: "Dashboard", icon: "grid", href: "dashboard.html" },
  { id: "interns", label: "Intern Management", icon: "graduation", href: "interns.html" },
  { id: "recruitment", label: "Recruitment", icon: "clipboard" },
  { id: "batches", label: "Batches", icon: "layers", href: "batches.html" },
  { id: "attendance", label: "Attendance", icon: "calendar" },
  { id: "tasks", label: "Tasks", icon: "check", href: "tasks.html" },
  { id: "projects", label: "Projects", icon: "folder", href: "projects.html" },
  { id: "performance", label: "Performance", icon: "trending", href: "performance.html" },
  { id: "documents", label: "Documents", icon: "file" },
  { id: "announcements", label: "Announcements", icon: "megaphone" },
  { id: "reports", label: "Reports", icon: "chart" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const MENTOR_MENU = [
  { id: "dashboard", label: "Dashboard", icon: "grid", href: "dashboard.html" },
  { id: "interns", label: "My Interns", icon: "graduation", href: "my-interns.html" },
  { id: "tasks", label: "Tasks", icon: "check", href: "tasks.html" },
  { id: "projects", label: "Projects", icon: "folder", href: "projects.html" },
  { id: "attendance", label: "Attendance", icon: "calendar" },
  { id: "performance", label: "Evaluations", icon: "trending", href: "performance.html" }
  { id: "announcements", label: "Announcements", icon: "megaphone" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const INTERN_MENU = [
  { id: "dashboard", label: "Dashboard", icon: "grid", href: "dashboard.html" },
  { id: "tasks", label: "My Tasks", icon: "check", href: "tasks.html" },
  { id: "attendance", label: "My Attendance", icon: "calendar" },
  { id: "performance", label: "My Performance", icon: "trending", href: "performance.html" }
  { id: "training", label: "Training", icon: "book" },
  { id: "announcements", label: "Announcements", icon: "megaphone" },
  { id: "certificates", label: "Certificates", icon: "award" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const MENUS = { admin: ADMIN_MENU, hr: HR_MENU, mentor: MENTOR_MENU, intern: INTERN_MENU };

function renderSidebar(session, activeId, onSignOut) {
  const root = document.getElementById("sidebar-root");
  if (!root) return;

  const items = (MENUS[session.role] || ADMIN_MENU)
    .map((item) => {
      const active = item.id === activeId;
      return `<button class="nav-item${active ? " active" : ""}" data-nav="${item.id}">
        ${AQIcons.svg(item.icon)}
        <span>${item.label}</span>
      </button>`;
    })
    .join("");

  root.innerHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-logo">
        <div class="logo-mark">${AQIcons.svg("cube")}</div>
        <div class="logo-text">
          <strong>AQVERO</strong>
          <span>TECHNOLOGIES</span>
        </div>
      </div>
      <nav class="sidebar-nav">${items}</nav>
      <div class="sidebar-footer">
        <button class="signout-btn" id="signout-btn">
          ${AQIcons.svg("logout")}
          <span>Sign Out</span>
        </button>
      </div>
    </aside>`;

  root.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.nav;
      const item = (MENUS[session.role] || ADMIN_MENU).find((m) => m.id === id);
      if (item && item.href) {
        window.location.href = item.href;
      } else {
        showPortalToast(`The "${btn.textContent.trim()}" module is coming in the next phase.`, "success");
      }
    });
  });

  root.querySelector("#signout-btn").addEventListener("click", onSignOut);
}

function showPortalToast(message, type = "success") {
  let toast = document.querySelector(".portal-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "portal-toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `portal-toast show ${type}`;
  setTimeout(() => toast.classList.remove("show"), 3200);
}

window.renderSidebar = renderSidebar;
window.showPortalToast = showPortalToast;

