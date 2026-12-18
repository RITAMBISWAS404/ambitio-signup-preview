// A new student's first dashboard, the end of the signup flow (flow.html). Two views:
// - Ours (default): the live dashboard's Home (sidebar, profile card, Ask me anything, programs,
//   supervisors or success stories, the journey, a guidance card, the support button) on the
//   Ambitio design system, with the live dashboard's own icons (scripts/dash-icons.js), carried on
//   from the signup answers. Nothing is made up about the student: fit and numbers stay locked
//   until the profile is complete; the success stories are real Ambitio students.
//   Every data section has its loading, empty and error states (prototype panel: Dashboard data).
//   On phones the top changes (styles/dash-phone.css): the Ambitio app first, in two looks
//   (prototype panel: Phone top), then the same profile card as on a computer.
// - Live today (?view=live): what a new student sees in the live dashboard now, rebuilt from its
//   code (its own sizes, flat buttons and Title Case), with sample content, for comparison. On a
//   phone it is the same web page, laid out to fit (the live code's separate phone Home is not
//   shown: the team compares the web pages).
// Reads the answers saved by the flow; opened directly, it uses sample answers.
import { ICONS, ICON_DEFS } from "./dash-icons.js?v=152";
import { ADMITS, matchAdmits, logoSrc, markSrc, photoSrc, who } from "./admits.js?v=152";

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

// ---------- Icons: the live dashboard's own, plus the design system's button arrow ----------
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const turn = (icon, cls) => icon.replace("<svg ", `<svg class="${cls}" `);
const I = {
  ...ICONS,
  arrow: svg('<path d="M4 12h16M14 6l6 6-6 6"/>'),           // the design system's hover arrow
  tick: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  chevRight: turn(ICONS.chevLeft, "is-flip"),
  arrowUp: turn(ICONS.arrowLeft, "is-up"),
};
// The badge after an Ambitio student's name, and the plan a locked stage belongs to
const ELITE = `<span class="elite" role="img" aria-label="Ambitio student">${I.eliteOn}</span>`;
const TIER = isPhD ? { name: "Apex", icon: I.apexOn } : { name: "Elite", icon: I.eliteOn };
document.body.insertAdjacentHTML("afterbegin", ICON_DEFS);
// Our own tile glyphs share the live dashboard's red (red to deep red, top to bottom).
document.body.insertAdjacentHTML("afterbegin", '<svg class="icon-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><linearGradient id="glyph-red" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#B1060F"/><stop offset="1" stop-color="#4B0306"/></linearGradient></defs></svg>');

// ---------- The answers, in words ----------
const COUNTRY = { us: "USA", gb: "UK", ca: "Canada", au: "Australia", ie: "Ireland", de: "Germany", fr: "France", nl: "Netherlands", ch: "Switzerland", it: "Italy", se: "Sweden", nz: "New Zealand", sg: "Singapore" };
// Countries a school can be in that the signup does not offer.
const PLACE = { ...COUNTRY, ae: "UAE", at: "Austria" };
const COUNTRY_LONG = { us: "United States", gb: "United Kingdom", nl: "Netherlands" };
const THE = { us: "the USA", gb: "the UK", nl: "the Netherlands" };
const list = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const countries = (a.countries || []).filter((c) => COUNTRY[c]);
const places = list(countries.map((c) => THE[c] || COUNTRY[c]));
const where = countries.length ? ` in ${places}` : "";
const degreeWord = a.degree || "study abroad";
const intake = /\d/.test(a.intake || "") ? a.intake : "";
const finder = isPhD ? "PhD Finder" : "Course Finder";

// Real Ambitio admits for this degree only, the picked countries first (scripts/admits.js): an MBA
// student never sees a PhD lab, a PhD student never sees a business school's MBA.
const matched = matchAdmits(a.degree, countries);
const logo = logoSrc;
// In a square, only the school's symbol (its crest, letter or shield), cut from the full logo.
const mark = markSrc;
const stories = matched.slice(0, 4);
// The student's photo, or where the map has none, their school's symbol on a white tile.
const face = (x, cls) => (x.photo ? `<img class="${cls}" src="${photoSrc(x)}" alt="">` : `<span class="${cls} face-mark"><img src="${mark(x.logo)}" alt=""></span>`);
// Who got in, in a word: the student's name, else the school.
const byline = (x) => who(x) || x.short;

// ---------- The menu, as in the live dashboard's sidebar (its items, order and icons) ----------
// [name, icon at rest, icon when on, on now?, locked?]
const TOP = [
  ["Home", "home", "homeOn", true],
  ["Ask AI", "ai", "aiOn"],
  isPhD ? ["Research Profile Audit", "chart", "chartOn"] : ["Profile Builder", "chart", "chartOn"],
];
const GROUPS = [
  { label: "Explore", items: isPhD
    ? [["PhD Finder", "book", "bookOn"], ["Supervisor Finder", "people", "peopleOn"], ["Funding Finder", "award", "awardOn"], ["Funding Portfolio", "money", "money", false, true], ["Shortlist Builder", "puzzle", "puzzle"]]
    : [["Course Finder", "book", "bookOn"], ["Admit Finder", "badge", "badgeOn"], ["Shortlist Builder", "puzzle", "puzzle"], ["Scholarship Finder", "award", "awardOn"]] },
  { label: "Applications", items: [
    ...(isPhD ? [["Manage Outreach", "send", "sendOn"]] : []),
    ["Manage Shortlist", "task", "taskOn"], ["Manage Documents", "docText", "docTextOn"], ["Manage Applications", "note", "noteOn"],
    ...(isPhD ? [["Interview Prep", "award", "awardOn"]] : []),
  ] },
  { label: "Post Admit", items: [["Financing and Loans", "moneyIn", "moneyIn"]] },
];
const say = (t) => (LIVE ? t : t.split(" ").map((w, i) => (i === 0 || /^[A-Z]{2,}$|^PhD$|^AI$/.test(w) ? w : w.toLowerCase())).join(" "));
const soon = (name) => `data-toast="${esc(name)} isn’t part of this prototype yet."`;
const navItem = ([name, ic, icOn, on, locked]) => `
  <a class="side__item${on ? " is-on" : ""}" href="#" ${on ? 'aria-current="page"' : soon(name)}>
    <span class="side__pill">${I[on ? icOn : ic]}<span>${say(name)}</span>${locked ? `<span class="side__lock">${I.lock}<span class="visually-hidden">, locked</span></span>` : ""}</span>
  </a>`;

document.querySelector("[data-side]").innerHTML = `
  <div class="side__logo">
    <a href="flow.html" aria-label="Ambitio, back to signup"><img src="assets/ambitio-wordmark-dot.svg" alt="Ambitio"></a>
  </div>
  <button class="side__search" type="button" ${soon("Search")}>${I.search}<span>Search</span><span class="side__keys"><kbd>⌘ K</kbd></span></button>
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
      <span class="upsell__icon${LIVE ? "" : " btile btile--32"}">${I.eliteOn}</span>
      <p class="upsell__title">${LIVE ? "Reach Your Dream School" : "Reach your dream school"}</p>
      <p class="upsell__text">${LIVE ? "Expert guidance that actually makes a difference." : "Work one to one with an Ambitio expert."}</p>
      ${LIVE
        ? `<button class="lv-btn lv-btn--line" type="button" ${soon("Elite")}>Upgrade to Elite</button>`
        : `<a class="ds-btn ds-btn--white ds-btn--block" href="#" ${soon("Elite")}><span class="ds-btn__face"><span class="ds-arrow-label">Upgrade to Elite${I.arrow}</span></span></a>`}
    </div>
  </div>`;

document.querySelectorAll(".side__head").forEach((b) => b.addEventListener("click", () => {
  const open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", String(open));
  document.getElementById(b.getAttribute("aria-controls")).hidden = !open;
}));

// ---------- The header ----------
const header = `
  <header class="head">
    <a class="head__mark" href="flow.html" aria-label="Ambitio"><img src="assets/ambitio-wordmark-dot.svg" alt=""></a>
    <h1 class="head__title">${I.home}<span>Home</span></h1>
    <div class="head__tools">
      ${LIVE ? `<button class="head__pill" type="button" ${soon("The questionnaire")}><span class="head__pill-icon">${I.note}</span><span>Fill out the questionnaire</span></button>` : ""}
      <button class="head__bell" type="button" aria-label="Notifications" data-toast="No notifications yet.">${I.bell}</button>
      <span class="head__avatar" aria-hidden="true">${esc(first[0].toUpperCase())}</span>
    </div>
  </header>`;

// ---------- Ours ----------
// One dark button on the screen: the profile card's. Nothing is made up about the student: what
// needs a complete profile stays locked.
let n = 0;
const at = () => `style="animation-delay:${[0, 60, 100, 140, 170, 200, 220][Math.min(n++, 6)]}ms"`;
const locked = (what) => `<span class="locked"><i aria-hidden="true"></i>${I.lock}<em class="visually-hidden">${what} unlocks with your complete profile</em></span>`;
const sectionHead = (ic, title, id, link) => `
  <div class="sec__head">
    <h2 class="sec__title" id="${id}">${I[ic]}<span>${title}</span></h2>
    <a class="sec__all" href="#" ${soon(link)}>View all${I.chevRight}</a>
  </div>`;

// Phones: the app's quick actions, where the desktop has its sidebar. No greeting: the screen's
// height goes to the ask at the top.
const quick = `
  <nav class="quick ds-enter" ${at()} aria-label="Quick actions">
    ${[["Explore", "explore", finder], ["Shortlist", "shortlist", "Manage Shortlist"], ["Applications", "applications", "Manage Applications"]]
      .map(([nm, k, dest]) => `<a class="quick__item ds-card ds-card--tap" href="#" ${soon(dest)}><span class="btile btile--48 quick__tile" aria-hidden="true"><img src="assets/dash/quick-${k}-glyph.svg?v=152" alt="" width="48" height="48"></span><span>${nm}</span></a>`).join("")}
  </nav>`;

// The profile card, kept simple: a heading, one line under it, and one button at the bottom left.
// Its button is dark on its own (computers) and white under a phone's ask, so a screen keeps one
// dark button.
const bannerAt = at();
const banner = (dark = true) => `
  <section class="banner r16 ds-enter${focus ? " is-focus" : ""}" id="profile" ${bannerAt} aria-labelledby="banner-title">
    <div class="banner__text">
      <h2 class="banner__title" id="banner-title"><span class="banner__accent">Complete your profile</span> to see where you stand for ${isPhD ? "funded PhD programs" : `${esc(degreeWord)} programs`}</h2>
      <p class="banner__sub">${isPhD ? "Get an expert breakdown of your research strength, positioning gaps and funding potential." : "Get personalised program matches and see where your profile is strongest."}</p>
    </div>
    <a class="ds-btn ${dark ? "ds-btn--dark" : "ds-btn--white"} banner__cta" href="#" data-toast="The ${isPhD ? "profile audit" : "profile builder"} comes next in this prototype."><span class="ds-btn__face"><span class="ds-arrow-label">${isPhD ? "Get profile audit" : "Complete profile"}${I.arrow}</span></span></a>
  </section>`;

// Ask me anything: the live dashboard's AI card (its icon, glow, starter questions and message box).
const ASK = isPhD
  ? { text: "From research positioning to funding and admits. I’ll guide you step by step.", qs: ["What should I do first?", "Common PhD mistakes", "Choose the right PhD topic", "How funding works", "Improve funding chances"] }
  : { text: "From shortlisting to scholarships and applications. I’ll guide you step by step.", qs: ["What should I do first?", "Common application mistakes", "Choose the right programs", "How scholarships work", "Improve my profile"] };
const ask = `
  <section class="ask ds-card ds-enter" ${at()} aria-labelledby="ask-title">
    <span class="ask__icon btile" aria-hidden="true">${I.askAiOn}</span>
    <h2 class="ask__title" id="ask-title">Ask me anything</h2>
    <p class="ask__text">${ASK.text}</p>
    <div class="ask__chips">${ASK.qs.map((q) => `<button class="ask__chip" type="button" data-ask-q>${q}</button>`).join("")}</div>
    <form class="ask__box r12" data-ask novalidate>
      <label class="visually-hidden" for="ask-input">Ask Ambitio AI</label>
      <textarea id="ask-input" rows="1" maxlength="500" placeholder="How can I help today?" aria-describedby="ask-msg"></textarea>
      <button class="ask__send r8" type="submit" aria-label="Send" disabled>${I.arrowUp}</button>
    </form>
    <p class="ask__msg" id="ask-msg" role="status" aria-live="polite"></p>
  </section>`;

// The data sections: each draws its content, its placeholders while loading, an empty note or an
// error with Try again (prototype panel: Dashboard data).
const subject = a.field || (isPhD ? "Life Sciences" : "Computer Science");
// The program, named for the degree: no MS at a business school, no MBA at a research institute.
const progTitle = (x) => (isPhD ? `PhD in ${subject}` : a.degree === "MBA" ? "MBA" : a.degree === "Bachelor’s" ? `Bachelor’s in ${subject}` : `${x.country === "us" ? "MS" : "MSc"} in ${subject}`);
// Programs at schools that took students with this degree, one per school.
const schools = matched.filter((x, i) => matched.findIndex((y) => y.logo === x.logo) === i);
const PROGRAMS = schools.slice(0, 4).map((x) => [progTitle(x), x.logo, x.uni, PLACE[x.country]]);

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

const admitCard = (x) => `
  <a class="admit ds-card ds-card--tap" href="#" ${soon("Admit Finder")}>
    <div class="admit__top">
      ${face(x, "admit__photo r8")}
      <div class="admit__who">
        <p class="admit__name"><b>${esc(byline(x))}</b>${ELITE}</p>
        <p class="admit__prog">${esc(x.course)}, ${esc(x.uni)}</p>
      </div>
      <span class="ds-pill ds-pill--grey admit__tag">${esc(PLACE[x.country])}</span>
    </div>
    <div class="admit__foot ds-dashed-t">
      <span>Got into</span>
      <span class="admit__logos">${[x.logo, ...(x.others || [])].map((k) => `<img src="${logo(k)}" alt="">`).join("")}</span>
    </div>
  </a>`;

const sk = (w) => `<span class="sk" style="width:${w}"></span>`;
const SECTIONS = {
  programs: {
    icon: "book", title: "Programs that fit your profile", link: finder, what: "programs",
    ready: () => `<div class="sec__grid">${PROGRAMS.map(([prog, k, uni, c]) => `
      <a class="prog ds-card ds-card--tap" href="#" ${soon(finder)}>
        <span class="prog__logo"><img src="${mark(k)}" alt=""></span>
        <span class="prog__text"><b>${esc(prog)}</b><span>${esc(uni)}, ${esc(c)}</span></span>
        <span class="prog__fit"><span>Your fit</span>${locked("Your fit")}</span>
      </a>`).join("")}</div>`,
    loading: () => `<div class="sec__grid">${[0, 1, 2, 3].map(() => `<div class="prog ds-card"><span class="sk sk--tile"></span><span class="sk__lines">${sk("72%")}${sk("48%")}</span></div>`).join("")}</div>`,
    empty: ["No programs to suggest yet", "Complete your profile to see programs that fit it.", `Open ${finder}`],
  },
  stories: {
    icon: "badge", title: "Success stories from similar students", link: "Admit Finder", what: "success stories",
    ready: () => `<div class="sec__grid">${stories.slice(0, 2).map(admitCard).join("")}</div>`,
    loading: () => `<div class="sec__grid">${[0, 1].map(() => `<div class="admit ds-card"><div class="admit__top"><span class="sk sk--photo"></span><span class="sk__lines">${sk("56%")}${sk("80%")}</span></div><div class="admit__foot ds-dashed-t">${sk("40%")}</div></div>`).join("")}</div>`,
    empty: ["No stories from similar students yet", "Stories from students with a profile like yours show up here.", "Open Admit Finder"],
  },
  supervisors: {
    icon: "people", title: "Supervisors aligned to your research", link: "Supervisor Finder", what: "supervisors",
    ready: () => `
      <div class="sup">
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
      </div>`,
    loading: () => `<div class="sup sup--loading">${[0, 1, 2].map(() => `<div class="sup__sk"><span class="sk sk--photo"></span><span class="sk__lines">${sk("40%")}${sk("28%")}</span>${sk("18%")}</div>`).join("")}</div>`,
    empty: ["No supervisors to suggest yet", "Complete your research profile audit to see supervisors who match your research.", "Open Supervisor Finder"],
  },
};
const sectionBody = (key, state) => {
  const s = SECTIONS[key];
  if (state === "loading") return `<div aria-busy="true"><span class="visually-hidden">Loading ${s.what}</span><div aria-hidden="true">${s.loading()}</div></div>`;
  if (state === "empty") {
    const [title, text, cta] = s.empty;
    return `<div class="sec__note">
      <span class="sec__note-icon r10" aria-hidden="true">${I[s.icon]}</span>
      <p class="sec__note-title">${title}</p>
      <p class="sec__note-text">${text}</p>
      <a class="ds-btn ds-btn--white" href="#" ${soon(cta.replace("Open ", ""))}><span class="ds-btn__face">${cta}</span></a>
    </div>`;
  }
  if (state === "error") return `<div class="sec__error r16" role="alert">
      <span class="sec__error-icon" aria-hidden="true">${I.dangerOn}</span>
      <p class="sec__error-text"><b>We couldn’t load your ${s.what}.</b><span>Check your connection, then try again.</span></p>
      <button class="ds-btn ds-btn--white" type="button" data-retry="${key}"><span class="ds-btn__face">Try again</span></button>
    </div>`;
  return s.ready();
};
const section = (key, state) => {
  const s = SECTIONS[key];
  return `
  <section class="sec ds-enter" ${at()} aria-labelledby="sec-${key}" data-sec="${key}">
    ${sectionHead(s.icon, s.title, `sec-${key}`, s.link)}
    <div class="sec__body" data-body>${sectionBody(key, state)}</div>
  </section>`;
};

// The journey, as in the live dashboard: where the student is, the stages ahead, and the ones
// that come with a plan (they open the next-step card).
const JOURNEY = isPhD
  ? [["Onboarding and orientation", "Set expectations and agree on a plan.", "profileTickOn"], ["Research positioning", "Define your research direction.", "taskGrey"], ["Program and faculty mapping", "Find where your research fits best.", "bookGrey"], ["Outreach and application strategy", "Contact faculty and plan applications.", "sendGrey", true], ["Application completion", "Prepare, review, refine and submit.", "noteGrey", true], ["Interviews and decisions", "Handle responses and compare offers.", "awardGrey", true]]
  : [["Onboarding and orientation", "Set your goals and plan the way ahead.", "profileTickOn"], ["Profile building", "Make your profile stronger.", "taskGrey"], ["University shortlisting", "Find programs that fit your profile.", "bookGrey"], ["Application preparation", "Write essays and gather documents.", "noteGrey", true], ["Application submission", "Review, refine and submit each one.", "sendGrey", true], ["Visa and departure", "Pick your offer and plan the move.", "awardGrey", true]];
const stage = ([t, d, ic, lock], i) => {
  const inner = `<span class="jr__icon r10" aria-hidden="true">${I[ic]}</span>
      <span class="jr__text"><b>${t}</b><span>${d}</span></span>
      ${lock ? `<span class="jr__tier">${TIER.icon}<span class="visually-hidden">, comes with Ambitio ${TIER.name}</span></span>` : ""}`;
  return `<li class="jr__step${i === 0 ? " is-now" : ""}${lock ? " is-locked" : ""}"${i === 0 ? ' aria-current="step"' : ""}>
      ${lock ? `<button class="jr__row" type="button" data-nextstep>${inner}</button>` : `<div class="jr__row">${inner}${i === 0 ? '<span class="visually-hidden">, you’re here</span>' : ""}</div>`}
    </li>`;
};
const journey = `
  <section class="ds-card jr ds-enter" ${at()} aria-labelledby="jr-title">
    <h2 class="jr__head" id="jr-title">${I.road}<span>Your ${esc(isPhD ? "PhD" : degreeWord)} journey</span></h2>
    <ol class="jr__steps">${JOURNEY.map(stage).join("")}</ol>
  </section>`;

const guidance = `
  <section class="ds-card help ds-enter" ${at()} aria-labelledby="help-title">
    <span class="help__icon btile btile--32" aria-hidden="true">${TIER.icon}</span>
    <h2 class="help__title" id="help-title">Want personalised guidance?</h2>
    <p class="help__text">Talk through your ${intake ? `${esc(intake)} ` : ""}plan and next steps with an Ambitio admissions expert.</p>
    <button class="ds-btn ds-btn--white" type="button" data-nextstep><span class="ds-btn__face"><span class="ds-arrow-label">Speak to an expert${I.arrow}</span></span></button>
  </section>`;

// The next-step card (the live dashboard's TalkToExpertCard): the mountain, one line, one button.
const nextStep = `
  <dialog class="nx" data-nx aria-labelledby="nx-title">
    <div class="nx__card">
      <button class="nx__close r10" type="button" aria-label="Close" data-nx-close>${I.x}</button>
      <h2 class="nx__title" id="nx-title">Take the next step towards <span class="nx__accent">your dream ${isPhD ? "PhD admit" : "university"}</span></h2>
      <p class="nx__text">Get personalised guidance on your ${isPhD ? "research direction, shortlist and funding strategy" : "shortlist, applications and scholarships"}.</p>
      <button class="ds-btn ds-btn--dark ds-btn--44 nx__cta" type="button" data-book><span class="ds-btn__face"><span class="ds-arrow-label">Talk to our experts${I.arrow}</span></span></button>
    </div>
  </dialog>`;

const DATA = ["loading", "empty", "error"];
let data = DATA.includes(params.get("data")) ? params.get("data") : "ready";
const dataKeys = ["programs", isPhD ? "supervisors" : "stories"];
// On a phone the strip of similar students under the ask already shows their stories.
const keysHere = () => dataKeys.filter((k) => !(PHONE.matches && k === "stories"));
const ours = () => (appHome() ? phoneHome() : `
  <div class="home">
    <div class="home__main">
      ${top()}
      ${quick}
      ${ask}
      ${keysHere().map((k) => section(k, data)).join("")}
    </div>
    <aside class="home__side" aria-label="Your journey">${journey}${guidance}</aside>
  </div>
  <a class="help-fab" href="#" aria-label="Help and support" ${soon("Support chat")}>${I.headphone}</a>
  ${nextStep}`);


// ---------- Phones (ours): the top of Home ----------
// On a phone people mostly decide whether to talk to us, so Home goes in this order (see "Home
// hierarchy and conversion plan" in the team's research folder):
//   1. the ask: one banner and the screen's one dark button, for the free call (Phone top)
//   2. proof: similar students' admits on a slow strip
//   3. the profile card, its button white
//   then the page as it is. The app is never part of the page; a pop-up offers the free call or
//   the app once a visit (Pop-up).
// Four looks for the ask; every button in them opens the booking sheet. Each is kept short, so the
// proof under it shows on the first screen:
//   hero      our pick: a free profile audit; what you bring flows into the app, answers come out
//   audit     a preview of the audit, its scores frosted until the call
//   messages  messages about the call arriving over a pale phone, as on Apple's alert screens
//   radar     your profile's shape under a slow sweep, the free call on its corner
// No greeting on any of them: the height goes to the ask.
// The warm light sits only in the middle of each look and fades out towards the top: the header
// above stays on white. Red leads; amber is only a hint. Gradients move, slowly.
const PHONE = matchMedia("(max-width: 600px)");
const TOPS = ["app", "hero", "audit", "messages", "radar"];
let topLook = (() => { let v = params.get("top"); try { v = v || sessionStorage.getItem("ambitio-proto-top-2"); } catch {} return TOPS.includes(v) ? v : "app"; })();

// The stores, as the live code links them (GetAppBanner.js). The phone's own store comes first; a
// computer shows both. The marks are drawn here, simplified.
const APPLE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.05 12.54c-.03-2.67 2.18-3.95 2.28-4.01-1.24-1.82-3.18-2.07-3.87-2.1-1.65-.17-3.21.97-4.05.97-.84 0-2.12-.95-3.49-.92-1.8.03-3.45 1.04-4.38 2.65-1.87 3.24-.48 8.04 1.34 10.67.89 1.29 1.95 2.73 3.34 2.68 1.34-.05 1.85-.87 3.47-.87 1.62 0 2.08.87 3.49.84 1.44-.02 2.36-1.31 3.24-2.6 1.02-1.49 1.44-2.94 1.47-3.01-.03-.01-2.81-1.08-2.84-4.3zM14.39 4.71c.74-.9 1.24-2.14 1.1-3.38-1.07.04-2.36.71-3.12 1.6-.68.79-1.28 2.06-1.12 3.27 1.19.09 2.4-.61 3.14-1.49z"/></svg>`;
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#00C3FF" d="M3.6 2.3c-.3.3-.4.7-.4 1.3v16.8c0 .6.1 1 .4 1.3l9.5-9.6L3.6 2.3z"/><path fill="#FFC400" d="M16.3 15.4l-3.2-3.3 3.2-3.3 3.8 2.2c1.1.6 1.1 1.6 0 2.2l-3.8 2.2z"/><path fill="#FF3D47" d="M16.3 15.4l-3.2-3.3-9.5 9.6c.4.4 1 .4 1.7 0l11-6.3z"/><path fill="#00E073" d="M16.3 8.8l-11-6.3c-.7-.4-1.3-.4-1.7 0l9.5 9.6 3.2-3.3z"/></svg>`;
const STORES = {
  ios: { href: "https://apps.apple.com/app/id6744845723", small: "Download on the", name: "App Store", mark: APPLE },
  android: { href: "https://play.google.com/store/apps/details?id=com.ambitio.student_app", small: "Get it on", name: "Google Play", mark: PLAY },
};
const ua = navigator.userAgent;
const os = /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : null;
const storeOrder = os === "android" ? ["android", "ios"] : ["ios", "android"];
const storeLink = (k) => { const s = STORES[k]; return `<a class="store" href="${s.href}" target="_blank" rel="noopener" aria-label="${s.small} ${s.name}">${s.mark}<b>${s.name}</b></a>`; };
const myStores = os ? [os] : storeOrder;   // a phone shows its own store; a computer both
const appHref = STORES[os || "ios"].href;
// The live app banner's words (GetAppBanner.js)
const APP_LINE = "Chat with your expert and join calls on the go.";

// The app's icon in our own container. The store art has rounder corners of its own baked in, so
// it is drawn a little larger and cut by a corner from our scale (a quarter of its size, rounded up
// to even), as every tile is. Sizes: 28 to 88.
const appIcon = (s, cls = "") => `<span class="appicon${cls ? ` ${cls}` : ""}" style="--s:${s}px;--r:${Math.ceil(s / 8) * 2}px" aria-hidden="true"><img src="assets/dash/app-icon.png?v=152" alt="" width="${s}" height="${s}"></span>`;

// Hero (our pick): a free profile audit. One beat runs it all: every 4.5s one thing the student brings
// goes into the app and becomes the task in the middle of the stack on the right.
//   Left: each input drifts in (from high, low, the middle) and is pulled into the app at its beat.
//   App: it takes the input in with a small pulse, on that same beat.
//   Right: the stack turns on that beat. The input's own card (the same name) glides up from below,
//          where it waited with a grey ring turning; on the way its ring turns red, then fills,
//          fills in, a tick is drawn and its word becomes the result. A beat later it rises, done.
// So what goes in on the left is always what is being worked on on the right. Calm, but never slow: every
// move is quick off the mark with a long soft landing, then holds still. Sample content.
const BEAT = 4.5, FIRST = 1.6, DRIFT = 5.6;   // seconds: one input per beat, the first 1.6s after landing; each input drifts 5.6s
const FEED = [["docText", "Transcript"], ["note", "Test scores"], ["task", "Experience"], ["book", "Shortlist"]];
const FEED_Y = [-58, 54, -2, 28];   // high, low, the middle, a little low
// Each input's card: [what it is, while it waits and loads, once done]
const OUT = [["Transcript", "Reading", "Reviewed"], ["Test scores", "Checking", "Checked"], ["Experience", "Mapping", "Mapped"], ["Shortlist", "Updating", "Updated"]];
// Every part runs a loop of four beats (12s) from its own start, already under way on landing.
// An input's loop starts DRIFT before its beat; its card's loop starts on the beat. Written as the
// time since the loop last began, so nothing waits to start.
const LOOP = BEAT * FEED.length;
const since = (t) => `${-(((t % LOOP) + LOOP) % LOOP).toFixed(2)}s`;
const inDelay = (i) => since(-(FIRST + i * BEAT - DRIFT));
const outDelay = (i) => since(-(FIRST + i * BEAT));
const heroLines = `
  <svg class="hero2__lines" viewBox="-200 -84 400 168" aria-hidden="true">
    <defs>
      <linearGradient id="h2-cin" x1="-200" x2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#B1060F" stop-opacity="0"/><stop offset=".7" stop-color="#B1060F" stop-opacity=".2"/><stop offset="1" stop-color="#B1060F" stop-opacity=".36"/></linearGradient>
    </defs>
    <g fill="none" stroke="url(#h2-cin)" stroke-width="1.5" stroke-linecap="round"><path d="M-200 -72Q-90 0 0 0"/><path d="M-200 72Q-90 0 0 0"/></g>
  </svg>
  <span class="hero2__line"></span>`;
const hero = () => `
  <section class="hero2" aria-labelledby="hero2-title">
    <h2 class="look__title" id="hero2-title">Free <span class="hero2__mark"><span class="hero2__sel" aria-hidden="true"><i class="hero2__h hero2__h--a"></i><i class="hero2__h hero2__h--b"></i></span>profile audit</span></h2>
    <p class="look__sub">An expert reads your profile and tells you what to do next.</p>
    <div class="hero2__stage" aria-hidden="true">
      ${heroLines}
      <span class="hero2__aurora"></span>
      <span class="hero2__halo"></span>
      ${appIcon(72, "hero2__icon")}
      ${FEED.map(([ic, t], i) => `<span class="hero2__in${i > 1 ? " hero2__in--more" : ""}" style="--d:${inDelay(i)};--y:${FEED_Y[i]}px">${I[ic]}<span>${t}</span></span>`).join("")}
      <span class="hero2__out">${OUT.map(([s, w, b], i) => `<span class="hero2__oc" style="--d:${outDelay(i)}"><span class="hero2__ring"><span class="hero2__prog"><span class="hero2__spin"><i class="hero2__arc hero2__arc--r"><b></b></i><i class="hero2__arc hero2__arc--l"><b></b></i></span></span><span class="hero2__tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 12.5l3.2 3.2L17 9"/></svg></span></span><span class="hero2__txt"><small>${s}</small><span class="hero2__val"><b class="hero2__wait">${w}</b><b class="hero2__done">${b}</b></span></span></span>`).join("")}</span>
    </div>
    ${bookBtn("Book a free call", "ds-btn--48 ds-btn--block look__cta")}
  </section>`;

// ---------- Booking the free call: a sheet of its own ----------
// Every ask on Home opens it, so nothing is booked at the top of the page: a bottom sheet on phones
// (it follows a finger down), a card in the middle of the screen on computers. Pick today or
// tomorrow and a time, as the live "Request a Call Back" does; the button follows the pick; Book
// shows the booked state in the sheet. Sample times. The times follow Dashboard data: loading
// (placeholders), empty (none left today), error (Try again).
const DAYS = { today: ["Now", "4:30 pm", "6:00 pm", "7:30 pm"], tomorrow: ["10:00 am", "11:30 am", "4:00 pm", "6:30 pm"] };
const slot = { day: "today", time: "6:00 pm", booked: false };
let slotState = data;   // the times' own state: Dashboard data, until Try again loads them
const slotWhen = () => (slot.time === "Now" ? "now" : `${slot.day}, ${slot.time}`);
const slotOpen = (state) => !(state === "loading" || state === "error" || (state === "empty" && slot.day === "today"));
const slotSk = `<div class="slots__times" aria-busy="true"><span class="visually-hidden">Loading times</span>${[0, 1, 2, 3].map(() => `<span class="sk slots__sk" aria-hidden="true"></span>`).join("")}</div>`;
const slotErr = `<div class="slots__msg" role="alert"><span class="slots__msg-icon" aria-hidden="true">${I.dangerOn}</span><p>We couldn’t load the times.</p><button class="slots__link" type="button" data-slots-retry>Try again</button></div>`;
const slotTimes = (state) => {
  if (state === "loading") return slotSk;
  if (state === "error") return slotErr;
  if (state === "empty" && slot.day === "today") return `<div class="slots__msg"><p>No times left today.</p><button class="slots__link" type="button" data-day="tomorrow">See tomorrow</button></div>`;
  const list = DAYS[slot.day];
  const k = Math.max(0, list.indexOf(slot.time));
  return `<div class="slots__times" role="radiogroup" aria-label="Time" style="--c:${k % 2};--r:${Math.floor(k / 2)}">
      <i class="slots__pick" aria-hidden="true"></i>
      ${list.map((t, i) => `<button class="slots__time" type="button" role="radio" aria-checked="${i === k}" data-time="${t}">${t === "Now" ? `<i class="slots__now" aria-hidden="true"></i>Now` : t}</button>`).join("")}
    </div>`;
};
const bookPick = () => `
    <div class="slots__seg" role="radiogroup" aria-label="Day" style="--at:${slot.day === "today" ? 0 : 1}">
      <i class="slots__thumb" aria-hidden="true"></i>
      ${["today", "tomorrow"].map((d) => `<button type="button" role="radio" aria-checked="${slot.day === d}" data-day="${d}">${d === "today" ? "Today" : "Tomorrow"}</button>`).join("")}
    </div>
    <div class="slots__slot" data-slot-times>${slotTimes(slotState)}</div>`;
const bookCta = () => `<button class="ds-btn ds-btn--dark ds-btn--48 ds-btn--block" type="button" data-bk-book${slotOpen(slotState) ? "" : " disabled"}><span class="ds-btn__face"><span class="ds-arrow-label">${slot.time === "Now" ? "Call me now" : `Book ${slotWhen()}`}${I.arrow}</span></span></button>`;
const bookBody = () => `<div class="bk">${slot.booked
  ? `<div class="bk__done" role="status">
      <span class="bk__tick" aria-hidden="true">${I.tick}</span>
      <h2 class="bk__title" id="bk-title">You’re booked</h2>
      <p class="bk__sub">${slot.time === "Now" ? "We’ll call you in a few minutes." : `We’ll call you ${slotWhen()}.`}</p>
      <div class="bk__pair">
        <button class="ds-btn ds-btn--white ds-btn--48" type="button" data-toast="Calendar invites aren’t part of this prototype yet."><span class="ds-btn__face">Add to calendar</span></button>
        <button class="ds-btn ds-btn--dark ds-btn--48" type="button" data-bk-close><span class="ds-btn__face">Done</span></button>
      </div>
      <button class="bk__link" type="button" data-bk-change>Change the time</button>
    </div>`
  : `<div class="bk__head">
      ${itile(HEADSET, 48)}
      <h2 class="bk__title" id="bk-title">Book your free call</h2>
      <p class="bk__sub">An expert calls you at the time you pick and goes through your profile with you.</p>
    </div>
    <div class="bk__pick">${bookPick()}</div>
    <div class="bk__foot" data-bk-cta>${bookCta()}</div>`}</div>`;

// Every ask's button: it opens the booking sheet.
const bookBtn = (label, cls = "") => `<button class="ds-btn ds-btn--dark ${cls}" type="button" data-book><span class="ds-btn__face"><span class="ds-arrow-label">${label}${I.arrow}</span></span></button>`;

// The looks share one set of words: a title (one accent at most), one line, the free call. Icons
// sit on the dashboard's own tile (grey into white, a hairline, the icon in red), as the journey's
// do.
// Every icon on a tile of its own sits on the brand icon tile (styles/ds.css, .btile).
const itile = (icon, s = 40) => `<span class="btile btile--${s}" aria-hidden="true">${icon}</span>`;
// Tile glyphs drawn for this page, in the live dashboard's filled style: a few chunky shapes in the
// red gradient, a lighter plane behind where there are two, white details.
const G = (inner) => `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${inner}</svg>`;
const RED = 'fill="url(#glyph-red)"';
const HEADSET = G(`<path ${RED} opacity=".55" d="M3 17V12a9 9 0 0 1 18 0v5h-2.4v-5a6.6 6.6 0 0 0-13.2 0v5z"/><rect ${RED} x="2" y="12" width="7.2" height="9.6" rx="3.2"/><rect ${RED} x="14.8" y="12" width="7.2" height="9.6" rx="3.2"/>`);
const SCREEN = G(`<path ${RED} opacity=".45" d="M10 16h4v4h3a1 1 0 0 1 0 2H7a1 1 0 0 1 0-2h3z"/><rect ${RED} x="2" y="2.5" width="20" height="14.5" rx="3.6"/><rect fill="#fff" x="9" y="12.6" width="6" height="1.6" rx=".8"/>`);
const MAIL = G(`<rect ${RED} x="2" y="4" width="20" height="16" rx="4.5"/><path d="M6.5 9.2l4.1 3.1c.8.6 2 .6 2.8 0l4.1-3.1" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`);

// Audit: what the free audit covers, its scores frosted until the call. The bars fill once, the
// frost settles over them, and warm light keeps moving under the frost. No numbers: the bars are
// a picture.
const AUDIT_ROWS = isPhD ? ["Academics", "Research", "Publications", "Funding fit"]
  : a.degree === "MBA" ? ["Academics", "GMAT", "Work experience", "Leadership"]
  : ["Academics", "Test scores", "Work experience", "Extracurriculars"];
const AUDIT_FILL = [0.78, 0.52, 0.66, 0.4];
const audit = () => `
  <section class="audb" aria-labelledby="audb-title">
    <h2 class="look__title" id="audb-title">See where <span class="look__accent">you stand</span></h2>
    <p class="visually-hidden">A free profile audit: academics and the rest scored by an expert, shown on your call.</p>
    <div class="audb__card" aria-hidden="true">
      <div class="audb__head">${itile(I.taskOn, 32)}<b>Profile audit</b><span class="audb__free">Free</span></div>
      <div class="audb__rows">
        ${AUDIT_ROWS.map((r, i) => `<div class="audb__row" style="--i:${i}"><span>${r}</span><i class="audb__bar"><b style="--f:${AUDIT_FILL[i]}"></b></i></div>`).join("")}
        <span class="audb__frost"><span class="audb__lock">${I.lock}<span>Unlocks on your call</span></span></span>
      </div>
    </div>
    ${bookBtn("Get my free audit", "ds-btn--48 ds-btn--block look__cta")}
  </section>`;

// Messages (Apple's alert screens): a pale phone (its island pale too), its top only, a little
// narrower than the messages low on it; the messages about the call arrive one at a time, the
// newest on top, the oldest fading out below, all from the app. Made-up names; sample content.
const MSGS = {
  call: [
    ["Call booked", "Thursday, 6:00 pm", "now"],
    ["Meera, your expert", "Looking forward to our call.", "2m"],
    ["Your audit is ready", "See what to work on first.", "now"],
    ["Your plan is ready", "Three things to do this month.", "1h"],
  ],
};
const msgArt = (kind) => `
  <div class="msg" data-msg aria-hidden="true">
    <span class="msg__phone"><span class="msg__screen"><span class="msg__wall"></span><span class="msg__island"></span><span class="msg__date">Thursday 17 December</span><span class="msg__clock">9:41</span></span></span>
    <span class="msg__stack">${MSGS[kind].map(([t, line, when]) => `<span class="msg__note" data-pos="3">${appIcon(40, "msg__av")}<span class="msg__text"><b>${t}</b><span>${line}</span></span><small>${when}</small></span>`).join("")}</span>
  </div>`;
const messages = () => `
  <section class="look look--msg" aria-labelledby="msg-title">
    ${msgArt("call")}
    <h2 class="look__title" id="msg-title">Start with a <span class="look__accent">free call</span></h2>
    <p class="look__sub">An expert plans your next steps with you.</p>
    ${bookBtn("Book a free call", "ds-btn--48 ds-btn--block look__cta")}
  </section>`;

// Radar: your profile's shape, drawn as it's read, under a slow sweep; the free call is the card's
// last row. No numbers or labels: only a picture.
const hexPt = (k, r) => { const t = (Math.PI / 3) * k - Math.PI / 2; return [+(Math.cos(t) * r).toFixed(1), +(Math.sin(t) * r).toFixed(1)]; };
const hex = (r) => [0, 1, 2, 3, 4, 5].map((k) => hexPt(k, r).join(",")).join(" ");
const RADAR = [0.84, 0.58, 0.76, 0.46, 0.7, 0.54];
const RADAR_B = [0.7, 0.74, 0.6, 0.62, 0.82, 0.48];   // the same profile, read again: the shape shifts a little
const shape = (fs, cls) => `<g class="rad__shape ${cls}"><polygon points="${fs.map((f, k) => hexPt(k, 52 * f).join(",")).join(" ")}" fill="url(#rad-fill)" stroke="#B1060F" stroke-width="1.5" stroke-linejoin="round"/>${fs.map((f, k) => { const [x, y] = hexPt(k, 52 * f); return `<circle cx="${x}" cy="${y}" r="2.5" fill="#B1060F"/>`; }).join("")}</g>`;
const radarSvg = `
  <svg class="rad__svg" viewBox="-60 -60 120 120" aria-hidden="true">
    <defs><linearGradient id="rad-fill" x1="0" y1="-1" x2="0" y2="1"><stop stop-color="#B1060F" stop-opacity=".2"/><stop offset="1" stop-color="#ED9C00" stop-opacity=".08"/></linearGradient></defs>
    <g fill="none" stroke="#EEEEEE">${[52, 35, 18].map((r) => `<polygon points="${hex(r)}"/>`).join("")}${[0, 1, 2].map((k) => { const [x1, y1] = hexPt(k, 52), [x2, y2] = hexPt(k + 3, 52); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join("")}</g>
    ${shape(RADAR, "rad__shape--a")}${shape(RADAR_B, "rad__shape--b")}
  </svg>`;
const radar = () => `
  <section class="look look--rad" aria-labelledby="rad-title">
    <div class="look__art rad" aria-hidden="true">
      <span class="rad__card">
        <span class="rad__top">
          <span class="rad__who"><i class="rad__av">${esc(first[0].toUpperCase())}</i><b>${esc(first)}</b><span class="rad__lines"><i></i><i></i><i></i></span></span>
          <span class="rad__chart"><span class="rad__clip"><span class="rad__sweep"></span></span>${radarSvg}</span>
        </span>
        <span class="rad__call">${itile(HEADSET, 32)}<span><b>Free expert call</b><small>Pick a time</small></span><span class="rad__go">${I.chevRight}</span></span>
      </span>
    </div>
    <h2 class="look__title" id="rad-title">Your profile, <span class="look__accent">mapped</span></h2>
    <p class="look__sub">An expert explains it on a free call.</p>
    ${bookBtn("Book a free call", "ds-btn--48 ds-btn--block look__cta")}
  </section>`;

const APP = { hero, audit, messages, radar };

// Proof, right under the ask: similar students' admits on a slow strip (the website's testimonial
// cards, marked "confirm before use"), those with your countries and degree first. Hover, or touch
// and hold, to stop it; it also rests while off screen. With reduced motion it stands still and
// scrolls by hand. Dashboard data: loading shows still placeholders; with no stories, or when they
// fail to load, it steps aside (a strip of proof with nothing in it helps no one).
const similar = matched.slice(0, 8);
// Three looks for its cards (prototype settings: Students strip):
//   roomy  the photo, the university's mark on it, the name and the program, with room around them
//   photo  a portrait card: the photo large, then the name and the university's mark
//   uni    the university first, its full logo, then the student small under it
const STRIPS = ["roomy", "photo", "uni"];
let stripLook = (() => { let v = params.get("strip"); try { v = v || sessionStorage.getItem("ambitio-proto-strip"); } catch {} return STRIPS.includes(v) ? v : "roomy"; })();
const MQ_CARD = {
  roomy: (x) => `
  <li class="mq__card mq__card--roomy">
    <span class="mq__who">${face(x, "mq__photo")}${x.photo ? `<span class="mq__badge"><img src="${mark(x.logo)}" alt=""></span>` : ""}</span>
    <span class="mq__text"><b>${esc(byline(x))}</b><span>${esc(x.course)}</span><span>${esc(who(x) ? x.uni : PLACE[x.country])}</span></span>
  </li>`,
  photo: (x) => `
  <li class="mq__card mq__card--photo">
    ${face(x, "mq__pic")}
    <span class="mq__foot"><span class="mq__text"><b>${esc(byline(x))}</b><span>${esc(x.course)}</span></span>${x.photo ? `<span class="mq__mark"><img src="${mark(x.logo)}" alt=""></span>` : ""}</span>
  </li>`,
  uni: (x) => `
  <li class="mq__card mq__card--uni">
    <span class="mq__logo"><img src="${logo(x.logo)}" alt="${esc(x.uni)}"></span>
    <span class="mq__by">${x.photo ? `<img class="mq__face" src="${photoSrc(x)}" alt="">` : ""}<span class="mq__text"><b>${esc(who(x) || x.course)}</b><span>${esc(who(x) ? x.course : PLACE[x.country])}</span></span></span>
  </li>`,
};
const MQ_SK = {
  roomy: `<li class="mq__card mq__card--roomy"><span class="sk sk--photo"></span><span class="sk__lines">${sk("88px")}${sk("120px")}${sk("148px")}</span></li>`,
  photo: `<li class="mq__card mq__card--photo"><span class="sk mq__pic"></span><span class="sk__lines">${sk("88px")}${sk("64px")}</span></li>`,
  uni: `<li class="mq__card mq__card--uni"><span class="sk mq__logo"></span><span class="sk__lines">${sk("88px")}${sk("64px")}</span></li>`,
};
const marquee = (state) => {
  if (state === "empty" || state === "error") return "";
  const still = state === "loading";
  const group = (hide) => `<ul class="mq__group" role="list"${hide ? ' aria-hidden="true"' : ""}>${still ? MQ_SK[stripLook].repeat(3) : similar.map(MQ_CARD[stripLook]).join("")}</ul>`;
  return `
  <section class="mq" aria-labelledby="mq-title"${still ? ' aria-busy="true"' : ""}>
    <div class="mq__head">
      <h2 class="mq__title" id="mq-title">Students like you got in</h2>
      <a class="sec__all" href="#" ${soon("Admit Finder")}>View all${I.chevRight}</a>
    </div>
    <div class="mq__view mq__view--${stripLook}${still ? " is-still" : ""}" data-mq><div class="mq__track">${group(false)}${still ? "" : group(true)}</div></div>
  </section>`;
};

// The top of Home: on phones the ask, the proof, then the profile card with a white button;
// elsewhere the profile card alone, its button dark.
// Behind the ask (prototype settings: Banner backdrop):
//   fade   white at the top into the faintest grey (the dashboard's own ground), then the strip
//          starts on white with a clean edge, as if the rest of Home were a card laid over it
//   white  all white
const BACKDROPS = ["fade", "white"];
let backdrop = (() => { let v = params.get("backdrop"); try { v = v || sessionStorage.getItem("ambitio-proto-backdrop"); } catch {} return BACKDROPS.includes(v) ? v : "fade"; })();
const top = () => (!PHONE.matches ? banner() : `<div class="lead lead--${backdrop}" data-lead>${APP[topLook]()}</div><div class="mq-slot" data-mq-slot>${marquee(data)}</div>${banner(false)}`);

// ---------- Phones (ours), App: Home as the way to the app (Phone top: App, our pick) ----------
// Most of the dashboard is built for a computer, so on a phone Home sends people on: into the app,
// or to a bigger screen, and keeps the free call close. In this order:
//   1. the app, as its store card, over most of the first screen: students like you drift up and
//      down behind its icon, on white that turns the faintest grey towards its foot
//   2. students like you got in, a row to swipe, and View all (the success stories page: the team
//      will send its link; until then it says it comes next)
//   3. the three shortcuts, as in the app
//   4. a link to open Ambitio on a computer
//   5. the free call, at the foot, for whoever closed the pop-up
// The pop-up (Pop-up: Free call) still comes once a visit. Dashboard data: loading shows the row's
// placeholders; empty or error leaves out the students (the row, and the cards behind the icon).
const appHome = () => !LIVE && PHONE.matches && topLook === "app";
// The success stories page: the team will send its address. Put it here and View all opens it;
// until then View all says the page comes next.
const STORIES_URL = "";
const storiesAll = () => (STORIES_URL ? `<a class="sec__all" href="${STORIES_URL}">View all${I.chevRight}</a>` : `<a class="sec__all" href="#" data-toast="The success stories page comes next in this prototype.">View all${I.chevRight}</a>`);
const hasStories = (state) => state !== "empty" && state !== "error" && similar.length > 0;
// Behind the app's icon: Ambitio students with their photos, each with the crest of the university
// that took them. Each column starts two further on, so no one sits beside themselves.
const FACES = ADMITS.filter((x) => x.photo);
const heroCols = () => [0, 1, 2].map((c) => [0, 1, 2, 3, 4].map((k) => FACES[(c * 2 + k) % FACES.length]));
const appHero = (state) => `
  <section class="apphero" aria-labelledby="apphero-title">
    <div class="apphero__art" aria-hidden="true">
      ${hasStories(state) ? `<span class="apphero__cols">${heroCols().map((col, c) => `<span class="apphero__col apphero__col--${c}"><span class="apphero__track">${[...col, ...col].map(appCard).join("")}</span></span>`).join("")}</span>` : ""}
      <span class="apphero__halo"></span>
      <span class="apphero__aura"></span>
      ${appIcon(88, "apphero__icon")}
    </div>
    <span class="pop__pill apphero__pill">On iPhone and Android</span>
    <h2 class="apphero__title" id="apphero-title">Your expert, <span class="pop__accent">in your pocket</span></h2>
    <p class="apphero__sub">${APP_LINE}</p>
    <div class="apphero__stores">${storeOrder.map((k, i) => storeCta(k, i === 0)).join("")}</div>
  </section>`;
// The row moves on its own, slowly, one way (the strip's marquee: it stops while held, and rests
// off screen); while loading it stands still with its placeholders.
const storiesRow = (state) => {
  if (!hasStories(state)) return "";
  const still = state === "loading";
  const group = (hide) => `<ul class="mq__group" role="list"${hide ? ' aria-hidden="true"' : ""}>${still ? MQ_SK[stripLook].repeat(3) : similar.map(MQ_CARD[stripLook]).join("")}</ul>`;
  return `
  <section class="ss" aria-labelledby="ss-title"${still ? ' aria-busy="true"' : ""}>
    <div class="ss__head">
      <h2 class="ss__title" id="ss-title">Students like you got in</h2>
      ${storiesAll()}
    </div>
    <div class="mq__view mq__view--${stripLook} ss__mq${still ? " is-still" : ""}" data-mq data-mq-speed="20"><div class="mq__track">${group(false)}${still ? "" : group(true)}</div></div>
  </section>`;
};
const DESK_URL = "https://dashboard.ambitio.club";
const LINK = svg('<path d="M13.06 10.94a5.74 5.74 0 0 1 0 8.13c-2.25 2.24-5.89 2.25-8.13 0-2.24-2.25-2.25-5.89 0-8.13"/><path d="M10.59 13.41c-2.34-2.34-2.34-6.14 0-8.49 2.34-2.34 6.14-2.34 8.49 0 2.34 2.34 2.34 6.14 0 8.49"/>');
const COPY = svg('<path d="M16 12.9v4.2c0 3.5-1.4 4.9-4.9 4.9H6.9C3.4 22 2 20.6 2 17.1v-4.2C2 9.4 3.4 8 6.9 8h4.2c3.5 0 4.9 1.4 4.9 4.9z"/><path d="M22 6.9v4.2c0 3.5-1.4 4.9-4.9 4.9H16v-3.1C16 9.4 14.6 8 11.1 8H8V6.9C8 3.4 9.4 2 12.9 2h4.2C20.6 2 22 3.4 22 6.9z"/>');
const TICK = svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>');
// Open on a computer (phones, App Home): four ways to ask, picked in the prototype settings
// (Computer card). Each ends in the dashboard's address, to copy or to send.
const DESKS = ["laptop", "screens", "list", "email"];
let deskLook = (() => { let v = params.get("desk"); try { v = v || sessionStorage.getItem("ambitio-proto-desk"); } catch {} return DESKS.includes(v) ? v : "laptop"; })();
const deskEmail = esc(a.email || `${first.toLowerCase()}@example.com`);
// The address with Copy beside it: one 48px control. Copy turns into Copied for a moment.
const linkRow = `
      <button class="desk__link" type="button" data-copy-link aria-label="Copy the link, dashboard.ambitio.club">
        <span class="desk__url">${LINK}<span>dashboard.ambitio.club</span></span>
        <span class="desk__copy"><span class="is-idle">${COPY}Copy</span><span class="is-done">${TICK}Copied</span></span>
      </button>`;
// A small copy of the computer dashboard: its sidebar, the profile banner, Ask AI and the journey.
const miniUi = `<div class="desk__ui">
          <span class="desk__nav"><i class="desk__logo"></i><i class="is-on"></i><i></i><i></i><i></i></span>
          <span class="desk__main">
            <i class="desk__top"></i>
            <span class="desk__banner"><i></i><i></i><b></b></span>
            <span class="desk__jr"><i class="is-on"></i><i></i><i></i><i></i></span>
            <span class="desk__ask"><b></b><i></i></span>
          </span>
        </div>`;
const laptop = `<div class="desk__laptop"><div class="desk__screen">${miniUi}</div><div class="desk__base"></div></div>`;
// The same Home on a phone: the app's banner, the shortcuts, a few lines.
const miniPhone = `<div class="desk__phone"><div class="desk__pscreen"><i class="desk__ptop"></i><b class="desk__pbanner"></b><span class="desk__pquick"><i></i><i></i><i></i></span><i class="desk__pline"></i><i class="desk__pline"></i></div></div>`;
const DESK_LOOK = {
  laptop: () => `
    <div class="desk__art" aria-hidden="true">${laptop}</div>
    <div class="desk__body">
      <h2 class="desk__title" id="desk-title">Open Ambitio on a computer</h2>
      <p class="desk__line">Your shortlist, applications and timeline have more room on a bigger screen.</p>
      ${linkRow}
    </div>`,
  screens: () => `
    <div class="desk__art desk__art--two" aria-hidden="true">
      ${miniPhone}
      <span class="desk__hop"><svg viewBox="0 0 48 24" fill="none"><path d="M2 22C10 3 38 3 46 22"/></svg><i class="desk__dot"><b></b></i></span>
      ${laptop}
    </div>
    <div class="desk__body">
      <h2 class="desk__title" id="desk-title">Same Ambitio, bigger screen</h2>
      <p class="desk__line">What you do here is on your computer too, with room to see it all at once.</p>
      ${linkRow}
    </div>`,
  list: () => `
    <div class="desk__body">
      <div class="desk__head">${itile(SCREEN, 48)}<div><h2 class="desk__title" id="desk-title">Easier on a computer</h2><p class="desk__line">Open Ambitio there when you sit down to plan.</p></div></div>
      <ul class="desk__list">
        <li style="--i:0">${I.tickCircleOn}<span>Your shortlist, with room to compare</span></li>
        <li style="--i:1">${I.tickCircleOn}<span>Every application in one view</span></li>
        <li style="--i:2">${I.tickCircleOn}<span>Your whole timeline at a glance</span></li>
      </ul>
      ${linkRow}
    </div>`,
  email: () => `
    <div class="desk__body">
      <div class="desk__head">${itile(MAIL, 48)}<div><h2 class="desk__title" id="desk-title">Send yourself the link</h2><p class="desk__line">It waits in your inbox for when you are at your computer.</p></div></div>
      <div class="desk__to"><span>To</span><b>${deskEmail}</b></div>
      <div class="desk__send" data-desk-send>
        <button class="ds-btn ds-btn--white ds-btn--44 ds-btn--block desk__mail" type="button" data-desk-email><span class="ds-btn__face"><span class="desk__mail-idle">Email me the link</span><span class="desk__mail-busy"><i class="desk__spin" aria-hidden="true"></i>Sending</span></span></button>
        <p class="desk__sent">${I.tickCircleOn}<span>Sent to ${deskEmail}</span></p>
      </div>
      <button class="desk__alt" type="button" data-copy-link>Or copy the link</button>
    </div>`,
};
const deskCard = () => `
  <section class="desk desk--${deskLook} r16" aria-labelledby="desk-title">
    ${DESK_LOOK[deskLook]()}
    <span class="visually-hidden" role="status" data-copy-say></span>
  </section>`;
const callCard = `
  <section class="callcard r20" aria-labelledby="callcard-title">
    <span class="btile" aria-hidden="true">${HEADSET}</span>
    <span class="pop__pill">Free expert call</span>
    <h2 class="callcard__title" id="callcard-title">Start with a free call</h2>
    <p class="callcard__sub">An expert goes through your profile with you and plans your next steps.</p>
    ${bookBtn("Book a free call", "ds-btn--48 ds-btn--block callcard__cta")}
  </section>`;
const phoneHome = () => `
  <div class="home home--app">
    <div class="home__main">
      ${appHero(data)}
      ${storiesRow(data)}
      ${quick}
      ${deskCard()}
      ${callCard}
    </div>
  </div>
  <a class="help-fab" href="#" aria-label="Help and support" ${soon("Support chat")}>${I.headphone}</a>
  ${nextStep}`;


// ---------- Live today: the live dashboard's free PG home, rebuilt from its code ----------
// Sample content only (made-up students, sample programs), to compare the look.
const term = (intake || "Fall 2027").split(" ")[0];
const INTAKE_PILL = {   // the live dashboard's intakeDetailsMap
  Fall: { text: "#5B53B6", border: "#DADFFB", from: "#EDF2FF", icon: "wind" },
  Winter: { text: "#5271A4", border: "#BACFE8", from: "#E0EFFF", icon: "snow" },
  Summer: { text: "#BF8F36", border: "#F8EEDB", from: "#FFF9ED", icon: "sunFog" },
  Spring: { text: "#AE577E", border: "#FBF1F4", from: "#FFF4F8", icon: "cloud" },
};
const pill = (t) => { const p = INTAKE_PILL[t.split(" ")[0]] || INTAKE_PILL.Fall; return `<span class="lv-intake" style="color:${p.text};border-color:${p.border};background:linear-gradient(to bottom, ${p.from}, #fff)">${I[p.icon]}${t}</span>`; };
const field = a.field || "Computer Science";
// Sample people, at schools that took students with this degree.
const lvAt = (k) => schools[k % schools.length];
const LV_ADMITS = [
  { who: "Ananya R.", prog: `${progTitle(lvAt(0))}, ${lvAt(0).uni}`, intake: "Fall 2025", others: [lvAt(2).logo, lvAt(3).logo] },
  { who: "Kunal S.", prog: `${progTitle(lvAt(1))}, ${lvAt(1).uni}`, intake: "Spring 2025", others: [lvAt(4).logo, lvAt(5).logo] },
];
const LV_PROGRAMS = [0, 1, 2, 3].map((k) => [progTitle(lvAt(k)), lvAt(k).logo, COUNTRY_LONG[lvAt(k).country] || PLACE[lvAt(k).country]]);
const LV_SCH = [["Merit Scholarship for International Students", lvAt(0).logo], ["Graduate Excellence Scholarship", lvAt(1).logo]];
const lvSection = (ic, title, body) => `
  <section class="lv-sec">
    <div class="lv-sec__head">
      <p class="lv-sec__title">${I[ic]}<span>${title}</span></p>
      <button class="lv-sec__all" type="button" ${soon(title)}>View All${I.chevRight}</button>
    </div>
    <div class="lv-sec__grid">${body}</div>
  </section>`;
// Sample timeline dates, counted back from the intake
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const year = Number((intake.match(/\d{4}/) || [2027])[0]);
const start = (term === "Spring" ? 0 : 8) + year * 12;
const m = (k) => `${MONTHS[(start + k) % 12]} ${Math.floor((start + k) / 12)}`;
const LV_STEPS = [
  ["profileTickOn", "Profile Building", `${m(-15)} - ${m(-13)}`],
  ["searchStatusOn", "University Shortlisting", `${m(-13)} - ${m(-11)}`],
  ["taskOn", "Application Preparation", `${m(-11)} - ${m(-9)}`],
  ["shieldTickOn", "Application Submission", `${m(-9)} - ${m(-6)}`],
  ["docTextOn", "Visa Process", `${m(-4)} - ${m(-1)}`],
];

const live = `
  <div class="home">
    <div class="home__main">
      <section class="lv-pb">
        <span class="hero__bg" aria-hidden="true"></span>
        <div class="lv-pb__row">
          <div>
            <p class="lv-pb__title">${I.capOn}<span>Discover Your Perfect University Match</span></p>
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
      ${lvSection("book", "Programs Perfect For Your Profile", LV_PROGRAMS.map(([p, k, c]) => `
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
        <div class="lv-tl__head"><p>Your ${{ "PhD": "PhD", "MBA": "MBA", "Bachelor’s": "Bachelors" }[a.degree] || "Masters"} Timeline</p><span class="lv-status">On Track</span></div>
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

const panelEl = document.querySelector("[data-panel]");


// ---------- A message for links that lead outside the prototype ----------
const OFFLINE = "You’re offline. Check your connection, then try again.";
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
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Ours: what the sections and cards do ----------
// Dashboard data, from the prototype panel: redraw each data section in place.
const setSection = (key, state) => {
  const body = document.querySelector(`[data-sec="${key}"] [data-body]`);
  if (body) body.innerHTML = sectionBody(key, state);
};
if (!LIVE) {
  window.addEventListener("proto:data", (e) => {
    data = DATA.includes(e.detail) ? e.detail : "ready";
    dataKeys.forEach((k) => setSection(k, data));
    const strip = document.querySelector("[data-mq-slot]");
    if (strip) { strip.innerHTML = marquee(data); wireMarquee(); }
    if (appHome()) draw();
    slotState = data; bookDraw("times");
  });
  // Banner backdrop, from the prototype panel: only the ask's backdrop changes.
  window.addEventListener("proto:backdrop", (e) => {
    if (!BACKDROPS.includes(e.detail)) return;
    backdrop = e.detail;
    const lead = document.querySelector("[data-lead]");
    if (lead) lead.className = `lead lead--${backdrop}`;
  });
  // Students strip, from the prototype panel: draw the strip again in the look picked.
  window.addEventListener("proto:strip", (e) => {
    if (!STRIPS.includes(e.detail)) return;
    stripLook = e.detail;
    const strip = document.querySelector("[data-mq-slot]");
    if (strip) { strip.innerHTML = marquee(data); wireMarquee(); }
    if (appHome()) draw();
  });
  // Computer card, from the prototype panel: draw Home again with the card picked.
  window.addEventListener("proto:desk", (e) => { if (DESKS.includes(e.detail)) { deskLook = e.detail; if (appHome()) { draw(); toDesk(); } } });
  // Phone top, from the prototype panel: draw the phone home again in the look picked.
  window.addEventListener("proto:top", (e) => { if (TOPS.includes(e.detail)) { topLook = e.detail; if (PHONE.matches) { draw(); scrollTo(0, 0); } } });

  // Try again: the section loads, then shows its content (or stays put while offline).
  document.addEventListener("click", async (e) => {
    const retry = e.target.closest("[data-retry]");
    if (!retry) return;
    if (!navigator.onLine) { toast(OFFLINE); return; }
    const key = retry.dataset.retry;
    setSection(key, "loading");
    await wait(900);
    setSection(key, "ready");
  });
  // Booking: every ask opens the sheet. In it, the
  // day, the time, Book, Change the time and Try again are drawn in place, so the day's thumb and
  // the time's ring glide to the pick.
  const pickDay = (day) => {
    const k = DAYS[slot.day].indexOf(slot.time);
    slot.day = day;
    slot.time = DAYS[day][Math.max(0, k)];
  };
  document.addEventListener("click", async (e) => {
    const open = e.target.closest("[data-book]");
    if (open) {
      e.preventDefault();
      const d = open.dataset;
      if (d.bookDay && d.bookDay !== slot.day) pickDay(d.bookDay);
      if (d.bookTime) { slot.day = "today"; slot.time = d.bookTime; }
      openBook();
      return;
    }
    const t = e.target.closest(".bk [data-day], .bk [data-time], [data-bk-book], [data-bk-change], [data-bk-close], [data-slots-retry]");
    if (!t) return;
    const d = t.dataset;
    if (d.day) {
      if (d.day === slot.day) return;
      pickDay(d.day);
      const seg = t.closest(".bk").querySelector(".slots__seg");
      if (seg) {
        seg.style.setProperty("--at", slot.day === "today" ? 0 : 1);
        seg.querySelectorAll("[data-day]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.day === slot.day)));
      }
      bookDraw("times");
    } else if (d.time) {
      slot.time = d.time;
      const g = t.parentElement, k = DAYS[slot.day].indexOf(d.time);
      g.style.setProperty("--c", k % 2);
      g.style.setProperty("--r", Math.floor(k / 2));
      g.querySelectorAll("[data-time]").forEach((b) => b.setAttribute("aria-checked", String(b === t)));
      bookDraw("cta");
    } else if ("bkBook" in d) {
      if (!navigator.onLine) { toast(OFFLINE); return; }
      t.disabled = true;
      t.querySelector(".ds-arrow-label").textContent = "Booking…";
      await wait(800);
      slot.booked = true;
      bookDraw();
    } else if ("bkChange" in d) {
      slot.booked = false;
      bookDraw();
    } else if ("bkClose" in d) {
      closeSheet("book");
    } else if ("slotsRetry" in d) {
      if (!navigator.onLine) { toast(OFFLINE); return; }
      slotState = "loading"; bookDraw("times");
      await wait(900);
      slotState = "ready"; bookDraw("times");
    }
  });

  // The next-step card: opens from a locked stage and from the guidance card.
  document.addEventListener("click", (e) => { if (e.target.closest("[data-nextstep]")) document.querySelector("[data-nx]")?.showModal(); });
}

// What the drawn page does: Ask me anything and the next-step card.
function wireOurs() {
  // Ask me anything: send stays off until there is a question; offline shows an error under the box.
  const form = document.querySelector("[data-ask]");
  if (form) wireAsk(form);
  wireNx();
}
function wireAsk(form) {
  const box = form.querySelector("textarea");
  const send = form.querySelector(".ask__send");
  const msg = document.querySelector("#ask-msg");
  const sync = () => {
    send.disabled = !box.value.trim() || form.classList.contains("is-sending");
    box.style.height = "auto";
    box.style.height = `${Math.min(box.scrollHeight, 120)}px`;
  };
  const note = (text, kind) => { msg.textContent = text; msg.className = `ask__msg${kind ? ` is-${kind}` : ""}`; form.classList.toggle("is-error", kind === "error"); };
  box.addEventListener("input", () => { if (form.classList.contains("is-error")) note(""); sync(); });
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  document.querySelectorAll("[data-ask-q]").forEach((q) => q.addEventListener("click", () => {
    box.value = q.textContent; note(""); sync(); box.focus();
  }));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const q = box.value.trim();
    if (!q || form.classList.contains("is-sending")) return;
    if (!navigator.onLine) { note(OFFLINE, "error"); return; }
    form.classList.add("is-sending"); box.readOnly = true; sync();
    await wait(800);
    form.classList.remove("is-sending"); box.readOnly = false;
    box.value = ""; sync();
    note("");
    toast("Ask AI isn’t part of this prototype yet.");
  });
}
function wireNx() {
  const nx = document.querySelector("[data-nx]");
  if (!nx) return;
  const closeNx = () => {
    if (!nx.open || nx.classList.contains("is-closing")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { nx.close(); return; }
    nx.classList.add("is-closing");
    setTimeout(() => { nx.classList.remove("is-closing"); nx.close(); }, 160);
  };
  nx.addEventListener("click", (e) => { if (e.target === nx || e.target.closest("[data-nx-close]")) closeNx(); });
  nx.addEventListener("cancel", (e) => { e.preventDefault(); closeNx(); });
}

// The booking sheet: its times (and its button), or the whole of it, drawn again in place.
function bookDraw(part) {
  const body = sheets.book?.open && sheets.book.querySelector("[data-asheet-body]");
  if (!body) return;
  const times = body.querySelector("[data-slot-times]");
  if (part === "times" && times) { times.innerHTML = slotTimes(slotState); body.querySelector("[data-bk-cta]").innerHTML = bookCta(); }
  else if (part === "cta") body.querySelector("[data-bk-cta]").innerHTML = bookCta();
  else body.innerHTML = bookBody();
}

// The strip of similar students: an even, slow pace (about 28px a second, whatever its length);
// it stops while held or hovered, and rests while off screen.
function wireMarquee() {
  const v = document.querySelector("[data-mq]");
  if (!v || v.classList.contains("is-still")) return;
  const w = v.querySelector(".mq__group").offsetWidth;
  v.style.setProperty("--dur", `${Math.max(20, Math.round(w / (Number(v.dataset.mqSpeed) || 28)))}s`);   // px a second
  const hold = (on) => () => v.classList.toggle("is-held", on);
  v.addEventListener("pointerdown", hold(true));
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => v.addEventListener(t, hold(false)));
  new IntersectionObserver(([en]) => v.classList.toggle("is-away", !en.isIntersecting)).observe(v);
}

// The messages over the phone: one arrives every few seconds on top (0), pushing the last one down
// (1); the one under that fades out below (2) and waits above, out of sight (3), for its turn. The
// first two arrive one after the other. Off screen, or in a hidden tab, it waits; with reduced
// motion the first two simply stand.
function wireMsgs(root) {
  const notes = [...root.querySelectorAll(".msg__note")];
  const n = notes.length;
  let k = -1, seen = true, timer = 0;
  const place = () => notes.forEach((el, i) => {
    const pos = k < 0 ? 3 : Math.min(3, (k - i + n) % n);
    el.style.transition = pos === 3 && el.dataset.pos === "2" ? "none" : "";
    el.dataset.pos = pos;
  });
  if (still()) { k = 1; place(); return; }
  const step = () => {
    if (!root.isConnected) return;
    if (seen && !document.hidden) { k++; place(); }
    timer = setTimeout(step, k < 1 ? 700 : 2800);
  };
  timer = setTimeout(step, 500);
  new IntersectionObserver(([en]) => { seen = en.isIntersecting; }).observe(root);
}
const wireAllMsgs = (scope = document) => scope.querySelectorAll("[data-msg]").forEach(wireMsgs);

// ---------- Sheets: the booking, the free call and the app, each apart from the page ----------
// Phones: a sheet over the lower part of the screen, rising on the iOS sheet's curve; it follows a
// finger down and closes past a third, or on a flick. Computers: a card in the middle of the
// screen that settles in from a little smaller. Both close with their own buttons, a click outside,
// or Escape (at once: keys don't animate).
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const SHEET_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";   // the iOS sheet's curve
const sheets = {};
function makeSheet(id) {
  const d = document.createElement("dialog");
  d.className = `asheet asheet--${id}`;
  d.innerHTML = `<div class="asheet__panel" data-asheet-panel><span class="asheet__grab" aria-hidden="true"></span><div class="asheet__body" data-asheet-body></div><button class="asheet__x" type="button" aria-label="Close" data-asheet-close>${I.x}</button></div>`;
  document.body.append(d);
  const panel = d.querySelector("[data-asheet-panel]");
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-asheet-close]")) closeSheet(id); });
  d.addEventListener("cancel", (e) => { e.preventDefault(); closeSheet(id, true); });
  // A swipe down (phones): the sheet follows the finger 1:1 (and resists going up), then closes if
  // it went a third of the way or was flicked; otherwise it springs back.
  let drag = null;
  panel.addEventListener("pointerdown", (e) => {
    if (!PHONE.matches || e.button !== 0 || e.target.closest("a, button")) return;
    drag = { id: e.pointerId, y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0 };
    panel.setPointerCapture(e.pointerId);
    panel.style.transition = "none";
  });
  panel.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dt = Math.max(1, e.timeStamp - drag.t);
    drag.v = (e.clientY - drag.y) / dt;
    drag.y = e.clientY; drag.t = e.timeStamp;
    const dy = e.clientY - drag.y0;
    panel.style.transform = `translateY(${dy >= 0 ? dy : -(-dy * 0.55 * 40) / (40 + -dy * 0.55)}px)`;
  });
  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = drag.y - drag.y0, v = drag.v;
    drag = null;
    if (dy > panel.offsetHeight / 3 || (v > 0.5 && dy > 8)) closeSheet(id);
    else { panel.style.transition = `transform 420ms ${SHEET_EASE}`; panel.style.transform = ""; }
  };
  panel.addEventListener("pointerup", release);
  panel.addEventListener("pointercancel", release);
  return (sheets[id] = d);
}
function openSheet(id, html, title) {
  const d = sheets[id] || makeSheet(id);
  if (d.open) return;
  const panel = d.querySelector("[data-asheet-panel]");
  panel.style.transition = ""; panel.style.transform = "";
  d.querySelector("[data-asheet-body]").innerHTML = html;
  d.setAttribute("aria-labelledby", title);
  d.classList.remove("is-closing");
  d.showModal();
  // A pop-up that opens by itself (no tap or key just before) takes focus on its panel, so no
  // focus ring shows on Not now; one the student opened puts focus on its safe choice.
  const byHand = !navigator.userActivation || navigator.userActivation.isActive;
  ((byHand && d.querySelector("[data-autofocus]")) || panel).focus({ preventScroll: true });
  wireAllMsgs(d);
}
function closeSheet(id, now) {
  const d = sheets[id];
  if (!d?.open || d.classList.contains("is-closing")) return Promise.resolve();
  if (now || still()) { d.close(); return Promise.resolve(); }
  const panel = d.querySelector("[data-asheet-panel]");
  d.classList.add("is-closing");
  if (PHONE.matches) { panel.style.transition = `transform 300ms ${SHEET_EASE}`; panel.style.transform = "translateY(100%)"; }
  return new Promise((r) => setTimeout(() => { d.classList.remove("is-closing"); d.close(); panel.style.transition = ""; panel.style.transform = ""; r(); }, PHONE.matches ? 300 : 180));
}
const closeAll = () => Object.keys(sheets).forEach((id) => closeSheet(id, true));

// Booking: every ask opens it. A pop-up that asked first steps aside, then the sheet rises.
async function openBook() {
  for (const id of ["call", "app"]) if (sheets[id]?.open) await closeSheet(id);
  const nx = document.querySelector("[data-nx]");
  if (nx?.open) nx.close();
  openSheet("book", bookBody(), "bk-title");
}

// The free call, offered once a visit (prototype settings: Pop-up). Phones: the messages over a
// phone, as Apple's alert screens do. Computers: a card in the middle of the screen, students like
// you drifting past at its top, the app's icon, one line, and the free call.
const popTiles = (xs) => xs.map((x, i) => (i % 2 || !x.photo
  ? `<span class="pop__tile pop__tile--logo"><img src="${logo(x.logo)}" alt=""></span>`
  : `<span class="pop__tile"><img class="pop__photo" src="${photoSrc(x)}" alt=""><span class="pop__who"><b>${esc(who(x))}</b><small>${esc(x.uni)}</small></span></span>`)).join("");
const popRow = (xs, cls) => `<span class="pop__row ${cls}"><span class="pop__run">${popTiles(xs)}${popTiles(xs)}</span></span>`;
const callBody = () => (PHONE.matches
  ? `<div class="pop pop--phone">
      ${msgArt("call")}
      <h2 class="pop__title" id="pop-title">Start with a free call</h2>
      <p class="pop__sub">An expert goes through your profile with you and plans your next steps.</p>
      ${bookBtn("Book a free call", "ds-btn--48 ds-btn--block pop__cta")}
      <button class="asheet__later" type="button" data-asheet-close data-autofocus>Not now</button>
    </div>`
  : `<div class="pop">
      <div class="pop__art" aria-hidden="true"><span class="pop__tilt">${popRow(similar, "pop__row--a")}${popRow([...similar].reverse(), "pop__row--b")}</span></div>
      ${appIcon(64, "pop__icon")}
      <span class="pop__pill">Free expert call</span>
      <h2 class="pop__title" id="pop-title">Know where you stand <span class="pop__accent">before you apply</span></h2>
      <p class="pop__sub">An expert goes through your profile with you and tells you what to work on first.</p>
      <div class="pop__ctas">
        <button class="ds-btn ds-btn--white ds-btn--48" type="button" data-asheet-close data-autofocus><span class="ds-btn__face">Maybe later</span></button>
        ${bookBtn("Book a free call", "ds-btn--48")}
      </div>
    </div>`);
// The app, on phones, as a store card: students like you drifting past in three columns (the
// middle one the other way), soft on every side; the app's icon over their foot on a slow warm
// glow; a tag, the words, both stores (the phone's own first, the one dark button). The way out is
// the quiet cross in the corner, still a full 44px tap, or a swipe down, or a tap outside.
const APP_COLS = [0, 1, 2].map((c) => [0, 1, 2, 3].map((k) => FACES[(c * 2 + k) % FACES.length]));
// A student's card: their photo with their university's crest on its corner, their name and the
// university.
const appCard = (x) => `<span class="apc"><span class="apc__who"><img class="apc__photo" src="${photoSrc(x)}" alt=""><span class="apc__badge"><img src="${mark(x.logo)}" alt=""></span></span><span class="apc__text"><b>${esc(who(x))}</b><span>${esc(x.short)}</span></span></span>`;
// A store badge, as the stores draw theirs: a small line over the store's name. Two fit side by side.
const storeCta = (k, dark) => { const s = STORES[k]; return `<a class="store store--cta${dark ? "" : " store--white"}" href="${s.href}" target="_blank" rel="noopener" aria-label="${s.small} ${s.name}">${s.mark}<b><small>${s.small}</small>${s.name}</b></a>`; };
const appBody = () => `
  <div class="apb">
    <div class="apb__art" aria-hidden="true">
      <span class="apb__cols">${APP_COLS.map((col, c) => `<span class="apb__col apb__col--${c}"><span class="apb__track">${[...col, ...col].map(appCard).join("")}</span></span>`).join("")}</span>
      <span class="apb__halo"></span>
      <span class="apb__aura"></span>
      ${appIcon(72, "apb__icon")}
    </div>
    <span class="pop__pill">On iPhone and Android</span>
    <h2 class="apb__title" id="app-title">Your expert, <span class="pop__accent">in your pocket</span></h2>
    <p class="pop__sub">${APP_LINE}</p>
    <div class="apb__stores">${storeOrder.map((k, i) => storeCta(k, i === 0)).join("")}</div>
  </div>`;

// The app, on computers: a small notice in the top right that leaves on its own unless the pointer
// rests on it.
let note = null, noteTimer = 0;
function showNote() {
  if (!note) {
    note = document.createElement("aside");
    note.className = "anote";
    note.setAttribute("aria-labelledby", "anote-title");
    note.innerHTML = `
      ${appIcon(40, "anote__icon")}
      <div class="anote__text">
        <p class="anote__title" id="anote-title">Ambitio is on your phone too</p>
        <p class="anote__line">${APP_LINE}</p>
        <div class="anote__stores">${storeOrder.map(storeLink).join("")}</div>
      </div>
      <button class="anote__x" type="button" aria-label="Close" data-anote-close>${I.x}</button>`;
    document.body.append(note);
    note.querySelector("[data-anote-close]").addEventListener("click", () => hideNote());
    const rest = (on) => () => { clearTimeout(noteTimer); if (!on) noteTimer = setTimeout(() => hideNote(), 4000); };
    note.addEventListener("pointerenter", rest(true));
    note.addEventListener("pointerleave", rest(false));
    note.addEventListener("focusin", rest(true));
  }
  note.hidden = false;
  void note.offsetWidth;   // start from the hidden state, so it slides in
  note.classList.add("is-on");
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => hideNote(), 10000);
}
function hideNote(now) {
  if (!note || note.hidden) return;
  clearTimeout(noteTimer);
  note.classList.remove("is-on");
  if (now || still()) { note.hidden = true; return; }
  setTimeout(() => { if (!note.classList.contains("is-on")) note.hidden = true; }, 240);
}

// ---------- The pop-up, once a visit (prototype settings: Pop-up and Pop-up shows) ----------
// What: the free call (our pick: the page's goal) or the app. When: a moment after landing, once
// the student has scrolled past the ask, or never. Picking one in the panel shows it again.
// Never in the live view, on the page behind the prototype's phone frame (the page inside the
// frame offers it), or in the small previews on other pages (phones.html).
const POPS = ["call", "app"];
const PROMPTS = ["landing", "scroll", "off"];
const OFFERED_KEY = "ambitio-app-offered";
const ss = {
  get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch {} },
};
let popWhat = (() => { const v = params.get("pop") || ss.get("ambitio-proto-pop"); return POPS.includes(v) ? v : "call"; })();
let appPrompt = (() => { const v = params.get("app") || ss.get("ambitio-proto-app"); return PROMPTS.includes(v) ? v : "landing"; })();
const preview = (() => { try { return window.self !== window.top && !/flow-dashboard\.html$/.test(parent.location.pathname); } catch { return true; } })();
let offerTimer = 0;
function offerApp(force) {
  if (LIVE || preview || document.documentElement.classList.contains("pdev-on")) return;
  if (!force && (appPrompt === "off" || ss.get(OFFERED_KEY))) return;
  if (Object.values(sheets).some((d) => d.open)) return;   // never over a sheet the student opened
  ss.set(OFFERED_KEY, "1");
  // On the App Home the app is already the top of the page, so the pop-up offers the free call.
  if (popWhat === "call" || appHome()) openSheet("call", callBody(), "pop-title");
  else if (PHONE.matches) openSheet("app", appBody(), "app-title");
  else showNote();
}
function pastTheAsk() {
  const ask = document.querySelector(".home__main > :first-child");
  if (ask && ask.getBoundingClientRect().bottom < 0) { document.removeEventListener("scroll", pastTheAsk, true); offerApp(); }
}
function armOffer(force) {
  clearTimeout(offerTimer);
  document.removeEventListener("scroll", pastTheAsk, true);
  if (appPrompt === "landing") offerTimer = setTimeout(() => offerApp(force), force ? 300 : PHONE.matches ? 1800 : 1200);
  else if (appPrompt === "scroll") document.addEventListener("scroll", pastTheAsk, { capture: true, passive: true });
}
if (!LIVE) {
  armOffer();
  const again = () => { ss.set(OFFERED_KEY, ""); closeAll(); hideNote(true); if (appPrompt === "scroll") scrollTo(0, 0); armOffer(true); };
  window.addEventListener("proto:app", (e) => { if (PROMPTS.includes(e.detail)) { appPrompt = e.detail; again(); } });
  window.addEventListener("proto:pop", (e) => { if (POPS.includes(e.detail)) { popWhat = e.detail; if (appPrompt === "off") appPrompt = "landing"; again(); } });
}

// Draw the page. Ours has its own top on phones, so crossing 600px (turning a tablet, resizing a
// window) draws it again.
function draw() {
  document.body.classList.toggle("is-phone", !LIVE && PHONE.matches);
  document.body.classList.toggle("is-apphome", appHome());
  panelEl.innerHTML = header + `<div class="dash__body">${LIVE ? live : ours()}</div>`;
  if (!LIVE) { wireOurs(); wireMarquee(); wireAllMsgs(panelEl); }
  // The cards behind the app's icon rest while the top is off screen.
  const hero = panelEl.querySelector(".apphero");
  if (hero) new IntersectionObserver(([en]) => hero.classList.toggle("is-away", !en.isIntersecting)).observe(hero);
}
PHONE.addEventListener("change", () => { if (!LIVE) { closeAll(); hideNote(true); draw(); } });
draw();
// ?at=desk opens Home at the computer card (the phones page shows each card this way). This page
// scrolls itself only, so a frame showing it leaves the page around it where it is.
function toDesk() {
  const el = document.querySelector(".desk");
  if (el) scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - (innerHeight - el.offsetHeight) / 2));
}
if (params.get("at") === "desk") requestAnimationFrame(toDesk);

// ---------- Jumps, and links that lead outside the prototype ----------
const toProfile = (smooth) => {
  const el = document.getElementById("profile");
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  el.classList.remove("is-focus"); void el.offsetWidth; el.classList.add("is-focus");
};
if (focus) toProfile(false);

// Copy link (phones, App): the dashboard's address, to open on a computer.
document.addEventListener("click", async (e) => {
  if (!e.target.closest("[data-copy-link]")) return;
  const btn = e.target.closest("[data-copy-link]");
  try {
    await navigator.clipboard.writeText(DESK_URL);
    const say = btn.closest(".desk")?.querySelector("[data-copy-say]");
    if (!btn.classList.contains("desk__link")) { toast("Link copied. Open it on your computer."); return; }
    btn.classList.add("is-copied");
    if (say) say.textContent = "Link copied. Open it on your computer.";
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.classList.remove("is-copied"); if (say) say.textContent = ""; }, 2400);
  } catch { toast("Couldn’t copy. On your computer, go to dashboard.ambitio.club"); }
});
// Email me the link (Computer card: Email me). Prototype only: it waits a moment, then says sent.
// Offline, it says so and stays ready to try again.
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-desk-email]");
  if (!btn) return;
  const box = btn.closest("[data-desk-send]"), say = btn.closest(".desk").querySelector("[data-copy-say]");
  if (!navigator.onLine) { toast(OFFLINE); return; }
  if (box.classList.contains("is-busy") || box.classList.contains("is-sent")) return;
  box.classList.add("is-busy"); btn.setAttribute("aria-disabled", "true");
  if (say) say.textContent = "Sending the link.";
  await new Promise((r) => setTimeout(r, 900));
  box.classList.remove("is-busy"); box.classList.add("is-sent");
  if (say) say.textContent = `Link sent to ${btn.closest(".desk").querySelector(".desk__to b").textContent}.`;
});

document.addEventListener("click", (e) => {
  const jump = e.target.closest("[data-jump]");
  if (jump) { e.preventDefault(); toProfile(true); return; }
  const el = e.target.closest("[data-toast]");
  if (!el) return;
  e.preventDefault();
  toast(el.dataset.toast);
});
window.addEventListener("offline", () => toast(OFFLINE));
