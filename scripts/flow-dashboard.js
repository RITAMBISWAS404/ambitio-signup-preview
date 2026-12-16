// A new student's first dashboard, the end of the signup flow (flow.html). Two views:
// - Ours (default): the live dashboard's structure (sidebar, a short banner, programs, supervisors
//   or success stories, the journey, a guidance card) on the Ambitio design system, carried on
//   from the signup answers. Nothing is made up about the student: fit and numbers stay locked
//   until the profile is complete; the success stories are real Ambitio students.
// - Live today (?view=live): what a new student sees in the live dashboard now, rebuilt from its
//   code (its own sizes, flat buttons and Title Case), with sample content, for comparison.
// Reads the answers saved by the flow; opened directly, it uses sample answers.

const KEY = "ambitio-flow";
const SAMPLE = { name: "Aarav", degree: "Master’s", countries: ["us", "gb", "de"], field: "Computer Science", intake: "Fall 2027" };
const load = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch { return null; } };
// Only answers actually given count; anything left blank falls back to the sample.
const given = Object.fromEntries(Object.entries(load() || {}).filter(([, v]) => (Array.isArray(v) ? v.length : String(v ?? "").trim())));
const a = { ...SAMPLE, ...given };
const params = new URLSearchParams(location.search);
const LIVE = params.get("view") === "live";
const focus = !LIVE && params.get("next") === "profile";
document.body.classList.toggle("is-live", LIVE);

const isPhD = a.degree === "PhD";
const first = (a.name || "there").trim().split(/\s+/)[0];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---------- Icons, drawn in Iconsax's Linear style (1.5 lines on a 24 grid) ----------
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  home: svg('<path d="M9.02 2.84L3.63 7.04C2.73 7.74 2 9.23 2 10.36v7.41C2 20.09 3.89 22 6.21 22h11.58C20.11 22 22 20.09 22 17.78V10.5c0-1.21-.81-2.76-1.8-3.45l-6.18-4.33c-1.4-.98-3.65-.93-5 .12z"/><path d="M12 17.99v-3"/>'),
  ai: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
  course: svg('<path d="M22 16.74V4.67c0-1.2-.98-2.09-2.17-1.99h-.06c-2.1.18-5.29 1.25-7.07 2.37l-.17.11c-.29.18-.77.18-1.06 0l-.25-.15C9.44 3.9 6.26 2.84 4.16 2.67 2.97 2.57 2 3.47 2 4.66v12.08c0 .96.78 1.86 1.74 1.98l.29.04c2.17.29 5.52 1.39 7.44 2.44l.04.02c.27.15.7.15.96 0 1.92-1.06 5.28-2.17 7.46-2.46l.33-.04c.96-.12 1.74-1.02 1.74-1.98z"/><path d="M12 5.49v15"/>'),
  medal: svg('<circle cx="12" cy="9" r="6"/><path d="M7.5 13.5L6.5 21l5.5-2.5 5.5 2.5-1-7.5"/>'),
  list: svg('<path d="M11 19.5h10M11 12.5h10M11 5.5h10M3 5.5l1 1 3-3M3 12.5l1 1 3-3M3 19.5l1 1 3-3"/>'),
  award: svg('<path d="M12 16v3M8 21h8M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4.5a1.5 1.5 0 000 3c1 0 1.8.5 2.5 1.5M17 6h2.5a1.5 1.5 0 010 3c-1 0-1.8.5-2.5 1.5"/>'),
  clip: svg('<path d="M8 4H7a3 3 0 00-3 3v11a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3h-1"/><path d="M9 3h6v3H9zM8 12h8M8 16h5"/>'),
  folder: svg('<path d="M22 11v6c0 4-1 5-5 5H7c-4 0-5-1-5-5V7c0-4 1-5 5-5h1.5c1.5 0 1.83.44 2.4 1.2l1.5 2c.38.5.6.8 1.6.8h3c4 0 5 1 5 5z"/>'),
  doc: svg('<path d="M21 7v10c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V7c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5z"/><path d="M14.5 4.5v2c0 1.1.9 2 2 2h2M8 13h4M8 17h8"/>'),
  money: svg('<path d="M17 20.5H7c-3 0-5-1.5-5-5v-7c0-3.5 2-5 5-5h10c3 0 5 1.5 5 5v7c0 3.5-2 5-5 5z"/><circle cx="12" cy="12" r="3"/><path d="M5.5 9.5v5M18.5 9.5v5"/>'),
  people: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2.2.6 3.5 2.6 3.5 6"/>'),
  search: svg('<circle cx="11" cy="11" r="8"/><path d="M22 22l-3-3"/>'),
  bell: svg('<path d="M12 6.44v3.33M12.02 2C8.34 2 5.36 4.98 5.36 8.66v2.1c0 .68-.28 1.7-.63 2.28l-1.27 2.12c-.78 1.31-.24 2.77 1.2 3.25 4.78 1.59 9.94 1.59 14.72 0 1.35-.45 1.93-2.03 1.2-3.25l-1.27-2.12c-.35-.58-.63-1.61-.63-2.28v-2.1C18.68 5 15.68 2 12.02 2z"/><path d="M15.33 18.82a3.34 3.34 0 01-3.33 3.33c-.91 0-1.75-.38-2.35-.98a3.4 3.4 0 01-.98-2.35"/>'),
  chevDown: svg('<path d="M6 9l6 6 6-6"/>'),
  chevron: svg('<path d="M9 6l6 6-6 6"/>'),
  arrow: svg('<path d="M4 12h16M14 6l6 6-6 6"/>'),
  cap: svg('<path d="M10.05 2.53L4.03 6.46c-1.93 1.26-1.93 4.08 0 5.34l6.02 3.93c1.08.71 2.86.71 3.94 0l5.99-3.93c1.92-1.26 1.92-4.07 0-5.33l-5.99-3.93c-1.08-.72-2.86-.72-3.94-.01z"/><path d="M5.63 13.08l-.01 4.69c0 1.27.98 2.63 2.18 3.03l3.19 1.06c.55.18 1.46.18 2.02 0l3.19-1.06c1.2-.4 2.18-1.76 2.18-3.03v-4.64M21.4 15V9"/>'),
  badge: svg('<path d="M10.75 2.45c.69-.59 1.82-.59 2.52 0l1.58 1.36c.3.26.86.47 1.26.47h1.7c1.06 0 1.93.87 1.93 1.93v1.7c0 .39.21.96.47 1.26l1.36 1.58c.59.69.59 1.82 0 2.52l-1.36 1.58c-.26.3-.47.86-.47 1.26v1.7c0 1.06-.87 1.93-1.93 1.93h-1.7c-.39 0-.96.21-1.26.47l-1.58 1.36c-.69.59-1.82.59-2.52 0l-1.58-1.36c-.3-.26-.86-.47-1.26-.47H6.18c-1.06 0-1.93-.87-1.93-1.93v-1.71c0-.39-.21-.95-.46-1.25l-1.35-1.59c-.58-.69-.58-1.81 0-2.5l1.35-1.59c.25-.3.46-.86.46-1.25V6.2c0-1.06.87-1.93 1.93-1.93h1.73c.39 0 .96-.21 1.26-.47z"/><path d="M8.38 12l2.41 2.42 4.83-4.84"/>'),
  lock: svg('<path d="M6 10V8c0-3.31 1-6 6-6s6 2.69 6 6v2"/><path d="M17 22H7c-4 0-5-1-5-5v-2c0-4 1-5 5-5h10c4 0 5 1 5 5v2c0 4-1 5-5 5z"/><path d="M12 15.5v2"/>'),
  tick: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  crown: svg('<path d="M3.5 8l4 3.5L12 5l4.5 6.5 4-3.5-1.8 10.5H5.3z"/><path d="M6 21h12"/>'),
  note: svg('<path d="M8 2v3M16 2v3M7 13h8M7 17h5M16 3.5c3.33.18 5 1.45 5 6.15v6.18c0 4.12-1 6.18-6 6.18H9c-5 0-6-2.06-6-6.18V9.65c0-4.7 1.67-5.96 5-6.15z"/>'),
  profileTick: svg('<circle cx="10" cy="7" r="4"/><path d="M3 21c0-3.87 3.13-7 7-7 1.27 0 2.46.34 3.49.93M15.5 19.5l1.5 1.5 3.5-3.5"/>'),
  searchStatus: svg('<circle cx="11" cy="11" r="8"/><path d="M22 22l-3-3M8 11h6M8 8h3"/>'),
  taskSquare: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12.5 8.5H17M7 8.5l.8.8L10 7M12.5 15.5H17M7 15.5l.8.8L10 14"/>'),
  shieldTick: svg('<path d="M10.49 2.23L5.5 4.11c-1.15.43-2.09 1.79-2.09 3.01v7.43c0 1.18.78 2.73 1.73 3.44l4.3 3.21c1.41 1.06 3.73 1.06 5.14 0l4.3-3.21c.95-.71 1.73-2.26 1.73-3.44V7.12c0-1.23-.94-2.59-2.09-3.02l-4.99-1.87c-.85-.31-2.21-.31-3.04 0z"/><path d="M9.05 11.87l1.61 1.61 4.3-4.3"/>'),
  calendar: svg('<path d="M8 2v3M16 2v3M3.5 9.09h17M21 8.5V17c0 3-1.5 5-5 5H8c-3.5 0-5-2-5-5V8.5c0-3 1.5-5 5-5h8c3.5 0 5 2 5 5z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4.5"/><path d="M12 2v1.5M12 20.5V22M4.93 4.93L6 6M18 18l1.07 1.07M2 12h1.5M20.5 12H22M4.93 19.07L6 18M18 6l1.07-1.07"/>'),
  leaf: svg('<path d="M5 19c8 0 14-5 14-15C10 4 5 9 5 15v4zM5 19l7-7"/>'),
  headset: svg('<path d="M4 15v-3a8 8 0 0116 0v3"/><path d="M4 15a2 2 0 012-2h1v6H6a2 2 0 01-2-2zM20 15a2 2 0 00-2-2h-1v6h1a2 2 0 002-2z"/><path d="M17 19c0 1.1-1.8 2-4 2"/>'),
  message: svg('<path d="M8.5 19H8c-4 0-6-1-6-6V8c0-4 2-6 6-6h8c4 0 6 2 6 6v5c0 4-2 6-6 6h-.5c-.31 0-.61.15-.8.4l-1.5 2c-.66.88-1.74.88-2.4 0l-1.5-2c-.16-.22-.53-.4-.8-.4z"/><path d="M7 8h10M7 13h6"/>'),
  bookmark: svg('<path d="M16.82 2H7.18C5.05 2 3.32 3.74 3.32 5.86v14.09c0 1.8 1.29 2.56 2.87 1.69l4.88-2.71c.52-.29 1.36-.29 1.87 0l4.88 2.71c1.58.88 2.87.12 2.87-1.69V5.86C20.68 3.74 18.95 2 16.82 2z"/>'),
};
// The Elite badge after an Ambitio student's name (live: EliteIconFilled)
const ELITE = `<svg class="elite" viewBox="0 0 24 24" aria-label="Ambitio student" role="img"><path fill="url(#dash-red)" d="M10.75 2.45c.69-.59 1.82-.59 2.52 0l1.58 1.36c.3.26.86.47 1.26.47h1.7c1.06 0 1.93.87 1.93 1.93v1.7c0 .39.21.96.47 1.26l1.36 1.58c.59.69.59 1.82 0 2.52l-1.36 1.58c-.26.3-.47.86-.47 1.26v1.7c0 1.06-.87 1.93-1.93 1.93h-1.7c-.39 0-.96.21-1.26.47l-1.58 1.36c-.69.59-1.82.59-2.52 0l-1.58-1.36c-.3-.26-.86-.47-1.26-.47H6.18c-1.06 0-1.93-.87-1.93-1.93v-1.71c0-.39-.21-.95-.46-1.25l-1.35-1.59c-.58-.69-.58-1.81 0-2.5l1.35-1.59c.25-.3.46-.86.46-1.25V6.2c0-1.06.87-1.93 1.93-1.93h1.73c.39 0 .96-.21 1.26-.47z"/><path d="M8.38 12l2.41 2.42 4.83-4.84" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const DEFS = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><linearGradient id="dash-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b1060f"/><stop offset="1" stop-color="#4b0306"/></linearGradient></defs></svg>`;

// ---------- The answers, in words ----------
const COUNTRY = { us: "USA", gb: "UK", ca: "Canada", au: "Australia", ie: "Ireland", de: "Germany", fr: "France", nl: "Netherlands", ch: "Switzerland", it: "Italy", se: "Sweden", nz: "New Zealand", sg: "Singapore" };
const COUNTRY_LONG = { us: "United States", gb: "United Kingdom", nl: "Netherlands" };
const THE = { us: "the USA", gb: "the UK", nl: "the Netherlands" };
const list = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const countries = (a.countries || []).filter((c) => COUNTRY[c]);
const places = list(countries.map((c) => THE[c] || COUNTRY[c]));
const where = countries.length ? ` in ${places}` : "";
const degreeWord = a.degree || "study abroad";
const intake = /\d/.test(a.intake || "") ? a.intake : "";
const finder = isPhD ? "PhD Finder" : "Course Finder";


// Real Ambitio students, from the success stories on the map.
const STORIES = [
  { short: "Ritvik F.", photo: "ritvik", degree: "MBA", prog: "MBA, Cambridge Judge Business School", country: "gb", logos: ["cambridge-judge"] },
  { short: "Hiranmai M.", photo: "hiranmai", degree: "Master’s", prog: "Master’s, Stanford University", country: "us", logos: ["stanford"] },
  { short: "Ankita S.", photo: "ankita", degree: "PhD", prog: "PhD, Max Planck Institute", country: "de", logos: ["max-planck"] },
  { short: "Aadrit A.", photo: "aadrit", degree: "Master’s", prog: "Master’s, Purdue University", country: "us", logos: ["purdue", "nyu"] },
  { short: "Aishwarya", photo: "aishwarya", degree: "PhD", prog: "PhD, University of Essex", country: "gb", logos: ["essex"] },
  { short: "Raunak G.", photo: "raunak", degree: "Master’s", prog: "Master’s, ETH Zürich", country: "ch", logos: ["eth-zurich", "tu-delft"] },
];
const LOGO_ALT = { "cambridge-judge": "Cambridge Judge Business School", stanford: "Stanford University", "max-planck": "Max Planck Institute", purdue: "Purdue University", nyu: "New York University", essex: "University of Essex", "eth-zurich": "ETH Zürich", "tu-delft": "TU Delft" };
const logo = (k) => `assets/stories/logo-${k}.png`;
const score = (x) => (countries.includes(x.country) ? 2 : 0) + (x.degree === a.degree ? 1 : 0);
const stories = [...STORIES].sort((x, y) => score(y) - score(x)).slice(0, 4);

// ---------- The menu, as in the live dashboard's sidebar ----------
const TOP = [["Home", "home", true], ["Ask AI", "ai"], isPhD ? ["Research Profile Audit", "doc"] : ["Profile Builder", "user"]];
const GROUPS = [
  { label: "Explore", items: isPhD
    ? [["PhD Finder", "course"], ["Supervisor Finder", "people"], ["Admit Finder", "medal"], ["Scholarship Finder", "award"]]
    : [["Course Finder", "course"], ["Admit Finder", "medal"], ["Shortlist Builder", "list"], ["Scholarship Finder", "award"]] },
  { label: "Applications", items: [["Manage Shortlist", "clip"], ["Manage Documents", "folder"], ["Manage Applications", "doc"]] },
  { label: "Post Admit", items: [["Financing and Loans", "money"]] },
];
const say = (t) => (LIVE ? t : t.split(" ").map((w, i) => (i === 0 || /^[A-Z]{2,}$|^PhD$/.test(w) ? w : w.toLowerCase())).join(" "));
const soon = (name) => `data-toast="${esc(name)} isn’t part of this prototype yet."`;
const navItem = ([name, ic, on]) => `
  <a class="side__item${on ? " is-on" : ""}" href="#" ${on ? 'aria-current="page"' : soon(name)}>
    <span class="side__pill">${I[ic]}<span>${say(name)}</span></span>
  </a>`;

document.querySelector("[data-side]").innerHTML = `
  <div class="side__logo">
    <a href="flow.html" aria-label="Ambitio, back to signup"><img src="assets/ambitio-wordmark-dot.svg" alt="Ambitio"></a>
  </div>
  <button class="side__search" type="button" ${soon("Search")}>${I.search}<span>Search</span><span class="side__keys"><kbd>⌘</kbd><kbd>K</kbd></span></button>
  <div class="side__menu">
    ${TOP.map(navItem).join("")}
    ${GROUPS.map((g, k) => `
      <div class="side__group">
        <button class="side__head" type="button" aria-expanded="false" aria-controls="side-${k}"><span>${say(g.label)}</span>${I.chevDown}</button>
        <div class="side__items" id="side-${k}" hidden>${g.items.map(navItem).join("")}</div>
      </div>`).join("")}
  </div>
  <div class="side__foot">
    <div class="upsell">
      <span class="upsell__glows" aria-hidden="true"><span class="upsell__glow upsell__glow--a"></span><span class="upsell__glow upsell__glow--b"></span></span>
      <span class="upsell__icon">${I.crown}</span>
      <p class="upsell__title">${LIVE ? "Reach Your Dream School" : "Reach your dream school"}</p>
      <p class="upsell__text">${LIVE ? "Expert guidance that actually makes a difference." : "Work one to one with an Ambitio expert."}</p>
      ${LIVE
        ? `<button class="lv-btn lv-btn--line" type="button" ${soon("Elite")}>Upgrade to Elite</button>`
        : `<a class="ds-btn ds-btn--white ds-btn--36 ds-btn--block" href="#" ${soon("Elite")}><span class="ds-btn__face"><span class="ds-arrow-label">Upgrade to Elite${I.arrow}</span></span></a>`}
    </div>
  </div>
  ${DEFS}`;

document.querySelectorAll(".side__head").forEach((b) => b.addEventListener("click", () => {
  const open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", String(open));
  document.getElementById(b.getAttribute("aria-controls")).hidden = !open;
}));

// Phones (ours only): the mobile app's tab bar
if (!LIVE) {
  document.querySelector("[data-tabs]").innerHTML = [["Home", "home", true], ["Explore", "course"], ["Ask AI", "ai"], ["Profile", "user"]]
    .map(([nm, ic, on]) => `<a class="dash__tab${on ? " is-on" : ""}" href="#" ${on ? 'aria-current="page"' : soon(nm)}>${I[ic]}<span>${say(nm)}</span></a>`).join("");
}

// ---------- The header ----------
const header = `
  <header class="head">
    <a class="head__mark" href="flow.html" aria-label="Ambitio"><img src="assets/ambitio-wordmark-dot.svg" alt=""></a>
    <h1 class="head__title">${I.home}<span>Home</span></h1>
    <div class="head__tools">
      ${LIVE ? `<button class="head__pill" type="button" ${soon("The questionnaire")}><span class="head__pill-icon">${I.note}</span><span>Fill out the questionnaire</span></button>` : ""}
      ${LIVE
        ? `<button class="head__bell" type="button" aria-label="Notifications" data-toast="No notifications yet.">${I.bell}</button>
      <span class="head__avatar" aria-hidden="true">${esc(first[0].toUpperCase())}</span>`
        : `<button class="ds-btn ds-btn--white ds-btn--32 head__icon" type="button" aria-label="Notifications" data-toast="No notifications yet."><span class="ds-btn__face">${I.bell}</span></button>
      <span class="initials initials--${["purple", "teal", "info"][[...first].reduce((t, c) => t + c.charCodeAt(0), 0) % 3]}" aria-hidden="true">${esc(first[0].toUpperCase())}</span>`}
    </div>
  </header>`;

// ---------- Ours ----------
// The live dashboard's structure (a short banner, programs, supervisors or success stories, the
// journey and a guidance card), on the Ambitio design system. One dark button on the screen: the
// banner's. Nothing is made up about the student: what needs a complete profile stays locked.
let n = 0;
const at = () => `style="animation-delay:${[0, 60, 100, 140, 170, 200][Math.min(n++, 5)]}ms"`;
const locked = (what) => `<span class="locked"><i aria-hidden="true"></i>${I.lock}<em class="visually-hidden">${what} unlocks with your complete profile</em></span>`;
const sectionHead = (ic, title, id, link) => `
  <div class="sec__head">
    <h2 class="sec__title" id="${id}">${I[ic]}<span>${title}</span></h2>
    <a class="sec__all" href="#" ${soon(link)}>View all${I.chevron}</a>
  </div>`;

// The banner: one line on what to do, one line on why, one button.
const banner = `
  <section class="banner r16 ds-enter${focus ? " is-focus" : ""}" id="profile" ${at()} aria-labelledby="banner-title">
    <div class="banner__text">
      <h2 class="banner__title" id="banner-title"><span class="banner__accent">Complete your profile</span> to see where you stand for ${isPhD ? "funded PhD programs" : `${esc(degreeWord)} programs${esc(where)}`}</h2>
      <p class="banner__sub">Your signup answers already count. ${isPhD ? "The audit shows how your research profile reads to supervisors." : "Finish the rest to unlock your matches."}</p>
    </div>
    <a class="ds-btn ds-btn--dark banner__cta" href="#" data-toast="The ${isPhD ? "profile audit" : "profile builder"} comes next in this prototype."><span class="ds-btn__face"><span class="ds-arrow-label">${isPhD ? "Get profile audit" : "Complete profile"}${I.arrow}</span></span></a>
  </section>`;

// Programs: sample listings for the chosen field; how well each fits stays locked.
const subject = a.field || (isPhD ? "Life Sciences" : "Computer Science");
const PROGRAMS = isPhD
  ? [[`PhD in ${subject}`, "max-planck", "Max Planck Institute", "Germany"], [`PhD in ${subject}`, "eth-zurich", "ETH Zürich", "Switzerland"], [`PhD in ${subject}`, "tu-delft", "TU Delft", "Netherlands"], [`PhD in ${subject}`, "essex", "University of Essex", "UK"]]
  : a.degree === "MBA"
    ? [["MBA", "cambridge-judge", "Cambridge Judge Business School", "UK"], ["MBA", "stanford", "Stanford University", "USA"], ["MBA", "nyu", "New York University", "USA"], ["MBA", "purdue", "Purdue University", "USA"]]
    : [[`MS in ${subject}`, "purdue", "Purdue University", "USA"], [`MSc in ${subject}`, "eth-zurich", "ETH Zürich", "Switzerland"], [`MS in ${subject}`, "nyu", "New York University", "USA"], [`MSc in ${subject}`, "tu-delft", "TU Delft", "Netherlands"]];
const programs = `
  <section class="sec ds-enter" ${at()} aria-labelledby="sec-programs">
    ${sectionHead("course", "Programs that fit your profile", "sec-programs", finder)}
    <div class="sec__grid">
      ${PROGRAMS.map(([prog, k, uni, c]) => `
        <a class="prog ds-card ds-card--tap" href="#" ${soon(finder)}>
          <span class="prog__logo"><img src="${logo(k)}" alt=""></span>
          <span class="prog__text"><b>${esc(prog)}</b><span>${esc(uni)}, ${esc(c)}</span></span>
          <span class="prog__fit"><span>Your fit</span>${locked("Your fit")}</span>
        </a>`).join("")}
    </div>
  </section>`;

// PhD: supervisors whose research matches the field (made-up sample people). Their numbers and
// the fit stay locked until the audit.
const FOCUS = {
  "Life Sciences": ["Cell biology", "Genomics", "Neuroscience"], "Computer Science": ["Machine learning", "Systems", "Human and computer interaction"],
  "Data Science & AI": ["Machine learning", "Statistics", "Natural language"], Engineering: ["Robotics", "Materials", "Energy systems"],
  "Environmental Science": ["Climate", "Ecology", "Water"], Economics: ["Development", "Labour", "Behavioural economics"],
  "Social Sciences": ["Migration", "Public policy", "Education"], "Medicine & Health": ["Epidemiology", "Immunology", "Public health"],
  "Business & Management": ["Strategy", "Organisations", "Finance"], Law: ["International law", "Human rights", "Technology law"],
  Design: ["Interaction design", "Design research", "Service design"], "Arts & Humanities": ["History", "Literature", "Philosophy"],
};
const topics = FOCUS[subject] || [subject, subject, subject];
const SUPERVISORS = [["Dr Lena Hoffmann", "Max Planck Institute"], ["Prof. Pieter de Vries", "TU Delft"], ["Dr Marco Rossi", "ETH Zürich"]];
const supervisors = `
  <section class="sec ds-enter" ${at()} aria-labelledby="sec-sup">
    ${sectionHead("people", "Supervisors aligned to your research", "sec-sup", "Supervisor Finder")}
    <div class="ds-card sup">
      <table class="sup__table">
        <thead><tr><th scope="col">Name</th><th scope="col">Research focus</th><th scope="col">H-index</th><th scope="col">Citations</th></tr></thead>
        <tbody>
          ${SUPERVISORS.map(([nm, uni], i) => `
            <tr>
              <td><span class="sup__who"><span class="initials" aria-hidden="true">${nm.replace(/^(Dr|Prof\.) /, "").split(" ").map((w) => w[0]).filter((c) => /[A-Z]/.test(c)).slice(0, 2).join("")}</span><span><b>${esc(nm)}</b><span>${esc(uni)}</span></span></span></td>
              <td><span class="ds-pill ds-pill--grey">${esc(topics[i])}</span></td>
              <td>${locked("H-index")}</td>
              <td>${locked("Citations")}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
  </section>`;

// Everyone else: real Ambitio students with a similar profile (the map's stories).
const admitCard = (x) => `
  <a class="admit ds-card ds-card--tap" href="#" ${soon("Admit Finder")}>
    <div class="admit__top">
      <img class="admit__photo r8" src="assets/stories/${x.photo}.jpg" alt="">
      <div class="admit__who">
        <p class="admit__name"><b>${esc(x.short)}</b>${ELITE}</p>
        <p class="admit__prog">${esc(x.prog)}</p>
      </div>
      <span class="ds-pill ds-pill--grey admit__tag">${esc(COUNTRY[x.country])}</span>
    </div>
    <div class="admit__foot ds-dashed-t">
      <span>Got into</span>
      <span class="admit__logos">${x.logos.map((k) => `<img src="${logo(k)}" alt="${esc(LOGO_ALT[k])}">`).join("")}</span>
    </div>
  </a>`;
const success = `
  <section class="sec ds-enter" ${at()} aria-labelledby="sec-stories">
    ${sectionHead("badge", "Success stories from similar students", "sec-stories", "Admit Finder")}
    <div class="sec__grid">${stories.slice(0, 2).map(admitCard).join("")}</div>
  </section>`;

// The journey, as in the live dashboard: where the student is, and the stages ahead.
const JOURNEY = isPhD
  ? ["Onboarding and orientation", "Research positioning", "Program and faculty mapping", "Outreach and application strategy", "Application completion", "Interviews and decisions"]
  : ["Onboarding and orientation", "Profile building", "University shortlisting", "Application preparation", "Application submission", "Visa and departure"];
const journey = `
  <section class="ds-card jr ds-enter" ${at()} aria-labelledby="jr-title">
    <h2 class="jr__title" id="jr-title">Your ${esc(isPhD ? "PhD" : degreeWord)} journey</h2>
    <ol class="jr__steps">
      ${JOURNEY.map((t, i) => `
        <li class="jr__step${i === 0 ? " is-now" : ""}"${i === 0 ? ' aria-current="step"' : ""}>
          <span class="jr__dot" aria-hidden="true">${i + 1}</span>
          <span class="jr__text"><b>${t}</b>${i === 0 ? `<span>You’re here</span>` : ""}</span>
        </li>`).join("")}
    </ol>
  </section>`;

const guidance = `
  <section class="ds-card help ds-enter" ${at()} aria-labelledby="help-title">
    <span class="help__icon r10">${I.message}</span>
    <h2 class="help__title" id="help-title">Want personalised guidance?</h2>
    <p class="help__text">Talk through your ${intake ? `${esc(intake)} ` : ""}plan and next steps with an Ambitio expert.</p>
    <a class="ds-btn ds-btn--white ds-btn--block" href="#" ${soon("Booking")}><span class="ds-btn__face"><span class="ds-arrow-label">Speak to an expert${I.arrow}</span></span></a>
  </section>`;

const ours = `
  <div class="home">
    <div class="home__main">
      ${banner}
      ${programs}
      ${isPhD ? supervisors : success}
    </div>
    <aside class="home__side" aria-label="Your journey">${journey}${guidance}</aside>
  </div>
  <a class="help-fab" href="#" aria-label="Talk to us" ${soon("Support chat")}>${I.headset}</a>`;

// ---------- Live today: the live dashboard's free PG home, rebuilt from its code ----------
// Sample content only (made-up students, sample programs), to compare the look.
const term = (intake || "Fall 2027").split(" ")[0];
const INTAKE_PILL = {
  Fall: { text: "#5B53B6", border: "#DADFFB", from: "#EDF2FF", icon: "leaf" },
  Spring: { text: "#AE577E", border: "#FBF1F4", from: "#FFF4F8", icon: "sun" },
};
const pill = (t) => { const p = INTAKE_PILL[t.split(" ")[0]] || INTAKE_PILL.Fall; return `<span class="lv-intake" style="color:${p.text};border-color:${p.border};background:linear-gradient(to bottom, ${p.from}, #fff)">${I[p.icon]}${t}</span>`; };
const field = a.field || "Computer Science";
const LV_ADMITS = [
  { who: "Ananya R.", prog: `MS in ${field}, Purdue University`, intake: "Fall 2025", others: ["stanford", "nyu"] },
  { who: "Kunal S.", prog: `MSc ${field}, TU Delft`, intake: "Spring 2025", others: ["eth-zurich", "essex"] },
];
const LV_PROGRAMS = [
  [`MS in ${field}`, "purdue", "West Lafayette, United States"],
  [`MSc ${field}`, "eth-zurich", "Zurich, Switzerland"],
  [`MS in ${field}`, "nyu", "New York, United States"],
  [`MSc ${field}`, "tu-delft", "Delft, Netherlands"],
];
const LV_SCH = [["Merit Scholarship for International Students", "stanford"], ["Graduate Excellence Scholarship", "essex"]];
const lvSection = (ic, title, body) => `
  <section class="lv-sec">
    <div class="lv-sec__head">
      <p class="lv-sec__title">${I[ic]}<span>${title}</span></p>
      <button class="lv-sec__all" type="button" ${soon(title)}>View All${I.chevron}</button>
    </div>
    <div class="lv-sec__grid">${body}</div>
  </section>`;
// Sample timeline dates, counted back from the intake
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const year = Number((intake.match(/\d{4}/) || [2027])[0]);
const start = (term === "Spring" ? 0 : 8) + year * 12;
const m = (k) => `${MONTHS[(start + k) % 12]} ${Math.floor((start + k) / 12)}`;
const LV_STEPS = [
  ["profileTick", "Profile Building", `${m(-15)} - ${m(-13)}`],
  ["searchStatus", "University Shortlisting", `${m(-13)} - ${m(-11)}`],
  ["taskSquare", "Application Preparation", `${m(-11)} - ${m(-9)}`],
  ["shieldTick", "Application Submission", `${m(-9)} - ${m(-6)}`],
  ["doc", "Visa Process", `${m(-4)} - ${m(-1)}`],
];

const live = `
  <div class="home">
    <div class="home__main">
      <section class="lv-pb">
        <span class="hero__bg" aria-hidden="true"></span>
        <div class="lv-pb__row">
          <div>
            <p class="lv-pb__title">${I.cap}<span>Discover Your Perfect University Match</span></p>
            <p class="lv-pb__text">Start your profile analysis to unlock personalized recommendations <br>and find programs that fit your goals</p>
          </div>
          <button class="lv-btn" type="button" ${soon("Profile Analysis")}>Profile Analysis</button>
        </div>
      </section>
      ${lvSection("badge", "Success Stories From Similar Students", LV_ADMITS.map((x) => `
        <button class="lv-card lv-admit" type="button" ${soon("Admit Finder")}>
          <div class="lv-admit__top">
            <span class="lv-admit__photo">${x.who.split(" ").map((w) => w[0]).join("")}</span>
            <div class="lv-admit__who"><p><b>${x.who}</b>${ELITE}</p><p class="lv-grey">${esc(x.prog)}</p></div>
            ${pill(x.intake)}
          </div>
          <div class="lv-admit__others"><p class="lv-grey">Other Applications:</p>${x.others.map((k) => `<img src="${logo(k)}" alt="">`).join("")}</div>
        </button>`).join(""))}
      ${lvSection("course", "Programs Perfect For Your Profile", LV_PROGRAMS.map(([p, k, c]) => `
        <button class="lv-card lv-prog" type="button" ${soon(finder)}>
          <img src="${logo(k)}" alt="">
          <span><b>${esc(p)}</b><span class="lv-grey">${c}</span></span>
        </button>`).join(""))}
      ${lvSection("award", "Scholarships Matched To Your Profile", LV_SCH.map(([nm, k]) => `
        <button class="lv-card lv-sch" type="button" ${soon("Scholarship Finder")}>
          <div class="lv-sch__top"><span class="lv-sch__logo"><img src="${logo(k)}" alt=""></span><b>${nm}</b></div>
          <div class="lv-sch__facts">
            <p><span class="lv-grey">Amount</span><b>Varies</b></p>
            <p><span class="lv-grey">Deadline</span><b>Varies</b></p>
            <p><span class="lv-grey">Scholarship Type</span><b>Merit Based</b></p>
          </div>
        </button>`).join(""))}
    </div>
    <aside class="home__side">
      <section class="lv-tl">
        <div class="lv-tl__head"><p>Your Masters Timeline</p><span class="lv-status">On Track</span></div>
        <div class="lv-tl__filters">
          <span class="lv-select">${esc(intake || "Fall 2027")}${I.chevDown}</span>
          <span class="lv-select">${esc(COUNTRY_LONG[countries[0]] || COUNTRY[countries[0]] || "United States")}${I.chevDown}</span>
        </div>
        <div class="lv-tl__steps">
          <div class="lv-tl__rail">${LV_STEPS.map(([ic], i) => `${i ? '<span class="lv-tl__dash"></span>' : ""}<span class="lv-tl__icon">${I[ic]}</span>`).join("")}</div>
          <div class="lv-tl__names">${LV_STEPS.map(([, t, d]) => `<div><p><b>${t}</b></p><p class="lv-grey">${d}</p></div>`).join("")}</div>
        </div>
        <div class="lv-tl__foot">
          <span class="lv-tl__ok">${I.tick}</span>
          <p class="lv-tl__foot-title">You're On Track - Great Job!</p>
          <p class="lv-tl__foot-text">Everything looks perfect. Keep following your timeline to meet all deadlines</p>
          <button class="lv-btn" type="button" ${soon("Talk to an Expert")}>Talk to an Expert</button>
        </div>
      </section>
    </aside>
  </div>`;

document.querySelector("[data-panel]").innerHTML = header + `<div class="dash__body">${LIVE ? live : ours}</div>`;

// The live dashboard hides itself on phones (MobileBlocker)
if (LIVE) {
  const b = document.querySelector("[data-blocker]");
  b.innerHTML = `<div class="blocker__art" aria-hidden="true">${I.home}</div><p class="blocker__title">Best Viewed on Desktop</p><p class="blocker__text">This experience has been designed for larger screens to help you navigate and manage everything more effectively.</p>`;
  b.hidden = false;
}

// ---------- Jumps, and links that lead outside the prototype ----------
const toProfile = (smooth) => {
  const el = document.getElementById("profile");
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  el.classList.remove("is-focus"); void el.offsetWidth; el.classList.add("is-focus");
};
if (focus) toProfile(false);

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
  const jump = e.target.closest("[data-jump]");
  if (jump) { e.preventDefault(); toProfile(true); return; }
  const el = e.target.closest("[data-toast]");
  if (!el) return;
  e.preventDefault();
  toast(el.dataset.toast);
});
