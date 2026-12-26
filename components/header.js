/* ============================================================
   AQVERO TECHNOLOGIES — components/header.js
   Renders the shared top header into #header-root.
   Requires: session from routing, AQIcons from icons.js
   ============================================================ */

function renderHeader(session, options = {}) {
  const root = document.getElementById("header-root");
  if (!root) return;

  root.classList.add("top-header");

  const initials = session.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const canQuickAct = session.role === "admin" || session.role === "hr";

  root.innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;flex:1 1 560px;max-width:560px;min-width:220px;">
      <button class="bell-btn" id="menu-toggle" aria-label="Open menu" style="display:none;flex-shrink:0;">
        ${AQIcons.svg("menu")}
      </button>
      <div class="search-wrap" style="width:100%;max-width:100%;margin:0;flex:1;">
        ${AQIcons.svg("search")}
        <input type="search" id="global-search" placeholder="Search interns, tasks, batches..." />
      </div>
    </div>
    <div class="header-actions" style="display:flex;align-items:center;gap:12px;margin-left:auto;flex-shrink:0;">
      ${
        canQuickAct
          ? `<div class="quick-wrap" style="position:relative;">
              <button class="btn btn-primary" id="quick-action-btn">+ Quick Action</button>
              <div class="dropdown" id="quick-dropdown" style="min-width:210px;">
                <div class="dropdown-head">Quick Actions</div>
                <div style="padding:8px;display:flex;flex-direction:column;gap:4px;">
                  <button class="nav-item" data-qa="intern" style="color:var(--text-strong);font-size:.82rem;">${AQIcons.svg("userplus")} Add New Intern</button>
                  <button class="nav-item" data-qa="task" style="color:var(--text-strong);font-size:.82rem;">${AQIcons.svg("check")} Create Task</button>
                  <button class="nav-item" data-qa="batch" style="color:var(--text-strong);font-size:.82rem;">${AQIcons.svg("layers")} Create Batch</button>
                </div>
              </div>
            </div>`
          : ""
      }

      <div class="bell-wrap">
        <button class="bell-btn" id="bell-btn" aria-label="Notifications">
          ${AQIcons.svg("bell")}
          <span class="bell-badge" id="bell-badge"></span>
        </button>
        <div class="dropdown" id="notif-dropdown">
          <div class="dropdown-head">
            Notifications
            <button class="mark-read" id="mark-read-btn">Mark all read</button>
          </div>
          <div class="notif-list" id="notif-list"></div>
        </div>
      </div>

      <div class="profile-wrap">
        <button class="profile-btn" id="profile-btn" style="display:inline-flex;align-items:center;gap:10px;padding:6px 14px 6px 6px;border-radius:999px;white-space:nowrap;">
          <span class="avatar" style="width:34px;height:34px;flex-shrink:0;">${initials}</span>
          <span class="profile-meta" style="text-align:left;line-height:1.25;white-space:nowrap;">
            <strong style="display:block;font-size:.8rem;white-space:nowrap;">${session.name}</strong>
            <span style="display:block;font-size:.68rem;white-space:nowrap;">${session.title}</span>
          </span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;color:var(--text-faint);"><path d="m6 9 6 6 6-6"/></svg>
        </button>
        <div class="dropdown" id="profile-dropdown" style="min-width:220px">
          <div class="notif-item">
            <div>
              <strong style="color:var(--text-strong)">${session.name}</strong>
              <time>${session.username} · ${session.role}</time>
            </div>
          </div>
          <div style="padding:10px 16px 14px">
            <button class="btn btn-ghost" id="profile-signout" style="width:100%">Sign Out</button>
          </div>
        </div>
      </div>
    </div>`;

  /* --- Notifications --- */
  const list = root.querySelector("#notif-list");
  const badge = root.querySelector("#bell-badge");

  function paintNotifications() {
    const notifications = window.AQStore.getNotifications();
    const unread = notifications.filter((n) => n.unread).length;
    badge.textContent = unread;
    badge.style.display = unread ? "grid" : "none";
    list.innerHTML = notifications
      .map(
        (n) => `
      <div class="notif-item ${n.unread ? "unread" : "read"}">
        <span class="notif-dot"></span>
        <div>${n.text}<time>${n.time}</time></div>
      </div>`
      )
      .join("");
  }
  paintNotifications();

  root.querySelector("#mark-read-btn").addEventListener("click", () => {
    window.AQStore.markAllNotificationsRead();
    paintNotifications();
  });

  const notifDropdown = root.querySelector("#notif-dropdown");
  const quickDropdown = root.querySelector("#quick-dropdown");
  const profileDropdown = root.querySelector("#profile-dropdown");

  root.querySelector("#bell-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    notifDropdown.classList.toggle("open");
    profileDropdown.classList.remove("open");
    if (quickDropdown) quickDropdown.classList.remove("open");
  });

  /* --- Profile --- */
  root.querySelector("#profile-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    profileDropdown.classList.toggle("open");
    notifDropdown.classList.remove("open");
    if (quickDropdown) quickDropdown.classList.remove("open");
  });
  root.querySelector("#profile-signout").addEventListener("click", () => window.AQRoute.signOut());

  /* --- Quick action dropdown & modal --- */
  const quickBtn = root.querySelector("#quick-action-btn");
  if (quickBtn && quickDropdown) {
    quickBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      quickDropdown.classList.toggle("open");
      notifDropdown.classList.remove("open");
      profileDropdown.classList.remove("open");
    });

    quickDropdown.querySelectorAll("[data-qa]").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        const kind = item.dataset.qa;
        quickDropdown.classList.remove("open");
        if (typeof options.onQuickAction === "function") {
          options.onQuickAction(kind);
        } else {
          const base = session.role === "hr" ? "../hr/" : "../admin/";
          window.location.href = base + "interns.html";
        }
      });
    });
  }

  document.addEventListener("click", () => {
    notifDropdown.classList.remove("open");
    profileDropdown.classList.remove("open");
    if (quickDropdown) quickDropdown.classList.remove("open");
  });

  /* --- Mobile drawer --- */
  const menuToggle = root.querySelector("#menu-toggle");
  const sidebar = document.getElementById("sidebar");

  let backdrop = document.querySelector(".drawer-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    document.body.appendChild(backdrop);
  }

  function setDrawer(open) {
    if (sidebar) sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("show", open);
  }

  function syncMenuButton() {
    menuToggle.style.display = window.innerWidth <= 880 ? "grid" : "none";
    if (window.innerWidth > 880) setDrawer(false);
  }
  syncMenuButton();
  window.addEventListener("resize", syncMenuButton);
  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setDrawer(!sidebar.classList.contains("open"));
  });
  backdrop.addEventListener("click", () => setDrawer(false));
  document.addEventListener("click", (e) => {
    if (sidebar && !sidebar.contains(e.target) && e.target !== menuToggle) {
      setDrawer(false);
    }
  });
}

window.renderHeader = renderHeader;
