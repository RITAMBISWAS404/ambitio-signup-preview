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
import { ICONS, ICON_DEFS } from "./dash-icons.js?v=131";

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
// In a square, only the university's symbol (its crest, letter or torch), cut from the full logo.
const mark = (k) => `assets/stories/mark-${k}.png`;
const score = (x) => (countries.includes(x.country) ? 2 : 0) + (x.degree === a.degree ? 1 : 0);
const stories = [...STORIES].sort((x, y) => score(y) - score(x)).slice(0, 4);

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
      <span class="upsell__icon">${I.eliteOn}</span>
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

// Phones (ours only): the app's tab bar
if (!LIVE) {
  document.querySelector("[data-tabs]").innerHTML = [["Home", "home", "homeOn", true], ["Explore", "book"], ["Ask AI", "ai"], ["Profile", "chart"]]
    .map(([nm, ic, icOn, on]) => `<a class="dash__tab${on ? " is-on" : ""}" href="#" ${on ? 'aria-current="page"' : soon(nm)}>${I[on ? icOn : ic]}<span>${say(nm)}</span></a>`).join("");
}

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
      .map(([nm, k, dest]) => `<a class="quick__item ds-card ds-card--tap" href="#" ${soon(dest)}><img src="assets/dash/quick-${k}.svg?v=131" alt="" width="44" height="44"><span>${nm}</span></a>`).join("")}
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
    <span class="ask__icon r16" aria-hidden="true">${I.askAiOn}</span>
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
const PROGRAMS = isPhD
  ? [[`PhD in ${subject}`, "max-planck", "Max Planck Institute", "Germany"], [`PhD in ${subject}`, "eth-zurich", "ETH Zürich", "Switzerland"], [`PhD in ${subject}`, "tu-delft", "TU Delft", "Netherlands"], [`PhD in ${subject}`, "essex", "University of Essex", "UK"]]
  : a.degree === "MBA"
    ? [["MBA", "cambridge-judge", "Cambridge Judge Business School", "UK"], ["MBA", "stanford", "Stanford University", "USA"], ["MBA", "nyu", "New York University", "USA"], ["MBA", "purdue", "Purdue University", "USA"]]
    : [[`MS in ${subject}`, "purdue", "Purdue University", "USA"], [`MSc in ${subject}`, "eth-zurich", "ETH Zürich", "Switzerland"], [`MS in ${subject}`, "nyu", "New York University", "USA"], [`MSc in ${subject}`, "tu-delft", "TU Delft", "Netherlands"]];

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
    <span class="help__icon r8" aria-hidden="true">${TIER.icon}</span>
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
const ours = () => `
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
  ${nextStep}`;


// ---------- Phones (ours): the top of Home ----------
// On a phone people mostly decide whether to talk to us, so Home goes in this order (see "Home
// hierarchy and conversion plan" in the team's research folder):
//   1. the ask: one banner and the screen's one dark button, for the free call (Phone top)
//   2. proof: similar students' admits on a slow strip
//   3. the profile card, its button white
//   then the page as it is. The app is never part of the page; a pop-up offers the free call or
//   the app once a visit (Pop-up).
// Eight looks for the ask; every button in them opens the booking sheet:
//   hero      our pick: a free profile audit, on a beam of light through the app
//   slots     today's free times; a time opens the sheet with it picked
//   audit     a preview of the audit, its scores frosted until the call
//   alert     the app's alerts about the audit arriving on a phone's lock screen
//   messages  messages about the call arriving over a phone, students like you underneath
//   pen       your profile on paper, an expert's pen marking what to fix first
//   radar     your profile's shape, drawn as it's read, the free call beside it
//   spark     a question typed and sent, the answer drafted under a star
// No greeting on any of them: the height goes to the ask.
// The warm light sits only in the middle of each look and fades to white towards the top: the
// header above and the tab bar below stay on white.
const PHONE = matchMedia("(max-width: 600px)");
const TOPS = ["hero", "slots", "audit", "alert", "messages", "pen", "radar", "spark"];
let topLook = (() => { let v = params.get("top"); try { v = v || sessionStorage.getItem("ambitio-proto-top"); } catch {} return TOPS.includes(v) ? v : "hero"; })();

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
const appIcon = (s, cls = "") => `<span class="appicon${cls ? ` ${cls}` : ""}" style="--s:${s}px;--r:${Math.ceil(s / 8) * 2}px" aria-hidden="true"><img src="assets/dash/app-icon.png?v=131" alt="" width="${s}" height="${s}"></span>`;

// Hero: a free profile audit, in the poster's form (finqube): one beam of light through the app. A
// busy plan sits on the left, a clear one on the right, mirrored, so the picture has one shape. It
// plays once as it opens: the light opens from the app, the questions slide in, the answers come
// out of the app. Then it rests: warm light turns slowly around the app, a glint crosses it now
// and then, and the cards float. Every line of light fades out well before the screen's edges.
// Sample content.
const RAIL = 96;   // how far from the middle the curves are at the screen's edges (px)
const sheetCells = ["", "", "a", "", "", "r", "", "a"].map((c) => `<i${c ? ` class="is-${c}"` : ""}></i>`).join("");
const HERO_BITS = [
  ["l", "up", 560, `<span class="hero2__chat">Is my profile good enough?</span>`],
  ["l", "down", 660, `<span class="hero2__sheet"><span class="hero2__file">${I.docText}<span>unis_v3.xlsx</span></span><span class="hero2__grid">${sheetCells}</span></span>`],
  ["r", "up", 1060, `<span class="hero2__card"><i class="hero2__ring"></i><span><small>Profile audit</small><b>Ready</b></span></span>`],
  ["r", "down", 1160, `<span class="hero2__card"><i class="hero2__tile">${I.headphone}</i><span><small>Expert call</small><b>Thu, 5 pm</b></span></span>`],
];
const heroBit = ([side, row, d, html]) => `<span class="hero2__bit hero2__bit--${side} hero2__bit--${row}" style="--d:${d}ms"><span class="hero2__float">${html}</span></span>`;
// The beam: two horns of light (red coming in, amber going out), pinched at the app, and a fine
// curve along each, drawn in light that fades to nothing towards the edges; then a thin bright line
// through the app (outside the drawing, so it moves on its own).
const curve = (sx) => `M${sx * 220} ${-RAIL}Q${sx * 110} 0 0 0Q${sx * 110} 0 ${sx * 220} ${RAIL}`;
const horn = (sx, k) => `M${sx * 220} ${-RAIL * k}Q${sx * 110} 0 0 0Q${sx * 110} 0 ${sx * 220} ${RAIL * k}Z`;
const heroBeam = `
  <svg class="hero2__beam" viewBox="-220 -140 440 280" aria-hidden="true">
    <defs>
      <linearGradient id="h2-in" x1="-220" x2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#B1060F" stop-opacity="0"/><stop offset=".5" stop-color="#B1060F" stop-opacity=".16"/><stop offset="1" stop-color="#ED9C00" stop-opacity=".5"/></linearGradient>
      <linearGradient id="h2-out" x1="220" x2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#ED9C00" stop-opacity="0"/><stop offset=".5" stop-color="#ED9C00" stop-opacity=".22"/><stop offset="1" stop-color="#ED9C00" stop-opacity=".55"/></linearGradient>
      <linearGradient id="h2-cin" x1="-200" x2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#B1060F" stop-opacity="0"/><stop offset=".55" stop-color="#B1060F" stop-opacity=".26"/><stop offset="1" stop-color="#ED9C00" stop-opacity=".7"/></linearGradient>
      <linearGradient id="h2-cout" x1="200" x2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#ED9C00" stop-opacity="0"/><stop offset=".55" stop-color="#ED9C00" stop-opacity=".38"/><stop offset="1" stop-color="#ED9C00" stop-opacity=".8"/></linearGradient>
      <filter id="h2-soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    <g class="hero2__horns" filter="url(#h2-soft)">
      <path fill="url(#h2-in)" d="${horn(-1, 1.6)}" opacity=".45"/><path fill="url(#h2-out)" d="${horn(1, 1.6)}" opacity=".45"/>
      <path fill="url(#h2-in)" d="${horn(-1, 1)}"/><path fill="url(#h2-out)" d="${horn(1, 1)}"/>
    </g>
    <g class="hero2__curves" fill="none" stroke-width="1.5" stroke-linecap="round">
      <path stroke="url(#h2-cin)" d="${curve(-1)}"/><path stroke="url(#h2-cout)" d="${curve(1)}"/>
    </g>
  </svg>
  <span class="hero2__line"></span>`;
const hero = () => `
  <section class="hero2" aria-labelledby="hero2-title">
    <h2 class="hero2__title" id="hero2-title">Get a free <span class="hero2__mark"><span class="hero2__sel" aria-hidden="true"><i class="hero2__h hero2__h--a"></i><i class="hero2__h hero2__h--b"></i></span>profile audit</span></h2>
    <p class="hero2__sub">An expert looks at your profile and tells you what to do next.</p>
    <div class="hero2__stage" aria-hidden="true">
      ${heroBeam}
      <span class="hero2__aurora"></span>
      <span class="hero2__halo"></span>
      ${appIcon(80, "hero2__icon")}
      ${HERO_BITS.map(heroBit).join("")}
    </div>
    <button class="ds-btn ds-btn--dark ds-btn--48 ds-btn--block hero2__cta" type="button" data-book><span class="ds-btn__face"><span class="ds-arrow-label">Book a free call${I.arrow}</span></span></button>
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
      <span class="bk__icon" aria-hidden="true">${I.headphone}</span>
      <h2 class="bk__title" id="bk-title">Book your free call</h2>
      <p class="bk__sub">An expert calls you at the time you pick and goes through your profile with you.</p>
    </div>
    <div class="bk__pick">${bookPick()}</div>
    <div class="bk__foot" data-bk-cta>${bookCta()}</div>`}</div>`;

// Every ask's button: it opens the booking sheet.
const bookBtn = (label, cls = "") => `<button class="ds-btn ds-btn--dark ${cls}" type="button" data-book><span class="ds-btn__face"><span class="ds-arrow-label">${label}${I.arrow}</span></span></button>`;

// Slots: the next free times, right on Home. A time opens the booking sheet with it picked.
const slotsTeaser = () => {
  if (slotState === "loading") return `<p class="slots__label">Free today</p>${slotSk}`;
  if (slotState === "error") return slotErr;
  if (slotState === "empty") return `<div class="slots__msg"><p>No times left today.</p><button class="slots__link" type="button" data-book data-book-day="tomorrow">See tomorrow</button></div>`;
  return `<p class="slots__label">Free today</p><div class="slots__times">${DAYS.today.map((t) => `<button class="slots__time" type="button" data-book data-book-time="${t}">${t === "Now" ? `<i class="slots__now" aria-hidden="true"></i>Now` : t}</button>`).join("")}</div>`;
};
const slots = () => `
  <section class="slots" aria-labelledby="slots-title">
    <h2 class="slots__title" id="slots-title">Talk to an expert, <span class="slots__accent">free</span></h2>
    <p class="slots__sub">Pick a time and we’ll call you.</p>
    <div class="slots__card" data-slots-card>${slotsTeaser()}</div>
    <div class="slots__foot">${bookBtn("Book a free call", "ds-btn--48 ds-btn--block")}</div>
  </section>`;

// Audit: what the free audit covers, its scores frosted until the call. The bars fill once and the
// frost settles over them; a glint crosses it now and then. No numbers: the bars are a picture.
const AUDIT_ROWS = isPhD ? ["Academics", "Research", "Publications", "Funding fit"]
  : a.degree === "MBA" ? ["Academics", "GMAT", "Work experience", "Leadership"]
  : ["Academics", "Test scores", "Work experience", "Extracurriculars"];
const AUDIT_FILL = [0.78, 0.52, 0.66, 0.4];
const audit = () => `
  <section class="audb" aria-labelledby="audb-title">
    <h2 class="audb__title" id="audb-title">See where your <span class="audb__accent">profile stands</span></h2>
    <p class="audb__sub">An expert scores your profile and walks you through it, free.</p>
    <p class="visually-hidden">The audit looks at your ${list(AUDIT_ROWS.map((r, i) => (i && r !== "GMAT" ? r.toLowerCase() : r)))}.</p>
    <div class="audb__card" aria-hidden="true">
      <div class="audb__head"><span class="audb__tile">${I.task}</span><b>Profile audit</b><span class="audb__free">Free</span></div>
      <div class="audb__rows">
        ${AUDIT_ROWS.map((r, i) => `<div class="audb__row" style="--i:${i}"><span>${r}</span><i class="audb__bar"><b style="--f:${AUDIT_FILL[i]}"></b></i></div>`).join("")}
        <span class="audb__frost"><span class="audb__lock">${I.lock}<span>Unlocks on your call</span></span></span>
      </div>
    </div>
    <button class="ds-btn ds-btn--dark ds-btn--48 ds-btn--block audb__cta" type="button" data-book><span class="ds-btn__face"><span class="ds-arrow-label">Get my free audit${I.arrow}</span></span></button>
  </section>`;

// Alert: get your profile audited. A real phone's lock screen, where the app's alerts about the
// audit arrive in order (the invite, the call, the audit), then clear together and start again;
// then the free call. Sample content, short enough for one line each.
const ALERTS = [
  ["Free profile audit", "Pick a time to talk."],
  ["Call booked for 5 pm", "Join from the app."],
  ["Your audit is ready", "See what to work on first."],
];
const STATUS = `<svg viewBox="0 0 17 11" aria-hidden="true"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="4.6" y="5" width="3" height="6" rx=".8"/><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8"/><rect x="13.8" y="0" width="3" height="11" rx=".8"/></svg><svg viewBox="0 0 15 11" aria-hidden="true"><path d="M7.5 2.3c2 0 3.8.8 5.2 2.1l1.1-1.1A8.8 8.8 0 007.5.7 8.8 8.8 0 001.2 3.3l1.1 1.1A7.3 7.3 0 017.5 2.3zm0 3.2c1.1 0 2.1.4 2.9 1.1l1.1-1.1a5.8 5.8 0 00-8 0l1.1 1.1c.8-.7 1.8-1.1 2.9-1.1zm0 3.1c-.4 0-.8.2-1.1.5L7.5 10.2l1.1-1.1c-.3-.3-.7-.5-1.1-.5z"/></svg><svg viewBox="0 0 26 12" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2"/><path d="M24 4v4c.8-.3 1.3-1.1 1.3-2S24.8 4.3 24 4z" fill-opacity=".4"/></svg>`;
const lockScreen = `
  <div class="halert__phone" aria-hidden="true">
    <div class="halert__screen">
      <span class="halert__wall"></span>
      <span class="halert__island"></span>
      <span class="halert__status">${STATUS}</span>
      <span class="halert__date">Thursday</span>
      <span class="halert__clock">9:41</span>
      ${ALERTS.map(([t, line], i) => `<span class="halert__note halert__note--${i}" style="--i:${i}">${appIcon(32)}<span class="halert__text"><span class="halert__row"><b>${t}</b><small>now</small></span><span>${line}</span></span></span>`).join("")}
    </div>
  </div>`;
const alerts = () => `
  <section class="halert" aria-labelledby="halert-title">
    <h2 class="halert__title" id="halert-title">Get your profile audited</h2>
    <p class="halert__line">An expert looks at your profile and tells you what to do next.</p>
    ${lockScreen}
    <button class="ds-btn ds-btn--dark ds-btn--48 ds-btn--block halert__cta" type="button" data-book><span class="ds-btn__face"><span class="ds-arrow-label">Book a free call${I.arrow}</span></span></button>
  </section>`;

// ---------- Four illustrated looks: the picture first, then the words, then the free call ----------
// From the team's references (Apple's alert screen, editorial covers): one drawing on a warm wash
// that rises from below the drawing and fades out on every side, so the header above stays on
// white. Ink and white carry the drawing; red and amber only mark the one thing that matters.
// Each plays as it opens, then keeps a little life of its own. Sample content.
const illPill = (t) => `<span class="ill__pill">${t}</span>`;
const illWords = (id, tag, title, sub, cta) => `
    ${illPill(tag)}
    <h2 class="ill__title" id="${id}">${title}</h2>
    <p class="ill__sub">${sub}</p>
    ${bookBtn(cta, "ds-btn--48 ds-btn--block ill__cta")}`;
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.7 6.4 5.6 11.3 12 12-6.4.7-11.3 5.6-12 12-.7-6.4-5.6-11.3-12-12C6.4 11.3 11.3 6.4 12 0z"/></svg>`;
const initial = esc(first[0].toUpperCase());

// Messages (Apple's alert screen): a phone stands behind, pale and soft at its foot; messages about
// the call arrive over it one at a time, the newest on top, the oldest fading out below; students
// like you float underneath. Made-up names.
const MSGS = {
  call: [
    ["app", "Call booked", "Thursday, 6:00 pm", "now"],
    ["M", "Meera, your expert", "Looking forward to our call.", "2m"],
    ["app", "Your audit is ready", "See what to work on first.", "now"],
    ["M", "Meera", "Here’s your plan for this month.", "1h"],
  ],
  app: [
    ["M", "Meera sent you a message", "Tap to reply.", "now"],
    ["app", "Your call starts soon", "Join from the app.", "10m"],
    ["app", "New programs for you", "Matched to your profile.", "1h"],
    ["M", "Meera", "Your shortlist is ready.", "2h"],
  ],
};
const msgAv = (who) => (who === "app" ? appIcon(40, "msg__av") : `<span class="msg__av msg__av--p">${who}${appIcon(18, "msg__badge")}</span>`);
const msgArt = (kind) => `
  <div class="msg" data-msg aria-hidden="true">
    <span class="msg__glow"></span>
    <span class="msg__phone"><span class="msg__screen"><span class="msg__island"></span><span class="msg__date">Thursday 17 December</span><span class="msg__clock">9:41</span></span></span>
    <span class="msg__stack">${MSGS[kind].map(([who, t, line, when]) => `<span class="msg__note" data-pos="3">${msgAv(who)}<span class="msg__text"><b>${t}</b><span>${line}</span></span><small>${when}</small></span>`).join("")}</span>
    <span class="msg__faces">${similar.slice(0, 5).map((x, i) => `<span class="msg__face msg__face--${i}"><img src="assets/stories/${x.photo}.jpg" alt=""></span>`).join("")}</span>
  </div>`;
const messages = () => `
  <section class="ill ill--msg" aria-labelledby="msg-title">
    ${msgArt("call")}
    <h2 class="ill__title" id="msg-title">Start with a free call</h2>
    <p class="ill__sub">An expert goes through your profile with you and plans your next steps.</p>
    ${bookBtn("Book a free call", "ds-btn--48 ds-btn--block ill__cta")}
  </section>`;

// Pen (editorial covers): your profile on paper, and an expert's pen marking what to fix first. It
// writes, tags, rests, then starts again.
const PEN = `<svg viewBox="0 0 132 24" aria-hidden="true"><defs><linearGradient id="pen-nib" x1="0" x2="1"><stop stop-color="#B1060F"/><stop offset="1" stop-color="#ED9C00"/></linearGradient></defs><path d="M0 12 15 5.5v13z" fill="url(#pen-nib)"/><rect x="14" y="4" width="10" height="16" rx="2" fill="#616161"/><rect x="22" y="2" width="96" height="20" rx="10" fill="#212121"/><rect x="30" y="5" width="72" height="3" rx="1.5" fill="#fff" fill-opacity=".14"/><rect x="108" y="1" width="24" height="22" rx="11" fill="#424242"/></svg>`;
const pen = () => `
  <section class="ill ill--pen" aria-labelledby="pen-title">
    <div class="ill__art pen" aria-hidden="true">
      <span class="pen__paper pen__paper--back"></span>
      <span class="pen__sheet">
      <span class="pen__paper">
        <span class="pen__head"><i class="pen__av">${initial}</i><span class="pen__hl"><i></i><i></i></span></span>
        <span class="pen__line" style="--y:70px"></span>
        <span class="pen__line" style="--y:92px;--f:.88"><i class="pen__mark pen__mark--a"></i></span>
        <span class="pen__line" style="--y:114px;--f:.94"><i class="pen__mark pen__mark--b"></i></span>
        <span class="pen__line" style="--y:136px;--f:.64"></span>
        <span class="pen__line" style="--y:158px;--f:.82"></span>
      </span>
        <span class="pen__tag">Fix first</span>
        <span class="pen__pen">${PEN}</span>
      </span>
    </div>
    ${illWords("pen-title", "Profile audit", "Get a free profile review", "An expert goes through your profile and marks what to fix first.", "Get my free audit")}
  </section>`;

// Radar (a profile card): your profile's shape, drawn as it's read, under a slow sweep; the free
// call waits beside it and a pointer taps it now and then. No numbers or labels: only a picture.
const hexPt = (k, r) => { const t = (Math.PI / 3) * k - Math.PI / 2; return `${(Math.cos(t) * r).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`; };
const hex = (r) => [0, 1, 2, 3, 4, 5].map((k) => hexPt(k, r)).join(" ");
const RADAR = [0.84, 0.58, 0.76, 0.46, 0.7, 0.54];
const radarSvg = `
  <svg class="rad__svg" viewBox="-64 -64 128 128" aria-hidden="true">
    <defs><linearGradient id="rad-fill" x1="0" y1="-1" x2="0" y2="1"><stop stop-color="#ED9C00" stop-opacity=".34"/><stop offset="1" stop-color="#B1060F" stop-opacity=".2"/></linearGradient></defs>
    <g fill="none" stroke="#EEEEEE">${[56, 40, 24].map((r) => `<polygon points="${hex(r)}"/>`).join("")}${[0, 1, 2].map((k) => `<line x1="${hexPt(k, 56).split(",")[0]}" y1="${hexPt(k, 56).split(",")[1]}" x2="${hexPt(k + 3, 56).split(",")[0]}" y2="${hexPt(k + 3, 56).split(",")[1]}"/>`).join("")}</g>
    <g class="rad__shape"><polygon points="${RADAR.map((f, k) => hexPt(k, 56 * f)).join(" ")}" fill="url(#rad-fill)" stroke="#B1060F" stroke-width="1.5" stroke-linejoin="round"/>${RADAR.map((f, k) => `<circle cx="${hexPt(k, 56 * f).split(",")[0]}" cy="${hexPt(k, 56 * f).split(",")[1]}" r="2.5" fill="#B1060F"/>`).join("")}</g>
  </svg>`;
const CURSOR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5 19 11l-6.2 1.6L9.6 19z" fill="#212121" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const radar = () => `
  <section class="ill ill--rad" aria-labelledby="rad-title">
    <div class="ill__art rad" aria-hidden="true">
      <span class="rad__card">
        <span class="rad__tag">Your profile</span>
        <span class="rad__who"><i class="rad__av">${initial}</i><b>${esc(first)}</b><span class="rad__lines"><i></i><i></i></span></span>
        <span class="rad__chart"><span class="rad__clip"><span class="rad__sweep"></span></span>${radarSvg}</span>
      </span>
      <span class="rad__call"><i class="rad__tile">${I.headphone}</i><span><b>Free expert call</b><small>Pick a time</small></span></span>
      <span class="rad__cursor">${CURSOR}</span>
      ${[0, 1, 2].map((i) => `<span class="rad__star rad__star--${i}">${STAR}</span>`).join("")}
    </div>
    ${illWords("rad-title", "Where you stand", "Your profile, read by an expert", "See what’s strong and what to work on, on a free call.", "Book a free call")}
  </section>`;

// Spark (a composer): a question is typed and sent, and the answer is drafted line by line under a
// four-pointed star in the brand's red into amber.
const SPARK_Q = "Which programs fit my profile?";
const spark = () => `
  <section class="ill ill--spk" aria-labelledby="spk-title">
    <div class="ill__art spk" aria-hidden="true">
      <span class="spk__glow"></span>
      <span class="spk__card">
        <span class="spk__top">${I.arrowLeft}<i></i></span>
        <span class="spk__chips"><i></i><i></i></span>
        <span class="spk__lines">${["100%", "86%", "64%"].map((w, i) => `<i style="--w:${w};--i:${i}"><b></b></i>`).join("")}</span>
        <span class="spk__box"><i class="spk__wand">${STAR}</i><span class="spk__q">${SPARK_Q.split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ")}</span><i class="spk__send">${I.arrowUp}</i></span>
      </span>
      <span class="spk__star"></span>
    </div>
    ${illWords("spk-title", "Free expert call", "Ask an expert anything", "Bring your questions to a free call. We’ll go through each one.", "Book a free call")}
  </section>`;

const APP = { hero, slots, audit, alert: alerts, messages, pen, radar, spark };

// Proof, right under the ask: similar students' admits on a slow strip (the website's testimonial
// cards, marked "confirm before use"), those with your countries and degree first. Hover, or touch
// and hold, to stop it; it also rests while off screen. With reduced motion it stands still and
// scrolls by hand. Dashboard data: loading shows still placeholders; with no stories, or when they
// fail to load, it steps aside (a strip of proof with nothing in it helps no one).
const similar = [...STORIES].sort((x, y) => score(y) - score(x));
const mqCard = (x) => `
  <li class="mq__card">
    <span class="mq__who"><img class="mq__photo" src="assets/stories/${x.photo}.jpg" alt=""><span class="mq__badge"><img src="${mark(x.logos[0])}" alt=""></span></span>
    <span class="mq__text"><b>${esc(x.short)}</b><span>${esc(x.prog)}</span></span>
  </li>`;
const mqSkeleton = `<li class="mq__card"><span class="sk sk--photo"></span><span class="sk__lines">${sk("88px")}${sk("168px")}</span></li>`;
const marquee = (state) => {
  if (state === "empty" || state === "error") return "";
  const still = state === "loading";
  const group = (hide) => `<ul class="mq__group" role="list"${hide ? ' aria-hidden="true"' : ""}>${still ? mqSkeleton.repeat(3) : similar.map(mqCard).join("")}</ul>`;
  return `
  <section class="mq" aria-labelledby="mq-title"${still ? ' aria-busy="true"' : ""}>
    <div class="mq__head">
      <h2 class="mq__title" id="mq-title">Students like you got in</h2>
      <a class="sec__all" href="#" ${soon("Admit Finder")}>View all${I.chevRight}</a>
    </div>
    <div class="mq__view${still ? " is-still" : ""}" data-mq><div class="mq__track">${group(false)}${still ? "" : group(true)}</div></div>
  </section>`;
};

// The top of Home: on phones the ask, the proof, then the profile card with a white button;
// elsewhere the profile card alone, its button dark.
const top = () => (!PHONE.matches ? banner() : `${APP[topLook]()}<div class="mq-slot" data-mq-slot>${marquee(data)}</div>${banner(false)}`);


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
    slotState = data; teaserDraw(); bookDraw("times");
  });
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
  // Booking: every ask opens the sheet (a time on Home opens it with that time picked). In it, the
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
      slotState = "loading"; teaserDraw(); bookDraw("times");
      await wait(900);
      slotState = "ready"; teaserDraw(); bookDraw("times");
    }
  });

  // The next-step card: opens from a locked stage and from the guidance card.
  document.addEventListener("click", (e) => { if (e.target.closest("[data-nextstep]")) document.querySelector("[data-nx]")?.showModal(); });
}

// What the drawn page does: Ask me anything and the next-step card.
function wireOurs() {
  // Ask me anything: send stays off until there is a question; offline shows an error under the box.
  const form = document.querySelector("[data-ask]");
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

  const nx = document.querySelector("[data-nx]");
  const closeNx = () => {
    if (!nx.open || nx.classList.contains("is-closing")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { nx.close(); return; }
    nx.classList.add("is-closing");
    setTimeout(() => { nx.classList.remove("is-closing"); nx.close(); }, 160);
  };
  nx.addEventListener("click", (e) => { if (e.target === nx || e.target.closest("[data-nx-close]")) closeNx(); });
  nx.addEventListener("cancel", (e) => { e.preventDefault(); closeNx(); });
}

// Slots on Home: drawn again when the times' state changes (Dashboard data, Try again).
function teaserDraw() {
  const card = document.querySelector("[data-slots-card]");
  if (card) card.innerHTML = slotsTeaser();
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
  v.style.setProperty("--dur", `${Math.max(20, Math.round(w / 28))}s`);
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
  (d.querySelector("[data-autofocus]") || panel).focus({ preventScroll: true });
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
const popTiles = (xs) => xs.map((x, i) => (i % 2
  ? `<span class="pop__tile pop__tile--logo"><img src="${logo(x.logos[0])}" alt=""></span>`
  : `<span class="pop__tile"><img class="pop__photo" src="assets/stories/${x.photo}.jpg" alt=""><span class="pop__who"><b>${esc(x.short)}</b><small>${esc(x.prog.split(", ")[1] || x.prog)}</small></span></span>`)).join("");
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
      <span class="ill__pill">Free expert call</span>
      <h2 class="pop__title" id="pop-title">Know where you stand <span class="pop__accent">before you apply</span></h2>
      <p class="pop__sub">An expert goes through your profile with you and tells you what to work on first.</p>
      <div class="pop__ctas">
        <button class="ds-btn ds-btn--white ds-btn--48" type="button" data-asheet-close data-autofocus><span class="ds-btn__face">Maybe later</span></button>
        ${bookBtn("Book a free call", "ds-btn--48")}
      </div>
    </div>`);
// The app, on phones: the same phone, with the app's messages, and the store.
const appBody = () => `
  <div class="pop pop--phone">
    ${msgArt("app")}
    <h2 class="pop__title" id="app-title">Get the Ambitio app</h2>
    <p class="pop__sub">${APP_LINE}</p>
    <div class="asheet__stores" style="--n:${myStores.length}">${myStores.map(storeLink).join("")}</div>
    <button class="asheet__later" type="button" data-asheet-close data-autofocus>Not now</button>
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
  if (popWhat === "call") openSheet("call", callBody(), "pop-title");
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
  panelEl.innerHTML = header + `<div class="dash__body">${LIVE ? live : ours()}</div>`;
  if (!LIVE) { wireOurs(); wireMarquee(); wireAllMsgs(panelEl); }
}
PHONE.addEventListener("change", () => { if (!LIVE) { closeAll(); hideNote(true); draw(); } });
draw();

// ---------- Jumps, and links that lead outside the prototype ----------
const toProfile = (smooth) => {
  const el = document.getElementById("profile");
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  el.classList.remove("is-focus"); void el.offsetWidth; el.classList.add("is-focus");
};
if (focus) toProfile(false);

document.addEventListener("click", (e) => {
  const jump = e.target.closest("[data-jump]");
  if (jump) { e.preventDefault(); toProfile(true); return; }
  const el = e.target.closest("[data-toast]");
  if (!el) return;
  e.preventDefault();
  toast(el.dataset.toast);
});
window.addEventListener("offline", () => toast(OFFLINE));
