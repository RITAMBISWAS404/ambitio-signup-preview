// Prototype settings, for the team only: one small icon button floats at the left edge of the
// window, halfway down (the same spot on every screen and in every view; nothing on the page moves
// for it). It opens one panel with every switch in the prototype, View as (PC or Mobile) and Live
// and ours included, each one labelled, with a line on what it does and a lock to mark it decided.
// Its second tab, Decisions, lists every choice, locked or open, and copies the list as a summary.
// Not part of the product. Hidden inside the preview cards (iframes).
// Load it before map-outline.js: it picks the map style before the map starts.

const MAP_KEY = "ambitio-proto-map";
const LOGOS_KEY = "ambitio-proto-logos";
const PANEL_KEY = "ambitio-proto-panel-2";
const LAYOUT_KEY = "ambitio-proto-layout-2";
const BUTTONS_KEY = "ambitio-proto-buttons";
const ANSWERS_KEY = "ambitio-proto-answers-2";
const INVITE_KEY = "ambitio-proto-invite";
const SPLIT_KEY = "ambitio-proto-split-2";
const PROGRESS_KEY = "ambitio-proto-progress";
const PHONEBG_KEY = "ambitio-proto-phonebg-2";
const APP_KEY = "ambitio-proto-app";
const POP_KEY = "ambitio-proto-pop";
const SCARD_KEY = "ambitio-proto-scard-2";   // -2: Row became the default
// v191: a new key, so a browser that saw Stack before opens on Strategy, the new pick.
const ATOP_KEY = "ambitio-proto-atop-191";
const SHEAD_KEY = "ambitio-proto-shead-2";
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
  ["glow", "Foot glow", "The team's pick. A warm glow at the foot, behind the buttons. It breathes, and swells and shifts on every step."],
  ["sides", "Side glow", "A soft curve of light down each edge, red on the left, yellow on the right. It breathes, and swells on every step."],
];
// A pop-up once a visit, apart from the page: the free call (the page's goal) or the app.
const POPS = [
  ["call", "Free call", "Messages about the call over a phone, then Book a free call, as a sheet. Phones only: a computer shows no pop-up."],
  ["app", "App", "A store card, students like you drifting behind the app’s icon, both stores. Phones only: a computer shows no pop-up."],
];
// Success stories on the phone Home: how each student's card looks.
const SCARDS = [
  ["compact", "Compact", "A small card: the photo with the university's crest on its corner, the name, the university."],
  ["row", "Row", "The team's pick. A wider card: the photo beside the name and program, the crest at the end."],
  ["logo", "Logo", "The photo beside the name and program, the university's logo under a hairline."],
  ["faces", "Faces", "No card: a round photo with the crest, the name and the university under it."],
];
// When the pop-up shows.
const APPS = [
  ["landing", "On landing", "Shows a moment after Home opens."],
  ["scroll", "After a scroll", "Waits until the student has scrolled past the ask. Gentler; worth testing."],
  ["off", "Off", "No pop-up."],
];
const ANSWERS = [
  ["grid", "Two columns", "The team's pick. Two answers to a row, words centred; a step whose answers are too long for half the width goes one to a row."],
  ["list", "List", "Every answer a full-width row, one under another, ticked when chosen."],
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
// The computer signup's right half.
const PANELS = [
  ["final", "Atlas final", "Our pick. The Atlas map as the design team built it (real map tiles: light roads and state lines show as it comes closer), with the numbers told the way Atlas top says."],
  ["atlas", "Atlas", "Our first Atlas: the countries and universities, the top destinations, and a drawn map under them."],
  ["stories", "Student stories", "The earlier map: one student at a time, the map flying between their cities."],
];
// The computer signup's right half (Atlas final): how the numbers over the map are told.
const ATOPS = [
  ["strategy", "Strategy", "Our pick. The design team's sign-in panel: 7x better outcomes with the right strategy at the top, the map under it, and the places as tabs at its foot (USA, UK, Germany, Australia, Canada). The map flies to each in turn; a click on a tab picks it."],
  ["original", "Original", "The first Atlas after the website's, as built: 19 countries, 163 universities and the top destinations on top, the map below. The one to compare the others with."],
  ["statement", "Statement", "The first Atlas's numbers as a sentence: our students got offers from 163 universities in 19 countries. At the map's foot, India to the place, a ring filling round its badge, and the place's figures."],
  ["deck", "Deck", "A pile of cards at the map's foot, the next two showing behind. Each flight swipes the card on show away to the left and it goes to the back."],
  ["rolodex", "Rolodex", "The same pile, each card a sentence led by the students: 59 students got offers in the United States. Each card flips down to show the next."],
  ["fan", "Fan", "Three tiles fanned out at the foot, the place on show in front. The one on the left goes round behind and comes back on the right."],
  ["spotlight", "Spotlight", "A row of cards across the panel, the place on show large in the middle, the rest either side, going round without end."],
  ["belt", "Belt", "Small cards in a row from the left, the place on show first and lifted, a line over them. The row moves along one card each flight."],
  ["wheel", "Wheel", "The places on a turning drum at the foot, the one on show in a white band, its figures beside it."],
  ["bento", "Bento", "The place as tiles: its name in a wide white one, its students, universities and cities each in their own."],
  ["dial", "Dial", "The map on top; under it the first Atlas's numbers on the left and, on the right, a drum of the places turning behind one card, its figures rolling."],
  ["stack", "Stack", "The map on top; under it the first Atlas's numbers on the left and, on the right, a pile of cards, the front one lifted away to the back."],
  ["reel", "Reel", "The map on top; under it the first Atlas's numbers on the left and, on the right, Stack's cards on a wheel, the ones before and after leaning away."],
  ["board", "Board", "The map on top; under it the first Atlas's numbers on the left and, on the right, the first Atlas's rows rolling up, the top one a card."],
];
// The split tops' (Dial, Stack, Reel, Board) heading on the left, over 19 countries.
const SHEADS = [
  ["two", "Two lines", "The first Atlas's title, Where our students got offers, on two lines over 19. In Stack it reaches the foot of the cards behind, with 19 at 104. In Dial, Reel and Board, as before."],
  ["across", "Offers across", "One line, then a bigger 19: Offers across 19 countries, 163 universities. The title's capitals meet the card's top and 19's baseline its foot. For Dial, Stack, Reel and Board."],
  ["ours", "Our students", "One line in the first Atlas's own words, then a bigger 19: Our students got offers in 19 countries. For Dial, Stack, Reel and Board."],
];
const LOGOS = [
  ["both", "Card and map", "The logo sits in the story card, and in a pop-up with a small arrow above the city."],
  ["map", "Map only", "The logos leave the cards; the pop-up above the city is the only place they show."],
];
// What the team can lock once it has decided: [key, name, options, page, address param]. Locks are
// kept in this browser (localStorage), so they last between visits and across tabs. A locked choice
// is the one every page shows; only inside the side-by-side frames (Phone screens) does the
// address still win, so each frame keeps its own option.
const DECIDE = [
  ["layout", "Signup layout", LAYOUTS, "signup", "layout"],
  ["buttons", "Back and Next", BUTTONS, "signup", "buttons"],
  ["answers", "Answers", ANSWERS, "signup", "answers"],
  ["phonebg", "Phone background", PHONEBGS, "signup", "bg"],
  ["progress", "Progress bar", PROGRESSES, "signup", "progress"],
  ["invite", "“Got in” screen", INVITES, "signup", "got"],
  ["split", "Split", SPLITS, "signup", "split"],
  ["panel", "Right panel", PANELS, "signup", "panel"],
  ["atop", "Atlas top", ATOPS, "signup", "top"],
  ["shead", "Split heading", SHEADS, "signup", "head"],
  ["logos", "University logos", LOGOS, "signup", "logos"],
  ["pop", "Pop-up", POPS, "dash", "pop"],
  ["scard", "Success stories card", SCARDS, "dash", "scard"],
  ["app", "Pop-up shows", APPS, "dash", "app"],
];
const LOCKS_KEY = "ambitio-proto-locks";
const isTop = window.self === window.top;
let locks = (() => { try { const o = JSON.parse(localStorage.getItem(LOCKS_KEY)); return o && typeof o === "object" ? o : {}; } catch { return {}; } })();
// 18 Dec: the team picked the foot glow and two columns. A lock still holding the old pick goes.
if (locks.phonebg === "sides" || locks.answers === "list") {
  if (locks.phonebg === "sides") delete locks.phonebg;
  if (locks.answers === "list") delete locks.answers;
  try { localStorage.setItem(LOCKS_KEY, JSON.stringify(locks)); } catch {}
}
// 18 Dec: the right panel is now Atlas final. A lock on an older panel goes.
// v191: Strategy is the new pick for the Atlas top, so an older lock on it gives way.
if (locks.atop && locks.atop !== "strategy") { delete locks.atop; try { localStorage.setItem(LOCKS_KEY, JSON.stringify(locks)); } catch {} }
if (locks.panel && locks.panel !== "final") { delete locks.panel; try { localStorage.setItem(LOCKS_KEY, JSON.stringify(locks)); } catch {} }
// Forget a lock on an option that no longer exists.
Object.keys(locks).forEach((k) => { const d = DECIDE.find(([key]) => key === k); if (!d || !d[2].some(([id]) => id === locks[k])) delete locks[k]; });
const saveLocks = () => { try { localStorage.setItem(LOCKS_KEY, JSON.stringify(locks)); } catch {} };
const decided = () => DECIDE.filter(([k]) => locks[k]);

// Edge cases the team can try on the signup, and how to reach each one.
const TRIES = [
  ["Wrong code", "any code but 123456"],
  ["Right code", "123456"],
  ["Too many tries", "three wrong codes in a row"],
  ["Phone error", "a number starting with 1 to 5"],
  ["Other country", "the +91 button, then search “44” or “Japan”"],
  ["Country menu", "type in the country search; Enter picks the first"],
  ["Five countries", "pick five, then a sixth: the count turns red and shakes (nothing greys out)"],
  ["Next too soon", "press Next before answering: the line under the question says what is missing"],
  ["Code too short", "press Verify with fewer than 6 digits"],
  ["Long list, phone", "Mobile, then Countries on a short phone: the answers scroll and fade above the buttons"],
  ["Schools by degree", "a PhD, MBA or Bachelor’s sample, then Got in or the dashboard: only schools that took Ambitio students for that degree, your countries first"],
  ["One to a row", "Mobile on a 360 phone, then Field: answers too long for half the width go one to a row"],
  ["No match", "search for “Atlantis”"],
  ["Email taken", "taken@example.com"],
  ["Email typo", "you@gmial.com"],
  ["Name error", "digits or symbols"],
  ["Offline", "turn off the internet, then press Next"],
  ["Menu open", "on a computer, open a country or field menu: the rest fades back"],
  ["Atlas", "on a computer: it walks through the destinations, the front card lifting away to the back of the stack as each new one lands; hover holds it, a click on a card picks it; add ?atlas=nomap to the address (or go offline) to see it when the map cannot draw"],
  ["Decisions", "Lock beside a choice, then the Decisions tab: Copy summary, Clear all (tap twice)"],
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
  ["Phone Home", "Mobile: the store buttons open the stores; the students move on their own and swipe either way; View all says the success stories page comes next; Copy copies the dashboard’s address and turns into Copied (blocked copying says where to go); Book a free call at the foot"],
  ["Success stories card", "Prototype settings: Success stories card: Compact, Row, Logo or Faces; each moves and swipes the same"],
  ["Phone Home, no students", "Dashboard data: Empty or Error: the row and the drifting cards step aside; Loading shows the row’s placeholders"],
  ["Booking", "any Book button opens the sheet: pick a day and a time (Book stays off until you do), Book, then Done, Change the time or Cancel the call; on a phone, swipe it down from the top; add ?book=taken to see a time taken first, ?clock=20:50 to set the time of day"],
  ["No times today", "Dashboard data: Empty, then Book (or Slots on Home)"],
  ["Times fail", "Dashboard data: Error, then Book, then Try again"],
  ["Students row", "touch it to stop it, swipe it, let go and it carries on; reduce motion: it moves only by hand; Loading shows it still"],
  ["Pop-up", "phones only: Free call or App; pick one (or On landing, After a scroll) to see it again"],
  ["Still hero", "turn on reduce motion: everything arrives with a fade and stays still"],
  ["Decisions", "Lock beside a choice, then the Decisions tab: Copy summary, Clear all (tap twice)"],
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
  bachelors: { phone: "9876543210", name: "Isha", email: "isha@example.com", degree: "Bachelor’s", countries: ["gb", "us", "ca"], field: "Economics", intake: "Fall 2027" },
};

const params = new URLSearchParams(location.search);
const store = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} };
const read = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const setParam = (k, v) => { const u = new URL(location.href); u.searchParams.set(k, v); history.replaceState(history.state, "", u); };
// The address first, then the last one picked; a lock beats both (but not the address in a frame).
// When the address says otherwise, it is brought in step, so the page and its phone frame agree.
const pick = (list, key, param, fallback, lk) => {
  const held = lk ? locks[lk] : null;
  let v = (isTop && held) || params.get(param) || held || read(key);
  if (!list.some(([id]) => id === v)) v = fallback;
  store(key, v);
  if (isTop && held && params.has(param) && params.get(param) !== v) setParam(param, v);
  return v;
};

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
  layout: pick(LAYOUTS, LAYOUT_KEY, "layout", "anchored", "layout"),
  buttons: pick(BUTTONS, BUTTONS_KEY, "buttons", "row", "buttons"),
  answers: pick(ANSWERS, ANSWERS_KEY, "answers", "grid", "answers"),
  invite: pick(INVITES, INVITE_KEY, "got", "stack", "invite"),
  logos: pick(LOGOS, LOGOS_KEY, "logos", "both", "logos"),
  split: pick(SPLITS, SPLIT_KEY, "split", "half", "split"),
  panel: pick(PANELS, PANEL_KEY, "panel", "final", "panel"),
  progress: pick(PROGRESSES, PROGRESS_KEY, "progress", "questions", "progress"),
  phonebg: pick(PHONEBGS, PHONEBG_KEY, "bg", "glow", "phonebg"),
  app: pick(APPS, APP_KEY, "app", "landing", "app"),
  pop: pick(POPS, POP_KEY, "pop", "call", "pop"),
  scard: pick(SCARDS, SCARD_KEY, "scard", "row", "scard"),
  atop: pick(ATOPS, ATOP_KEY, "top", "strategy", "atop"),
  shead: pick(SHEADS, SHEAD_KEY, "head", "two", "shead"),
};
if (flowPage) Object.assign(document.body.dataset, { layout: state.layout, buttons: state.buttons, answers: state.answers, invite: state.invite, split: state.split, panel: state.panel, atop: state.atop, shead: state.shead, progressMode: state.progress, phonebg: state.phonebg });
const setLogos = (v) => document.body.classList.toggle("logos-map", !!panel && v === "map");
setLogos(state.logos);

// ---------- Where we are ----------
const onDash = /flow-dashboard\.html$/.test(location.pathname);
const live = onDash && params.get("view") === "live";
const here = () => (onDash ? (params.get("next") === "profile" ? "dash-profile" : "dash") : location.hash.slice(1) || "phone");
// Links between the two pages carry the build (v=), so a browser never shows a page it saved
// before the last update (GitHub Pages lets it keep one for 10 minutes).
const hrefFor = (id) =>
  id === "dash" ? `flow-dashboard.html?v=194${live ? "&view=live" : ""}` : id === "dash-profile" ? "flow-dashboard.html?next=profile&v=194" : `flow.html?v=194#${id}`;
// (The flow keeps its answers in memory, so after filling them in it needs a reload.)
const go = (id, filled) => {
  const inFlow = !id.startsWith("dash");
  if (flowPage && inFlow) { location.hash = id; if (filled) location.reload(); }
  else location.href = hrefFor(id);
};
// Jumping to a question shows it as a new person sees it: nothing picked. That answer and the
// ones after it are cleared (earlier answers stay, so the email still greets by name). Got in and
// the dashboard fill their own gaps with a sample, so jumping there writes nothing in. The flow's
// own Back still shows what the person chose. Sample answers, below, fill every step on purpose.
const QUESTIONS = [["phone", "phone"], ["otp", ""], ["name", "name"], ["email", "email"], ["degree", "degree"], ["countries", "countries"], ["field", "field"], ["intake", "intake"]];
const fresh = (id) => {
  const at = QUESTIONS.findIndex(([s]) => s === id);
  if (at < 0) return false;
  let now = {};
  try { now = JSON.parse(read(FLOW_KEY)) || {}; } catch {}
  const drop = QUESTIONS.slice(at).map(([, k]) => k).filter((k) => k && k in now);
  if (!drop.length) return false;
  drop.forEach((k) => delete now[k]);
  store(FLOW_KEY, JSON.stringify(now));
  return true;
};

// ---------- PC or Mobile, one page or two, without the browser's tools ----------
// View as, in the settings panel, picks the screen's shape. PC: the page at this window's own size.
// Mobile: the same page again in an iPhone 16 frame (the same address, so the same step and
// settings), with the page itself set aside. The panel
// stays outside the frames and its choices reach the pages inside. Phone size: Real size draws a
// phone at its true size in points, as Figma does at 100% (scroll to reach the foot on a short
// window); Fit window draws it smaller so the whole phone shows.
const DEVICE_KEY = "ambitio-proto-device";
const DEVICES = [
  ["computer", "PC", "The page at this window’s own size."],
  ["iphone16", "Mobile", "The page on an iPhone 16 screen, 393 × 852."],
];
const ZOOM_KEY = "ambitio-proto-zoom";
const ZOOMS = [
  ["real", "Real size", "The phone at its true size, as Figma shows it at 100%. On a short window, scroll to reach the foot."],
  ["fit", "Fit window", "The whole phone in the window, drawn smaller when the window is short."],
];
const COMPARE_KEY = "ambitio-proto-compare";
const COMPARES = [
  ["off", "One page", "This dashboard on its own."],
  ["on", "Side by side", "The live dashboard on the left, ours on the right, in the shape picked above."],
];
const device = isTop ? pick(DEVICES, DEVICE_KEY, "device", "computer") : "computer";
let zoom = isTop ? pick(ZOOMS, ZOOM_KEY, "zoom", "real") : "real";
// Side by side (live and ours) was taken out: always one page. Its old saved choice is cleared.
const compare = "off";
store(COMPARE_KEY, "off");
const cmp = compare === "on";
const PHONE = { name: "iPhone 16", w: 393, h: 852, top: 54, r: 55 };
const PC_W = 1280;   // a laptop's width, drawn to fit half the window
let frames = [];
let refit = () => {};
let onFrameMove = () => {};
const winOf = (f) => { try { return f?.contentWindow?.document ? f.contentWindow : null; } catch { return null; } };
// A panel choice: tell this page, and the pages in the frames.
const emit = (name, detail) => {
  window.dispatchEvent(new CustomEvent(name, { detail }));
  frames.forEach((f) => { const w = winOf(f); if (w) w.dispatchEvent(new w.CustomEvent(name, { detail })); });
};
const MIRROR = ["layout", "buttons", "answers", "invite", "split", "progressMode", "phonebg"];
const mirror = () => frames.forEach((f) => {
  const b = winOf(f)?.document.body;
  if (!b) return;
  MIRROR.forEach((k) => { if (k in document.body.dataset) b.dataset[k] = document.body.dataset[k]; });
  b.classList.toggle("logos-map", document.body.classList.contains("logos-map"));
});
const STATUS = `<svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>`
  + `<svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 2.6c2.3 0 4.4.9 6 2.4l1.1-1.2A10.3 10.3 0 0 0 8 1C5.3 1 2.8 2 .9 3.8L2 5c1.6-1.5 3.7-2.4 6-2.4zm0 3.3c1.4 0 2.6.5 3.6 1.4l1.1-1.2A6.9 6.9 0 0 0 8 4.3c-1.8 0-3.5.7-4.7 1.8l1.1 1.2c1-.9 2.2-1.4 3.6-1.4zm0 3.3c.5 0 1 .2 1.3.5L8 11.2 6.7 9.7c.3-.3.8-.5 1.3-.5z"/></svg>`
  + `<svg viewBox="0 0 27 13" width="27" height="13"><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity="0.4"/><rect x="2" y="2" width="20" height="9" rx="2.5"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" opacity="0.4"/></svg>`;
const phoneHTML = (title) => `
  <div class="pdev__fit">
    <div class="pdev__phone">
      <div class="pdev__screen">
        <div class="pdev__status" aria-hidden="true"><span class="pdev__time">9:41</span><i class="pdev__island"></i><span class="pdev__icons">${STATUS}</span></div>
        <iframe class="pdev__frame" title="${title}"></iframe>
        <div class="pdev__home" aria-hidden="true"><i></i></div>
      </div>
    </div>
  </div>`;
const winHTML = (title) => `
  <div class="pdev__win">
    <div class="pdev__bar" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="pdev__view"><iframe class="pdev__frame" title="${title}"></iframe></div>
  </div>`;
function stage() {
  const phone = device !== "computer";
  document.documentElement.classList.add("pdev-on");
  const el = document.createElement("div");
  el.className = `pdev${cmp ? " pdev--cmp" : ""}${phone ? "" : " pdev--pc"}`;
  el.style.cssText = `--w:${PHONE.w}px;--h:${PHONE.h}px;--top:${PHONE.top}px;--r:${PHONE.r}px;--fw:${PC_W}px`;
  // Side by side: the same address for both, one with the live view and one without.
  const base = new URL(location.href);
  ["device", "compare", "zoom"].forEach((k) => base.searchParams.delete(k));
  const at = (view) => { const u = new URL(base); if (view) u.searchParams.set("view", view); else u.searchParams.delete("view"); return u.href; };
  const panes = cmp ? [["Live today", at("live")], ["Ours", at("")]] : [[PHONE.name, location.href]];
  const size = phone ? `${PHONE.w} × ${PHONE.h}` : `${PC_W} wide`;
  el.innerHTML = `<div class="pdev__row">${panes.map(([name]) => `
    <figure class="pdev__pane">
      ${phone ? phoneHTML(cmp ? `${name}, on an ${PHONE.name}` : `This page on an ${PHONE.name}`) : winHTML(`${name}, on a computer`)}
      <figcaption class="pdev__cap">${name}<span>${size}</span></figcaption>
    </figure>`).join("")}</div>`;
  document.body.append(el);
  frames = [...el.querySelectorAll("iframe")];
  const fit = () => {
    const n = panes.length, gap = 40, band = cmp ? 72 : 0;
    const each = (innerWidth - 48 - gap * (n - 1)) / n;
    el.classList.toggle("pdev--real", phone && zoom === "real");
    if (phone) {
      const tall = zoom === "fit" ? (innerHeight - 104 - band) / (PHONE.h + 24) : 1;
      el.style.setProperty("--k", Math.min(1, each / (PHONE.w + 24), tall).toFixed(4));
    } else {
      // The window fills the height left under the band, its caption and its bar.
      const k = each / PC_W, viewH = Math.max(240, innerHeight - band - 24 - 36 - 32);
      el.style.setProperty("--k", k.toFixed(4));
      el.style.setProperty("--pw", `${Math.floor(each)}px`);
      el.style.setProperty("--vh", `${Math.floor(viewH)}px`);
      el.style.setProperty("--fh", `${Math.ceil(viewH / k)}px`);
    }
  };
  refit = fit;
  fit();
  addEventListener("resize", fit);
  if (cmp) { panes.forEach(([, href], i) => { frames[i].src = href; }); return; }
  const frame = frames[0];
  frame.addEventListener("load", () => {
    const w = winOf(frame);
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
  addEventListener("hashchange", () => { const w = winOf(frame); if (w && w.location.hash !== location.hash) w.location.hash = location.hash; });
  frame.src = location.href;
}
if (device !== "computer" || cmp) stage();
// Switch the shape, or one page and two: the page loads again in the new set-up.
const reloadWith = (key, storeKey, value, off) => {
  store(storeKey, value);
  const u = new URL(location.href);
  if (value === off) u.searchParams.delete(key); else u.searchParams.set(key, value);
  // The same address with a #step only jumps, so load it again by hand.
  if (u.href === location.href) location.reload(); else location.replace(u);
};

if (isTop) build();

function build() {
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    sliders: icon('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    prev: icon('<path d="M15 6l-6 6 6 6"/>'),
    next: icon('<path d="M9 6l6 6-6 6"/>'),
    out: icon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    computer: icon('<rect x="2.5" y="3.5" width="19" height="13" rx="2.5"/><path d="M8 20.5h8M12 16.5v4"/>'),
    iphone16: icon('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18h3"/>'),
    split: icon('<rect x="2.5" y="4.5" width="8" height="15" rx="2"/><rect x="13.5" y="4.5" width="8" height="15" rx="2"/>'),
    lock: icon('<rect x="4.5" y="10.5" width="15" height="10.5" rx="3"/><path d="M8 10.5v-3a4 4 0 0 1 7.7-1.5"/>'),
    locked: icon('<path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/><rect x="4.5" y="10.5" width="15" height="10.5" rx="3" fill="currentColor"/>'),
  };
  const TAB_KEY = "ambitio-proto-tab";
  const lockBtn = (key, label) => `<button type="button" class="pset__lock" data-lock="${key}" aria-pressed="${!!locks[key]}" aria-label="Lock ${label}">${locks[key] ? I.locked : I.lock}<span>${locks[key] ? "Locked" : "Lock"}</span></button>`;
  // A labelled group of choices, with a line under it saying what the chosen one does.
  // A choice the team can decide on carries a lock beside its name; locked, the others can't be picked.
  const seg = (key, label, list, now, cls = "", cols = list.length > 4 ? 3 : list.length) => {
    const lockable = DECIDE.some(([k]) => k === key), held = lockable && !!locks[key];
    const name = `<h3 class="pset__label" id="pset-${key}">${label}</h3>`;
    return `
    <section class="pset__sec ${cls}">
      ${lockable ? `<div class="pset__row">${name}${lockBtn(key, label)}</div>` : name}
      <div class="pset__seg" role="radiogroup" aria-labelledby="pset-${key}" style="--n:${cols}">
        ${list.map(([id, name]) => `<button type="button" role="radio" aria-checked="${id === now}" data-${key}="${id}"${held ? " disabled" : ""}>${name}</button>`).join("")}
      </div>
      <p class="pset__tip" data-tip="${key}">${(list.find(([id]) => id === now) || list[0])[2]}</p>
    </section>`;
  };
  // Decisions: this page's choices first, each locked one with its pick, the rest open.
  const GROUPS = onDash ? [["dash", "Dashboard"], ["signup", "Signup"]] : [["signup", "Signup"], ["dash", "Dashboard"]];
  const listHTML = () => GROUPS.map(([g, gname]) => `
    <h3 class="pset__group">${gname}</h3>
    <ul class="pset__list">${DECIDE.filter((d) => d[3] === g).map(([k, label, list]) => {
      const v = list.find(([id]) => id === locks[k]);
      return `<li${v ? "" : ' class="is-open"'}><span>${label}</span><b>${v ? v[1] : "Open"}</b>${v ? `<button type="button" class="pset__icon" data-unlock="${k}" aria-label="Unlock ${label}" title="Unlock">${I.locked}</button>` : `<i class="pset__icon" aria-hidden="true"></i>`}</li>`;
    }).join("")}</ul>`).join("");
  const tab = read(TAB_KEY) === "decide" ? "decide" : "set";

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
      <div class="pset__tabs" role="tablist" aria-label="Prototype settings">
        <button type="button" role="tab" id="pset-tab-set" aria-controls="pset-set" aria-selected="${tab === "set"}" data-tab="set">Settings</button>
        <button type="button" role="tab" id="pset-tab-decide" aria-controls="pset-decide" aria-selected="${tab === "decide"}" data-tab="decide">Decisions <em data-count></em></button>
      </div>
      <div class="pset__body" id="pset-decide" role="tabpanel" aria-labelledby="pset-tab-decide" data-pane="decide"${tab === "decide" ? "" : " hidden"}>
        <div class="pset__score"><b data-score></b><small>Saved in this browser</small></div>
        <div class="pset__meter" aria-hidden="true"><i data-meter></i></div>
        <div data-decide-list></div>
        <div class="pset__acts">
          <button type="button" class="pset__chip pset__chip--dark" data-act="copy">Copy summary</button>
          <button type="button" class="pset__chip pset__chip--warn" data-act="clear">Clear all</button>
        </div>
        <p class="pset__tip">Lock a choice in Settings once the team agrees on it. Copy summary gives this list, with a link to each page set to these picks.</p>
      </div>
      <div class="pset__body" id="pset-set" role="tabpanel" aria-labelledby="pset-tab-set" data-pane="set"${tab === "set" ? "" : " hidden"}>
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
        ${flowPage ? seg("panel", "Right panel", PANELS, state.panel, "pset__sec--map") : ""}
        ${flowPage ? seg("atop", "Atlas top", ATOPS, state.atop, "pset__sec--map pset__sec--atop") : ""}
        ${flowPage ? seg("shead", "Split heading", SHEADS, state.shead, "pset__sec--map") : ""}
        ${flowPage ? seg("layout", "Signup layout", LAYOUTS, state.layout) : ""}
        ${flowPage ? seg("buttons", "Back and Next", BUTTONS, state.buttons) : ""}
        ${flowPage ? seg("answers", "Answers", ANSWERS, state.answers) : ""}
        ${flowPage ? seg("phonebg", "Phone background", PHONEBGS, state.phonebg) : ""}
        ${flowPage ? seg("progress", "Progress bar", PROGRESSES, state.progress) : ""}
        ${flowPage ? seg("invite", "“Got in” screen", INVITES, state.invite) : ""}
        ${panel && state.panel === "stories" ? seg("logos", "University logos", LOGOS, state.logos, "pset__sec--map") : ""}
        ${onDash && !cmp ? seg("view", "Dashboard", VIEWS, live ? "live" : "ours") : ""}
        ${onDash && (!live || cmp) ? seg("pop", "Pop-up", POPS, state.pop) : ""}
        ${onDash && (!live || cmp) ? seg("scard", "Success stories card", SCARDS, state.scard) : ""}
        ${onDash && (!live || cmp) ? seg("app", "Pop-up shows", APPS, state.app) : ""}
        ${onDash && (!live || cmp) ? seg("data", "Dashboard data", DATA, DATA.some(([id]) => id === params.get("data")) ? params.get("data") : "ready") : ""}
        <section class="pset__sec">
          <h3 class="pset__label">Sample answers</h3>
          <div class="pset__steps">
            <button type="button" class="pset__chip" data-sample="masters">Master’s</button>
            <button type="button" class="pset__chip" data-sample="phd">PhD</button>
            <button type="button" class="pset__chip" data-sample="mba">MBA</button>
            <button type="button" class="pset__chip" data-sample="bachelors">Bachelor’s</button>
            <button type="button" class="pset__chip" data-sample="clear">Clear answers</button>
          </div>
          <p class="pset__tip">Fills the signup, so every screen has content.</p>
        </section>
        ${flowPage || (onDash && (!live || cmp)) ? `<section class="pset__sec">
          <h3 class="pset__label">States to try</h3>
          <dl class="pset__tries">${(onDash ? DASH_TRIES : TRIES).map(([what, how]) => `<div><dt>${what}</dt><dd>${how}</dd></div>`).join("")}</dl>
        </section>` : ""}
        <a class="pset__all" href="phones.html">Phone screens, side by side ${I.out}</a>
        <a class="pset__all" href="index.html">All signup variants ${I.out}</a>
      </div>
    </div>
    <button type="button" class="pset__fab" aria-expanded="false" aria-controls="pset-panel" aria-label="Prototype settings" title="Prototype settings">${I.sliders}</button>`;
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

  // ---------- Locks and the Decisions tab ----------
  const showTab = (t) => {
    root.querySelectorAll("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.tab === t)));
    root.querySelectorAll("[data-pane]").forEach((x) => { x.hidden = x.dataset.pane !== t; });
    store(TAB_KEY, t);
  };
  const refreshLocks = () => {
    const n = decided().length, all = DECIDE.length;
    root.querySelector("[data-score]").innerHTML = `${n}<span> of ${all} locked</span>`;
    root.querySelector("[data-meter]").style.setProperty("--p", (n / all).toFixed(3));
    root.querySelector("[data-decide-list]").innerHTML = listHTML();
    root.querySelector("[data-count]").textContent = `${n}/${all}`;
    root.querySelector('[data-act="clear"]').disabled = n === 0;
    DECIDE.forEach(([k]) => {
      const btn = root.querySelector(`[data-lock="${k}"]`);
      if (!btn) return;
      const held = !!locks[k];
      btn.setAttribute("aria-pressed", String(held));
      btn.innerHTML = `${held ? I.locked : I.lock}<span>${held ? "Locked" : "Lock"}</span>`;
      root.querySelectorAll(`.pset__seg [data-${k}]`).forEach((x) => { x.disabled = held; });
    });
  };
  refreshLocks();
  // The summary: every choice, then a link to each page set to the locked picks.
  const summary = () => {
    const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const lines = [`Ambitio onboarding prototype: decisions, ${date}`, `${decided().length} of ${DECIDE.length} locked`];
    GROUPS.forEach(([g, gname]) => {
      const u = new URL(g === "dash" ? "flow-dashboard.html" : "flow.html", location.href);
      u.search = ""; u.hash = "";
      lines.push("", gname);
      DECIDE.filter((d) => d[3] === g).forEach(([k, label, list, , p]) => {
        const v = list.find(([id]) => id === locks[k]);
        lines.push(`${label}: ${v ? v[1] : "open"}`);
        if (v) u.searchParams.set(p, v[0]);
      });
      if (u.search) lines.push(`See it: ${u.href}`);
    });
    return lines.join("\n");
  };
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    root.append(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    ta.remove();
    return ok;
  };
  let actT = null;
  const say = (b, words, label) => { clearTimeout(actT); b.textContent = words; actT = setTimeout(() => { b.textContent = label; delete b.dataset.armed; }, words.endsWith("again") ? 3000 : 1600); };
  pop.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.tab) showTab(d.tab);
    else if (d.lock) {
      const k = d.lock;
      if (locks[k]) delete locks[k];
      else { const on = root.querySelector(`.pset__seg [data-${k}][aria-checked="true"]`); if (on) locks[k] = on.dataset[k]; }
      saveLocks(); refreshLocks();
    } else if (d.unlock) {
      delete locks[d.unlock]; saveLocks(); refreshLocks();
      root.querySelector('[data-act="copy"]').focus({ preventScroll: true });
    } else if (d.act === "copy") {
      say(b, (await copy(summary())) ? "Copied" : "Couldn’t copy", "Copy summary");
    } else if (d.act === "clear") {
      // Two taps, so the list isn't lost by a slip.
      if (d.armed) { locks = {}; saveLocks(); clearTimeout(actT); b.textContent = "Clear all"; delete d.armed; refreshLocks(); }
      else { d.armed = "1"; say(b, "Clear all? Tap again", "Clear all"); }
    }
  });

  // Mark the chosen option and say what it does.
  const LISTS = { device: DEVICES, zoom: ZOOMS, compare: COMPARES, layout: LAYOUTS, buttons: BUTTONS, answers: ANSWERS, invite: INVITES, map: MAPS, logos: LOGOS, view: VIEWS, data: DATA, split: SPLITS, panel: PANELS, progress: PROGRESSES, phonebg: PHONEBGS, app: APPS, pop: POPS, scard: SCARDS, atop: ATOPS, shead: SHEADS };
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
      if (d.device !== device) reloadWith("device", DEVICE_KEY, d.device, "computer");
      return;
    } else if (d.compare) {
      if (d.compare !== compare) reloadWith("compare", COMPARE_KEY, d.compare, "off");
      return;
    } else if (d.zoom) {
      zoom = d.zoom; store(ZOOM_KEY, zoom); choose("zoom", b); refit();
    } else if (d.move) {
      const i = STEPS.findIndex(([s]) => s === here()) + Number(d.move);
      if (STEPS[i]) go(STEPS[i][0], fresh(STEPS[i][0]));
    } else if (d.step) {
      open(false); go(d.step, fresh(d.step));
    } else if (d.split) {
      // The map listens for its own size, so it redraws as the halves change.
      choose("split", b); store(SPLIT_KEY, d.split); document.body.dataset.split = d.split; setParam("split", d.split);
    } else if (d.panel) {
      choose("panel", b); store(PANEL_KEY, d.panel); document.body.dataset.panel = d.panel; setParam("panel", d.panel);
    } else if (d.atop) {
      // The panel swaps its top in place (and shows the Atlas, if another panel was up).
      choose("atop", b); store(ATOP_KEY, d.atop); document.body.dataset.atop = d.atop; setParam("top", d.atop);
      if (document.body.dataset.panel !== "final") { const f = root.querySelector('[data-panel="final"]'); if (f) { choose("panel", f); store(PANEL_KEY, "final"); document.body.dataset.panel = "final"; setParam("panel", "final"); } }
      emit("proto:atop", d.atop);
    } else if (d.shead) {
      // Only the words and sizes change, so the panel keeps its place.
      choose("shead", b); store(SHEAD_KEY, d.shead); document.body.dataset.shead = d.shead; setParam("head", d.shead);
    } else if (d.progress) {
      choose("progress", b); store(PROGRESS_KEY, d.progress); document.body.dataset.progressMode = d.progress; setParam("progress", d.progress);
      emit("proto:progress");
    } else if (d.layout) {
      choose("layout", b); store(LAYOUT_KEY, d.layout); document.body.dataset.layout = d.layout; setParam("layout", d.layout);
    } else if (d.buttons) {
      choose("buttons", b); store(BUTTONS_KEY, d.buttons); document.body.dataset.buttons = d.buttons; setParam("buttons", d.buttons);
    } else if (d.phonebg) {
      choose("phonebg", b); store(PHONEBG_KEY, d.phonebg); document.body.dataset.phonebg = d.phonebg; setParam("bg", d.phonebg);
    } else if (d.app) {
      choose("app", b); store(APP_KEY, d.app); setParam("app", d.app);
      open(false);
      emit("proto:app", d.app);
    } else if (d.scard) {
      choose("scard", b); store(SCARD_KEY, d.scard); setParam("scard", d.scard);
      emit("proto:scard", d.scard);
    } else if (d.pop) {
      choose("pop", b); store(POP_KEY, d.pop); setParam("pop", d.pop);
      open(false);
      emit("proto:pop", d.pop);
    } else if (d.answers) {
      choose("answers", b); store(ANSWERS_KEY, d.answers); document.body.dataset.answers = d.answers; setParam("answers", d.answers);
      emit("proto:answers");
    } else if (d.invite) {
      choose("invite", b); store(INVITE_KEY, d.invite); document.body.dataset.invite = d.invite; setParam("got", d.invite);
      // Show the screen the choice is about.
      if (here() !== "invite") go("invite", false);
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
