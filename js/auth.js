/* ============================================================
   AQVERO TECHNOLOGIES — auth.js
   Demo credentials + session helpers (front-end simulation).
   ============================================================ */

const DEMO_ACCOUNTS = [
  { username: "admin", password: "admin123", role: "admin", name: "Arjun Rao", title: "Administrator" },
  { username: "hr", password: "hr123", role: "hr", name: "Meera Iyer", title: "HR Manager" },
  { username: "mentor", password: "mentor123", role: "mentor", name: "Vikram Singh", title: "Senior Mentor" },
  { username: "intern", password: "intern123", role: "intern", name: "Ananya Sharma", title: "Intern — Web Dev" },
];

window.AQAuth = {
  accounts: DEMO_ACCOUNTS,

  /* Returns { account, error } with tab-specific validation messages. */
  authenticateWithReason(username, password, roleHint) {
    const u = (username || "").trim().toLowerCase();
    const hint = (roleHint || "").trim().toLowerCase();
    const account = DEMO_ACCOUNTS.find((a) => a.username === u && a.password === password);

    /* Registered user awaiting Admin approval */
    if (!account && window.AQStore) {
      const pending = (window.AQStore.getPendingRegistrations() || []).find(
        (r) => r.username.toLowerCase() === u
      );
      if (pending) {
        if (pending.password === password) {
          return { account: null, error: "Your account is awaiting Admin approval." };
        }
        return { account: null, error: "Invalid username or password." };
      }
    }

    /* Approved self-registered user */
    if (!account && window.AQStore) {
      const registered = window.AQStore.findRegisteredUser(u);
      if (registered && registered.password === password) {
        if (hint === "intern" && registered.role !== "intern") {
          return { account: null, error: "Please sign in using the HR / Admin tab." };
        }
        if (hint !== "intern" && registered.role === "intern") {
          return { account: null, error: "Please sign in using the Intern tab." };
        }
        return { account: registered, error: "" };
      }
    }

    if (!account) {
      return { account: null, error: "Invalid username or password." };
    }

    if (hint === "intern" && account.role !== "intern") {
      return { account: null, error: "Please sign in using the HR / Admin tab." };
    }

    if ((hint === "company" || hint === "hr" || hint === "admin" || hint === "mentor") && account.role === "intern") {
      return { account: null, error: "Please sign in using the Intern tab." };
    }

    return { account, error: "" };
  },

  /* Backward-compatible helper returning account or null. */
  authenticate(username, password, roleHint) {
    return this.authenticateWithReason(username, password, roleHint).account;
  },

  /* Approves a pending registration: moves it to registeredUsers (login-ready). */
  approveRegistration(id) {
    if (!window.AQStore) return null;
    const request = (window.AQStore.getPendingRegistrations() || []).find((r) => r.id === id);
    if (!request) return null;
    const account = {
      username: request.username,
      password: request.password,
      role: request.role.toLowerCase(),
      name: request.name,
      email: request.email,
      department: request.department || "",
      batch: request.batch || "",
      title: request.role === "Intern" ? "Intern — " + (request.department || "General") : request.role === "Mentor" ? "Mentor — " + (request.department || "General") : request.role,
    };
    window.AQStore.addRegisteredUser(account);
    window.AQStore.removePendingRegistration(id);
    return account;
  },

  current() {
    return window.AQStore ? window.AQStore.getSession() : null;
  },

  login(account) {
    window.AQStore.setSession({
      username: account.username,
      name: account.name,
      role: account.role,
      title: account.title,
      at: Date.now(),
    });
  },

  logout() {
    window.AQStore.clearSession();
  },
};
