// The full signup flow, on the Ambitio design system: phone, code, the onboarding questions from
// the mobile app (Figma "Mobile App Designs", Onboarding), then an optional "complete your profile"
// screen and the new student's dashboard (flow-dashboard.html).
// Prototype only: no code is sent and any 6 digits work. Answers live in sessionStorage so the
// dashboard can read them. Each screen has its own link (#otp, #name ...).

import { ICONS, ICON_DEFS } from "./dash-icons.js?v=196";
import { matchAdmits, markSrc, logoSrc, campusSrc } from "./admits.js?v=196";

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
  ae: stripes("h", ["#00732F", "#fff", "#000"]) + '<rect width="5.5" height="14" fill="#FF0000"/>',
  jp: '<rect width="20" height="14" fill="#fff"/><circle cx="10" cy="7" r="4.2" fill="#BC002D"/>',
  bd: '<rect width="20" height="14" fill="#006A4E"/><circle cx="9" cy="7" r="4" fill="#F42A41"/>',
};
const flag = (code) => `<svg class="flow-flag" viewBox="0 0 20 14" aria-hidden="true">${FLAG_ART[code] || ""}</svg>`;

// ---------- The questions (copy from the Figma onboarding) ----------
const DEGREES = ["Bachelor’s", "Master’s", "PhD", "MBA"];
const COUNTRIES = [
  ["us", "USA"], ["gb", "UK"], ["ca", "Canada"], ["au", "Australia"], ["ie", "Ireland"], ["de", "Germany"], ["fr", "France"],
  ["nl", "Netherlands"], ["ch", "Switzerland"], ["it", "Italy"], ["se", "Sweden"], ["nz", "New Zealand"], ["sg", "Singapore"],
];
// How many popular answers show before a search: a list of six rows, or a grid of eight (four rows).
const featured = () => (document.body.dataset.answers === "grid" ? 8 : 6);
// Calling codes for the phone number, searchable by country or code (India first chosen).
const DIALS = [
  ["au", "Australia", "+61"], ["bd", "Bangladesh", "+880"], ["ca", "Canada", "+1"], ["fr", "France", "+33"],
  ["de", "Germany", "+49"], ["in", "India", "+91"], ["ie", "Ireland", "+353"], ["it", "Italy", "+39"],
  ["jp", "Japan", "+81"], ["nl", "Netherlands", "+31"], ["nz", "New Zealand", "+64"], ["sg", "Singapore", "+65"],
  ["se", "Sweden", "+46"], ["ch", "Switzerland", "+41"], ["ae", "United Arab Emirates", "+971"],
  ["gb", "United Kingdom", "+44"], ["us", "United States", "+1"],
];
const dialOf = (id) => DIALS.find(([c]) => c === id) || DIALS.find(([c]) => c === "in");
const FIELDS = [
  "Engineering", "Computer Science", "Data Science & AI", "Design", "Life Sciences", "Arts & Humanities",
  "Business & Management", "Economics", "Law", "Medicine & Health", "Social Sciences", "Environmental Science",
];
const FEATURED_FIELDS = 6;
// Figma shows Fall 2026, which has already started, so the list starts at Spring 2027.
const INTAKES = ["Spring 2027", "Fall 2027", "Spring 2028", "Later", "Not sure yet"];

// "See where students like you got in": real Ambitio admits for the degree picked, the picked
// countries first (scripts/admits.js). The line under each school: the student and their program.
const gotIn = (x) => (x.name ? `${x.name}, ${x.course}` : x.course);
// The rows in a stack or list: the same short pattern on every card (the student and the degree),
// so each stays one line and the cards stay one height. The full program shows where there is room.
const gotInShort = (x) => (x.name ? `${x.name}, ${x.degree}` : x.degree);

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
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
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
const state = { dial: "in", phone: "", name: "", email: "", degree: "", countries: [], field: "", intake: "", ...load() };
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// Indian numbers read 5 and 5; others as typed.
const fmtPhone = (d, dial = state.dial) => (dial === "in" && d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d);
const fullPhone = () => `${dialOf(state.dial)[2]} ${fmtPhone(state.phone || "9876543210")}`;
const firstName = () => (state.name || "").trim().split(/\s+/)[0] || "";
const isPhone = () => matchMedia("(max-width: 600px)").matches;

const host = document.querySelector("[data-flow]");
// Back on top and Edge to edge (prototype settings): one back arrow in the top left, shown on every
// step that has a Back. The Back in the step's own buttons is then hidden (styles/flow.css).
const topBack = document.querySelector("[data-topback]");
topBack?.addEventListener("click", () => { if (first && first !== "phone") to(ORDER[Math.max(0, ORDER.indexOf(first) - 1)]); });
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
// Each question's icon, as in the app (Figma "Onboarding": a 64px tile above the question). Phones
// only. Filled and red, as the live dashboard's active icons: its own where it has one (the cap and
// the book), the rest drawn here in the same style (Iconsax Bold shapes) with the same gradient.
const red = (d) => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${d}</svg>`;
const F = 'fill="url(#flow-icon-red)"';
const STEP_ICON = {
  phone: red(`<path ${F} d="M11.05 14.95L9.2 16.8c-.39.39-1.01.39-1.41.01-.11-.11-.22-.21-.33-.32a28.41 28.41 0 01-2.79-3.27c-.82-1.14-1.48-2.28-1.96-3.41C2.24 8.67 2 7.58 2 6.54c0-.68.12-1.33.36-1.93.24-.61.62-1.17 1.15-1.67C4.15 2.31 4.85 2 5.59 2c.28 0 .56.06.81.18.26.12.49.3.67.56l2.32 3.27c.18.25.31.48.4.7.09.21.14.42.14.61 0 .24-.07.48-.21.71-.13.23-.32.47-.56.71l-.76.79c-.11.11-.16.24-.16.4 0 .08.01.15.03.23.03.08.06.14.08.2.18.33.49.76.93 1.28.45.52.93 1.05 1.45 1.58.1.1.21.2.31.3.4.39.41 1.03.01 1.43z"/><path ${F} d="M21.97 18.33a2.54 2.54 0 01-.25 1.09c-.17.36-.39.7-.68 1.02-.49.54-1.03.93-1.64 1.18-.01 0-.02.01-.03.01-.59.24-1.23.37-1.92.37-1.02 0-2.11-.24-3.26-.73s-2.3-1.15-3.44-1.98c-.39-.29-.78-.58-1.15-.89l3.27-3.27c.28.21.53.37.74.48.05.02.11.05.18.08.08.03.16.04.25.04.17 0 .3-.06.41-.17l.76-.75c.25-.25.49-.44.72-.56.23-.14.46-.21.71-.21.19 0 .39.04.61.13.22.09.45.22.7.39l3.31 2.35c.26.18.44.39.55.64.1.25.16.5.16.78z"/>`),
  otp: red(`<path d="M7.75 10V8a4.25 4.25 0 018.5 0v2" stroke="#B1060F" stroke-width="2" stroke-linecap="round"/><rect ${F} x="3.5" y="9.25" width="17" height="12.75" rx="4"/><circle cx="12" cy="15.6" r="1.8" fill="#fff"/>`),
  name: red(`<circle ${F} cx="12" cy="7" r="5"/><path ${F} d="M12 13.5c-4.6 0-8.4 2.8-8.4 6.4 0 .6.5 1.1 1.1 1.1h14.6c.6 0 1.1-.5 1.1-1.1 0-3.6-3.8-6.4-8.4-6.4z"/>`),
  email: red(`<path ${F} d="M17 3.5H7C4 3.5 2 5 2 8.5v7C2 19 4 20.5 7 20.5h10c3 0 5-1.5 5-5v-7c0-3.5-2-5-5-5z"/><path d="M7 9l3.13 2.5c1.03.82 2.72.82 3.75 0L17 9" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`),
  degree: ICONS.capOn,
  countries: red(`<circle ${F} cx="12" cy="12" r="10"/><path d="M12 2.6c-2.4 2.5-3.6 5.6-3.6 9.4s1.2 6.9 3.6 9.4M12 2.6c2.4 2.5 3.6 5.6 3.6 9.4s-1.2 6.9-3.6 9.4M2.8 12h18.4M3.6 7.6h16.8M3.6 16.4h16.8" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`),
  field: ICONS.bookOn,
  intake: red(`<path ${F} d="M16.75 3.56V2a.75.75 0 00-1.5 0v1.5h-6.5V2a.75.75 0 00-1.5 0v1.56C4.55 3.81 3 5.37 3 8.5V17c0 3 1.5 5 5 5h8c3.5 0 5-2 5-5V8.5c0-3.13-1.55-4.69-4.25-4.94z"/><path d="M3.5 9.1h17" stroke="#fff" stroke-width="1.3"/><g fill="#fff"><circle cx="8.5" cy="13.5" r="1"/><circle cx="12" cy="13.5" r="1"/><circle cx="15.5" cy="13.5" r="1"/><circle cx="8.5" cy="17" r="1"/><circle cx="12" cy="17" r="1"/></g>`),
};
// The gradients, once per page: the live dashboard's, and this file's own (top to bottom, as theirs).
document.body.insertAdjacentHTML("afterbegin", ICON_DEFS + '<svg class="icon-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><linearGradient id="flow-icon-red" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#B1060F"/><stop offset="1" stop-color="#4B0306"/></linearGradient></defs></svg>');

const head = (id, title, desc) => `
  ${STEP_ICON[id] ? `<span class="flow__icon btile" aria-hidden="true">${STEP_ICON[id]}</span>` : ""}
  <h1 class="flow__title type-title" tabindex="-1">${title}</h1>
  ${desc ? `<p class="flow__desc">${desc}</p>` : ""}`;

const button = (label, { arrow = true, tone = "dark", type = "submit", attrs = "" } = {}) => `
  <button class="ds-btn ds-btn--${tone} ds-btn--48 ds-btn--block" type="${type}" ${attrs}>
    <span class="ds-btn__face">${arrow ? `<span class="ds-arrow-label">${label}${I.arrowRight}</span>` : `<span>${label}</span>`}</span>
  </button>`;

// Back and the main button share one row, as in the mobile app (Figma "Onboarding"): a small
// square white button with an arrow, and the dark button taking the rest of the width.
// The hover arrow only on buttons that move on or open something, never on Send or Finish.
// Stacked (prototype settings), Back is a full-width white button and shows its word too.
const back = `<button class="ds-btn ds-btn--white ds-btn--48 flow__back" type="button" data-back aria-label="Back"><span class="ds-btn__face">${I.arrowLeft}<span class="flow__back-word" aria-hidden="true">Back</span></span></button>`;
const actions = (label, { back: hasBack = true, extra = "", arrow = !/^(Send|Finish)/.test(label) } = {}) => `
  <div class="flow__actions">
    <div class="flow__nav">${hasBack ? back : ""}${button(label, { arrow })}</div>
    ${extra}
  </div>`;

const dialButton = () => `${flag(state.dial)}<span>${dialOf(state.dial)[2]}</span>${I.chevronDown}`;
const field = ({ id, type = "text", placeholder, value = "", auto = "", mode = "", label, lead = "", attrs = "" }) => `
  <div class="ds-field" data-field>
    ${lead}
    <input id="f-${id}" name="${id}" type="${type}" placeholder="${placeholder}" value="${esc(value)}" autocomplete="${auto}" ${mode ? `inputmode="${mode}"` : ""} aria-label="${label}" spellcheck="false" ${attrs}>
  </div>`;

// The design system's TickCircle, Bold
const TICK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2C6.49 2 2 6.49 2 12s4.49 10 10 10 10-4.49 10-10S17.51 2 12 2Zm4.78 7.7-5.67 5.67a.75.75 0 0 1-1.06 0l-2.83-2.83a.754.754 0 0 1 0-1.06c.29-.29.77-.29 1.06 0l2.3 2.3 5.14-5.14c.29-.29.77-.29 1.06 0 .29.29.29.76 0 1.06Z"/></svg>`;
const chip = (value, label, { on = false, multi = false, lead = "" } = {}) => `
  <button class="ds-chip flow__tile${on ? " is-on" : ""}" type="button" role="${multi ? "checkbox" : "radio"}" aria-checked="${on}" data-value="${esc(value)}">${lead}<span>${esc(label)}</span><span class="flow__tick">${TICK}</span></button>`;

// A search that opens the design system's menu under it (a bottom sheet on a phone).
const search = (placeholder, list) => `
  <div class="flow__pick" data-pick>
    <div class="ds-field flow__search">
      <span class="ds-field__icon">${I.search}</span>
      <input type="search" placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="menu-${list}" aria-autocomplete="list" data-search>
      <button class="ds-icon-btn ds-field__clear" type="button" aria-label="Clear search" data-clear hidden>${I.cross}</button>
    </div>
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

// Next stays off (the design system's half-strength look) until the step is answered, and turns on
// as soon as it is. Off is aria-disabled, not disabled: it can still be pressed (and Enter still
// works), and then it says what is missing: the line under the question turns into the reason, in
// the error colour, and the answers give a small shake, the same "no" as a wrong code. A field says
// it under itself instead. The line goes back to itself as soon as the step is ready.
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const shake = (el) => {
  if (!el || still()) return;
  el.animate([{ translate: "0 0" }, { translate: "-6px 0" }, { translate: "5px 0" }, { translate: "-3px 0" }, { translate: "2px 0" }, { translate: "0 0" }],
    { duration: 360, easing: "cubic-bezier(0.36, 0.07, 0.19, 0.97)" });
};
const need = (form, msg, target) => {
  const d = form.querySelector(".flow__desc");
  if (d) {
    if (d.dataset.was === undefined) { d.dataset.was = d.innerHTML; d.style.minHeight = `${d.offsetHeight}px`; }   // the line keeps its height: nothing below moves
    d.setAttribute("aria-live", "assertive");
    d.innerHTML = `<span class="flow__need">${I.danger}<span>${msg}</span></span>`;
    d.classList.remove("is-need"); void d.offsetWidth; d.classList.add("is-need");
  }
  shake(target || form.querySelector(".flow__chips"));
  return false;
};
const unneed = (form) => {
  const d = form.querySelector(".flow__desc");
  if (!d || d.dataset.was === undefined) return;
  d.innerHTML = d.dataset.was; delete d.dataset.was; d.style.minHeight = "";
  d.classList.remove("is-need");
};

// ---------- Menus: the design system's option panel ----------
// On a computer the menu opens 8px under its field: the field is its search (countries, fields), or
// the menu has its own (the calling code). On a phone it is a bottom sheet with its own search, Clear
// and Done when several can be picked. Arrow keys move through the rows, Enter picks, Escape closes.
// Options are { id, name, detail, lead, disabled }; pick(option) returns true to keep it open.
let menuNow = null, menuLeaving = null;
const closeMenu = (instant) => menuNow?.close(instant);
const matchOf = (o, q) => !q || `${o.name} ${o.detail || ""}`.toLowerCase().includes(q);
function openMenu(o) {
  closeMenu(true);
  menuLeaving?.remove(); menuLeaving = null;   // one still fading out goes at once
  const phone = isPhone(), own = phone || !o.input;
  const id = `menu-${o.list}`;
  let active = null, closed = false;
  const searchBox = () => `
    <div class="ds-field">
      <span class="ds-field__icon">${I.search}</span>
      <input type="search" placeholder="Search" aria-label="Search ${esc(o.title.toLowerCase())}" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="${id}" aria-autocomplete="list">
      <button class="ds-icon-btn ds-field__clear" type="button" aria-label="Clear search" hidden>${I.cross}</button>
    </div>`;
  let root, list, q;
  if (phone) {
    root = document.createElement("div");
    root.className = "ds-sheet";
    root.dataset.sheet = "";
    root.innerHTML = `
      <div class="ds-sheet__scrim" aria-hidden="true"></div>
      <div class="ds-sheet__panel${o.multi ? " has-foot" : ""}" role="dialog" aria-modal="true" aria-label="${esc(o.title)}" tabindex="-1">
        <div class="ds-sheet__grab"><i aria-hidden="true"></i>
          <div class="ds-sheet__head"><div class="ds-sheet__titles"><p class="ds-sheet__title">${esc(o.title)}</p>${o.note ? '<p class="ds-menu__note" aria-live="polite"></p>' : ""}</div><button class="ds-sheet__close" type="button" aria-label="Close">${I.cross}</button></div>
        </div>
        <div class="ds-sheet__body"><div class="ds-sheet__search">${searchBox()}</div><ul class="ds-menu__list" role="listbox" id="${id}" aria-label="${esc(o.title)}"${o.multi ? ' aria-multiselectable="true"' : ""}></ul></div>
        ${o.multi ? `<div class="ds-sheet__foot"><button class="ds-btn ds-btn--white ds-btn--44 ds-btn--block" type="button" data-sheet-clear><span class="ds-btn__face"><span>Clear</span></span></button><button class="ds-btn ds-btn--dark ds-btn--44 ds-btn--block" type="button" data-sheet-done><span class="ds-btn__face"><span>Done</span></span></button></div>` : ""}
      </div>`;
    document.body.append(root);
    document.body.style.overflow = "hidden";
    q = root.querySelector(".ds-sheet__search input");
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-shown")));
    root.querySelector(".ds-sheet__panel").focus({ preventScroll: true });
  } else {
    root = document.createElement("div");
    root.className = "ds-menu";
    root.innerHTML = `${own ? `<div class="ds-menu__search">${searchBox()}</div>` : ""}<ul class="ds-menu__list" role="listbox" id="${id}" aria-label="${esc(o.title)}"${o.multi ? ' aria-multiselectable="true"' : ""}></ul>${o.note ? '<p class="ds-menu__note" aria-live="polite"></p>' : ""}`;
    o.host.append(root);
    // Everything under the menu in the step (answers, the count, the buttons) fades back while it is
    // open, so the menu never sits on a jumble of rows and edges (styles/flow.css, .has-menu).
    o.host.classList.add("is-open");
    o.host.closest(".flow__step")?.classList.add("has-menu");
    q = own ? root.querySelector(".ds-menu__search input") : o.input;
    if (own) q.focus({ preventScroll: true });
    o.input?.setAttribute("aria-expanded", "true");
  }
  list = root.querySelector(".ds-menu__list");
  const clearBtn = root.querySelector(".ds-field__clear"), note = root.querySelector(".ds-menu__note");
  // While there is more below, the list fades out at its foot (more above: at its top), so it
  // plainly goes on; on a phone the search above it stays put (styles/ds.css).
  const edges = () => {
    list.classList.toggle("is-more-below", list.scrollHeight - list.clientHeight - list.scrollTop > 1);
    list.classList.toggle("is-more-above", list.scrollTop > 1);
  };
  list.addEventListener("scroll", edges, { passive: true });
  const query = () => q.value.trim().toLowerCase();
  const paint = () => {
    const chosen = o.chosen(), shown = o.items().filter((x) => matchOf(x, query()));
    if (!shown.some((x) => x.id === active)) active = null;
    list.innerHTML = shown.length ? shown.map((x) => {
      const on = chosen.includes(x.id);
      return `<li><button class="ds-menu__row${x.id === active ? " is-active" : ""}" type="button" role="option" id="${id}-${x.id}" aria-selected="${on}" data-id="${esc(x.id)}"${x.disabled && !on ? " disabled" : ""}>${x.lead || ""}<span class="ds-menu__name">${esc(x.name)}</span>${x.detail ? `<span class="ds-menu__detail">${esc(x.detail)}</span>` : ""}${on ? `<span class="ds-menu__tick">${TICK}</span>` : ""}</button></li>`;
    }).join("") : `<li class="ds-menu__empty">${esc(o.empty(query()))}</li>`;
    // A list long enough to scroll keeps its rows clear of the scrollbar (styles/ds.css).
    list.classList.toggle("is-scrolling", list.scrollHeight > list.clientHeight + 1);
    if (clearBtn) clearBtn.hidden = !q.value;
    if (note) note.textContent = o.note();
    edges();
    if (active) q.setAttribute("aria-activedescendant", `${id}-${active}`); else q.removeAttribute("aria-activedescendant");
  };
  const pick = (x) => {
    if (!x || (x.disabled && !o.chosen().includes(x.id))) return;
    const stay = o.pick(x);
    if (stay) { if (!phone) q.value = ""; paint(); if (!phone) q.focus({ preventScroll: true }); }
    else close();
  };
  const move = (step) => {
    const rows = [...list.querySelectorAll(".ds-menu__row:not(:disabled)")];
    if (!rows.length) return;
    const i = rows.findIndex((r) => r.dataset.id === active);
    const n = rows[(i + step + rows.length) % rows.length];
    active = n.dataset.id; paint();
    list.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
  };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") {
      e.preventDefault();
      // The highlighted row, else the first match not yet chosen (so Enter never quietly un-picks).
      const rows = o.items().filter((x) => matchOf(x, query()) && !(x.disabled && !o.chosen().includes(x.id)));
      pick(rows.find((x) => x.id === active) || rows.find((x) => !o.chosen().includes(x.id)) || (o.multi ? null : rows[0]));
    } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); (o.opener || q).focus({ preventScroll: true }); }
  };
  const onInput = () => { active = null; paint(); };
  q.addEventListener("keydown", onKey);
  q.addEventListener("input", onInput);
  clearBtn?.addEventListener("click", () => { q.value = ""; paint(); q.focus({ preventScroll: true }); });
  list.addEventListener("click", (e) => { const b = e.target.closest(".ds-menu__row"); if (b) pick(o.items().find((x) => x.id === b.dataset.id)); });
  // Leaving: a press anywhere else (computer), the scrim, the cross, Done, or a drag down (phone).
  const outside = (e) => { if (!root.contains(e.target) && !o.host.contains(e.target)) close(); };
  if (!phone) setTimeout(() => document.addEventListener("pointerdown", outside, true), 0);
  if (phone) {
    const panel = root.querySelector(".ds-sheet__panel");
    root.querySelector(".ds-sheet__scrim").addEventListener("click", () => close());
    root.querySelector(".ds-sheet__close").addEventListener("click", () => close());
    root.querySelector("[data-sheet-done]")?.addEventListener("click", () => close());
    root.querySelector("[data-sheet-clear]")?.addEventListener("click", () => { o.clear?.(); paint(); });
    root.addEventListener("keydown", (e) => { if (e.key === "Escape") close(true); });
    const grab = root.querySelector(".ds-sheet__grab");
    let y0 = null, dy = 0;
    grab.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; y0 = e.clientY; dy = 0; grab.setPointerCapture(e.pointerId); panel.classList.add("is-dragging"); });
    grab.addEventListener("pointermove", (e) => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = `translateY(${dy}px)`; });
    const end = () => { if (y0 === null) return; y0 = null; panel.classList.remove("is-dragging"); panel.style.transform = ""; if (dy > 80) close(); };
    grab.addEventListener("pointerup", end); grab.addEventListener("pointercancel", end);
  }
  function close(instant) {
    if (closed) return;
    closed = true;
    if (menuNow === api) menuNow = null;
    document.removeEventListener("pointerdown", outside, true);
    o.input?.setAttribute("aria-expanded", "false");
    o.input?.removeAttribute("aria-activedescendant");
    if (o.input && !phone) { o.input.removeEventListener("keydown", onKey); o.input.removeEventListener("input", onInput); }
    o.onClose?.();
    if (phone) {
      document.body.style.overflow = "";
      if (instant) root.remove();
      else { root.classList.remove("is-shown"); setTimeout(() => root.remove(), 220); }
      o.opener?.focus({ preventScroll: true });
    } else {
      // Fades out (120ms) while the answers behind fade back in (styles/flow.css, .has-menu).
      if (instant) root.remove();
      else { root.classList.add("is-closing"); menuLeaving = root; setTimeout(() => { root.remove(); if (menuLeaving === root) menuLeaving = null; }, 140); }
      o.host.classList.remove("is-open");
      o.host.closest(".flow__step")?.classList.remove("has-menu");
    }
  }
  const api = { close, paint, own };
  menuNow = api;
  paint();
  // On a computer the menu ends 16px above the step's buttons (and inside the window): on a short
  // screen its list gets shorter. Measured once the rows and the count under them are drawn.
  const fit = () => {
    if (phone) return;
    const btn = o.host.closest(".flow__step")?.querySelector('.flow__actions [type="submit"]');
    const bt = btn?.getBoundingClientRect().top;
    const floor = Math.min(innerHeight - 24, bt > 0 ? bt - 16 : Infinity);
    // Measured without the opening stretch (scaleY from the top), which bends the boxes' sizes.
    const top = root.getBoundingClientRect().top + root.clientTop + list.offsetTop;
    const under = root.offsetHeight - root.clientTop - list.offsetTop - list.offsetHeight;
    const room = Math.floor(floor - top - under);
    if (room < 260) { list.style.maxHeight = `${Math.max(132, room)}px`; paint(); }
  };
  fit();
  // On a phone the sheet keeps the height it opened at while a search narrows the list, so it
  // doesn't drop to a row or two and bare the page behind (offsetHeight ignores the slide up).
  if (phone) { const panel = root.querySelector(".ds-sheet__panel"); panel.style.minHeight = `${panel.offsetHeight}px`; }
  // A single choice opens with the chosen row in view (India sits in the middle of the list).
  const row = !o.multi && list.querySelector('[aria-selected="true"]');
  if (row) {
    const sc = list;
    sc.scrollTop += row.getBoundingClientRect().top - sc.getBoundingClientRect().top - (sc.clientHeight - row.offsetHeight) / 2;
  }
  return api;
}

// A search field that opens a menu of every option (countries, fields). On a phone the field only
// opens the sheet, so the keyboard comes up inside the sheet, not on the page.
const wirePicker = (form, o) => {
  const wrap = form.querySelector("[data-pick]"), input = wrap.querySelector("[data-search]"), clear = wrap.querySelector("[data-clear]");
  let m = null;
  const open = () => {
    if (m && menuNow === m) return;
    m = openMenu({ ...o, host: wrap, input: isPhone() ? null : input, opener: input, onClose: () => { m = null; o.closed?.(); } });
  };
  input.readOnly = isPhone();
  input.addEventListener("focus", () => { if (!isPhone()) open(); });
  input.addEventListener("click", open);
  input.addEventListener("input", () => { clear.hidden = !input.value; if (!m) open(); });
  clear.addEventListener("click", () => { input.value = ""; clear.hidden = true; m?.paint(); input.focus(); });
};

// ---------- Screens ----------
const SCREENS = {
  phone: {
    html: () => `
      ${head("phone", "Let’s start with your number", "We’ll send you a code to verify it.")}
      <div class="flow__body">
        <div class="flow__pick" data-pick>
          ${field({
            id: "phone", type: "tel", mode: "numeric", auto: "tel-national", placeholder: "Phone number", label: "Phone number",
            value: fmtPhone(state.phone || ""),
            lead: `<button class="ds-field__code" type="button" aria-haspopup="listbox" aria-expanded="false" data-dial>${dialButton()}</button><span class="ds-field__rule" aria-hidden="true"></span>`,
          })}
        </div>
      </div>
      ${actions("Send code", { back: false, extra: `
        <p class="flow__legal">By continuing, you agree to Ambitio’s <a class="flow__legal-link" href="#" data-toast="Terms aren’t part of this prototype.">Terms</a> and <a class="flow__legal-link" href="#" data-toast="The privacy policy isn’t part of this prototype.">privacy policy</a>.</p>` })}`,
    loading: 700,
    // One way in for everyone, so there is no separate Sign in: after the code, a number we already
    // know goes straight to its dashboard, and a new one goes on to the questions (the product
    // decides; this prototype always plays a new student).
    // The calling code opens a searchable menu of countries (by name or code): under the field on a
    // computer, a bottom sheet on a phone. India's numbers are checked closely; others by length.
    wire(form, ready) {
      const box = form.querySelector("[data-field]"), input = box.querySelector("input"), code = form.querySelector("[data-dial]");
      const max = () => (state.dial === "in" ? 10 : 12);
      const digits = () => input.value.replace(/\D/g, "");
      const whyNot = (d) => (!d.length ? "Enter your mobile number."
        : state.dial === "in" && d.length < 10 ? "Enter all 10 digits of your mobile number."
        : state.dial === "in" && !/^[6-9]/.test(d) ? "Indian mobile numbers start with 6, 7, 8 or 9."
        : d.length < 6 ? "Enter your full mobile number."
        : "");
      const check = () => ready(!whyNot(digits()));
      const label = () => { const [, n, d] = dialOf(state.dial); code.setAttribute("aria-label", `Country code, ${n} ${d}`); code.innerHTML = dialButton(); };
      label();
      input.addEventListener("input", () => {
        let d = input.value.replace(/\D/g, "");
        // A pasted number often carries the country code or a leading 0: keep the number itself.
        const cc = dialOf(state.dial)[2].slice(1);
        if (d.length > max() && d.startsWith(cc)) d = d.slice(cc.length);
        else if (d.length > max() && d.startsWith("0")) d = d.slice(1);
        input.value = fmtPhone(d.slice(0, max()));
        clearError(box);
        check();
      });
      code.addEventListener("click", () => {
        if (menuNow && code.getAttribute("aria-expanded") === "true") { closeMenu(); return; }
        code.setAttribute("aria-expanded", "true");
        openMenu({
          list: "dial", title: "Country code", host: form.querySelector("[data-pick]"), opener: code,
          items: () => DIALS.map(([c, n, d]) => ({ id: c, name: n, detail: d, lead: flag(c) })),
          chosen: () => [state.dial],
          pick: (x) => {
            state.dial = x.id; save(); label();
            input.value = fmtPhone(input.value.replace(/\D/g, "").slice(0, max()));
            clearError(box); check();
            if (!isPhone()) setTimeout(() => input.focus({ preventScroll: true }), 0);
            return false;
          },
          empty: (q) => `No country or code matches “${q}”.`,
          onClose: () => code.setAttribute("aria-expanded", "false"),
        });
      });
      check();
      return () => {
        const d = digits(), why = whyNot(d);
        if (why) { showError(box, why); input.focus(); return false; }
        state.phone = d;
        return true;
      };
    },
  },

  otp: {
    html: () => `
      ${head("otp", "Check your phone for a code", `We sent a 6-digit code to <b class="flow__nowrap">${esc(fullPhone())}</b>. <button class="ds-link ds-link--ink flow__change" type="button" data-back>Change number</button>`)}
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
      // The digits only ever grow or shrink at the end: the caret is kept after the last one, so a
      // click on any box, or arrow keys, can't leave it at the start where Backspace has nothing to
      // delete. Over a wrong code, a new digit starts again from the first box; Backspace takes off
      // the last digit and clears the red.
      const toEnd = () => { const n = input.value.length; if (input.selectionStart !== n || input.selectionEnd !== n) input.setSelectionRange(n, n); };
      ["focus", "click", "mouseup", "select", "keyup"].forEach((ev) => input.addEventListener(ev, () => requestAnimationFrame(toEnd)));
      input.addEventListener("keydown", toEnd);
      input.addEventListener("beforeinput", (e) => {
        toEnd();
        if (!wrap.classList.contains("is-wrong")) return;
        if (e.inputType.startsWith("insert")) input.value = "";
        clearWrong();
      });
      input.addEventListener("input", () => {
        input.value = input.value.replace(/\D/g, "").slice(0, 6);
        clearWrong();
        if (msg.classList.contains("is-error") && !input.disabled) say("");   // "enter all 6 digits" goes once typing starts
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
        toast(`We’ve sent a new code to ${fullPhone()}.`);
        if (!isPhone()) input.focus({ preventScroll: true });
      };
      form.addEventListener("click", (e) => { if (e.target.closest("[data-resend-now]")) resend(); });
      restart();
      paint();

      return () => {
        if (input.disabled) { shake(wrap); return false; }
        if (input.readOnly) return false;
        if (input.value.length !== 6) {
          say(`${I.danger}<span>Enter all 6 digits of the code.</span>`, "error");
          shake(wrap);
          if (!isPhone()) input.focus({ preventScroll: true });
          return false;
        }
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
    wire(form, ready) {
      const box = form.querySelector("[data-field]"), input = box.querySelector("input");
      const clean = () => input.value.trim().replace(/\s+/g, " ");
      const whyNot = (v) => (!v ? "Enter your first name."
        : /[^\p{L}\p{M}\s'’.-]/u.test(v) ? "Use letters only, no numbers or symbols."
        : v.replace(/[^\p{L}]/gu, "").length < 2 ? "Enter at least 2 letters."
        : "");
      input.addEventListener("input", () => { clearError(box); ready(!whyNot(clean())); });
      ready(!whyNot(clean()));
      return () => {
        const v = clean(), why = whyNot(v);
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
    wire(form, ready) {
      const box = form.querySelector("[data-field]"), input = box.querySelector("input"), hint = form.querySelector("[data-suggest]");
      const suggest = () => {
        const v = input.value.trim().toLowerCase(), at = v.lastIndexOf("@");
        const fix = at > 0 && TYPOS[v.slice(at + 1)];
        hint.innerHTML = fix ? `Did you mean <button class="ds-link ds-link--ink" type="button" data-fix="${esc(v.slice(0, at + 1) + fix)}">${esc(v.slice(0, at + 1) + fix)}</button>?` : "";
      };
      const looksRight = () => EMAIL.test(input.value.trim());
      input.addEventListener("input", () => { clearError(box); suggest(); ready(looksRight()); });
      hint.addEventListener("click", (e) => {
        const b = e.target.closest("[data-fix]");
        if (!b) return;
        input.value = b.dataset.fix; hint.innerHTML = ""; clearError(box); ready(looksRight());
        input.focus({ preventScroll: true });
      });
      suggest();
      ready(looksRight());
      return () => {
        const v = input.value.trim();
        if (!EMAIL.test(v)) { showError(box, v ? "Enter a valid email address, like name@example.com." : "Enter your email address."); input.focus(); return false; }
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
    wire: (form, ready) => single(form, ready, "degree", "Choose a degree to go on."),
  },

  countries: {
    html: () => `
      ${head("countries", "Where do you want to study?", `Pick up to ${MAX_COUNTRIES} countries.`)}
      <div class="flow__body has-search">
        ${search("Search all countries", "countries")}
        <div class="flow__scroll"><div class="flow__chips flow__chips--countries" role="group" aria-label="Countries" data-chips></div></div>
        <p class="flow__note" data-count aria-live="polite"></p>
      </div>
      ${actions("Next")}`,
    // The popular countries as answers; the search opens a menu of every country, flags included.
    // A country picked from the menu joins the answers, chosen.
    wire(form, ready) {
      const list = form.querySelector("[data-chips]"), count = form.querySelector("[data-count]");
      const nameOf = (c) => COUNTRIES.find(([x]) => x === c)?.[1] || c;
      const picked = (c) => state.countries.includes(c);
      let slots = [];
      const fresh = new Set();
      const note = () => {
        const k = state.countries.length, full = k >= MAX_COUNTRIES;
        count.textContent = k ? (full ? `${k} of ${MAX_COUNTRIES} picked. Remove one to change.` : `${k} of ${MAX_COUNTRIES} picked`) : "";
        ready(k > 0);
      };
      const render = () => {
        list.innerHTML = slots.map((c) => chip(c, nameOf(c), { on: picked(c), multi: true, lead: flag(c) })).join("");
        markFresh(list, fresh);
        fitTwo(list);
      };
      // Laid out on arrival and when the window changes size: the picked ones first (top left, in
      // the order picked), then the most popular others, only as many as fit. After that answers
      // keep their places (see keepSlots).
      const layout = () => {
        note();
        fitRows(form, list, featured(), (most) => {
          slots = [...state.countries, ...COUNTRIES.map(([c]) => c).filter((c) => !picked(c))].slice(0, Math.max(most, state.countries.length));
          render();
        });
      };
      // Full: nothing greys out; a sixth tap says why (the count turns red and shakes).
      const tooMany = () => { count.classList.remove("is-warn"); void count.offsetWidth; count.classList.add("is-warn"); shake(count); };
      // A pick in the search: one already showing is ticked where it is; one that isn't takes the
      // last unpicked answer's place (bottom right) and settles in when the search closes.
      const toggle = (c) => {
        if (!picked(c) && state.countries.length >= MAX_COUNTRIES) { toast(`You can pick up to ${MAX_COUNTRIES}. Remove one to add another.`); return; }
        state.countries = picked(c) ? state.countries.filter((x) => x !== c) : [...state.countries, c];
        save();
        if (picked(c) && keepSlots(slots, c, picked)) { fresh.add(c); render(); }
        else { if (!picked(c)) fresh.delete(c); retick(list, picked); }
        note();
      };
      wirePicker(form, {
        list: "countries", title: "Countries", multi: true,
        items: () => COUNTRIES.map(([c, n]) => ({ id: c, name: n, lead: flag(c) })),
        chosen: () => state.countries,
        pick: (x) => { toggle(x.id); return true; },
        clear: () => { state.countries = []; fresh.clear(); save(); retick(list, picked); note(); },
        closed: () => settleIn(list, fresh),
        empty: (q) => `No country called “${q}” yet.`,
        // Under the list: how many are picked and how many are left.
        note: () => {
          const k = state.countries.length, left = MAX_COUNTRIES - k;
          return !k ? `Pick up to ${MAX_COUNTRIES}` : left ? `${k} picked · ${left} left` : `All ${MAX_COUNTRIES} picked`;
        },
      });
      // A tap ticks or unticks an answer where it is: nothing moves.
      list.addEventListener("click", (e) => {
        const b = e.target.closest(".ds-chip");
        if (!b) return;
        const c = b.dataset.value;
        if (!picked(c) && state.countries.length >= MAX_COUNTRIES) { tooMany(); return; }
        count.classList.remove("is-warn");
        state.countries = picked(c) ? state.countries.filter((x) => x !== c) : [...state.countries, c];
        save();
        b.classList.toggle("is-on", picked(c));
        b.setAttribute("aria-checked", String(picked(c)));
        note();
      });
      layout();
      return () => state.countries.length > 0 || need(form, "Pick at least one country to go on.");
    },
  },

  field: {
    html: () => `
      ${head("field", state.degree === "PhD" ? "What’s your research area?" : "What do you want to study?", "Choose a broad field for now. You can narrow it later.")}
      <div class="flow__body has-search">
        ${search("Search all fields", "fields")}
        <div class="flow__scroll"><div class="flow__chips" role="radiogroup" aria-label="Field of study" data-chips></div></div>
      </div>
      ${actions("Next")}`,
    wire(form, ready) {
      const list = form.querySelector("[data-chips]");
      const picked = (f) => state.field === f;
      let slots = [];
      const fresh = new Set();
      const render = () => {
        list.innerHTML = slots.map((f) => chip(f, f, { on: picked(f) })).join("");
        markFresh(list, fresh);
        fitTwo(list);
      };
      // As on Countries: laid out once (the picked one first, then the most popular, as many as
      // fit); a tap picks where it is; a pick in the search not showing takes the bottom right place.
      const layout = () => {
        fitRows(form, list, FEATURED_FIELDS, (most) => {
          slots = [state.field, ...FIELDS.filter((f) => f !== state.field)].filter(Boolean).slice(0, Math.max(most, 1));
          render();
        });
        ready(!!state.field);
      };
      list.addEventListener("click", (e) => {
        const b = e.target.closest(".ds-chip");
        if (!b) return;
        state.field = b.dataset.value; save(); retick(list, picked); ready(true);
      });
      wirePicker(form, {
        list: "fields", title: "Fields of study",
        items: () => FIELDS.map((f) => ({ id: f, name: f })),
        chosen: () => (state.field ? [state.field] : []),
        pick: (x) => {
          state.field = x.id; save();
          if (keepSlots(slots, x.id, picked)) { fresh.clear(); fresh.add(x.id); render(); } else retick(list, picked);
          ready(true);
          const i = form.querySelector("[data-search]"); i.value = ""; form.querySelector("[data-clear]").hidden = true;
          return false;
        },
        closed: () => settleIn(list, fresh),
        empty: (q) => `Nothing matches “${q}”. Try a broader word.`,
      });
      layout();
      return () => !!state.field || need(form, "Choose a field to go on.");
    },
  },

  intake: {
    html: () => `
      ${head("intake", "When do you plan to start?", "Choose your expected intake.")}
      <div class="flow__body"><div class="flow__chips" role="radiogroup" aria-label="Intake">${INTAKES.map((d) => chip(d, d, { on: state.intake === d })).join("")}</div></div>
      ${actions("Finish")}`,
    loading: 900,
    wire: (form, ready) => single(form, ready, "intake", "Choose when you plan to start."),
  },

  // The middle state, after Figma's last onboarding screen ("Instant Matches"): real Ambitio
  // students' universities in a small carousel, and what the person's own chances would be,
  // locked until the profile is complete. Optional: "Continue to dashboard" skips it.
  invite: {
    // Five directions for this screen, picked in the prototype settings (body[data-invite]). None
    // has its own dots: the signup's progress bar and the map's pager are enough on one screen.
    //   stack      (default) three to five matched universities, each its own card, laid over one
    //              another: as many as the free height holds, centred in it
    //   cards      the Figma carousel: the best match in front, two more peeking behind
    //   shortlist  three matched universities in a list, each with the person's chances locked
    //   unlock     the profile at 40%, and what finishing it unlocks
    //   spotlight  one best match, large, with a row of where else students like them got in
    html: () => {
      const ranked = matchAdmits(state.degree, state.countries);
      const withPhoto = ranked.filter((x) => x.campus);
      // Spotlight and Cards stand on a campus image. Where this degree has too few of them (only
      // MBA and PhD have any so far), the Stack shows instead.
      let look = document.body.dataset.invite || "stack";
      if ((look === "spotlight" && !withPhoto.length) || (look === "cards" && withPhoto.length < 2)) look = "stack";
      const locked = `<span class="locked"><i aria-hidden="true"></i>${I.lock}<em class="visually-hidden">Locked until your profile is complete</em></span>`;
      const words = (title = `Where students with <span class="flow__accent">profiles like yours</span> got in`, desc = "Complete your profile to see where you stand.", cls = "") => `
        <h1 class="flow__title type-title ${cls}" tabindex="-1">${title}</h1>
        <p class="flow__desc">${desc}</p>`;
      const buttons = `
        <div class="flow__actions flow__actions--invite">
          <a class="ds-btn ds-btn--dark ds-btn--48 ds-btn--block" href="flow-dashboard.html?next=profile&amp;v=196"><span class="ds-btn__face"><span class="ds-arrow-label">Complete profile${I.arrowRight}</span></span></a>
          <a class="ds-btn ds-btn--white ds-btn--48 ds-btn--block" href="flow-dashboard.html?v=196"><span class="ds-btn__face"><span>Continue to dashboard</span></span></a>
        </div>`;

      // Stack: the Shortlist's rows, each lifted into its own card. They overlap a little and sit
      // slightly off true, like cards laid on a table, then settle when pointed at. Five are drawn;
      // the space between the words and the buttons shows three, four or five of them, whichever
      // fit, centred in it (wire below, and styles/flow.css, .stack-area).
      if (look === "stack") return `
        ${words()}
        <div class="stack-area">
        <ol class="stack" aria-label="Universities students like you got into">
          ${ranked.slice(0, 5).map((x, i) => `
            <li class="stack__card ds-card">
              <span class="match__logo"><img src="${markSrc(x.logo)}" alt=""></span>
              <span class="match__text"><b>${esc(x.uni)}</b><span>${esc(gotInShort(x))}</span></span>
              <span class="match__chance"><span>Your chances</span>${locked}</span>
            </li>`).join("")}
        </ol>
        </div>
        ${buttons}`;

      if (look === "shortlist") return `
        ${words()}
        <ul class="matches ds-card" aria-label="Universities students like you got into">
          ${ranked.slice(0, 3).map((x, i) => `
            <li class="match${i ? " ds-dashed-t" : ""}" style="animation-delay:${120 + i * 60}ms">
              <span class="match__logo"><img src="${markSrc(x.logo)}" alt=""></span>
              <span class="match__text"><b>${esc(x.uni)}</b><span>${esc(gotInShort(x))}</span></span>
              <span class="match__chance"><span>Your chances</span>${locked}</span>
            </li>`).join("")}
        </ul>
        ${buttons}`;

      if (look === "unlock") {
        const names = ranked.slice(0, 2).map((x) => x.short).join(", ");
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
              <img class="spot__photo" src="${campusSrc(best)}" alt="">
              <span class="spot__logo"><img src="${logoSrc(best.logo)}" alt="${esc(best.uni)}"></span>
            </div>
            <div class="uni__facts spot__facts">
              <div class="uni__fact"><span>Got in</span><b>${esc(gotIn(best))}</b></div>
              <div class="uni__fact uni__fact--locked"><span>Your chances</span><b>${locked}</b></div>
            </div>
          </article>
          <div class="spot__more"><span>Students like you also got into</span><span class="spot__logos">${more.map((x) => `<span class="spot__chip"><img src="${markSrc(x.logo)}" alt="${esc(x.uni)}"></span>`).join("")}</span></div>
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
                  <div class="uni__logo"><img src="${logoSrc(x.logo)}" alt="${esc(x.uni)}"></div>
                  <div class="uni__facts ds-dashed-t">
                    <div class="uni__fact"><span>Got in</span><b>${esc(gotIn(x))}</b></div>
                    <div class="uni__fact uni__fact--locked"><span>Your chances</span><b>${locked}</b></div>
                  </div>
                  <img class="uni__photo" src="${campusSrc(x)}" alt="" loading="eager">
                </article>`).join("")}
            </div>
          </div>
        </div>
        ${words(undefined, undefined, "flow__title--invite")}
        ${buttons}`;
    },
    wire(form) {
      // Stack: how many cards the free height holds (3, 4 or 5; 2 on a short computer screen, so
      // the step never scrolls), settled before the first frame
      // and again if the window changes. Done here, not by a CSS container query: hiding and
      // showing by query restarted the fourth and fifth cards' entrance while the step settled,
      // so they hung back and then jumped in late.
      const area = form.querySelector(".stack-area");
      if (area) {
        const fit = () => {
          const h = area.clientHeight, n = h >= 392 ? 5 : h >= 322 ? 4 : h >= 220 ? 3 : 2;
          area.querySelectorAll(".stack__card").forEach((c, k) => { if (c.hidden !== k >= n) c.hidden = k >= n; });
        };
        fit();
        new ResizeObserver(fit).observe(area);
      }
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
function single(form, ready, key, missing) {
  const group = form.querySelector(".flow__chips");
  fitTwo(group);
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
  return () => !!state[key] || need(form, missing);
}

// Two to a row (the grid, our pick) wherever every answer fits on one line in half the width;
// otherwise this step's answers go one to a row, as the list. Measured from the words themselves
// (at the chosen weight, the widest), so the choice never flips back and forth as it changes.
const measure = document.createElement("canvas").getContext("2d");
// Answers under a search keep their places once laid out, the way a picker should: a tap ticks an
// answer where it is and nothing else moves. A pick in the search that is already showing is ticked
// where it is; one that isn't takes the place of the last unpicked answer (the bottom right one),
// so the grid keeps its size and shape, and only when every place is picked does it join the end.
// keepSlots returns true when the answers on show changed.
const keepSlots = (slots, id, picked) => {
  if (slots.includes(id)) return false;
  for (let k = slots.length - 1; k >= 0; k--) if (!picked(slots[k])) { slots[k] = id; return true; }
  slots.push(id);
  return true;
};
const retick = (list, picked) => list.querySelectorAll(".flow__tile").forEach((t) => {
  const on = picked(t.dataset.value);
  t.classList.toggle("is-on", on);
  t.setAttribute("aria-checked", String(on));
});
const markFresh = (list, fresh) => list.querySelectorAll(".flow__tile").forEach((t) => t.classList.toggle("is-fresh", fresh.has(t.dataset.value)));
// An answer brought in from the search settles into its place once the search has closed (the
// page shows again), so the eye finds it: it fades up from 94%, expo out. Reduced motion: a fade.
const settleIn = (list, fresh) => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  list.querySelectorAll(".flow__tile.is-fresh").forEach((t) => {
    t.classList.remove("is-fresh");
    t.animate(still ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "scale(0.94)" }, { opacity: 1, transform: "none" }],
      { duration: still ? 200 : 420, delay: 140, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" });
  });
  fresh.clear();
};

// Steps with a search over their answers: the answers scroll on their own under it (styles/flow.css,
// .flow__body.has-search). Only as many answers show as fit there, in whole rows: the picked ones
// first, then the most popular others; picked ones always show, scrolling only if they must.
// Worked out again when the window changes size.
function fitRows(form, list, most, draw) {
  const sc = list.closest(".flow__scroll");
  const run = () => {
    let n = most;
    draw(n);
    if (!sc) return;
    const step = () => (document.body.dataset.answers === "grid" && !list.classList.contains("is-one") ? 2 : 1);
    while (n - step() >= 2 && sc.scrollHeight > sc.clientHeight + 1) { n -= step(); draw(n); }
    sc.scrollTop = 0;   // always opens at the picked ones
  };
  form._refit = run;
  run();
}
let refitting = 0;
addEventListener("resize", () => {
  cancelAnimationFrame(refitting);
  refitting = requestAnimationFrame(() => document.querySelectorAll(".flow__step:not(.is-leaving)").forEach((f) => f._refit?.()));
});

function fitTwo(group) {
  if (!group) return;
  const check = () => {
    if (document.body.dataset.answers !== "grid" || !group.isConnected) { group.classList.remove("is-one"); return; }
    const tiles = [...group.querySelectorAll(".flow__tile")];
    if (!tiles.length || !group.clientWidth) return;
    const gap = parseFloat(getComputedStyle(group).columnGap) || 8;
    const col = (group.clientWidth - gap) / 2;
    const cs = getComputedStyle(tiles[0]);
    measure.font = `500 ${cs.fontSize} ${cs.fontFamily}`;
    const room = col - 2 * (isPhone() ? 12 : 16) - 2;   // the grid's sides (12 on a phone, 16 elsewhere) and the 1px edges
    const fits = tiles.every((t) => {
      const words = t.querySelector("span:not(.flow__tick)")?.textContent || "";
      const lead = t.querySelector(".flow-flag") ? 20 + 8 : 0;
      return lead + measure.measureText(words).width <= room;
    });
    group.classList.toggle("is-one", !fits);
  };
  check();
  document.fonts?.load('500 16px "Host Grotesk"').then(check, () => {});   // measured again in the real font
  if (!group._fit) { group._fit = new ResizeObserver(check); group._fit.observe(group); }
}
addEventListener("proto:answers", () => document.querySelectorAll(".flow__chips").forEach(fitTwo));

// The prototype bar's "got in" versions: draw this screen again in the one picked.
addEventListener("proto:invite", () => { if (first === "invite") render("invite"); });
// The answers' look (list or grid) changes how many popular answers show: draw the step again.
addEventListener("proto:answers", () => { if (["degree", "countries", "field", "intake"].includes(first)) render(first); });

// When a step is taller than the screen the page scrolls; the buttons then get a white fade behind
// them, so the answers pass under cleanly (styles/flow.css, .flow-scrolls).
// The fade shows only while there is more below; scrolled to the end, it goes.
const checkScroll = () => {
  const root = document.documentElement, more = root.scrollHeight - innerHeight;
  document.body.classList.toggle("flow-scrolls", more > 1);
  document.body.classList.toggle("flow-at-end", more <= 1 || scrollY >= more - 2);
};
new ResizeObserver(checkScroll).observe(document.querySelector(".flow-main"));
addEventListener("resize", checkScroll);
addEventListener("scroll", checkScroll, { passive: true });

// Phones: a step's answers scroll on their own, between the question and the buttons, so nothing
// ever passes behind Back and Next. While there is more below, the list fades out over its last
// 72px (more above, over its first 24px): plain to see that it goes on, and the glow at the foot
// shows through, never painted over by a white box (styles/flow.css, .flow__body.is-more-below).
const edgeFade = (b) => {
  const set = () => {
    const more = b.scrollHeight - b.clientHeight;
    b.classList.toggle("is-more-below", more > 2 && b.scrollTop < more - 2);
    b.classList.toggle("is-more-above", more > 2 && b.scrollTop > 2);
  };
  b.addEventListener("scroll", set, { passive: true });
  const ro = new ResizeObserver(set);
  ro.observe(b); [...b.children].forEach((c) => ro.observe(c));
  new MutationObserver(() => { [...b.children].forEach((c) => ro.observe(c)); set(); }).observe(b, { childList: true, subtree: true });
  set();
};
document.fonts?.ready.then(checkScroll);
document.querySelector(".flow__host")?.addEventListener("animationend", () => checkScroll());   // a step's 4px rise ends

// ---------- Phones: no map, a soft warm glow that shifts a little on every step ----------
// Each light drifts to a new place worked out from the step number, so Back returns it exactly.
const glow = document.querySelector("[data-glow]");
// And it pulses: on every step (strength 1), when a step becomes ready to go on (0.6) and when an
// answer is picked (0.4), each light swells, mostly inward and a little taller, and brightens:
// quick off the mark (at its fullest in about a third of a second, expo out), then it settles
// slowly, like wax rising in a lava lamp. The right side follows the left by 90ms, a soft wave.
// A new pulse starts from wherever the last one is, so quick taps never jump. Reduced motion: only
// the brightening. Nothing on a computer (no glow).
const pulses = new WeakMap();
let lastPulse = { at: -1e4, strength: 0 };
function pulseGlow(strength = 1) {
  if (!glow || getComputedStyle(glow).display === "none") return;
  // One tap can both pick an answer and make the step ready: keep the stronger pulse.
  const t = performance.now();
  if (t - lastPulse.at < 200 && strength <= lastPulse.strength) return;
  lastPulse = { at: t, strength };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sides = document.body.dataset.phonebg !== "glow";
  const [gx, gy] = sides ? [0.42, 0.08] : [0.16, 0.1];   // the sides swell inward and a little taller; the foot swells up and out
  glow.querySelectorAll("i").forEach((el, j) => {
    // Where it is now, read before the last pulse is stopped
    const now = getComputedStyle(el), from = { scale: now.scale === "none" ? "1" : now.scale, opacity: now.opacity };
    pulses.get(el)?.cancel();
    const at = (scale, opacity) => (still ? { opacity } : { scale, opacity });
    const peak = 0.88 + 0.12 * strength;
    pulses.set(el, el.animate([
      { ...at(from.scale, from.opacity), easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      { ...at(`${(1 + gx * strength).toFixed(3)} ${(1 + gy * strength).toFixed(3)}`, String(peak)), offset: 0.18, easing: "cubic-bezier(0.37, 0, 0.63, 1)" },
      at("1", "0.88"),
    ], { duration: (still ? 900 : 1800) + j * 160, delay: still ? 0 : j * 90, fill: "backwards" }));
  });
}
function moveGlow(k) {
  // The sides are narrow, so they shift less across and a little more up and down
  const [ax, ay] = document.body.dataset.phonebg !== "glow" ? [3, 6] : [8, 5];
  glow?.querySelectorAll("i").forEach((b, j) => {
    const a = k * 0.9 + j * 2.1;
    b.style.setProperty("--x", `${(Math.sin(a) * ax).toFixed(2)}vw`);
    b.style.setProperty("--y", `${(Math.cos(a * 1.3) * ay).toFixed(2)}vw`);
    b.style.setProperty("--s", (1 + Math.sin(a * 0.7) * 0.08).toFixed(3));
  });
}

host?.addEventListener("click", (e) => { if (e.target.closest(".flow__tile")) pulseGlow(0.4); });

// ---------- Rendering ----------
let first = null;   // the step on screen
function render(id, dir = 1) {
  const screen = SCREENS[id] ? id : "phone";
  const s = SCREENS[screen];
  clearInterval(timer);
  document.body.dataset.step = screen;
  document.title = `Ambitio · ${{ phone: "Your number", otp: "Verify your number", name: "Your name", email: "Your email", degree: "Your degree", countries: "Where to study", field: "What to study", intake: "When to start", invite: "You’re all set" }[screen]}`;

  closeMenu(true);
  // Check again once the new step is in, and once the old one has left.
  setTimeout(() => checkScroll(), 0); setTimeout(() => checkScroll(), 700);
  setProgress(screen);
  moveGlow(ORDER.indexOf(screen));
  if (first && first !== screen) pulseGlow(1);
  const column = host.parentElement, before = column.getBoundingClientRect().top;   // for the glide below
  // The old step fades out where it is while the new one fades in (styles/flow.css). Enter and
  // the last code digit move on the same soft way as a click: a cut felt abrupt between questions.
  const old = host.querySelector(".flow__step:not(.is-leaving)");
  host.querySelectorAll(".is-leaving").forEach((x) => x.remove());
  if (old && !matchMedia("(prefers-reduced-motion: reduce)").matches && first !== screen) {
    old.classList.add("is-leaving");
    old.inert = true;
    old.style.setProperty("--dir", dir);
    old.addEventListener("animationend", () => old.remove(), { once: true });
    setTimeout(() => old.remove(), 400);
  } else old?.remove();
  const form = document.createElement("form");
  form.className = "flow__step";
  form.noValidate = true;
  form.style.setProperty("--dir", dir);
  form.innerHTML = s.html();
  host.append(form);
  const moved = before - column.getBoundingClientRect().top;
  if (old && Math.abs(moved) > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    column.animate([{ transform: `translateY(${moved}px)` }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }
  first = screen;
  foot.innerHTML = "";
  if (topBack) { const on = !!form.querySelector(".flow__back"); topBack.classList.toggle("is-on", on); topBack.inert = !on; }

  const next = form.querySelector('button[type="submit"]');
  // A step that becomes ready to go on gives the glow a smaller pulse (not on arrival).
  let wasReady = null;
  const ready = (ok) => {
    next?.setAttribute("aria-disabled", String(!ok));
    if (ok) unneed(form);
    if (ok && wasReady === false) pulseGlow(0.6);
    wasReady = !!ok;
  };
  const submit = () => form.requestSubmit();
  const valid = s.wire(form, ready, submit);
  form.querySelectorAll(".flow__body:not(.flow__body--invite)").forEach((b) => edgeFade(b.querySelector(":scope > .flow__scroll") || b));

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
