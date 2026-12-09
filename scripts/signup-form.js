// Shared signup form: one structure, rendered into both layouts.
// Usage: <div data-signup-form data-align="center|start" data-logo="true" data-progress="segments|none"></div>

const STEP = 1;
const STEPS = 5;

const icons = {
  chevronDown:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  info:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  arrowRight:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  flagIndia:
    '<svg viewBox="0 0 20 14" aria-hidden="true"><rect width="20" height="14" fill="#fff"/><rect width="20" height="4.67" fill="#FF9933"/><rect y="9.33" width="20" height="4.67" fill="#138808"/><circle cx="10" cy="7" r="1.7" fill="none" stroke="#000080" stroke-width="0.45"/><circle cx="10" cy="7" r="0.35" fill="#000080"/></svg>',
};

// wordOnly: the wordmark without the "a" mark. plain: no trailing dot (e.g. Figma 10105:429440).
export const logoMarkup = (wordOnly = false, plain = false) => `
  <a class="logo${wordOnly ? " logo--word-only" : ""}" href="#" aria-label="Ambitio home">
    ${wordOnly ? "" : '<span class="logo__mark"><img src="assets/ambitio-a.svg" alt=""></span>'}
    <img class="logo__word" src="assets/${wordOnly && !plain ? "ambitio-wordmark-dot.svg" : "ambitio-wordmark.svg"}" alt="Ambitio">
  </a>`;

const segments = () =>
  `<div class="segments" role="progressbar" aria-label="Signup progress" aria-valuemin="1" aria-valuemax="${STEPS}" aria-valuenow="${STEP}" aria-valuetext="Step ${STEP} of ${STEPS}, Account">
    ${Array.from({ length: STEPS }, (_, i) => `<span class="${i + 1 < STEP ? "is-done" : i + 1 === STEP ? "is-current" : ""}"></span>`).join("")}
  </div>`;

const formMarkup = ({ align, logo, progress, legal }) => `
  <form class="signup signup--${align}" novalidate>
    ${logo ? `<div class="signup__logo">${logoMarkup(true, logo === "plain")}</div>` : ""}
    ${progress === "segments" ? `<div class="signup__progress">${segments()}</div>` : ""}
    ${progress === "text" ? `<p class="signup__step">Step ${STEP} of ${STEPS}</p>` : ""}
    <h1 class="signup__title">Create your account</h1>
    <p class="signup__desc">Start your study abroad journey with Ambitio.</p>

    <div class="field signup__field">
      <label class="field__label" for="phone">Phone number</label>
      <div class="field__control">
        <button class="country" type="button" aria-label="Country code: India, plus 91">
          <span class="country__flag">${icons.flagIndia}</span>
          <span>+91</span>
          <span class="country__chev">${icons.chevronDown}</span>
        </button>
        <span class="field__divider" aria-hidden="true"></span>
        <input class="field__input" id="phone" name="phone" type="tel" inputmode="numeric"
               autocomplete="tel-national" placeholder="Enter phone number" maxlength="11"
               aria-describedby="phone-help">
      </div>
      <p class="field__help" id="phone-help" aria-live="polite">${icons.info}<span>We’ll send you a 6-digit code to verify your number.</span></p>
    </div>

    <div class="signup__actions">
      <button class="btn btn--primary" type="submit">
        <span class="btn__label">Continue</span><span class="btn__icon">${icons.arrowRight}</span>
      </button>
    </div>

    <p class="signup__alt">Already have an account? <a class="link" href="#">Sign in</a></p>
    ${legal ? `<p class="signup__legal">By continuing, you agree to Ambitio’s <a class="link link--muted" href="#">Terms</a> and <a class="link link--muted" href="#">Privacy Policy</a>.</p>` : ""}
  </form>`;

const HELP = "We’ll send you a 6-digit code to verify your number.";

function wire(form) {
  const field = form.querySelector(".field");
  const input = form.querySelector(".field__input");
  const help = form.querySelector(".field__help span");
  const btn = form.querySelector(".btn--primary");

  // Format as "98765 43210" while typing, digits only.
  input.addEventListener("input", () => {
    const digits = input.value.replace(/\D/g, "").slice(0, 10);
    input.value = digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
    if (field.classList.contains("is-error")) {
      field.classList.remove("is-error");
      input.removeAttribute("aria-invalid");
      help.textContent = HELP;
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const digits = input.value.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(digits)) {
      field.classList.add("is-error");
      input.setAttribute("aria-invalid", "true");
      help.textContent = "Enter a valid 10-digit mobile number.";
      input.focus();
      return;
    }
    // Prototype only: the code step is outside this scope.
    btn.classList.add("is-loading");
    btn.setAttribute("aria-busy", "true");
    setTimeout(() => {
      btn.classList.remove("is-loading");
      btn.removeAttribute("aria-busy");
      help.textContent = `Code sent to +91 ${input.value}.`;
    }, 1200);
  });
}

document.querySelectorAll("[data-signup-form]").forEach((host) => {
  host.innerHTML = formMarkup({
    align: host.dataset.align || "start",
    logo: host.dataset.logo === "plain" ? "plain" : host.dataset.logo === "true", // "plain": wordmark without the dot
    progress: host.dataset.progress || "none",
    legal: host.dataset.legal === "true",
  });
  wire(host.querySelector("form"));
});

document.querySelectorAll("[data-logo-slot]").forEach((slot) => {
  slot.innerHTML = logoMarkup(slot.dataset.logoSlot === "word");
});
