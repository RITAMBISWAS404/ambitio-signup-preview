// Prototype settings, for the team only: a small floating button at the bottom left opens one
// panel with every switch in the prototype, each one labelled, with a line on what it does.
// "View as" shows the page on an iPhone screen, so phones can be checked without the browser's tools.
// Not part of the product. Hidden inside the preview cards (iframes).
// Load it before map-outline.js: it picks the map style before the map starts.

const MAP_KEY = "ambitio-proto-map";
const LOGOS_KEY = "ambitio-proto-logos";
const LAYOUT_KEY = "ambitio-proto-layout-2";
const BUTTONS_KEY = "ambitio-proto-buttons";
const ANSWERS_KEY = "ambitio-proto-answers";
const INVITE_KEY = "ambitio-proto-invite";
const SPLIT_KEY = "ambitio-proto-split-2";
const PROGRESS_KEY = "ambitio-proto-progress";
const PHONEBG_KEY = "ambitio-proto-phonebg";
const TOP_KEY = "ambitio-proto-top";
const FLOW_KEY = "ambitio-flow";

// [id, name, what it does]
const LAYOUTS = [
  ["anchored", "Top and bottom", "The question a set distance from the top, the buttons a set distance from the foot, the answers in between. The gaps grow with taller screens."],
  ["centred", "Centred", "Each step sits in the middle. The column glides when a step is taller or shorter."],
];
const BUTTONS = [
  ["row", "Side by side", "A square Back beside a wide Next, as in the mobile app."],
  ["ends", "Column ends", "Back at the left end of the column, Next at its right."],
  ["corners", "Page corners", "Back and Next in the bottom corners of the half, over a dashed line. Phones keep side by side."],
  ["stack", "Stacked", "Next across the column, a white Back under it. Phones too."],
  ["top", "Back on top", "A back arrow in the top left, Next across the column, as most phone apps do. Phones too."],
  ["bleed", "Edge to edge", "The back arrow in the top left; Next spans the whole half over a line, like an app’s pinned button. Phones too."],
];
// Phones have no map: what sits behind the questions instead.
const PHONEBGS = [
  ["glow", "Foot glow", "A warm glow at the foot of the screen that shifts on every step."],
  ["sunrise", "Top glow", "The same glow at the top, behind the logo and the question."],
];
// The top of the phone dashboard: the Ambitio app, then the profile card (phones only; open
// Phone screens to see them side by side).
const TOPS = [
  ["card", "App card", "The app in a white card, with both stores and the app peeking out of its corner."],
  ["banner", "App row", "The live code’s “Get the Ambitio app” row. The plainest."],
];
const ANSWERS = [
  ["list", "List", "Every answer a full-width row, one under another, ticked when chosen."],
  ["grid", "Grid", "Two answers to a row, words centred."],
];
const SPLITS = [
  ["half", "50/50", "The questions and the map share the screen equally."],
  ["sixty", "60/40", "The questions take 60% of the screen, the map 40%."],
];
// Signing in (the number and its code) is not part of the onboarding, so by default the progress
// bar waits for the first question. The other option counts the sign-in as step one.
const PROGRESSES = [
  ["questions", "From the questions", "Hidden while signing in (number and code). It starts at the first question, so six steps."],
  ["all", "Every step", "Signing in counts as the first step, so seven steps."],
];
const INVITES = [
  ["stack", "Stack", "Three matches, each its own card, laid over one another."],
  ["shortlist", "Shortlist", "Three matches in one card, chances locked."],
  ["cards", "Cards", "The Figma carousel: the best match in front, two peeking behind."],
  ["unlock", "Unlock", "The profile at 40%, and what finishing it opens."],
  ["spotlight", "Spotlight", "One best match, large, with where else students got in."],
];
// The signup's map is the Atlas (as on the success stories page). The Blueprint and Globe labs keep
// their own pages; the settings no longer switch the map.
const MAPS = [
  ["atlas", "Atlas", "White countries on a soft grey sea, routes from India."],
];
const LOGOS = [
  ["both", "Card and map", "The logo sits in the story card, and in a pop-up with a small arrow above the city."],
  ["map", "Map only", "The logos leave the cards; the pop-up above the city is the only place they show."],
];
// Edge cases the team can try on the signup, and how to reach each one.
const TRIES = [
  ["Wrong code", "any code but 123456"],
  ["Right code", "123456"],
  ["Too many tries", "three wrong codes in a row"],
  ["Phone error", "a number starting with 1 to 5"],
  ["Other country", "the +91 button, then search “44” or “Japan”"],
  ["Country menu", "type in the country search; Enter picks the first"],
  ["Five countries", "pick five: the rest grey out"],
  ["No match", "search for “Atlantis”"],
  ["Email taken", "taken@example.com"],
  ["Email typo", "you@gmial.com"],
  ["Name error", "digits or symbols"],
  ["Offline", "turn off the internet, then press Next"],
  ["Menu open", "on a computer, open a country or field menu: the rest fades back"],
];
// The same for the dashboard.
const DASH_TRIES = [
  ["Loading", "Dashboard data: Loading"],
  ["Empty", "Dashboard data: Empty"],
  ["Error, then retry", "Dashboard data: Error, then Try again"],
  ["Ask AI, empty", "Send stays off until you type"],
  ["Ask AI, sending", "pick a question, then send"],
  ["Ask AI, offline", "turn off the internet, then send"],
  ["Locked stage", "a stage in the journey with a badge"],
  ["Phone top", "a window under 600px wide: the app, then the profile card"],
  ["Live on a phone", "View as: iPhone 16, then Dashboard: Live today"],
];
const DATA = [
  ["ready", "Ready", "Every section shows its content."],
  ["loading", "Loading", "Sections show their placeholders while data loads."],
  ["empty", "Empty", "Sections have nothing to show yet, and say what to do next."],
  ["error", "Error", "Sections couldn’t load; each offers Try again."],
];
const VIEWS = [
  ["ours", "Ours", "The live dashboard's structure on our design system."],
  ["live", "GitHub version", "The dashboard as the older GitHub code builds it."],
];
const STEPS = [
  ["phone", "Phone"], ["otp", "Code"], ["name", "Name"], ["email", "Email"], ["degree", "Degree"],
  ["countries", "Countries"], ["field", "Field"], ["intake", "Intake"], ["invite", "Got in"],
  ["dash", "Dashboard"], ["dash-profile", "Dashboard, from Complete profile"],
];
const SAMPLES = {
  masters: { phone: "9876543210", name: "Aarav", email: "aarav@example.com", degree: "Master’s", countries: ["us", "gb", "de"], field: "Computer Science", intake: "Fall 2027" },
  phd: { phone: "9876543210", name: "Meera", email: "meera@example.com", degree: "PhD", countries: ["de", "nl", "ch"], field: "Life Sciences", intake: "Fall 2027" },
  mba: { phone: "9876543210", name: "Kabir", email: "kabir@example.com", degree: "MBA", countries: ["gb", "us"], field: "Business & Management", intake: "Spring 2027" },
};

const params = new URLSearchParams(location.search);
const store = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} };
const read = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const pick = (list, key, param, fallback) => {
  let v = params.get(param) || read(key);
  if (!list.some(([id]) => id === v)) v = fallback;
  store(key, v);
  return v;
};
const setParam = (k, v) => { const u = new URL(location.href); u.searchParams.set(k, v); history.replaceState(history.state, "", u); };

// ---------- The map style: ?map= first, then the last one picked ----------
const panel = document.querySelector("[data-map-stories]");
let map = params.get("map") || read(MAP_KEY);
if (!MAPS.some(([id]) => id === map)) map = null;
if (map) store(MAP_KEY, map);
if (panel && map) {
  panel.dataset.mapStyle = map;
  MAPS.forEach(([id]) => document.body.classList.remove(`map-${id}-page`));
  document.body.classList.add(`map-${map}-page`);
}
const mapNow = panel ? panel.dataset.mapStyle : map || "atlas";

// ---------- Everything else the panel switches ----------
const flowPage = !!document.querySelector("[data-flow]");
const state = {
  layout: pick(LAYOUTS, LAYOUT_KEY, "layout", "anchored"),
  buttons: pick(BUTTONS, BUTTONS_KEY, "buttons", "row"),
  answers: pick(ANSWERS, ANSWERS_KEY, "answers", "list"),
  invite: pick(INVITES, INVITE_KEY, "got", "stack"),
  logos: pick(LOGOS, LOGOS_KEY, "logos", "both"),
  split: pick(SPLITS, SPLIT_KEY, "split", "half"),
  progress: pick(PROGRESSES, PROGRESS_KEY, "progress", "questions"),
  phonebg: pick(PHONEBGS, PHONEBG_KEY, "bg", "glow"),
  top: pick(TOPS, TOP_KEY, "top", "card"),
};
if (flowPage) Object.assign(document.body.dataset, { layout: state.layout, buttons: state.buttons, answers: state.answers, invite: state.invite, split: state.split, progressMode: state.progress, phonebg: state.phonebg });
const setLogos = (v) => document.body.classList.toggle("logos-map", !!panel && v === "map");
setLogos(state.logos);

// ---------- Where we are ----------
const onDash = /flow-dashboard\.html$/.test(location.pathname);
const live = onDash && params.get("view") === "live";
const here = () => (onDash ? (params.get("next") === "profile" ? "dash-profile" : "dash") : location.hash.slice(1) || "phone");
const hrefFor = (id) =>
  id === "dash" ? `flow-dashboard.html${live ? "?view=live" : ""}` : id === "dash-profile" ? "flow-dashboard.html?next=profile" : `flow.html#${id}`;
// (The flow keeps its answers in memory, so after filling them in it needs a reload.)
const go = (id, filled) => {
  const inFlow = !id.startsWith("dash");
  if (flowPage && inFlow) { location.hash = id; if (filled) location.reload(); }
  else location.href = hrefFor(id);
};
// Jumping ahead with nothing filled in: use the Master's sample, so every screen has content.
const fill = () => {
  const now = read(FLOW_KEY);
  if (now && now !== "{}") return false;
  store(FLOW_KEY, JSON.stringify(SAMPLES.masters));
  return true;
};

// ---------- See the page on a phone, without the browser's tools ----------
// Picking an iPhone runs this same page again in a phone-sized frame (the same address, so the
// same step and settings) and sets the page itself aside. The panel stays outside the phone and its
// choices reach the page in the phone too. Phone size: Real size draws the screen at its true
// size in points, as Figma does at 100% (scroll the window to reach the foot when it is short);
// Fit window draws it smaller so the whole phone shows.
const DEVICE_KEY = "ambitio-proto-device";
const DEVICES = [
  ["computer", "Computer", "The page at this window’s own size."],
  ["iphone16", "iPhone 16", "The page on an iPhone 16 screen, 393 × 852."],
  ["iphone16max", "Pro Max", "The page on an iPhone 16 Pro Max screen, 440 × 956."],
];
const ZOOM_KEY = "ambitio-proto-zoom";
const ZOOMS = [
  ["real", "Real size", "The phone at its true size, as Figma shows it at 100%. On a short window, scroll to reach the foot."],
  ["fit", "Fit window", "The whole phone in the window, drawn smaller when the window is short."],
];
let zoom = window.self === window.top ? pick(ZOOMS, ZOOM_KEY, "zoom", "real") : "real";
let refit = () => {};
const SIZES = { iphone16: { name: "iPhone 16", w: 393, h: 852, top: 54, r: 55 }, iphone16max: { name: "iPhone 16 Pro Max", w: 440, h: 956, top: 58, r: 62 } };
const isTop = window.self === window.top;
const device = isTop ? pick(DEVICES, DEVICE_KEY, "device", "computer") : "computer";
let frame = null;
let onFrameMove = () => {};
const frameWin = () => { try { return frame?.contentWindow?.document ? frame.contentWindow : null; } catch { return null; } };
// A panel choice: tell this page, and the page in the phone.
const emit = (name, detail) => {
  window.dispatchEvent(new CustomEvent(name, { detail }));
  const w = frameWin();
  if (w) w.dispatchEvent(new w.CustomEvent(name, { detail }));
};
const MIRROR = ["layout", "buttons", "answers", "invite", "split", "progressMode", "phonebg"];
const mirror = () => {
  const b = frameWin()?.document.body;
  if (!b) return;
  MIRROR.forEach((k) => { if (k in document.body.dataset) b.dataset[k] = document.body.dataset[k]; });
  b.classList.toggle("logos-map", document.body.classList.contains("logos-map"));
};
const STATUS = `<svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>`
  + `<svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 2.6c2.3 0 4.4.9 6 2.4l1.1-1.2A10.3 10.3 0 0 0 8 1C5.3 1 2.8 2 .9 3.8L2 5c1.6-1.5 3.7-2.4 6-2.4zm0 3.3c1.4 0 2.6.5 3.6 1.4l1.1-1.2A6.9 6.9 0 0 0 8 4.3c-1.8 0-3.5.7-4.7 1.8l1.1 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.3c.5 0 1 .2 1.3.5L8 11.2 6.7 9.7c.3-.3.8-.5 1.3-.5z"/></svg>`
  + `<svg viewBox="0 0 27 13" width="27" height="13"><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity="0.4"/><rect x="2" y="2" width="20" height="9" rx="2.5"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" opacity="0.4"/></svg>`;
function stage(id) {
  const s = SIZES[id];
  document.documentElement.classList.add("pdev-on");
  const el = document.createElement("div");
  el.className = "pdev";
  el.style.cssText = `--w:${s.w}px;--h:${s.h}px;--top:${s.top}px;--r:${s.r}px`;
  el.innerHTML = `
    <div class="pdev__fit">
      <div class="pdev__phone">
        <div class="pdev__screen">
          <div class="pdev__status" aria-hidden="true"><span class="pdev__time">9:41</span><i class="pdev__island"></i><span class="pdev__icons">${STATUS}</span></div>
          <iframe class="pdev__frame" title="This page on an ${s.name}"></iframe>
          <div class="pdev__home" aria-hidden="true"><i></i></div>
        </div>
      </div>
    </div>
    <p class="pdev__cap">${s.name}<span>${s.w} × ${s.h}</span></p>`;
  document.body.append(el);
  frame = el.querySelector("iframe");
  const fit = () => {
    const wide = (innerWidth - 48) / (s.w + 24);
    el.classList.toggle("pdev--real", zoom === "real");
    el.style.setProperty("--k", Math.min(1, wide, zoom === "fit" ? (innerHeight - 104) / (s.h + 24) : 1).toFixed(4));
  };
  refit = fit;
  fit();
  addEventListener("resize", fit);
  frame.addEventListener("load", () => {
    const w = frameWin();
    if (!w) return;
    // The phone went to another page (the end of the signup, a link): follow it, so the panel
    // shows that page's settings.
    if (w.location.pathname !== location.pathname) { location.replace(w.location.href); return; }
    const follow = () => {
      if (w.location.href === location.href) return;
      history.replaceState(history.state, "", w.location.href);
      onFrameMove();
    };
    w.addEventListener("hashchange", follow);
    follow();
  });
  // The panel moved to another step of this page: so does the phone.
  addEventListener("hashchange", () => { const w = frameWin(); if (w && w.location.hash !== location.hash) w.location.hash = location.hash; });
  frame.src = location.href;
}
if (device !== "computer") stage(device);

if (isTop) build();

function build() {
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    sliders: icon('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    prev: icon('<path d="M15 6l-6 6 6 6"/>'),
    next: icon('<path d="M9 6l6 6-6 6"/>'),
    out: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  };
  // A labelled group of choices, with a line under it saying what the chosen one does.
  const seg = (key, label, list, now, cls = "", cols = list.length > 4 ? 3 : list.length) => `
    <section class="pset__sec ${cls}">
      <h3 class="pset__label" id="pset-${key}">${label}</h3>
      <div class="pset__seg" role="radiogroup" aria-labelledby="pset-${key}" style="--n:${cols}">
        ${list.map(([id, name]) => `<button type="button" role="radio" aria-checked="${id === now}" data-${key}="${id}">${name}</button>`).join("")}
      </div>
      <p class="pset__tip" data-tip="${key}">${(list.find(([id]) => id === now) || list[0])[2]}</p>
    </section>`;

  const root = document.createElement("div");
  root.className = "pset";
  root.innerHTML = `
    <div class="pset__panel" id="pset-panel" role="dialog" aria-labelledby="pset-title" hidden>
      <header class="pset__head">
        <div>
          <h2 class="pset__title" id="pset-title">Prototype settings</h2>
          <p class="pset__sub">For the team. Nothing here is part of the product.</p>
        </div>
        <button type="button" class="pset__icon" data-close aria-label="Close settings">${I.close}</button>
      </header>
      <div class="pset__body">
        ${seg("device", "View as", DEVICES, device)}
        ${device !== "computer" ? seg("zoom", "Phone size", ZOOMS, zoom) : ""}
        <section class="pset__sec">
          <h3 class="pset__label">Screen</h3>
          <div class="pset__now">
            <button type="button" class="pset__icon pset__icon--line" data-move="-1" aria-label="Previous screen">${I.prev}</button>
            <b data-now aria-live="polite"></b>
            <button type="button" class="pset__icon pset__icon--line" data-move="1" aria-label="Next screen">${I.next}</button>
          </div>
          <div class="pset__steps">${STEPS.map(([id, name], i) => `<button type="button" class="pset__chip" data-step="${id}"><span>${i + 1}</span>${name}</button>`).join("")}</div>
        </section>
        ${flowPage ? seg("split", "Split", SPLITS, state.split, "pset__sec--map") : ""}
        ${flowPage ? seg("layout", "Signup layout", LAYOUTS, state.layout) : ""}
        ${flowPage ? seg("buttons", "Back and Next", BUTTONS, state.buttons) : ""}
        ${flowPage ? seg("answers", "Answers", ANSWERS, state.answers) : ""}
        ${flowPage ? seg("phonebg", "Phone background", PHONEBGS, state.phonebg) : ""}
        ${flowPage ? seg("progress", "Progress bar", PROGRESSES, state.progress) : ""}
        ${flowPage ? seg("invite", "“Got in” screen", INVITES, state.invite) : ""}
        ${panel ? seg("logos", "University logos", LOGOS, state.logos, "pset__sec--map") : ""}
        ${onDash ? seg("view", "Dashboard", VIEWS, live ? "live" : "ours") : ""}
        ${onDash && !live ? seg("top", "Phone top", TOPS, state.top) : ""}
        ${onDash && !live ? seg("data", "Dashboard data", DATA, DATA.some(([id]) => id === params.get("data")) ? params.get("data") : "ready") : ""}
        <section class="pset__sec">
          <h3 class="pset__label">Sample answers</h3>
          <div class="pset__steps">
            <button type="button" class="pset__chip" data-sample="masters">Master’s</button>
            <button type="button" class="pset__chip" data-sample="phd">PhD</button>
            <button type="button" class="pset__chip" data-sample="mba">MBA</button>
            <button type="button" class="pset__chip" data-sample="clear">Clear answers</button>
          </div>
          <p class="pset__tip">Fills the signup, so every screen has content.</p>
        </section>
        ${flowPage || (onDash && !live) ? `<section class="pset__sec">
          <h3 class="pset__label">States to try</h3>
          <dl class="pset__tries">${(onDash ? DASH_TRIES : TRIES).map(([what, how]) => `<div><dt>${what}</dt><dd>${how}</dd></div>`).join("")}</dl>
        </section>` : ""}
        <a class="pset__all" href="phones.html">Phones side by side: live and ours ${I.out}</a>
        <a class="pset__all" href="index.html">All signup variants ${I.out}</a>
      </div>
    </div>
    <button type="button" class="pset__fab" aria-expanded="false" aria-controls="pset-panel" aria-label="Prototype settings">${I.sliders}<span aria-hidden="true">Prototype</span></button>`;
  document.body.append(root);
  document.body.classList.add("has-pset");

  const pop = root.querySelector(".pset__panel");
  const fab = root.querySelector(".pset__fab");
  let closing = null;
  const isOpen = () => fab.getAttribute("aria-expanded") === "true";
  const open = (on) => {
    clearTimeout(closing);
    fab.setAttribute("aria-expanded", String(on));
    if (on) {
      pop.hidden = false;
      void pop.offsetWidth;   // start from the closed state, so the panel grows out of the button
      pop.classList.add("is-open");
      pop.querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
    } else if (!pop.hidden) {
      pop.classList.remove("is-open");
      closing = setTimeout(() => { pop.hidden = true; }, 160);
    }
  };
  const sync = () => {
    const id = here(), i = Math.max(0, STEPS.findIndex(([s]) => s === id));
    root.querySelector("[data-now]").textContent = `${i + 1}. ${STEPS[i][1]}`;
    root.querySelectorAll("[data-step]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.step === id)));
    root.querySelector('[data-move="-1"]').disabled = i <= 0;
    root.querySelector('[data-move="1"]').disabled = i >= STEPS.length - 1;
  };
  sync();
  window.addEventListener("hashchange", sync);
  onFrameMove = sync;

  fab.addEventListener("click", () => open(!isOpen()));
  root.querySelector("[data-close]").addEventListener("click", () => { open(false); fab.focus(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { open(false); fab.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (!root.contains(e.target)) open(false); });

  // Mark the chosen option and say what it does.
  const LISTS = { device: DEVICES, zoom: ZOOMS, layout: LAYOUTS, buttons: BUTTONS, answers: ANSWERS, invite: INVITES, map: MAPS, logos: LOGOS, view: VIEWS, data: DATA, split: SPLITS, progress: PROGRESSES, phonebg: PHONEBGS, top: TOPS };
  const choose = (key, b) => {
    root.querySelectorAll(`[data-${key}]`).forEach((x) => x.setAttribute("aria-checked", String(x === b)));
    const tip = root.querySelector(`[data-tip="${key}"]`);
    if (tip) tip.textContent = LISTS[key].find(([id]) => id === b.dataset[key])[2];
  };

  pop.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.device) {
      // To a phone: draw it here. Back to the computer: load the page again, as the phone left it.
      if (d.device === device) return;
      store(DEVICE_KEY, d.device);
      const u = new URL(location.href);
      if (d.device === "computer") u.searchParams.delete("device"); else u.searchParams.set("device", d.device);
      location.replace(u);
      return;
    } else if (d.zoom) {
      zoom = d.zoom; store(ZOOM_KEY, zoom); choose("zoom", b); refit();
    } else if (d.move) {
      const i = STEPS.findIndex(([s]) => s === here()) + Number(d.move);
      if (STEPS[i]) go(STEPS[i][0], fill());
    } else if (d.step) {
      open(false); go(d.step, fill());
    } else if (d.split) {
      // The map listens for its own size, so it redraws as the halves change.
      choose("split", b); store(SPLIT_KEY, d.split); document.body.dataset.split = d.split; setParam("split", d.split);
    } else if (d.progress) {
      choose("progress", b); store(PROGRESS_KEY, d.progress); document.body.dataset.progressMode = d.progress; setParam("progress", d.progress);
      emit("proto:progress");
    } else if (d.layout) {
      choose("layout", b); store(LAYOUT_KEY, d.layout); document.body.dataset.layout = d.layout; setParam("layout", d.layout);
    } else if (d.buttons) {
      choose("buttons", b); store(BUTTONS_KEY, d.buttons); document.body.dataset.buttons = d.buttons; setParam("buttons", d.buttons);
    } else if (d.phonebg) {
      choose("phonebg", b); store(PHONEBG_KEY, d.phonebg); document.body.dataset.phonebg = d.phonebg; setParam("bg", d.phonebg);
    } else if (d.top) {
      choose("top", b); store(TOP_KEY, d.top); setParam("top", d.top);
      emit("proto:top", d.top);
    } else if (d.answers) {
      choose("answers", b); store(ANSWERS_KEY, d.answers); document.body.dataset.answers = d.answers; setParam("answers", d.answers);
      emit("proto:answers");
    } else if (d.invite) {
      choose("invite", b); store(INVITE_KEY, d.invite); document.body.dataset.invite = d.invite; setParam("got", d.invite);
      // Show the screen the choice is about.
      if (here() !== "invite") go("invite", fill());
      else emit("proto:invite");
    } else if (d.logos) {
      choose("logos", b); store(LOGOS_KEY, d.logos);
      if (d.logos === "map" && mapNow !== "atlas") { store(MAP_KEY, "atlas"); const u = new URL(location.href); u.searchParams.set("map", "atlas"); location.replace(u); return; }
      setLogos(d.logos); setParam("logos", d.logos);
    } else if (d.view) {
      const u = new URL(location.href);
      if (d.view === "live") u.searchParams.set("view", "live"); else u.searchParams.delete("view");
      if (u.href !== location.href) location.replace(u);
    } else if (d.data) {
      // The dashboard redraws its sections in place.
      choose("data", b);
      if (d.data === "ready") { const u = new URL(location.href); u.searchParams.delete("data"); history.replaceState(history.state, "", u); } else setParam("data", d.data);
      emit("proto:data", d.data);
    } else if (d.map) {
      store(MAP_KEY, d.map);
      const u = new URL(location.href); u.searchParams.set("map", d.map);
      location.replace(u);
    } else if (d.sample) {
      if (d.sample === "clear") store(FLOW_KEY, null);
      else store(FLOW_KEY, JSON.stringify(SAMPLES[d.sample]));
      location.reload();
    }
    mirror();
  });
}
