const pages = ["today", "insights", "privacy"];
const pageElements = Object.fromEntries(
  pages.map((page) => [page, document.getElementById(`${page}-page`)]),
);
const navItems = [...document.querySelectorAll(".nav-item")];
const monitorToggle = document.getElementById("monitor-toggle");
const monitorLabel = document.getElementById("monitoring-label");
const toast = document.getElementById("toast");
let toastTimer;
let previewEnabled = false;

function showPage(name) {
  if (!pages.includes(name)) return;

  pages.forEach((page) => {
    pageElements[page].hidden = page !== name;
  });

  navItems.forEach((item) => {
    const active = item.dataset.page === name;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach((control) => {
  control.addEventListener("click", () => showPage(control.dataset.page));
});

const whyButton = document.getElementById("why-button");
const whyDetails = document.getElementById("why-details");
whyButton.addEventListener("click", () => {
  const expanded = whyButton.getAttribute("aria-expanded") === "true";
  whyButton.setAttribute("aria-expanded", String(!expanded));
  whyDetails.hidden = expanded;
  whyButton.innerHTML = expanded
    ? 'See why <span aria-hidden="true">→</span>'
    : 'Hide details <span aria-hidden="true">↑</span>';
});

function updateMonitoringState(enabled) {
  previewEnabled = enabled;
  monitorToggle.setAttribute("aria-checked", String(enabled));
  monitorLabel.textContent = enabled ? "Preview preference enabled" : "Paused in this preview";
  monitorLabel.nextElementSibling.textContent = "No activity is being collected";
}

monitorToggle.addEventListener("click", () => {
  updateMonitoringState(!previewEnabled);
  showToast(
    previewEnabled
      ? "Preview preference enabled. No phone activity is collected."
      : "Preview preference paused.",
  );
});

document.getElementById("clear-data").addEventListener("click", () => {
  updateMonitoringState(false);
  showToast("Preview preference cleared.");
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function getWeekNumber(date) {
  const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utcDate.getUTCDay() || 7;
  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
  return Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);
}

const today = new Date();
document.getElementById("today-date").textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(today).toUpperCase();
document.getElementById("week-label").textContent =
  `WEEK ${getWeekNumber(today)} · PREVIEW`;
const authScreen = document.getElementById("auth-screen");
const appShell = document.getElementById("app-shell");
const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const authTitle = document.getElementById("auth-title");
const authSubtitle = document.getElementById("auth-subtitle");
let demoAccount = null;

function clearFormErrors(form) {
  form.querySelectorAll(".field-error").forEach((element) => {
    element.textContent = "";
  });
  form.querySelectorAll("[aria-invalid='true']").forEach((element) => {
    element.removeAttribute("aria-invalid");
  });
  form.querySelector(".form-message").textContent = "";
}

function setFieldError(input, message, errorId) {
  input.setAttribute("aria-invalid", "true");
  document.getElementById(errorId).textContent = message;
}

function showAuth(mode) {
  const isSignup = mode === "signup";
  loginForm.hidden = isSignup;
  signupForm.hidden = !isSignup;
  authTitle.innerHTML = isSignup ? "Create your <em>space.</em>" : "Welcome <em>back.</em>";
  authSubtitle.textContent = isSignup
    ? "A quieter way to understand your digital rhythms."
    : "Sign in to your private space.";
  clearFormErrors(loginForm);
  clearFormErrors(signupForm);
  (isSignup ? document.getElementById("signup-name") : document.getElementById("login-email")).focus();
}

function enterApp(user) {
  document.getElementById("user-name").textContent = user.name.split(/\s+/)[0];
  document.getElementById("avatar-initial").textContent = user.name.trim().charAt(0).toUpperCase();
  authScreen.hidden = true;
  appShell.hidden = false;
  showPage("today");
}

document.querySelectorAll("[data-auth-mode]").forEach((button) => {
  button.addEventListener("click", () => showAuth(button.dataset.authMode));
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearFormErrors(loginForm);

  const email = document.getElementById("login-email");
  const password = document.getElementById("login-password");
  let valid = true;

  if (!email.value.trim()) {
    setFieldError(email, "Email address is required.", "login-email-error");
    valid = false;
  } else if (!email.validity.valid) {
    setFieldError(email, "Enter a valid email address.", "login-email-error");
    valid = false;
  }

  if (!password.value.trim()) {
    setFieldError(password, "Password is required.", "login-password-error");
    valid = false;
  }

  if (!valid) return;

  const savedUser = demoAccount;
  if (
    !savedUser ||
    savedUser.email !== email.value.trim().toLowerCase() ||
    savedUser.password !== password.value
  ) {
    loginForm.querySelector(".form-message").textContent =
      "We couldn't find a matching demo account. Create an account to continue.";
    return;
  }

  loginForm.reset();
  enterApp(savedUser);
});

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearFormErrors(signupForm);

  const name = document.getElementById("signup-name");
  const email = document.getElementById("signup-email");
  const password = document.getElementById("signup-password");
  const confirmPassword = document.getElementById("signup-confirm-password");
  const consent = document.getElementById("signup-consent");
  let valid = true;

  if (!name.value.trim()) {
    setFieldError(name, "Name is required.", "signup-name-error");
    valid = false;
  }

  if (!email.value.trim()) {
    setFieldError(email, "Email address is required.", "signup-email-error");
    valid = false;
  } else if (!email.validity.valid) {
    setFieldError(email, "Enter a valid email address.", "signup-email-error");
    valid = false;
  }

  const passwordIsStrong =
    password.value.length >= 8 &&
    /[a-z]/.test(password.value) &&
    /[A-Z]/.test(password.value) &&
    /\d/.test(password.value);
  if (!password.value) {
    setFieldError(password, "Password is required.", "signup-password-error");
    valid = false;
  } else if (!passwordIsStrong) {
    setFieldError(
      password,
      "Use at least 8 characters with uppercase, lowercase, and a number.",
      "signup-password-error",
    );
    valid = false;
  }

  if (!confirmPassword.value) {
    setFieldError(confirmPassword, "Please confirm your password.", "signup-confirm-error");
    valid = false;
  } else if (confirmPassword.value !== password.value) {
    setFieldError(confirmPassword, "Passwords do not match.", "signup-confirm-error");
    valid = false;
  }

  if (!consent.checked) {
    setFieldError(consent, "Please acknowledge the preview before continuing.", "signup-consent-error");
    valid = false;
  }

  if (!valid) return;

  const normalizedEmail = email.value.trim().toLowerCase();
  if (demoAccount?.email === normalizedEmail) {
    setFieldError(email, "An account with this email already exists in this session.", "signup-email-error");
    return;
  }

  const user = {
    name: name.value.trim(),
    email: normalizedEmail,
    password: password.value,
  };
  demoAccount = user;
  signupForm.reset();
  enterApp(user);
});

document.getElementById("sign-out").addEventListener("click", () => {
  appShell.hidden = true;
  authScreen.hidden = false;
  showAuth("login");
});

for (const form of [loginForm, signupForm]) {
  form.querySelectorAll("input").forEach((input) => {
    input.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      const error = input.closest("label")?.querySelector(".field-error");
      if (error) error.textContent = "";
      form.querySelector(".form-message").textContent = "";
    });
  });
}
document.getElementById("signup-consent").addEventListener("change", () => {
  document.getElementById("signup-consent-error").textContent = "";
  document.getElementById("signup-consent").removeAttribute("aria-invalid");
});

