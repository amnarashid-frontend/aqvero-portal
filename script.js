const ROLES = {
  intern: {
    label: "Intern",
    heading: "Intern Sign In",
    hint: "Sign in with the credentials provided by HR.",
    button: "Sign In as Intern",
    success: (name) =>
      `Welcome back, ${name}! Redirecting you to the Intern Portal...`,
  },
  hr: {
    label: "HR / Admin",
    heading: "HR / Admin Sign In",
    hint: "Use your administrator account to access the HR dashboard.",
    button: "Sign In as HR / Admin",
    success: (name) =>
      `Welcome back, ${name}! Redirecting you to the HR / Admin Dashboard...`,
  },
};

const roleSwitch = document.querySelector(".role-switch");
const roleButtons = document.querySelectorAll(".role-btn");
const formTitle = document.getElementById("form-title");
const formHint = document.getElementById("form-hint");
const submitBtn = document.getElementById("submit-btn");

const form = document.getElementById("login-form");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePassBtn = document.getElementById("toggle-pass");
const fieldUser = document.getElementById("field-user");
const fieldPass = document.getElementById("field-pass");
const errorUser = document.getElementById("error-user");
const errorPass = document.getElementById("error-pass");
const toast = document.getElementById("toast");
const otherBtn = document.getElementById("other-btn");
const forgotLink = document.getElementById("forgot-link");
const contactHrLink = document.getElementById("contact-hr");

let currentRole = "intern";
let toastTimer = null;

/* ----- Batch dropdown sourced live from the batches store ----- */
(function populateBatchOptions() {
  const batchSel = document.getElementById("su-batch");
  if (!batchSel) return;
  window.AQStore.getBatches().forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b.batchName;
    opt.textContent = b.batchName;
    batchSel.appendChild(opt);
  });
})();

/* ----- Role switcher ----- */
function setRole(role) {
  if (!ROLES[role] || role === currentRole) return;
  currentRole = role;

  roleButtons.forEach((btn) => {
    const active = btn.dataset.role === role;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  roleSwitch.classList.toggle("hr", role === "hr");

  formTitle.textContent = ROLES[role].heading;
  formHint.textContent = ROLES[role].hint;
  submitBtn.textContent = ROLES[role].button;

  usernameInput.value = "";
  passwordInput.value = "";
  passwordInput.type = "password";
  togglePassBtn.textContent = "SHOW";
  togglePassBtn.setAttribute("aria-pressed", "false");
  togglePassBtn.setAttribute("aria-label", "Show password");

  clearErrors();
  hideToast();
}

roleButtons.forEach((btn) => {
  btn.addEventListener("click", () => setRole(btn.dataset.role));
});

/* ----- Password show / hide ----- */
togglePassBtn.addEventListener("click", () => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  togglePassBtn.textContent = showing ? "SHOW" : "HIDE";
  togglePassBtn.setAttribute("aria-pressed", String(!showing));
  togglePassBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  passwordInput.focus({ preventScroll: true });
});

/* ----- Validation + submit (real session + role redirect) ----- */
function setError(field, errorEl, message) {
  field.classList.toggle("invalid", Boolean(message));
  errorEl.textContent = message || "";
}

function clearErrors() {
  setError(fieldUser, errorUser, "");
  setError(fieldPass, errorPass, "");
}

function showToast(message, type) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  toastTimer = setTimeout(hideToast, 4200);
}

function hideToast() {
  toast.className = "toast";
}

usernameInput.addEventListener("input", () => setError(fieldUser, errorUser, ""));
passwordInput.addEventListener("input", () => setError(fieldPass, errorPass, ""));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearErrors();
  hideToast();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  let valid = true;

  if (!username) {
    setError(fieldUser, errorUser, "Please enter your user name or email.");
    valid = false;
  }
  if (!password) {
    setError(fieldPass, errorPass, "Please enter your password.");
    valid = false;
  }
  if (!valid) {
    (username ? passwordInput : usernameInput).focus();
    return;
  }

  const roleHint = currentRole === "hr" ? "company" : "intern";
  const result = window.AQAuth.authenticateWithReason
    ? window.AQAuth.authenticateWithReason(username, password, roleHint)
    : { account: window.AQAuth.authenticate(username, password, roleHint), error: "Invalid username or password." };

  if (!result.account) {
    setError(fieldPass, errorPass, result.error);
    return;
  }

  const account = result.account;
  submitBtn.disabled = true;
  submitBtn.textContent = "Signing in...";

  setTimeout(() => {
    window.AQAuth.login(account);
    showToast(`Welcome back, ${account.name}! Opening your dashboard...`, "success");
    setTimeout(() => {
      window.location.href = window.AQRoute.homeFor(account.role);
    }, 900);
  }, 800);
});

/* ----- Secondary button: no action for now ----- */
/* ----- Secondary button: no action for now ----- */
otherBtn.addEventListener("click", (event) => {
  event.preventDefault();
});

/* ----- Sign-Up Request modal ----- */
const signupModal = document.getElementById("signup-modal");
const suRole = document.getElementById("su-role");
const suBatch = document.getElementById("su-batch");
const suDepartmentWrap = document.getElementById("su-department-wrap");
const suError = document.getElementById("su-error");

function openSignupModal() {
  suError.textContent = "";
  signupModal.classList.add("open");
  syncBatchVisibility();
  document.getElementById("su-name-input").focus();
}

function syncBatchVisibility() {
  const isIntern = suRole.value === "Intern";
  document.getElementById("su-batch-wrap").classList.toggle("hidden", !isIntern);
  suDepartmentWrap.classList.toggle("hidden", isIntern);
}

suRole.addEventListener("change", syncBatchVisibility);

function closeAuthModals() {
  signupModal.classList.remove("open");
  forgotModal.classList.remove("open");
}

document.getElementById("su-cancel").addEventListener("click", closeAuthModals);
signupModal.addEventListener("click", (e) => {
  if (e.target === signupModal) closeAuthModals();
});

document.getElementById("su-submit").addEventListener("click", () => {
  suError.textContent = "";
  const name = document.getElementById("su-name-input").value.trim();
  const email = document.getElementById("su-email-input").value.trim();
  const username = document.getElementById("su-username-input").value.trim();
  const password = document.getElementById("su-password-input").value;
  const role = suRole.value;
  const department = document.getElementById("su-department").value.trim();
  const batch = suBatch.value;

  if (!name || !email || !username || !password) {
    suError.textContent = "Please fill in all required fields.";
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    suError.textContent = "Please enter a valid email address.";
    return;
  }
  if (password.length < 6) {
    suError.textContent = "Password must be at least 6 characters.";
    return;
  }
  if (role === "Intern" && !batch) {
    suError.textContent = "Please select your batch.";
    return;
  }
  if (window.AQStore.findRegistration(username, email)) {
    suError.textContent = "A request with this username or email already exists.";
    return;
  }
  if (window.AQStore.findRegisteredUser(username)) {
    suError.textContent = "This username is already taken.";
    return;
  }
  if (window.AQAuth.accounts.some((a) => a.username === username.toLowerCase())) {
    suError.textContent = "This username is already taken.";
    return;
  }

  window.AQStore.addPendingRegistration({ name, email, username, password, role, department, batch });
  window.AQStore.addNotification({
    text: `New sign-up request from ${name} (${role}) is awaiting your approval.`,
    time: "Just now",
    unread: true,
  });

  closeAuthModals();
  ["su-name-input", "su-email-input", "su-username-input", "su-password-input", "su-department"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  suBatch.value = "";
  showToast("Your registration request has been sent to the Admin. You can sign in once approved.", "success");
});

/* ----- EmailJS configuration (real Gmail delivery when set) ----- */
const EMAILJS_PUBLIC_KEY = ""; /* e.g. "AbC123xyz" from your EmailJS dashboard */
const EMAILJS_SERVICE_ID = ""; /* e.g. "service_aqvero" */
const EMAILJS_TEMPLATE_ID = ""; /* e.g. "template_otp" */

/* Sends the OTP via EmailJS when configured; resolves true when sent, false to fall back to demo mode. */
async function sendOtpEmail(email, code) {
  if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID) return false;
  try {
    window.emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    await window.emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      to_email: email,
      email,
      passcode: code,
      otp: code,
    });
    return true;
  } catch (err) {
    return false;
  }
}

/* ----- Forgot Password modal (6-digit email code) ----- */
const forgotModal = document.getElementById("forgot-modal");
const fpStep1 = document.getElementById("fp-step-1");
const fpStep2 = document.getElementById("fp-step-2");
const fpCodeHint = document.getElementById("fp-code-hint");
let fpTargetUsername = null;
let fpGeneratedCode = null;
let fpDemoCode = null; /* accepted only when EmailJS is not configured */

function openForgotModal() {
  fpStep1.classList.remove("hidden");
  fpStep2.classList.add("hidden");
  document.getElementById("fp-error").textContent = "";
  document.getElementById("fp-error-2").textContent = "";
  document.getElementById("fp-email-input").value = "";
  document.getElementById("fp-code-input").value = "";
  document.getElementById("fp-newpass-input").value = "";
  fpTargetUsername = null;
  fpGeneratedCode = null;
  fpDemoCode = null;
  forgotModal.classList.add("open");
  document.getElementById("fp-email-input").focus();
}

document.getElementById("forgot-link").addEventListener("click", (event) => {
  event.preventDefault();
  openForgotModal();
});

document.getElementById("fp-cancel").addEventListener("click", closeAuthModals);
document.getElementById("fp-back").addEventListener("click", () => {
  fpStep1.classList.remove("hidden");
  fpStep2.classList.add("hidden");
  document.getElementById("fp-error").textContent = "";
});
forgotModal.addEventListener("click", (e) => {
  if (e.target === forgotModal) closeAuthModals();
});

document.getElementById("fp-send").addEventListener("click", async () => {
  const errorEl = document.getElementById("fp-error");
  errorEl.textContent = "";
  const email = document.getElementById("fp-email-input").value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorEl.textContent = "Please enter a valid email address.";
    return;
  }

  const demo = window.AQAuth.accounts.find((a) => {
    const map = { admin: "arjun.rao@aqvero.com", hr: "meera.iyer@aqvero.com", mentor: "vikram.singh@aqvero.com", intern: "amna.tariq@aqvero.com" };
    return map[a.username] === email.toLowerCase();
  });
  const registered = window.AQStore.findRegisteredByEmail(email);

  if (!demo && !registered) {
    errorEl.textContent = "No account found with this email address.";
    return;
  }

  fpTargetUsername = registered ? registered.username : demo.username;
  fpGeneratedCode = String(Math.floor(100000 + Math.random() * 900000));

  const sent = await sendOtpEmail(email, fpGeneratedCode);
  /* Demo mode (EmailJS not configured): surface the code in the banner so reset works immediately. */
  fpDemoCode = sent ? null : fpGeneratedCode;

  fpCodeHint.innerHTML = sent
    ? `A 6-digit verification code has been sent to <strong>${email}</strong>. Please check your Gmail inbox.`
    : `Verification Code Sent to <strong>${email}</strong> &mdash; Demo Code: <strong>${fpGeneratedCode}</strong>`;
  fpStep1.classList.add("hidden");
  fpStep2.classList.remove("hidden");
  showToast(`A 6-digit verification code was sent to ${email}.`, "success");
});

document.getElementById("fp-reset").addEventListener("click", () => {
  const errorEl = document.getElementById("fp-error-2");
  errorEl.textContent = "";
  const code = document.getElementById("fp-code-input").value.trim();
  const newPass = document.getElementById("fp-newpass-input").value;

  const accepted = code === fpGeneratedCode || (fpDemoCode !== null && code === fpDemoCode);
  if (!accepted) {
    errorEl.textContent = "Incorrect verification code. Please try again.";
    return;
  }
  if (newPass.length < 6) {
    errorEl.textContent = "Password must be at least 6 characters.";
    return;
  }

  window.AQStore.updateRegisteredPassword(fpTargetUsername, newPass);
  const demo = window.AQAuth.accounts.find((a) => a.username === fpTargetUsername);
  if (demo) demo.password = newPass;

  closeAuthModals();
  showToast("Your password has been reset. You can now sign in with your new password.", "success");
});

contactHrLink.addEventListener("click", (event) => {
  event.preventDefault();
  openSignupModal();
});
