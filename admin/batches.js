const session = window.AQRoute.requireRole("admin");
if (session) {
  renderSidebar(session, "batches", () => window.AQRoute.signOut());
  renderHeader(session);

  document.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = AQIcons.svg(el.dataset.icon);
  });

  window.AQBatches.init();
}
