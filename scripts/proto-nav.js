// Prototype controls, for the team only: a floating bar to step through every screen of the flow,
// try the maps and fill sample answers. Not part of the product. Hidden inside the preview cards.
// Load it before map-outline.js: it picks the map style before the map starts.

const MAP_KEY = "ambitio-proto-map";
const LOGOS_KEY = "ambitio-proto-logos";
const LAYOUT_KEY = "ambitio-proto-layout";
const INVITE_KEY = "ambitio-proto-invite";
const FILL_KEY = "ambitio-proto-fill";
const FILLS = [["lift", "Lift", "The country rises off the map like paper, with a warm light at its foot"], ["glow", "Glow", "The brand's warm red and amber light inside the country"], ["contour", "Contour", "Fine rings drifting out from the city"], ["halftone", "Halftone", "Print dots, largest at the city"]];
const INVITES = [["cards", "Cards", "The Figma carousel, without dots"], ["shortlist", "Shortlist", "Three matched universities, chances locked"], ["unlock", "Unlock", "The profile at 40% and what finishing it opens"], ["spotlight", "Spotlight", "One best match, large"]];
const LAYOUTS = [["centred", "Centred", "Each step in the middle; the column glides between steps"], ["steady", "Steady", "The question stays on one line; the step grows down"], ["anchored", "Anchored", "The main button held at the foot, as in the mobile app"]];
const FLOW_KEY = "ambitio-flow";
const MAPS = [
  ["atlas", "Atlas", "New, from the success page"],
  ["redprint", "Blueprint", "Hatched country on a grid"],
  ["globe", "Globe", "Dotted globe"],
];
const STEPS = [
  ["phone", "Phone"], ["otp", "Code"], ["name", "Name"], ["email", "Email"], ["degree", "Degree"],
  ["countries", "Countries"], ["field", "Field"], ["intake", "Intake"], ["invite", "Complete profile"],
  ["dash", "Dashboard"], ["dash-profile", "Dashboard, profile"],
];
const SAMPLES = {
  masters: { phone: "9876543210", name: "Aarav", email: "aarav@example.com", degree: "Master’s", countries: ["us", "gb", "de"], field: "Computer Science", intake: "Fall 2027" },
  phd: { phone: "9876543210", name: "Meera", email: "meera@example.com", degree: "PhD", countries: ["de", "nl", "ch"], field: "Life Sciences", intake: "Fall 2027" },
  mba: { phone: "9876543210", name: "Kabir", email: "kabir@example.com", degree: "MBA", countries: ["gb", "us"], field: "Business & Management", intake: "Spring 2027" },
};

const params = new URLSearchParams(location.search);
const store = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} };
const read = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };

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

// ---------- How the signup column sits in its half (flow.html only) ----------
const flowPage = !!document.querySelector("[data-flow]");
let layout = params.get("layout") || read(LAYOUT_KEY);
if (!LAYOUTS.some(([id]) => id === layout)) layout = "centred";
store(LAYOUT_KEY, layout);
if (flowPage) document.body.dataset.layout = layout;
// The "got in" screen's four versions (shown in the bar only on that screen)
let invite = params.get("got") || read(INVITE_KEY);
if (!INVITES.some(([id]) => id === invite)) invite = "cards";
store(INVITE_KEY, invite);
if (flowPage) document.body.dataset.invite = invite;
// How the visited country is filled on the Atlas map
let fillLook = params.get("fill") || read(FILL_KEY);
if (!FILLS.some(([id]) => id === fillLook)) fillLook = "glow";
store(FILL_KEY, fillLook);
document.body.dataset.fill = fillLook;

// ---------- Where the university logos go: in the story cards (A) or on the map (B) ----------
let logos = params.get("logos") || read(LOGOS_KEY);
if (!["card", "map"].includes(logos)) logos = "card";
store(LOGOS_KEY, logos);
const setLogos = (v) => document.body.classList.toggle("logos-map", !!panel && v === "map");
setLogos(logos);

// ---------- Where we are ----------
const onDash = /flow-dashboard\.html$/.test(location.pathname);
const live = onDash && params.get("view") === "live";
const here = () => (onDash ? (params.get("next") === "profile" ? "dash-profile" : "dash") : location.hash.slice(1) || "phone");
const hrefFor = (id) =>
  id === "dash" ? `flow-dashboard.html${params.get("view") === "live" ? "?view=live" : ""}` : id === "dash-profile" ? "flow-dashboard.html?next=profile" : `flow.html#${id}`;
// (The flow keeps its answers in memory, so after filling them in it needs a reload.)
const go = (id, filled) => {
  const inFlow = !id.startsWith("dash");
  if (!onDash && inFlow) { location.hash = id; if (filled) location.reload(); }
  else location.href = hrefFor(id);
};

if (window.self === window.top) build();

function build() {
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const bar = document.createElement("div");
  bar.className = "proto";
  bar.innerHTML = `
    <div class="proto__panel" id="proto-panel" role="dialog" aria-label="Prototype controls" hidden>
      <p class="proto__label">Screens</p>
      <div class="proto__steps">${STEPS.map(([id, name], i) => `<button type="button" class="proto__chip" data-step="${id}"><span>${i + 1}</span>${name}</button>`).join("")}</div>
      ${panel ? `
      <p class="proto__label">Map</p>
      <div class="proto__maps">${MAPS.map(([id, name, note]) => `<button type="button" class="proto__map" data-map="${id}"${id === mapNow ? ' aria-pressed="true"' : ' aria-pressed="false"'}><b>${name}</b><span>${note}</span></button>`).join("")}</div>` : ""}
      <p class="proto__label">Answers</p>
      <div class="proto__row">
        <button type="button" class="proto__chip" data-sample="masters">Sample Master’s</button>
        <button type="button" class="proto__chip" data-sample="phd">Sample PhD</button>
        <button type="button" class="proto__chip" data-sample="mba">Sample MBA</button>
        <button type="button" class="proto__chip" data-sample="clear">Clear</button>
      </div>
      <a class="proto__all" href="index.html">All signup variants ${icon('<path d="M5 12h14M13 6l6 6-6 6"/>')}</a>
    </div>
    <div class="proto__bar">
      <button type="button" class="proto__btn" data-move="-1" aria-label="Previous screen">${icon('<path d="M15 6l-6 6 6 6"/>')}</button>
      <button type="button" class="proto__now" aria-expanded="false" aria-controls="proto-panel"><span class="proto__tag">Prototype</span><b data-now></b></button>
      <button type="button" class="proto__btn" data-move="1" aria-label="Next screen">${icon('<path d="M9 6l6 6-6 6"/>')}</button>
      ${panel ? `<span class="proto__sep proto__sep--logos" aria-hidden="true"></span>
      <div class="proto__seg proto__seg--logos" role="group" aria-label="Where the university logos go">
        <button type="button" data-logos="card" aria-pressed="${logos === "card"}">Logos in card</button>
        <button type="button" data-logos="map" aria-pressed="${logos === "map"}" title="Version B: the logos move from the cards onto the map">Logos on map</button>
      </div>` : ""}
      ${flowPage ? `<span class="proto__sep proto__sep--layout" aria-hidden="true"></span>
      <div class="proto__seg proto__seg--layout" role="group" aria-label="Layout">
        ${LAYOUTS.map(([id, name, tip]) => `<button type="button" data-layout="${id}" aria-pressed="${layout === id}" title="${tip}">${name}</button>`).join("")}
      </div>` : ""}
      ${flowPage ? `<span class="proto__sep proto__sep--invite" aria-hidden="true"></span>
      <div class="proto__seg proto__seg--invite" role="group" aria-label="Got in screen version">
        ${INVITES.map(([id, name, tip]) => `<button type="button" data-invite="${id}" aria-pressed="${invite === id}" title="${tip}">${name}</button>`).join("")}
      </div>` : ""}
      ${onDash ? `<span class="proto__sep" aria-hidden="true"></span>
      <div class="proto__seg" role="group" aria-label="Dashboard design">
        <button type="button" data-view="ours" aria-pressed="${!live}">Ours</button>
        <button type="button" data-view="live" aria-pressed="${live}" title="The dashboard as the GitHub code builds it, with sample content">GitHub version</button>
      </div>` : ""}
    </div>
    ${panel && mapNow === "atlas" ? `<div class="proto__bar proto__sub">
      <span class="proto__tag">Country fill</span>
      <div class="proto__seg" role="group" aria-label="How the visited country is filled">
        ${FILLS.map(([id, name, tip]) => `<button type="button" data-fill="${id}" aria-pressed="${fillLook === id}" title="${tip}">${name}</button>`).join("")}
      </div>
    </div>` : ""}`;
  document.body.append(bar);

  const pop = bar.querySelector(".proto__panel");
  const toggle = bar.querySelector(".proto__now");
  const open = (on) => { pop.hidden = !on; toggle.setAttribute("aria-expanded", String(on)); };
  const sync = () => {
    const id = here(), i = STEPS.findIndex(([s]) => s === id);
    bar.querySelector("[data-now]").textContent = `${i + 1}. ${STEPS[Math.max(0, i)][1]}`;
    bar.querySelectorAll("[data-step]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.step === id)));
    bar.querySelector('[data-move="-1"]').disabled = i <= 0;
    bar.querySelector('[data-move="1"]').disabled = i >= STEPS.length - 1;
  };
  sync();
  window.addEventListener("hashchange", sync);

  toggle.addEventListener("click", () => open(pop.hidden));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  document.addEventListener("pointerdown", (e) => { if (!bar.contains(e.target)) open(false); });

  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.move) {
      const i = STEPS.findIndex(([s]) => s === here()) + Number(b.dataset.move);
      if (STEPS[i]) go(STEPS[i][0], fill());
    } else if (b.dataset.step) {
      open(false); go(b.dataset.step, fill());
    } else if (b.dataset.logos) {
      // A and B switch in place, so the same story can be compared both ways.
      store(LOGOS_KEY, b.dataset.logos);
      if (b.dataset.logos === "map" && mapNow !== "atlas") {
        store(MAP_KEY, "atlas");
        const u = new URL(location.href); u.searchParams.set("map", "atlas");
        return location.replace(u);
      }
      setLogos(b.dataset.logos);
      const u = new URL(location.href); u.searchParams.set("logos", b.dataset.logos);
      history.replaceState(history.state, "", u);
      bar.querySelectorAll("[data-logos]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    } else if (b.dataset.layout) {
      store(LAYOUT_KEY, b.dataset.layout);
      document.body.dataset.layout = b.dataset.layout;
      const u = new URL(location.href); u.searchParams.set("layout", b.dataset.layout);
      history.replaceState(history.state, "", u);
      bar.querySelectorAll("[data-layout]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    } else if (b.dataset.fill) {
      // The map reads this every frame, so the fill changes in place.
      store(FILL_KEY, b.dataset.fill);
      document.body.dataset.fill = b.dataset.fill;
      const u = new URL(location.href); u.searchParams.set("fill", b.dataset.fill);
      history.replaceState(history.state, "", u);
      bar.querySelectorAll("[data-fill]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    } else if (b.dataset.invite) {
      store(INVITE_KEY, b.dataset.invite);
      document.body.dataset.invite = b.dataset.invite;
      const u = new URL(location.href); u.searchParams.set("got", b.dataset.invite);
      history.replaceState(history.state, "", u);
      bar.querySelectorAll("[data-invite]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      window.dispatchEvent(new CustomEvent("proto:invite"));
    } else if (b.dataset.view) {
      // Ours, or the dashboard as the GitHub code builds it: the same screen, side by side.
      const u = new URL(location.href);
      if (b.dataset.view === "live") u.searchParams.set("view", "live"); else u.searchParams.delete("view");
      if (u.href !== location.href) location.replace(u);
    } else if (b.dataset.map) {
      store(MAP_KEY, b.dataset.map);
      const u = new URL(location.href); u.searchParams.set("map", b.dataset.map);
      location.replace(u);
    } else if (b.dataset.sample) {
      if (b.dataset.sample === "clear") store(FLOW_KEY, null);
      else store(FLOW_KEY, JSON.stringify(SAMPLES[b.dataset.sample]));
      location.reload();
    }
  });

  // Jumping ahead with nothing filled in: use the Master's sample, so every screen has content.
  function fill() {
    const now = read(FLOW_KEY);
    if (now && now !== "{}") return false;
    store(FLOW_KEY, JSON.stringify(SAMPLES.masters));
    return true;
  }
}
