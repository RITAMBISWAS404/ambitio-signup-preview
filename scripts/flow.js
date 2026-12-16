// The full signup flow, on the Ambitio design system: phone, code, the onboarding questions from
// the mobile app (Figma "Mobile App Designs", Onboarding), then an optional "complete your profile"
// screen and the new student's dashboard (flow-dashboard.html).
// Prototype only: no code is sent and any 6 digits work. Answers live in sessionStorage so the
// dashboard can read them. Each screen has its own link (#otp, #name ...).

const KEY = "ambitio-flow";
const MAX_COUNTRIES = 5;

const icon = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  arrowRight: icon('<path d="M4 12h16M14 6l6 6-6 6"/>'),
  arrowLeft: icon('<path d="M20 12H4M10 6l-6 6 6 6"/>'),
  chevronDown: icon('<path d="M6 9l6 6 6-6"/>'),
  search: icon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  cross: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  danger: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v5" stroke-width="1.5"/><path d="M12 21.41H5.94c-3.47 0-4.92-2.48-3.24-5.51l3.12-5.62L8.76 5c1.78-3.21 4.7-3.21 6.48 0l2.94 5.29 3.12 5.62c1.68 3.03.22 5.51-3.24 5.51H12Z" stroke-width="1.5"/><path d="M11.995 17h.009" stroke-width="2"/></svg>`,
  lock: icon('<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>'),
  tick: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  cap: icon('<path d="M2.5 9L12 4.5 21.5 9 12 13.5 2.5 9z"/><path d="M6.5 11v4.5c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3V11"/>'),
  book: icon('<path d="M4 5.5A1.5 1.5 0 015.5 4H19v14H5.5A1.5 1.5 0 004 19.5v-14z"/><path d="M4 19.5A1.5 1.5 0 005.5 21H19"/>'),
  coin: icon('<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.5-.9-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1.1 0-2.1-.6-2.6-1.5M12 6.5V8M12 16v1.5"/>'),
};

// Simple square flags, drawn at 20x14. Close enough to read at chip size.
const stripes = (dir, colours) => {
  const n = colours.length;
  return colours
    .map((c, i) => (dir === "h" ? `<rect y="${(14 / n) * i}" width="20" height="${14 / n + 0.02}" fill="${c}"/>` : `<rect x="${(20 / n) * i}" width="${20 / n + 0.02}" height="14" fill="${c}"/>`))
    .join("");
};
const cross = (bg, fg, inner) =>
  `<rect width="20" height="14" fill="${bg}"/><rect x="5" width="3" height="14" fill="${fg}"/><rect y="5.5" width="20" height="3" fill="${fg}"/>${inner ? `<rect x="5.75" width="1.5" height="14" fill="${inner}"/><rect y="6.25" width="20" height="1.5" fill="${inner}"/>` : ""}`;
const union = `<rect width="20" height="14" fill="#012169"/><path d="M0 0L20 14M20 0L0 14" stroke="#fff" stroke-width="2.4"/><path d="M0 0L20 14M20 0L0 14" stroke="#C8102E" stroke-width="1"/><rect x="8" width="4" height="14" fill="#fff"/><rect y="5" width="20" height="4" fill="#fff"/><rect x="8.8" width="2.4" height="14" fill="#C8102E"/><rect y="5.8" width="20" height="2.4" fill="#C8102E"/>`;
const FLAG_ART = {
  in: stripes("h", ["#FF9933", "#fff", "#138808"]) + '<circle cx="10" cy="7" r="1.6" fill="none" stroke="#000080" stroke-width=".45"/>',
  us: `<rect width="20" height="14" fill="#fff"/>${[0, 2, 4, 6].map((i) => `<rect y="${i * 2.15}" width="20" height="1.08" fill="#B22234"/>`).join("")}<rect y="12.9" width="20" height="1.1" fill="#B22234"/><rect width="9" height="7.5" fill="#3C3B6E"/>`,
  gb: union,
  ca: `<rect width="20" height="14" fill="#fff"/><rect width="5" height="14" fill="#D52B1E"/><rect x="15" width="5" height="14" fill="#D52B1E"/><path d="M10 3.6l1.1 2.2 1.3-.5-.5 2.6 1.4-.4-.4 1.4H11v1.6H9V8.9H7.1l-.4-1.4 1.4.4-.5-2.6 1.3.5z" fill="#D52B1E"/>`,
  au: `<rect width="20" height="14" fill="#012169"/><g transform="scale(.5)">${union}</g><circle cx="5" cy="10.5" r="1.1" fill="#fff"/><circle cx="15" cy="3.5" r=".7" fill="#fff"/><circle cx="13" cy="7" r=".7" fill="#fff"/><circle cx="17" cy="6.5" r=".7" fill="#fff"/><circle cx="15" cy="11" r=".7" fill="#fff"/>`,
  ie: stripes("v", ["#169B62", "#fff", "#FF883E"]),
  de: stripes("h", ["#000", "#DD0000", "#FFCE00"]),
  fr: stripes("v", ["#0055A4", "#fff", "#EF4135"]),
  nl: stripes("h", ["#AE1C28", "#fff", "#21468B"]),
  it: stripes("v", ["#009246", "#fff", "#CE2B37"]),
  ch: `<rect width="20" height="14" fill="#D52B1E"/><rect x="8.6" y="3" width="2.8" height="8" fill="#fff"/><rect x="6" y="5.6" width="8" height="2.8" fill="#fff"/>`,
  se: cross("#006AA7", "#FECC00"),
  nz: `<rect width="20" height="14" fill="#012169"/><g transform="scale(.5)">${union}</g>${[[15, 3.5], [13, 7], [17, 6.5], [15, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#fff"/><circle cx="${x}" cy="${y}" r=".5" fill="#C8102E"/>`).join("")}`,
  sg: `<rect width="20" height="7" fill="#EF3340"/><rect y="7" width="20" height="7" fill="#fff"/><circle cx="4.6" cy="3.5" r="2.2" fill="#fff"/><circle cx="5.4" cy="3.5" r="2.1" fill="#EF3340"/>`,
};
const flag = (code) => `<svg class="flow-flag" viewBox="0 0 20 14" aria-hidden="true">${FLAG_ART[code] || ""}</svg>`;

// ---------- The questions (copy from the Figma onboarding) ----------
const DEGREES = ["Bachelor’s", "Master’s", "PhD", "MBA"];
const COUNTRIES = [
  ["us", "USA"], ["gb", "UK"], ["ca", "Canada"], ["au", "Australia"], ["ie", "Ireland"], ["de", "Germany"], ["fr", "France"],
  ["nl", "Netherlands"], ["ch", "Switzerland"], ["it", "Italy"], ["se", "Sweden"], ["nz", "New Zealand"], ["sg", "Singapore"],
];
const FEATURED_COUNTRIES = 9;   // three full rows of the 3-column grid
const FIELDS = [
  "Engineering", "Computer Science", "Data Science & AI", "Design", "Life Sciences", "Arts & Humanities",
  "Business & Management", "Economics", "Law", "Medicine & Health", "Social Sciences", "Environmental Science",
];
const FEATURED_FIELDS = 6;
// Figma shows Fall 2026, which has already started, so the list starts at Spring 2027.
const INTAKES = ["Spring 2027", "Fall 2027", "Spring 2028", "Later", "Not sure yet"];

// Real Ambitio students from the map stories, for the "see where students like you got in" screen.
const ADMITS = [
  { uni: "University of Cambridge", where: "Cambridge, UK", country: "gb", logo: "assets/stories/logo-cambridge-judge.png", student: "Ritvik", degree: "MBA", photo: "assets/stories/cambridge.webp" },
  { uni: "Stanford University", where: "Stanford, USA", country: "us", logo: "assets/stories/logo-stanford.png", student: "Hiranmai", degree: "Master’s" },
  { uni: "Max Planck Institute", where: "Marburg, Germany", country: "de", logo: "assets/stories/logo-max-planck.png", student: "Ankita", degree: "PhD", photo: "assets/stories/max-planck.webp" },
  { uni: "Purdue University", where: "West Lafayette, USA", country: "us", logo: "assets/stories/logo-purdue.png", student: "Aadrit", degree: "Master’s" },
  { uni: "University of Essex", where: "Colchester, UK", country: "gb", logo: "assets/stories/logo-essex.png", student: "Aishwarya", degree: "PhD", photo: "assets/stories/essex.webp" },
  { uni: "ETH Zürich", where: "Zürich, Switzerland", country: "ch", logo: "assets/stories/logo-eth-zurich.png", student: "Raunak", degree: "Master’s" },
  { uni: "TU Delft", where: "Delft, Netherlands", country: "nl", logo: "assets/stories/logo-tu-delft.png", student: "Raunak", degree: "Master’s" },
];

const ORDER = ["phone", "otp", "name", "email", "degree", "countries", "field", "intake", "invite"];
// The progress bar. Signing in (the number and its code) is not part of the onboarding, so by
// default the bar is hidden there and starts at the first question: six steps. The prototype
// settings can count the sign-in as step one instead (body[data-progress-mode="all"], seven steps).
const STEP_NO = {
  questions: { phone: 0, otp: 0, name: 1, email: 2, degree: 3, countries: 4, field: 5, intake: 6 },
  all: { phone: 1, otp: 1, name: 2, email: 3, degree: 4, countries: 5, field: 6, intake: 7 },
};
const progressMode = () => (document.body.dataset.progressMode === "all" ? "all" : "questions");
const stepsNow = () => (progressMode() === "all" ? 7 : 6);
// The code that verifies in this prototype; any other is wrong. Three wrong codes lock the boxes.
const RIGHT_CODE = "123456";
const CODE_TRIES = 3;
const OFFLINE = "You’re offline. Check your connection, then try again.";
// Common slips in email domains, offered back as a suggestion under the field.
const TYPOS = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmal.com": "gmail.com",
  "gmail.co": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmaill.com": "gmail.com",
  "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.co": "hotmail.com",
  "yaho.com": "yahoo.com", "yahoo.co": "yahoo.com", "yahooo.com": "yahoo.com",
  "outlok.com": "outlook.com", "outloo.com": "outlook.com", "outlook.co": "outlook.com",
  "iclod.com": "icloud.com", "icloud.co": "icloud.com", "rediffmail.co": "rediffmail.com",
};

const load = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const state = { phone: "", name: "", email: "", degree: "", countries: [], field: "", intake: "", ...load() };
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmtPhone = (d) => (d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d);
const firstName = () => (state.name || "").trim().split(/\s+/)[0] || "";
const isPhone = () => matchMedia("(max-width: 600px)").matches;

const host = document.querySelector("[data-flow]");
const foot = document.querySelector("[data-flow-foot]");
let timer = null;

// ---------- Pieces ----------
// The progress bar stays on screen across the steps (it lives in flow.html), so each step only
// moves it on: the next segment fills from the left, as one continuous bar.
const progressEl = document.querySelector("[data-progress]");
const buildProgress = () => {
  const total = stepsNow();
  progressEl.innerHTML = Array.from({ length: total }, () => "<i></i>").join("");
  progressEl.setAttribute("aria-valuemax", String(total));
};
const setProgress = (id) => {
  const total = stepsNow();
  if (progressEl.children.length !== total) buildProgress();
  const n = id === "invite" ? total : STEP_NO[progressMode()][id] ?? 1;
  [...progressEl.children].forEach((seg, i) => seg.classList.toggle("is-on", i < n));
  // Hidden while signing in (CSS fades it out on body[data-step=phone|otp]); out of the reading order too.
  if (n === 0) progressEl.setAttribute("aria-hidden", "true"); else progressEl.removeAttribute("aria-hidden");
  progressEl.setAttribute("aria-valuenow", String(Math.max(n, 1)));
  progressEl.setAttribute("aria-label", id === "invite" ? "All steps done" : `Step ${n} of ${total}`);
};
addEventListener("proto:progress", () => { buildProgress(); setProgress(first); });
const head = (id, title, desc) => `
  <h1 class="flow__title type-title" tabindex="-1">${title}</h1>
  ${desc ? `<p class="flow__desc">${desc}</p>` : ""}`;

const button = (label, { arrow = true, tone = "dark", type = "submit", attrs = "" } = {}) => `
  <button class="ds-btn ds-btn--${tone} ds-btn--48 ds-btn--block" type="${type}" ${attrs}>
    <span class="ds-btn__face">${arrow ? `<span class="ds-arrow-label">${label}${I.arrowRight}</span>` : `<span>${label}</span>`}</span>
  </button>`;

// Back and the main button share one row, as in the mobile app (Figma "Onboarding"): a small
// square white button with an arrow, and the dark button taking the rest of the width.
// The hover arrow only on buttons that move on or open something, never on Send or Finish.
const back = `<button class="ds-btn ds-btn--white ds-btn--48 flow__back" type="button" data-back aria-label="Back"><span class="ds-btn__face">${I.arrowLeft}</span></button>`;
const actions = (label, { back: hasBack = true, extra = "", arrow = !/^(Send|Finish)/.test(label) } = {}) => `
  <div class="flow__actions">
    <div class="flow__nav">${hasBack ? back : ""}${button(label, { arrow })}</div>
    ${extra}
  </div>`;

const field = ({ id, type = "text", placeholder, value = "", auto = "", mode = "", label, lead = "", attrs = "" }) => `
  <div class="ds-field" data-field>
    ${lead}
    <input id="f-${id}" name="${id}" type="${type}" placeholder="${placeholder}" value="${esc(value)}" autocomplete="${auto}" ${mode ? `inputmode="${mode}"` : ""} aria-label="${label}" spellcheck="false" ${attrs}>
  </div>`;

const chip = (value, label, { on = false, multi = false, lead = "" } = {}) => `
  <button class="ds-chip flow__tile${on ? " is-on" : ""}" type="button" role="${multi ? "checkbox" : "radio"}" aria-checked="${on}" data-value="${esc(value)}">${lead}<span>${esc(label)}</span></button>`;

const search = (placeholder) => `
  <div class="ds-field flow__search">
    <span class="ds-field__icon">${I.search}</span>
    <input type="search" placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off" spellcheck="false" data-search>
    <button class="ds-icon-btn ds-field__clear" type="button" aria-label="Clear search" data-clear hidden>${I.cross}</button>
  </div>`;

// An error: the field's edge turns red and an icon at its end shows the message above it.
const showError = (box, msg) => {
  box.classList.add("is-error");
  box.querySelector("input").setAttribute("aria-invalid", "true");
  let e = box.querySelector(".ds-field__error");
  if (!e) {
    e = document.createElement("span");
    e.className = "ds-field__error";
    e.innerHTML = `<span class="visually-hidden" role="alert"></span><button class="ds-field__why" type="button" aria-label="What is wrong">${I.danger}</button><span class="ds-field__tip" aria-hidden="true"></span>`;
    e.querySelector("button").addEventListener("click", (ev) => { ev.stopPropagation(); e.classList.toggle("is-open"); });
    box.append(e);
  }
  e.querySelector(".ds-field__tip").textContent = msg;
  e.querySelector("[role=alert]").textContent = msg;
};
const clearError = (box) => {
  box.classList.remove("is-error");
  box.querySelector("input").removeAttribute("aria-invalid");
  box.querySelector(".ds-field__error")?.remove();
};

// A search over chips: filters as you type; chosen chips always stay in view.
const wireSearch = (form, paint) => {
  const input = form.querySelector("[data-search]");
  const clear = form.querySelector("[data-clear]");
  const run = () => { clear.hidden = !input.value; paint(input.value.trim().toLowerCase()); };
  input.addEventListener("input", run);
  clear.addEventListener("click", () => { input.value = ""; run(); input.focus(); });
};

// ---------- Screens ----------
const SCREENS = {
  phone: {
    html: () => `
      ${head("phone", "Let’s start with your number", "We’ll send you a code to verify it.")}
      <div class="flow__body">
        ${field({
          id: "phone", type: "tel", mode: "numeric", auto: "tel-national", placeholder: "Phone number", label: "Phone number",
          value: fmtPhone(state.phone || ""),
          lead: `<button class="ds-field__code" type="button" data-toast="Other country codes come later in this prototype." aria-label="Country code, India +91">+91${I.chevronDown}</button><span class="ds-field__rule" aria-hidden="true"></span>`,
        })}
      </div>
      ${actions("Send code", { back: false })}
      <p class="flow__aside">Already have an account? <a class="ds-link ds-link--ink" href="#" data-toast="Sign in isn’t part of this prototype.">Sign in</a></p>`,
    loading: 700,
    wire(form) {
      const box = form.querySelector("[data-field]"), input = box.querySelector("input");
      input.addEventListener("input", () => {
        let d = input.value.replace(/\D/g, "");
        // A pasted number often carries the country code (+91) or a leading 0: keep the 10 digits.
        if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
        else if (d.length > 10 && d.startsWith("0")) d = d.slice(1);
        input.value = fmtPhone(d.slice(0, 10));
        clearError(box);
      });
      return () => {
        const d = input.value.replace(/\D/g, "");
        const why = !d.length ? "Enter your mobile number."
          : d.length < 10 ? "Enter all 10 digits of your mobile number."
          : !/^[6-9]/.test(d) ? "Indian mobile numbers start with 6, 7, 8 or 9."
          : "";
        if (why) { showError(box, why); input.focus(); return false; }
        state.phone = d;
        return true;
      };
    },
  },

  otp: {
    html: () => `
      ${head("otp", "Check your phone for a code", `We sent a 6-digit code to <b class="flow__nowrap">+91 ${esc(fmtPhone(state.phone || "9876543210"))}</b>. <button class="ds-link ds-link--ink flow__change" type="button" data-back>Change number</button>`)}
      <div class="flow__body">
        <div class="code" data-code>
          ${Array.from({ length: 6 }, () => `<span class="code__box r12" aria-hidden="true"></span>`).join("")}
          <input class="code__input" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" aria-label="6-digit code" aria-describedby="code-msg">
        </div>
        <div class="code__line">
          <p class="flow__note" data-resend></p>
          <p class="code__msg" id="code-msg" data-code-msg aria-live="assertive"></p>
        </div>
        <p class="flow__hint">Prototype: the right code is ${RIGHT_CODE}.</p>
      </div>
      ${actions("Verify and continue")}`,
    // The states, in order: typing (the next box has a Black edge), checking (the button spins,
    // the boxes hold), then either right (every box green, "Number verified", on to the next step)
    // or wrong (every box red, a small shake, how many tries are left). Typing again clears the
    // red. After three wrong codes the boxes lock until a new code is sent.
    wire(form, ready, submit) {
      const wrap = form.querySelector("[data-code]"), input = wrap.querySelector("input"), boxes = [...wrap.querySelectorAll(".code__box")];
      const line = form.querySelector(".code__line"), msg = form.querySelector("[data-code-msg]"), note = form.querySelector("[data-resend]");
      let tries = 0, left = 45;
      const paint = () => {
        const v = input.value, focused = document.activeElement === input;
        boxes.forEach((b, i) => {
          b.textContent = v[i] || "";
          b.classList.toggle("is-next", focused && !input.disabled && i === Math.min(v.length, 5));
        });
        ready(v.length === 6 && !wrap.classList.contains("is-wrong") && !input.disabled && !input.readOnly);
      };
      const say = (html, tone) => {
        msg.innerHTML = html;
        msg.className = `code__msg${tone ? ` is-${tone}` : ""}`;
        line.classList.toggle("has-msg", !!html);
      };
      const clearWrong = () => {
        if (!wrap.classList.contains("is-wrong")) return;
        wrap.classList.remove("is-wrong");
        input.removeAttribute("aria-invalid");
        say("");
      };
      // Typing over a wrong code starts again from the first box, so there is nothing to delete.
      input.addEventListener("beforeinput", () => { if (wrap.classList.contains("is-wrong")) { input.value = ""; clearWrong(); } });
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 6);
        clearWrong();
        paint();
        if (input.value.length === 6) submit();
      });
      input.addEventListener("focus", paint);
      input.addEventListener("blur", paint);

      // The resend timer: 45 seconds, then a link. Locked out, the link shows at once.
      const tick = () => {
        if (left > 0) { note.innerHTML = `Resend code in <span class="flow__nowrap">0:${String(left).padStart(2, "0")}</span>`; left--; }
        else { note.innerHTML = `Didn’t get it? <button class="ds-link ds-link--ink" type="button" data-resend-now>Resend code</button>`; clearInterval(timer); }
      };
      const restart = () => { clearInterval(timer); left = 45; tick(); timer = setInterval(tick, 1000); };
      const resend = () => {
        if (!navigator.onLine) { toast(OFFLINE); return; }
        tries = 0;
        input.value = ""; input.disabled = false; input.readOnly = false;
        wrap.classList.remove("is-wrong", "is-locked");
        input.removeAttribute("aria-invalid");
        say("");
        restart();
        paint();
        toast(`We’ve sent a new code to +91 ${fmtPhone(state.phone || "9876543210")}.`);
        if (!isPhone()) input.focus({ preventScroll: true });
      };
      form.addEventListener("click", (e) => { if (e.target.closest("[data-resend-now]")) resend(); });
      restart();
      paint();

      return () => {
        if (input.value.length !== 6 || input.disabled || input.readOnly) return false;
        const code = input.value;
        input.readOnly = true;   // hold the boxes while the code is checked (read-only keeps a phone's keyboard up)
        paint();
        return wait(700).then(() => {
          if (code === RIGHT_CODE) {
            wrap.classList.add("is-right");
            say(`${I.tick}<span>Number verified</span>`, "ok");
            clearInterval(timer);
            return wait(650).then(() => true);
          }
          tries++;
          const out = tries >= CODE_TRIES;
          wrap.classList.add("is-wrong");
          input.setAttribute("aria-invalid", "true");
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) wrap.animate(
            [{ translate: "0 0" }, { translate: "-6px 0" }, { translate: "5px 0" }, { translate: "-3px 0" }, { translate: "2px 0" }, { translate: "0 0" }],
            { duration: 360, easing: "cubic-bezier(0.36, 0.07, 0.19, 0.97)" });
          input.readOnly = false;
          if (out) {
            input.disabled = true;
            wrap.classList.add("is-locked");
            clearInterval(timer); note.innerHTML = "";
            say(`${I.danger}<span>Too many tries.</span> <button class="ds-link ds-link--ink" type="button" data-resend-now>Send a new code</button>`, "error");
          } else {
            const n = CODE_TRIES - tries;
            say(`${I.danger}<span>That code isn’t right. ${n} ${n === 1 ? "try" : "tries"} left.</span>`, "error");
            if (document.activeElement !== input && !isPhone()) input.focus({ preventScroll: true });
          }
          paint();
          return false;
        });
      };
    },
  },

  name: {
    html: () => `
      ${head("name", "What should we call you?", "This helps us personalise your experience.")}
      <div class="flow__body">${field({ id: "name", placeholder: "Your first name", auto: "given-name", label: "First name", value: state.name, attrs: 'maxlength="40" autocapitalize="words"' })}</div>
      ${actions("Next")}`,
    wire(form) {
      const box = form.querySelector("[data-field]"), input = box.querySelector("input");
      input.addEventListener("input", () => clearError(box));
      return () => {
        const v = input.value.trim().replace(/\s+/g, " ");
        const why = !v ? "Enter your first name."
          : /[^\p{L}\p{M}\s'’.-]/u.test(v) ? "Use letters only, no numbers or symbols."
          : v.replace(/[^\p{L}]/gu, "").length < 2 ? "Enter at least 2 letters."
          : "";
        if (why) { showError(box, why); input.focus(); return false; }
        state.name = v;
        return true;
      };
    },
  },

  email: {
    html: () => `
      ${head("email", `What’s your email${firstName() ? `, ${esc(firstName())}` : ""}?`, "We’ll use it for your account and updates.")}
      <div class="flow__body">
        ${field({ id: "email", type: "email", mode: "email", placeholder: "you@example.com", auto: "email", label: "Email address", value: state.email, attrs: 'maxlength="254" autocapitalize="off"' })}
        <p class="flow__suggest" data-suggest aria-live="polite"></p>
      </div>
      ${actions("Next")}`,
    // A hint, not an error: a likely slip in the domain is offered back, one tap to take it.
    // Checking: the button spins while the address is looked up; one already in use is an error.
    wire(form) {
      const box = form.querySelector("[data-field]"), input = box.querySelector("input"), hint = form.querySelector("[data-suggest]");
      const suggest = () => {
        const v = input.value.trim().toLowerCase(), at = v.lastIndexOf("@");
        const fix = at > 0 && TYPOS[v.slice(at + 1)];
        hint.innerHTML = fix ? `Did you mean <button class="ds-link ds-link--ink" type="button" data-fix="${esc(v.slice(0, at + 1) + fix)}">${esc(v.slice(0, at + 1) + fix)}</button>?` : "";
      };
      input.addEventListener("input", () => { clearError(box); suggest(); });
      hint.addEventListener("click", (e) => {
        const b = e.target.closest("[data-fix]");
        if (!b) return;
        input.value = b.dataset.fix; hint.innerHTML = ""; clearError(box);
        input.focus({ preventScroll: true });
      });
      suggest();
      return () => {
        const v = input.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { showError(box, v ? "Enter a valid email address, like name@example.com." : "Enter your email address."); input.focus(); return false; }
        input.readOnly = true;
        return wait(600).then(() => {
          input.readOnly = false;
          if (/^taken@/i.test(v)) { showError(box, "This email is already linked to another account. Try a different one."); input.focus(); return false; }
          state.email = v;
          return true;
        });
      };
    },
  },

  degree: {
    html: () => `
      ${head("degree", "Which degree are you planning?", "We’ll shape Ambitio around it.")}
      <div class="flow__body"><div class="flow__chips" role="radiogroup" aria-label="Intended degree">${DEGREES.map((d) => chip(d, d, { on: state.degree === d })).join("")}</div></div>
      ${actions("Next")}`,
    wire: (form, ready) => single(form, ready, "degree"),
  },

  countries: {
    html: () => `
      ${head("countries", "Where do you want to study?", `Pick up to ${MAX_COUNTRIES} countries.`)}
      <div class="flow__body">
        ${search("Search countries")}
        <div class="flow__chips flow__chips--countries" role="group" aria-label="Countries" data-chips></div>
        <p class="flow__note" data-count aria-live="polite"></p>
      </div>
      ${actions("Next")}`,
    wire(form, ready) {
      const list = form.querySelector("[data-chips]"), count = form.querySelector("[data-count]");
      const paint = (q = "") => {
        const shown = COUNTRIES.filter(([c, n], i) => state.countries.includes(c) || (q ? n.toLowerCase().includes(q) : i < FEATURED_COUNTRIES));
        const full = state.countries.length >= MAX_COUNTRIES;
        const none = q && !COUNTRIES.some(([, n]) => n.toLowerCase().includes(q));
        list.innerHTML = shown.map(([c, n]) => chip(c, n, { on: state.countries.includes(c), multi: true, lead: flag(c) })).join("")
          + (none ? `<p class="flow__note flow__none">No country called “${esc(q)}” yet.</p>` : "");
        list.querySelectorAll(".ds-chip").forEach((b) => { if (full && !b.classList.contains("is-on")) b.disabled = true; });
        const k = state.countries.length;
        count.textContent = k ? (full ? `${k} of ${MAX_COUNTRIES} picked. Remove one to change.` : `${k} of ${MAX_COUNTRIES} picked`) : "";
        ready(k > 0);
      };
      list.addEventListener("click", (e) => {
        const b = e.target.closest(".ds-chip");
        if (!b || b.disabled) return;
        const c = b.dataset.value;
        state.countries = state.countries.includes(c) ? state.countries.filter((x) => x !== c) : [...state.countries, c];
        save();
        const on = state.countries.includes(c), full = state.countries.length >= MAX_COUNTRIES, k = state.countries.length;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-checked", String(on));
        list.querySelectorAll(".ds-chip").forEach((x) => { x.disabled = full && !x.classList.contains("is-on"); });
        count.textContent = k ? (full ? `${k} of ${MAX_COUNTRIES} picked. Remove one to change.` : `${k} of ${MAX_COUNTRIES} picked`) : "";
        ready(k > 0);
      });
      wireSearch(form, paint);
      paint();
      return () => state.countries.length > 0;
    },
  },

  field: {
    html: () => `
      ${head("field", state.degree === "PhD" ? "What’s your research area?" : "What do you want to study?", "Choose a broad field for now. You can narrow it later.")}
      <div class="flow__body">
        ${search("Search fields")}
        <div class="flow__chips" role="radiogroup" aria-label="Field of study" data-chips></div>
      </div>
      ${actions("Next")}`,
    wire(form, ready) {
      const list = form.querySelector("[data-chips]");
      const paint = (q = "") => {
        const shown = FIELDS.filter((f, i) => f === state.field || (q ? f.toLowerCase().includes(q) : i < FEATURED_FIELDS));
        list.innerHTML = shown.length ? shown.map((f) => chip(f, f, { on: state.field === f })).join("") : `<p class="flow__note">Nothing matches “${esc(q)}”. Try a broader word.</p>`;
        ready(!!state.field);
      };
      list.addEventListener("click", (e) => {
        const b = e.target.closest(".ds-chip");
        if (!b) return;
        state.field = b.dataset.value; save();
        paint(form.querySelector("[data-search]").value.trim().toLowerCase());
      });
      wireSearch(form, paint);
      paint();
      return () => !!state.field;
    },
  },

  intake: {
    html: () => `
      ${head("intake", "When do you plan to start?", "Choose your expected intake.")}
      <div class="flow__body"><div class="flow__chips" role="radiogroup" aria-label="Intake">${INTAKES.map((d) => chip(d, d, { on: state.intake === d })).join("")}</div></div>
      ${actions("Finish")}`,
    loading: 900,
    wire: (form, ready) => single(form, ready, "intake"),
  },

  // The middle state, after Figma's last onboarding screen ("Instant Matches"): real Ambitio
  // students' universities in a small carousel, and what the person's own chances would be,
  // locked until the profile is complete. Optional: "Continue to dashboard" skips it.
  invite: {
    // Five directions for this screen, picked in the prototype settings (body[data-invite]). None
    // has its own dots: the signup's progress bar and the map's pager are enough on one screen.
    //   stack      (default) three matched universities, each its own card, laid over one another
    //   cards      the Figma carousel: the best match in front, two more peeking behind
    //   shortlist  three matched universities in a list, each with the person's chances locked
    //   unlock     the profile at 40%, and what finishing it unlocks
    //   spotlight  one best match, large, with a row of where else students like them got in
    html: () => {
      const look = document.body.dataset.invite || "stack";
      const score = (x) => (state.countries.includes(x.country) ? 2 : 0) + (x.degree === state.degree ? 1 : 0);
      const ranked = ADMITS.slice().sort((x, y) => score(y) - score(x));
      const withPhoto = ranked.filter((x) => x.photo);
      const locked = `<span class="locked"><i aria-hidden="true"></i>${I.lock}<em class="visually-hidden">Locked until your profile is complete</em></span>`;
      const words = (title = `Where students with <span class="flow__accent">profiles like yours</span> got in`, desc = "Complete your profile to see where you stand.", cls = "") => `
        <h1 class="flow__title type-title ${cls}" tabindex="-1">${title}</h1>
        <p class="flow__desc">${desc}</p>`;
      const buttons = `
        <div class="flow__actions flow__actions--invite">
          <a class="ds-btn ds-btn--dark ds-btn--48 ds-btn--block" href="flow-dashboard.html?next=profile"><span class="ds-btn__face"><span class="ds-arrow-label">Complete profile${I.arrowRight}</span></span></a>
          <a class="ds-btn ds-btn--white ds-btn--48 ds-btn--block" href="flow-dashboard.html"><span class="ds-btn__face"><span>Continue to dashboard</span></span></a>
        </div>`;

      // Stack: the Shortlist's three rows, each lifted into its own card. They overlap a little and
      // sit slightly off true, like cards laid on a table, then settle when pointed at.
      if (look === "stack") return `
        ${words()}
        <ol class="stack" aria-label="Universities students like you got into">
          ${ranked.slice(0, 3).map((x, i) => `
            <li class="stack__card ds-card" style="--i:${i}">
              <span class="match__logo"><img src="${x.logo}" alt=""></span>
              <span class="match__text"><b>${esc(x.uni)}</b><span>${esc(x.student)} got in, ${esc(x.degree)}</span></span>
              <span class="match__chance"><span>Your chances</span>${locked}</span>
            </li>`).join("")}
        </ol>
        ${buttons}`;

      if (look === "shortlist") return `
        ${words()}
        <ul class="matches ds-card" aria-label="Universities students like you got into">
          ${ranked.slice(0, 3).map((x, i) => `
            <li class="match${i ? " ds-dashed-t" : ""}" style="animation-delay:${120 + i * 60}ms">
              <span class="match__logo"><img src="${x.logo}" alt=""></span>
              <span class="match__text"><b>${esc(x.uni)}</b><span>${esc(x.student)} got in, ${esc(x.degree)}</span></span>
              <span class="match__chance"><span>Your chances</span>${locked}</span>
            </li>`).join("")}
        </ul>
        ${buttons}`;

      if (look === "unlock") {
        const names = ranked.slice(0, 2).map((x) => x.uni.replace(/^University of | University$/g, "")).join(", ");
        return `
        ${words(`Finish your profile to <span class="flow__accent">see where you stand</span>`, "Your signup answers already count towards it.")}
        <div class="unlock ds-card">
          <div class="unlock__top"><b>Your profile</b><span>40% complete</span></div>
          <div class="ds-bar unlock__bar" role="progressbar" aria-label="Profile complete" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"><i></i></div>
          <ul class="unlock__list ds-dashed-t">
            ${[["cap", "Your chances at each university", `${names} and more`], ["book", "Programs that fit you", "Matched to your goals and scores"], ["coin", "Scholarships you can apply for", "Matched to your profile"]].map(([ic, t, d], i) => `
              <li style="animation-delay:${160 + i * 60}ms"><span class="unlock__icon">${I[ic]}</span><span class="unlock__text"><b>${t}</b><span>${esc(d)}</span></span><span class="unlock__lock">${I.lock}</span></li>`).join("")}
          </ul>
        </div>
        ${buttons}`;
      }

      if (look === "spotlight") {
        const best = withPhoto[0], more = ranked.filter((x) => x.uni !== best.uni).slice(0, 4);
        return `
        <div class="flow__body flow__body--invite">
          <article class="spot ds-card">
            <div class="spot__media">
              <img class="spot__photo" src="${best.photo}" alt="">
              <span class="spot__logo"><img src="${best.logo}" alt="${esc(best.uni)}"></span>
            </div>
            <div class="uni__facts spot__facts">
              <div class="uni__fact"><span>Got in</span><b>${esc(best.student)}, ${esc(best.degree)}</b></div>
              <div class="uni__fact uni__fact--locked"><span>Your chances</span><b>${locked}</b></div>
            </div>
          </article>
          <div class="spot__more"><span>Students like you also got into</span><span class="spot__logos">${more.map((x) => `<span class="spot__chip"><img src="${x.logo}" alt="${esc(x.uni)}"></span>`).join("")}</span></div>
        </div>
        ${words(undefined, undefined, "flow__title--invite")}
        ${buttons}`;
      }

      return `
        <div class="flow__body flow__body--invite">
          <div class="unis" data-unis role="region" aria-roledescription="carousel" aria-label="Universities Ambitio students got into">
            <div class="unis__track">
              ${withPhoto.map((x, i) => `
                <article class="uni" data-k="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${withPhoto.length}: ${esc(x.uni)}">
                  <div class="uni__logo"><img src="${x.logo}" alt="${esc(x.uni)}"></div>
                  <div class="uni__facts ds-dashed-t">
                    <div class="uni__fact"><span>Got in</span><b>${esc(x.student)}, ${esc(x.degree)}</b></div>
                    <div class="uni__fact uni__fact--locked"><span>Your chances</span><b>${locked}</b></div>
                  </div>
                  <img class="uni__photo" src="${x.photo}" alt="" loading="eager">
                </article>`).join("")}
            </div>
          </div>
        </div>
        ${words(undefined, undefined, "flow__title--invite")}
        ${buttons}`;
    },
    wire(form) {
      const root = form.querySelector("[data-unis]");
      if (!root) return () => true;
      const cards = [...root.querySelectorAll(".uni")];
      const n = cards.length;
      let cur = 0, hold = false;
      const paint = () => {
        cards.forEach((c, k) => {
          let o = ((k - cur) % n + n) % n; if (o > n / 2) o -= n;
          o = Math.max(-1, Math.min(1, o));
          const was = c.dataset.o === undefined ? o : Number(c.dataset.o);
          c.dataset.o = o;
          c.style.setProperty("--o", o);
          c.style.setProperty("--ao", Math.abs(o));
          c.classList.toggle("is-current", o === 0);
          c.classList.toggle("is-wrap", Math.abs(o - was) > 1);
          c.inert = o !== 0;
        });
      };
      const go = (k) => { cur = ((k % n) + n) % n; paint(); };
      // Side cards step forward when tapped; a swipe moves too.
      cards.forEach((c, k) => c.addEventListener("click", () => { if (k !== cur) go(k); }));
      let sx = null;
      root.addEventListener("pointerdown", (e) => { sx = e.clientX; });
      root.addEventListener("pointerup", (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) go(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
      root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold = true; });
      root.addEventListener("pointerleave", () => { hold = false; });
      paint();
      // It turns on its own, slowly, unless the person is pointing at it or prefers less motion.
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => { if (!hold && !document.hidden) go(cur + 1); }, 3200);
      return () => true;
    },
  },
};

// One answer from a few chips.
function single(form, ready, key) {
  const group = form.querySelector(".flow__chips");
  const paint = () => {
    group.querySelectorAll(".ds-chip").forEach((b) => {
      const on = b.dataset.value === state[key];
      b.classList.toggle("is-on", on); b.setAttribute("aria-checked", String(on));
    });
    ready(!!state[key]);
  };
  group.addEventListener("click", (e) => {
    const b = e.target.closest(".ds-chip");
    if (!b) return;
    state[key] = b.dataset.value; save(); paint();
  });
  // Arrow keys move between the choices, as in any radio group (no animation on keys).
  group.addEventListener("keydown", (e) => {
    if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return;
    const all = [...group.querySelectorAll(".ds-chip")], i = all.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    const n = all[(i + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length];
    n.focus(); n.click();
  });
  paint();
  return () => !!state[key];
}

// The prototype bar's "got in" versions: draw this screen again in the one picked.
addEventListener("proto:invite", () => { if (first === "invite") render("invite"); });

// ---------- Phones: no map, a soft warm glow at the foot that shifts a little on every step ----------
// Each light drifts to a new place worked out from the step number, so Back returns it exactly.
const glow = document.querySelector("[data-glow]");
function moveGlow(k) {
  glow?.querySelectorAll("i").forEach((b, j) => {
    const a = k * 0.9 + j * 2.1;
    b.style.setProperty("--x", `${(Math.sin(a) * 8).toFixed(2)}vw`);
    b.style.setProperty("--y", `${(Math.cos(a * 1.3) * 5).toFixed(2)}vw`);
    b.style.setProperty("--s", (1 + Math.sin(a * 0.7) * 0.08).toFixed(3));
  });
}

// ---------- Rendering ----------
let first = null;   // the step on screen
let byKeys = false; // the last action came from the keyboard
addEventListener("keydown", (e) => { if (!e.metaKey && !e.ctrlKey) byKeys = true; }, true);
addEventListener("pointerdown", () => { byKeys = false; }, true);
function render(id, dir = 1) {
  const screen = SCREENS[id] ? id : "phone";
  const s = SCREENS[screen];
  clearInterval(timer);
  document.body.dataset.step = screen;
  document.title = `Ambitio · ${{ phone: "Create your account", otp: "Verify your number", name: "Your name", email: "Your email", degree: "Your degree", countries: "Where to study", field: "What to study", intake: "When to start", invite: "You’re all set" }[screen]}`;

  setProgress(screen);
  moveGlow(ORDER.indexOf(screen));
  const column = host.parentElement, before = column.getBoundingClientRect().top;   // for the glide below
  // The old step leaves fast (160ms) while the new one arrives from the direction of travel:
  // forward comes in from the right, Back from the left, so the path in is the path out.
  const old = host.querySelector(".flow__step:not(.is-leaving)");
  host.querySelectorAll(".is-leaving").forEach((x) => x.remove());
  const still = byKeys;
  if (old && !still && !matchMedia("(prefers-reduced-motion: reduce)").matches && first !== screen) {
    old.classList.add("is-leaving");
    old.inert = true;
    old.style.setProperty("--dir", dir);
    old.addEventListener("animationend", () => old.remove(), { once: true });
    setTimeout(() => old.remove(), 400);
  } else old?.remove();
  const form = document.createElement("form");
  form.className = `flow__step${still ? " is-still" : ""}`;
  form.noValidate = true;
  form.style.setProperty("--dir", dir);
  form.innerHTML = s.html();
  host.append(form);
  const moved = before - column.getBoundingClientRect().top;
  if (old && !still && Math.abs(moved) > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    column.animate([{ transform: `translateY(${moved}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }
  first = screen;
  foot.innerHTML = screen === "phone" ? `By continuing, you agree to Ambitio’s <a class="flow__legal-link" href="#" data-toast="Terms aren’t part of this prototype.">Terms</a> and <a class="flow__legal-link" href="#" data-toast="The privacy policy isn’t part of this prototype.">privacy policy</a>.` : "";

  const next = form.querySelector('button[type="submit"]');
  const ready = (ok) => { if (next) next.disabled = !ok; };
  const submit = () => form.requestSubmit();
  const valid = s.wire(form, ready, submit);

  // Focus: the field if there is one (not on a phone, where the keyboard would cover the screen
  // before the person has read the question), otherwise the title.
  const field = form.querySelector(".ds-field input:not([type=search]), .code__input");
  if (field && !isPhone()) field.focus({ preventScroll: true });
  else form.querySelector(".flow__title").focus({ preventScroll: true });

  // Submitting. Offline, nothing moves and a message says why. A check that answers later (the
  // code, the email) gets a Promise back: the button spins until it says yes or no. A plain step
  // with a short wait (sending the code, finishing) spins for that wait, then moves on.
  const spin = (on) => {
    if (!next) return;
    next.classList.toggle("is-loading", on);
    if (on) next.setAttribute("aria-busy", "true"); else next.removeAttribute("aria-busy");
  };
  let busy = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!navigator.onLine) { toast(OFFLINE); return; }
    const r = valid();
    if (!r) return;
    const go = () => { save(); to(ORDER[ORDER.indexOf(screen) + 1]); };
    if (r instanceof Promise) {
      busy = true; spin(true);
      const ok = await r;
      if (first !== screen) return;   // left the step meanwhile
      if (!ok) { busy = false; spin(false); return; }
      return go();
    }
    if (!s.loading) return go();
    busy = true; spin(true);
    setTimeout(go, s.loading);
  });
  form.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => to(ORDER[Math.max(0, ORDER.indexOf(screen) - 1)])));
}

function to(id) { location.hash = id; }
function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

// Losing the connection, and getting it back, is said once each.
addEventListener("offline", () => toast(OFFLINE));
addEventListener("online", () => toast("You’re back online."));

let last = location.hash.slice(1) || "phone";
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1) || "phone";
  const dir = ORDER.indexOf(id) < ORDER.indexOf(last) ? -1 : 1;
  last = id;
  render(id, dir);
  if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------- Links that lead outside the prototype ----------
function toast(msg) {
  let t = document.querySelector(".flow-toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "flow-toast r12";
    t.setAttribute("role", "status");
    document.body.append(t);
  }
  t.textContent = msg;
  t.classList.add("is-on");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("is-on"), 2600);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-toast]");
  if (!a) return;
  e.preventDefault();
  toast(a.dataset.toast);
});

render(last, 1);
