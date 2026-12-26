const session = window.AQRoute.requireRole("admin", "hr");
if (session) {
  renderSidebar(session, "interns", () => window.AQRoute.signOut());
  renderHeader(session);

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = AQIcons.svg(el.dataset.icon);
  });

  window.AQInternManagement.init();
}
