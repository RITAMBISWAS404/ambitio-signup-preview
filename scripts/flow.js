// Full signup flow for the blueprint map design: phone, code, then the onboarding questions
// from the mobile app (Figma "Mobile App Designs", Onboarding section), then a hand-off screen
// and the dashboard (flow-dashboard.html). Prototype only: no real code is sent, any 6 digits work.
// Answers live in sessionStorage so the dashboard can read them. Each step has its own link (#otp...).

const KEY = "ambitio-flow";
const MAX_COUNTRIES = 5;

const icon = (d, w = 1.75) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  chevronDown: icon('<path d="M6 9l6 6 6-6"/>'),
  info: icon('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  arrowRight: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  arrowLeft: icon('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  search: icon('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  check: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2),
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

// Options, as in the Figma screens. The search can find a few more countries and fields.
const DEGREES = ["Bachelor’s", "Master’s", "PhD", "MBA"];
const COUNTRIES = [
  ["us", "USA"], ["gb", "UK"], ["ca", "Canada"], ["au", "Australia"], ["ie", "Ireland"], ["de", "Germany"], ["fr", "France"],
  ["nl", "Netherlands"], ["ch", "Switzerland"], ["it", "Italy"], ["se", "Sweden"], ["nz", "New Zealand"], ["sg", "Singapore"],
];
const FEATURED_COUNTRIES = 7;
const FIELDS = [
  "Engineering", "Computer Science", "Data Science & AI", "Design", "Life Sciences", "Arts & Humanities",
  "Business & Management", "Economics", "Law", "Medicine & Health", "Social Sciences", "Environmental Science",
];
const FEATURED_FIELDS = 6;
// Figma's intake screen shows Fall 2026, which has already started, so it starts at Spring 2027.
const INTAKES = ["Spring 2027", "Fall 2027", "Later", "Not sure yet"];

// The real student stories from the map, for the hand-off screen. Country codes match COUNTRIES.
const ADMITS = [
  { uni: "University of Cambridge", where: "Cambridge, UK", country: "gb", logo: "assets/stories/logo-cambridge-judge.png", student: "Ritvik", degree: "MBA" },
  { uni: "Stanford University", where: "Stanford, USA", country: "us", logo: "assets/stories/logo-stanford.png", student: "Hiranmai", degree: "Master’s" },
  { uni: "Max Planck Institute", where: "Marburg, Germany", country: "de", logo: "assets/stories/logo-max-planck.png", student: "Ankita", degree: "PhD" },
  { uni: "Purdue University", where: "West Lafayette, USA", country: "us", logo: "assets/stories/logo-purdue.png", student: "Aadrit", degree: "Master’s" },
  { uni: "University of Essex", where: "Colchester, UK", country: "gb", logo: "assets/stories/logo-essex.png", student: "Aishwarya", degree: "PhD" },
  { uni: "ETH Zürich", where: "Zürich, Switzerland", country: "ch", logo: "assets/stories/logo-eth-zurich.png", student: "Raunak", degree: "Master’s" },
  { uni: "TU Delft", where: "Delft, Netherlands", country: "nl", logo: "assets/stories/logo-tu-delft.png", student: "Raunak", degree: "Master’s" },
];

const ORDER = ["phone", "otp", "name", "email", "degree", "countries", "field", "intake", "matches"];
// "Step x of y": the phone and its code are one step, the hand-off screen has no number.
const STEP_NO = { phone: 1, otp: 1, name: 2, email: 3, degree: 4, countries: 5, field: 6, intake: 7 };
const STEPS = 7;

const load = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const state = { phone: "", name: "", email: "", degree: "", countries: [], field: "", intake: "", ...load() };
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const maskedPhone = () => {
  const d = (state.phone || "9876543210").replace(/\D/g, "");
  return `+91 ${d.slice(0, 2)}••••••${d.slice(-2)}`;
};

const host = document.querySelector("[data-flow]");
const legal = document.querySelector("[data-flow-legal]");
let current = null;
let timer = null;

// ---------- Markup pieces ----------
const head = (id, title, desc) => `
  ${STEP_NO[id] ? `<p class="signup__step">Step ${STEP_NO[id]} of ${STEPS}</p>` : ""}
  <h1 class="signup__title" tabindex="-1">${title}</h1>
  ${desc ? `<p class="signup__desc">${desc}</p>` : ""}`;

const actions = (label, { back = true, arrow = true } = {}) => `
  <div class="flow__actions">
    ${back ? `<button class="flow__back" type="button" data-back aria-label="Back">${ICONS.arrowLeft}</button>` : ""}
    <button class="btn btn--primary flow__next" type="submit" disabled>
      <span class="btn__label">${label}</span>${arrow ? `<span class="btn__icon">${ICONS.arrowRight}</span>` : ""}
    </button>
  </div>`;

const chip = (value, label, { on = false, multi = false, lead = "" } = {}) => `
  <button class="flow-chip${on ? " is-on" : ""}" type="button" role="${multi ? "checkbox" : "radio"}" aria-checked="${on}" data-value="${esc(value)}">
    ${lead}<span>${esc(label)}</span>
  </button>`;

const searchBox = (placeholder) => `
  <label class="flow-search">
    <span class="visually-hidden">${placeholder}</span>
    <input type="search" placeholder="${placeholder}" autocomplete="off" data-search>
    ${ICONS.search}
  </label>`;

// ---------- Steps ----------
const STEPS_DEF = {
  phone: {
    html: () => `
      ${head("phone", "Create your account", "Start your study abroad journey with Ambitio.")}
      <div class="field signup__field">
        <label class="field__label" for="phone">Phone number</label>
        <div class="field__control">
          <button class="country" type="button" aria-label="Country code: India, plus 91">
            <span class="country__flag">${flag("in")}</span><span>+91</span><span class="country__chev">${ICONS.chevronDown}</span>
          </button>
          <span class="field__divider" aria-hidden="true"></span>
          <input class="field__input" id="phone" type="tel" inputmode="numeric" autocomplete="tel-national"
                 placeholder="Enter phone number" maxlength="11" aria-describedby="phone-help" value="${esc(fmtPhone(state.phone))}">
        </div>
        <p class="field__help" id="phone-help">${ICONS.info}<span>We’ll send you a 6-digit code to verify your number.</span></p>
      </div>
      <div class="signup__actions"><button class="btn btn--primary" type="submit"><span class="btn__label">Continue</span><span class="btn__icon">${ICONS.arrowRight}</span></button></div>
      <p class="signup__alt">Already have an account? <a class="link" href="#" data-toast="Sign in isn’t part of this prototype yet.">Sign in</a></p>`,
    wire(form) {
      const field = form.querySelector(".field");
      const input = form.querySelector("#phone");
      const help = form.querySelector(".field__help span");
      input.addEventListener("input", () => {
        input.value = fmtPhone(input.value);
        field.classList.remove("is-error");
        input.removeAttribute("aria-invalid");
        help.textContent = "We’ll send you a 6-digit code to verify your number.";
      });
      return () => {
        const d = input.value.replace(/\D/g, "");
        if (!/^[6-9]\d{9}$/.test(d)) {
          field.classList.add("is-error");
          input.setAttribute("aria-invalid", "true");
          help.textContent = "Enter a valid 10-digit mobile number.";
          input.focus();
          return false;
        }
        state.phone = d;
        return true;
      };
    },
    loading: true,
  },

  otp: {
    html: () => `
      ${head("otp", "Check your phone for a code", `We sent a 6-digit code to ${maskedPhone()}. <a class="link" href="#phone">Change</a>`)}
      <div class="otp signup__field" role="group" aria-label="6-digit code">
        ${Array.from({ length: 6 }, (_, i) => `<input class="otp__box" type="text" inputmode="numeric" autocomplete="${i ? "off" : "one-time-code"}" maxlength="1" aria-label="Digit ${i + 1}">`).join("")}
      </div>
      <p class="flow__hint" data-resend></p>
      <p class="flow__note">Prototype: any 6 digits work.</p>
      ${actions("Verify and continue")}`,
    wire(form, ready) {
      const boxes = [...form.querySelectorAll(".otp__box")];
      const code = () => boxes.map((b) => b.value).join("");
      const sync = () => ready(code().length === 6);
      boxes.forEach((b, i) => {
        b.addEventListener("input", () => {
          b.value = b.value.replace(/\D/g, "").slice(-1);
          if (b.value && boxes[i + 1]) boxes[i + 1].focus();
          sync();
          if (code().length === 6) form.requestSubmit();
        });
        b.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !b.value && boxes[i - 1]) boxes[i - 1].focus();
        });
        b.addEventListener("paste", (e) => {
          const d = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
          if (!d) return;
          e.preventDefault();
          boxes.forEach((x, j) => (x.value = d[j] || ""));
          boxes[Math.min(d.length, 5)].focus();
          sync();
          if (d.length === 6) form.requestSubmit();
        });
      });
      resend(form.querySelector("[data-resend]"));
      setTimeout(() => boxes[0].focus(), 50);
      return () => code().length === 6;
    },
    loading: true,
  },

  name: {
    html: () => `
      ${head("name", "What should we call you?", "This helps us personalise your experience.")}
      <div class="field signup__field">
        <label class="field__label" for="name">Your name</label>
        <div class="field__control"><input class="field__input" id="name" type="text" autocomplete="given-name" placeholder="Enter your name" value="${esc(state.name)}"></div>
      </div>
      ${actions("Next")}`,
    wire(form, ready) {
      const input = form.querySelector("#name");
      const sync = () => ready(input.value.trim().length > 0);
      input.addEventListener("input", sync);
      sync();
      setTimeout(() => input.focus(), 50);
      return () => ((state.name = input.value.trim()), true);
    },
  },

  email: {
    html: () => `
      ${head("email", "What’s your email address?", "We’ll use it for your account and updates.")}
      <div class="field signup__field">
        <label class="field__label" for="email">Email</label>
        <div class="field__control"><input class="field__input" id="email" type="email" autocomplete="email" placeholder="Enter your email" value="${esc(state.email)}" aria-describedby="email-help"></div>
        <p class="field__help" id="email-help" hidden>${ICONS.info}<span>Enter a valid email, like name@example.com.</span></p>
      </div>
      ${actions("Next")}`,
    wire(form, ready) {
      const field = form.querySelector(".field");
      const input = form.querySelector("#email");
      const help = form.querySelector(".field__help");
      const ok = () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      const sync = () => {
        ready(input.value.trim().length > 0);
        field.classList.remove("is-error");
        help.hidden = true;
      };
      input.addEventListener("input", sync);
      sync();
      setTimeout(() => input.focus(), 50);
      return () => {
        if (!ok()) {
          field.classList.add("is-error");
          help.hidden = false;
          input.focus();
          return false;
        }
        state.email = input.value.trim();
        return true;
      };
    },
  },

  degree: {
    html: () => `
      ${head("degree", "Select your intended degree", "We’ll tailor Ambitio to your plans.")}
      <div class="flow-grid signup__field" role="radiogroup" aria-label="Intended degree">
        ${DEGREES.map((d) => chip(d, d, { on: state.degree === d })).join("")}
      </div>
      ${actions("Next")}`,
    wire: (form, ready) => single(form, ready, "degree"),
  },

  countries: {
    html: () => `
      ${head("countries", "Where do you want to study?", `Choose up to ${MAX_COUNTRIES} that interest you.`)}
      <div class="signup__field">
        ${searchBox("Search for a country")}
        <div class="flow-chips" role="group" aria-label="Countries" data-list></div>
        <p class="flow__hint" data-count></p>
      </div>
      ${actions("Next")}`,
    wire(form, ready) {
      const list = form.querySelector("[data-list]");
      const count = form.querySelector("[data-count]");
      const search = form.querySelector("[data-search]");
      const draw = () => {
        const q = search.value.trim().toLowerCase();
        const shown = q ? COUNTRIES.filter(([, n]) => n.toLowerCase().includes(q)) : COUNTRIES.slice(0, FEATURED_COUNTRIES).concat(COUNTRIES.filter(([c]) => state.countries.includes(c) && COUNTRIES.findIndex(([x]) => x === c) >= FEATURED_COUNTRIES));
        list.innerHTML = shown.length
          ? shown.map(([c, n]) => chip(c, n, { on: state.countries.includes(c), multi: true, lead: flag(c) })).join("")
          : `<p class="flow__hint">No country matches “${esc(search.value)}”.</p>`;
        const full = state.countries.length >= MAX_COUNTRIES;
        list.querySelectorAll(".flow-chip").forEach((b) => (b.disabled = full && !b.classList.contains("is-on")));
        count.textContent = state.countries.length ? `${state.countries.length} of ${MAX_COUNTRIES} chosen${full ? ". Remove one to pick another." : ""}` : "";
        ready(state.countries.length > 0);
      };
      list.addEventListener("click", (e) => {
        const b = e.target.closest(".flow-chip");
        if (!b || b.disabled) return;
        const v = b.dataset.value;
        state.countries = state.countries.includes(v) ? state.countries.filter((x) => x !== v) : [...state.countries, v];
        save();
        draw();
      });
      search.addEventListener("input", draw);
      draw();
      return () => true;
    },
  },

  field: {
    html: () => `
      ${head("field", state.degree === "PhD" ? "What’s your research area?" : "What do you want to study?", "Choose a broad field for now.")}
      <div class="signup__field">
        ${searchBox("Search fields of study")}
        <div class="flow-chips" role="radiogroup" aria-label="Field of study" data-list></div>
      </div>
      ${actions("Next")}`,
    wire(form, ready) {
      const list = form.querySelector("[data-list]");
      const search = form.querySelector("[data-search]");
      const draw = () => {
        const q = search.value.trim().toLowerCase();
        let shown = q ? FIELDS.filter((f) => f.toLowerCase().includes(q)) : FIELDS.slice(0, FEATURED_FIELDS);
        if (!q && state.field && !shown.includes(state.field)) shown = [...shown, state.field];
        list.innerHTML = shown.length
          ? shown.map((f) => chip(f, f, { on: state.field === f })).join("")
          : `<p class="flow__hint">No field matches “${esc(search.value)}”.</p>`;
        ready(!!state.field);
      };
      list.addEventListener("click", (e) => {
        const b = e.target.closest(".flow-chip");
        if (!b) return;
        state.field = b.dataset.value;
        save();
        draw();
      });
      search.addEventListener("input", draw);
      draw();
      return () => true;
    },
  },

  intake: {
    html: () => `
      ${head("intake", "When are you planning to start?", "Choose your expected intake.")}
      <div class="flow-grid signup__field" role="radiogroup" aria-label="Intake">
        ${INTAKES.map((d) => chip(d, d, { on: state.intake === d })).join("")}
      </div>
      ${actions("Next")}`,
    wire: (form, ready) => single(form, ready, "intake"),
    loading: true,
  },

  matches: {
    html: () => {
      const picked = ADMITS.filter((a) => state.countries.includes(a.country));
      const pool = picked.length >= 2 ? picked : ADMITS;
      // Same degree first, then the rest, keeping the story order.
      const list = [...pool.filter((a) => a.degree === state.degree), ...pool.filter((a) => a.degree !== state.degree)].slice(0, 3);
      return `
        <h1 class="signup__title" tabindex="-1">You’re all set${state.name ? `, ${esc(state.name)}` : ""}</h1>
        <p class="signup__desc">Here’s where Ambitio students got in${picked.length >= 2 ? " in the countries you picked" : ""}. Complete your profile to see where you stand.</p>
        <ul class="flow-admits signup__field">
          ${list.map((a) => `
            <li class="flow-admit">
              <span class="flow-admit__logo"><img src="${a.logo}" alt=""></span>
              <span class="flow-admit__text"><b>${a.uni}</b><span>${flag(a.country)}${a.where}</span></span>
              <span class="flow-admit__who">${a.student}, ${a.degree}</span>
            </li>`).join("")}
        </ul>
        <div class="flow__stack">
          <a class="btn btn--primary" href="flow-dashboard.html?next=profile"><span class="btn__label">Complete profile</span><span class="btn__icon">${ICONS.arrowRight}</span></a>
          <a class="btn btn--secondary flow__secondary" href="flow-dashboard.html">Go to dashboard</a>
        </div>`;
    },
    wire: () => () => true,
  },
};

function fmtPhone(v) {
  const d = String(v || "").replace(/\D/g, "").slice(0, 10);
  return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d;
}

function single(form, ready, key) {
  const group = form.querySelector("[role=radiogroup]");
  const sync = () => {
    group.querySelectorAll(".flow-chip").forEach((b) => {
      const on = b.dataset.value === state[key];
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-checked", on);
    });
    ready(!!state[key]);
  };
  group.addEventListener("click", (e) => {
    const b = e.target.closest(".flow-chip");
    if (!b) return;
    state[key] = b.dataset.value;
    save();
    sync();
  });
  sync();
  return () => true;
}

function resend(el) {
  clearInterval(timer);
  let s = 45;
  const tick = () => {
    if (s > 0) {
      el.textContent = `Resend code in ${s} sec`;
      s -= 1;
    } else {
      clearInterval(timer);
      el.innerHTML = `Didn’t get it? <button class="link flow__link" type="button">Resend code</button>`;
      el.querySelector("button").addEventListener("click", () => {
        toast(`New code sent to ${maskedPhone()}.`);
        resend(el);
      });
    }
  };
  tick();
  timer = setInterval(tick, 1000);
}

// ---------- Moving between steps ----------
function render(id, dir = 1) {
  if (!STEPS_DEF[id]) id = "phone";
  clearInterval(timer);
  current = id;
  const step = STEPS_DEF[id];
  const form = document.createElement("form");
  form.className = `signup signup--start flow__step flow__step--${id}`;
  form.noValidate = true;
  form.innerHTML = step.html();
  form.style.setProperty("--from", `${dir * 12}px`);
  host.replaceChildren(form);
  if (legal) legal.hidden = id !== "phone";
  document.title = `Ambitio signup · ${form.querySelector(".signup__title").textContent}`;

  const next = form.querySelector(".flow__next");
  const ready = (ok) => next && (next.disabled = !ok);
  const done = step.wire(form, ready);
  const title = form.querySelector(".signup__title");
  if (!form.querySelector("input:not([type=search])")) title.focus({ preventScroll: true });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!done()) return;
    save();
    const go = () => to(ORDER[ORDER.indexOf(id) + 1]);
    if (!step.loading) return go();
    const btn = form.querySelector('button[type="submit"]');
    btn.classList.add("is-loading");
    btn.setAttribute("aria-busy", "true");
    setTimeout(go, 700);
  });
  form.querySelector("[data-back]")?.addEventListener("click", () => to(ORDER[Math.max(0, ORDER.indexOf(id) - 1)]));
}

function to(id) {
  location.hash = id;
}

let last = null;
window.addEventListener("hashchange", () => {
  const id = location.hash.slice(1) || "phone";
  const dir = last && ORDER.indexOf(id) < ORDER.indexOf(last) ? -1 : 1;
  last = id;
  render(id, dir);
});

// Links to things outside the prototype.
function toast(msg) {
  let t = document.querySelector(".flow-toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "flow-toast";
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

last = location.hash.slice(1) || "phone";
render(last, 1);
