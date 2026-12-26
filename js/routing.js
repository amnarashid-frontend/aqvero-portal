/* ============================================================
   AQVERO TECHNOLOGIES — routing.js
   Strict session guards + role landing pages.
   ============================================================ */

const ROLE_HOME = {
  admin: "admin/dashboard.html",
  hr: "hr/dashboard.html",
  mentor: "mentor/dashboard.html",
  intern: "intern/dashboard.html",
};

window.AQRoute = {
  homeFor(role) {
    return ROLE_HOME[role] || "index.html";
  },

  redirectLoggedInHome() {
    const session = window.AQStore.getSession();
    if (session) {
      window.location.href = this.homeFor(session.role);
      return true;
    }
    return false;
  },

  /* Call at the top of every dashboard script — strictly isolates each role to its own folder. */
  requireRole(...allowed) {
    const session = window.AQStore.getSession();
    if (!session || !session.role) {
      window.location.href = "../index.html";
      return null;
    }

    const path = window.location.pathname.toLowerCase();
    const folderRole = ["admin", "hr", "mentor", "intern"].find((r) => path.includes(`/${r}/`));

    /* Enforce strict folder-level role isolation (blocks URL tampering like /admin/ -> /intern/) */
    if (folderRole && session.role !== folderRole) {
      window.AQAuth.logout();
      window.location.href = "../index.html";
      return null;
    }

    if (allowed.length && !allowed.includes(session.role)) {
      window.AQAuth.logout();
      window.location.href = "../index.html";
      return null;
    }

    return session;
  },

  signOut() {
    window.AQAuth.logout();
    window.location.href = "../index.html";
  },
};
