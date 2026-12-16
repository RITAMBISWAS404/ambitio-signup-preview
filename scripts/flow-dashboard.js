// A new student's first dashboard, the end of the signup flow (flow.html). Two views:
// - Ours (default): the live dashboard's Home (sidebar, profile card, Ask me anything, programs,
//   supervisors or success stories, the journey, a guidance card, the support button) on the
//   Ambitio design system, with the live dashboard's own icons (scripts/dash-icons.js), carried on
//   from the signup answers. Nothing is made up about the student: fit and numbers stay locked
//   until the profile is complete; the success stories are real Ambitio students.
//   Every data section has its loading, empty and error states (prototype panel: Dashboard data).
//   Under 600px wide it draws the student app's Home instead (phoneView, styles/dash-phone.css):
//   the Ambitio app first, in four looks (prototype panel: Phone top), then the profile card.
// - Live today (?view=live): what a new student sees in the live dashboard now, rebuilt from its
//   code (its own sizes, flat buttons and Title Case), with sample content, for comparison.
// Reads the answers saved by the flow; opened directly, it uses sample answers.
import { ICONS, ICON_DEFS } from "./dash-icons.js?v=110";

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

// Phones: a greeting and the app's quick actions, where the desktop has its sidebar.
const greet = `<p class="greet ds-enter" ${at()}>Hey, <span>${esc(first)}</span></p>`;
const quick = `
  <nav class="quick ds-enter" ${at()} aria-label="Quick actions">
    ${[["Explore", "explore", finder], ["Shortlist", "shortlist", "Manage Shortlist"], ["Applications", "applications", "Manage Applications"]]
      .map(([nm, k, dest]) => `<a class="quick__item ds-card ds-card--tap" href="#" ${soon(dest)}><img src="assets/dash/quick-${k}.svg?v=110" alt="" width="44" height="44"><span>${nm}</span></a>`).join("")}
  </nav>`;

// The profile card, kept simple: a heading, one line under it, and one button at the bottom left.
const banner = `
  <section class="banner r16 ds-enter${focus ? " is-focus" : ""}" id="profile" ${at()} aria-labelledby="banner-title">
    <div class="banner__text">
      <h2 class="banner__title" id="banner-title"><span class="banner__accent">Complete your profile</span> to see where you stand for ${isPhD ? "funded PhD programs" : `${esc(degreeWord)} programs`}</h2>
      <p class="banner__sub">${isPhD ? "Get an expert breakdown of your research strength, positioning gaps and funding potential." : "Get personalised program matches and see where your profile is strongest."}</p>
    </div>
    <a class="ds-btn ds-btn--dark banner__cta" href="#" data-toast="The ${isPhD ? "profile audit" : "profile builder"} comes next in this prototype."><span class="ds-btn__face"><span class="ds-arrow-label">${isPhD ? "Get profile audit" : "Complete profile"}${I.arrow}</span></span></a>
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
    icon: "book", title: "Programs that fit your profile", short: "Programs for you", link: finder, what: "programs",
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
    icon: "badge", title: "Success stories from similar students", short: "Students like you got in", link: "Admit Finder", what: "success stories",
    ready: () => `<div class="sec__grid">${stories.slice(0, PHONE.matches ? 4 : 2).map(admitCard).join("")}</div>`,
    loading: () => `<div class="sec__grid">${[0, 1].map(() => `<div class="admit ds-card"><div class="admit__top"><span class="sk sk--photo"></span><span class="sk__lines">${sk("56%")}${sk("80%")}</span></div><div class="admit__foot ds-dashed-t">${sk("40%")}</div></div>`).join("")}</div>`,
    empty: ["No stories from similar students yet", "Stories from students with a profile like yours show up here.", "Open Admit Finder"],
  },
  supervisors: {
    icon: "people", title: "Supervisors aligned to your research", short: "Supervisors for you", link: "Supervisor Finder", what: "supervisors",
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
      <a class="ds-btn ds-btn--dark ds-btn--44 nx__cta" href="#" ${soon("Booking a call")}><span class="ds-btn__face"><span class="ds-arrow-label">Talk to our experts${I.arrow}</span></span></a>
    </div>
  </dialog>`;

const DATA = ["loading", "empty", "error"];
let data = DATA.includes(params.get("data")) ? params.get("data") : "ready";
const dataKeys = ["programs", isPhD ? "supervisors" : "stories"];
const ours = () => `
  <div class="home">
    <div class="home__main">
      ${greet}
      ${banner}
      ${quick}
      ${ask}
      ${dataKeys.map((k) => section(k, data)).join("")}
    </div>
    <aside class="home__side" aria-label="Your journey">${journey}${guidance}</aside>
  </div>
  <a class="help-fab" href="#" aria-label="Help and support" ${soon("Support chat")}>${I.headphone}</a>
  ${nextStep}`;


// ---------- Phones (ours): the student app's Home ----------
// Under 600px the live dashboard swaps Home for the student app's own (components/home/mobileHome:
// a greeting, "Get the Ambitio app", the stage card, quick actions). Ours keeps that order with the
// app first: a top section that shows the Ambitio app off (four looks, prototype settings: Phone
// top), the profile card, quick actions, Ask me anything, programs and stories as rows to swipe,
// the journey, guidance, and a quiet sign-off. The header sits over the top section and turns
// white once the page scrolls, as in the apps the team shared (Swiggy, Zomato).
const PHONE = matchMedia("(max-width: 600px)");
const TOPS = ["showcase", "spotlight", "soft", "banner"];
let topLook = (() => { let v = params.get("top"); try { v = v || sessionStorage.getItem("ambitio-proto-top"); } catch {} return TOPS.includes(v) ? v : "showcase"; })();

// The stores, as the live code links them (GetAppBanner.js). The phone's own store comes first; a
// computer shows both. The marks are drawn here, simplified.
const APPLE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.05 12.54c-.03-2.67 2.18-3.95 2.28-4.01-1.24-1.82-3.18-2.07-3.87-2.1-1.65-.17-3.21.97-4.05.97-.84 0-2.12-.95-3.49-.92-1.8.03-3.45 1.04-4.38 2.65-1.87 3.24-.48 8.04 1.34 10.67.89 1.29 1.95 2.73 3.34 2.68 1.34-.05 1.85-.87 3.47-.87 1.62 0 2.08.87 3.49.84 1.44-.02 2.36-1.31 3.24-2.6 1.02-1.49 1.44-2.94 1.47-3.01-.03-.01-2.81-1.08-2.84-4.3zM14.39 4.71c.74-.9 1.24-2.14 1.1-3.38-1.07.04-2.36.71-3.12 1.6-.68.79-1.28 2.06-1.12 3.27 1.19.09 2.4-.61 3.14-1.49z"/></svg>`;
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#00C3FF" d="M3.6 2.3c-.3.3-.4.7-.4 1.3v16.8c0 .6.1 1 .4 1.3l9.5-9.6L3.6 2.3z"/><path fill="#FFC400" d="M16.3 15.4l-3.2-3.3 3.2-3.3 3.8 2.2c1.1.6 1.1 1.6 0 2.2l-3.8 2.2z"/><path fill="#FF3D47" d="M16.3 15.4l-3.2-3.3-9.5 9.6c.4.4 1 .4 1.7 0l11-6.3z"/><path fill="#00E073" d="M16.3 8.8l-11-6.3c-.7-.4-1.3-.4-1.7 0l9.5 9.6 3.2-3.3z"/></svg>`;
const SPARK = `<svg viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M6 0l1.1 4.9L12 6 7.1 7.1 6 12 4.9 7.1 0 6l4.9-1.1z"/></svg>`;
const STORES = {
  ios: { href: "https://apps.apple.com/app/id6744845723", small: "Download on the", name: "App Store", mark: APPLE },
  android: { href: "https://play.google.com/store/apps/details?id=com.ambitio.student_app", small: "Get it on", name: "Google Play", mark: PLAY },
};
const ua = navigator.userAgent;
const os = /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ? "ios" : null;
const storeOrder = os === "android" ? ["android", "ios"] : ["ios", "android"];
const storeLink = (k, cls) => { const s = STORES[k]; return `<a class="store ${cls}" href="${s.href}" target="_blank" rel="noopener" aria-label="${s.small} ${s.name}">${s.mark}<span><small>${s.small}</small><b>${s.name}</b></span></a>`; };
const stores = (cls) => storeOrder.map((k) => storeLink(k, cls)).join("");
const appHref = STORES[os || "ios"].href;
// The live app banner's words (GetAppBanner.js)
const APP_LINE = "Chat with your expert and join calls on the go.";

// A small drawing of the app's Home (MobileHome.js): greeting, the stage card, quick actions, a call.
const phoneMock = (cls = "") => `
  <div class="pmock ${cls}" aria-hidden="true">
    <div class="pmock__screen">
      <span class="pmock__island"></span>
      <p class="pmock__hey">Hey, <b>${esc(first)}</b></p>
      <div class="pmock__stage"><span><small>Current stage</small><b>Onboarding</b></span><i class="pmock__ring"></i></div>
      <p class="pmock__label">Quick actions</p>
      <div class="pmock__grid">${["explore", "shortlist", "applications"].map((k) => `<span><img src="assets/dash/quick-${k}.svg?v=110" alt=""></span>`).join("")}<span class="pmock__more"><i></i><i></i><i></i></span></div>
      <div class="pmock__call"><span class="pmock__av">${I.headphone}</span><span class="pmock__lines"><i></i><i></i></span></div>
    </div>
  </div>`;

// The profile: how much is done (the signup filled the course and country part of the live profile
// builder: 12 parts, 9 for a bachelor's), and the next three parts.
const PARTS = a.degree === "Bachelor’s" ? 9 : 12;
const NEXT_UP = ["Education", "Entrance tests", "English tests"];
const ring = (dark) => {
  const r = 26, c = 2 * Math.PI * r, on = c / PARTS;
  return `<span class="mring${dark ? " mring--dark" : ""}" aria-hidden="true">
    <svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" class="mring__track"/><circle cx="32" cy="32" r="${r}" class="mring__arc" stroke-dasharray="${on.toFixed(2)} ${c.toFixed(2)}"/></svg>
    <b>1</b><small>of ${PARTS}</small>
  </span>`;
};
const profileCard = (dark) => `
  <section class="mprof${dark ? " mprof--dark" : " ds-card"} ds-enter${focus ? " is-focus" : ""}" id="profile" aria-labelledby="mprof-title" style="animation-delay:${dark ? 220 : 120}ms">
    ${dark ? `<p class="mprof__notch">Complete your profile</p>` : ""}
    <div class="mprof__top">
      ${ring(dark)}
      <div class="mprof__text">
        <h2 class="mprof__title" id="mprof-title">${dark ? `1 of ${PARTS} parts done` : `<span class="mprof__accent">Complete your profile</span>`}</h2>
        <p class="mprof__sub">${dark ? "Finish it to see programs that fit you and where you stand." : `1 of ${PARTS} parts done. Finish it to see where you stand.`}</p>
      </div>
    </div>
    <p class="mprof__next"><span>Up next</span>${NEXT_UP.map((x) => `<i>${x}</i>`).join("")}</p>
    <a class="ds-btn ds-btn--${dark ? "white" : "dark"} ds-btn--44 ds-btn--block mprof__cta" href="#" data-toast="The ${isPhD ? "profile audit" : "profile builder"} comes next in this prototype."><span class="ds-btn__face"><span class="ds-arrow-label">${isPhD ? "Get profile audit" : "Complete profile"}${I.arrow}</span></span></a>
  </section>`;

const hey = (dark) => `<p class="mhero__hey${dark ? " is-dark" : ""}">Hey, <span>${esc(first)}</span></p>`;
const HERO = {
  // Showcase (the Swiggy card page): a deep red top, the app in a phone with two lines beside it,
  // and the two stores. The profile card rises over its edge.
  showcase: () => `
    <section class="mhero mhero--showcase" aria-labelledby="mhero-title">
      <div class="mhero__bg" aria-hidden="true"><i></i><i></i><i></i></div>
      ${hey(true)}
      <p class="mhero__eyebrow">${SPARK}<span>The Ambitio app</span>${SPARK}</p>
      <h2 class="mhero__title" id="mhero-title">Your study abroad plan, <em>in your pocket</em></h2>
      <div class="mhero__stage">
        ${phoneMock("pmock--show")}
        <p class="mhero__tag mhero__tag--l"><small>Chat with</small><b>your expert</b></p>
        <p class="mhero__tag mhero__tag--r"><small>Join calls</small><b>on the go</b></p>
      </div>
      <div class="mhero__stores">${stores("store--glass")}</div>
    </section>`,
  // Spotlight (the Zomato Gold page): a dark top with the app icon in the middle, a cream card that
  // opens the store, and the profile card on the dark under a lettered rule.
  spotlight: () => `
    <section class="mhero mhero--spot" aria-labelledby="mhero-title">
      <div class="mhero__bg" aria-hidden="true"><i></i><i></i></div>
      <span class="mspot__icon"><img src="assets/dash/app-icon.png?v=110" alt="" width="80" height="80"></span>
      <h2 class="mspot__title" id="mhero-title">The Ambitio app</h2>
      <p class="mspot__caption">Free on iPhone and Android</p>
      <a class="mspot__store" href="${appHref}" target="_blank" rel="noopener">
        <span class="mspot__marks" aria-hidden="true"><i class="is-apple">${APPLE}</i><i class="is-play">${PLAY}</i></span>
        <span class="mspot__text"><b>Get the app, ${esc(first)}</b><span>${APP_LINE}</span></span>
        <span class="mspot__chev" aria-hidden="true">${I.chevRight}</span>
      </a>
      ${profileCard(true)}
      <p class="mspot__rule" aria-hidden="true">${SPARK}<span>Your next steps</span>${SPARK}</p>
    </section>`,
  // Soft: the light page. The app in a white card, a phone peeking out of its corner.
  soft: () => `
    <section class="mhero mhero--soft" aria-labelledby="mhero-title">
      ${hey(false)}
      <div class="appcard ds-enter" style="animation-delay:60ms">
        <div class="appcard__text">
          <span class="appcard__icon"><img src="assets/dash/app-icon.png?v=110" alt="" width="40" height="40"></span>
          <h2 class="appcard__title" id="mhero-title">Get the Ambitio app</h2>
          <p class="appcard__line">${APP_LINE}</p>
          <div class="appcard__stores">${stores("store--white store--small")}</div>
        </div>
        ${phoneMock("pmock--peek")}
      </div>
    </section>`,
  // Banner: the live code's own row (GetAppBanner.js), as it is today.
  banner: () => `
    <section class="mhero mhero--banner" aria-label="Get the Ambitio app">
      ${hey(false)}
      <a class="getapp ds-enter" href="${appHref}" target="_blank" rel="noopener" style="animation-delay:60ms">
        <img src="assets/dash/app-icon.png?v=110" alt="" width="48" height="48">
        <span class="getapp__text"><b>Get the Ambitio app</b><span>${APP_LINE}</span></span>
        <span class="getapp__chev" aria-hidden="true">${I.chevRight}</span>
      </a>
    </section>`,
};

// Programs and stories as rows to swipe, each with a short heading
const mSection = (key, state) => {
  const s = SECTIONS[key];
  return `
  <section class="msec ds-enter" aria-labelledby="msec-${key}" data-sec="${key}">
    <div class="msec__head">
      <h2 class="msec__title" id="msec-${key}">${s.short}</h2>
      <a class="msec__all" href="#" ${soon(s.link)}>View all${I.chevRight}</a>
    </div>
    <div class="msec__body" data-body>${sectionBody(key, state)}</div>
  </section>`;
};
const signoff = `
  <footer class="msign">
    <p class="msign__big">One step<br>at a time.</p>
    <p class="msign__small"><img src="assets/ambitio-wordmark-dot.svg" alt="Ambitio" height="16"><span>Your study abroad plan, in one place</span></p>
  </footer>`;
const dark = () => topLook === "showcase" || topLook === "spotlight";
const phoneView = () => `
  <header class="mhead${dark() ? " is-dark" : ""}" data-mhead>
    <a class="mhead__mark" href="flow.html" aria-label="Ambitio, back to signup"><img src="assets/ambitio-wordmark-dot.svg" alt=""></a>
    <div class="mhead__tools">
      <button class="mhead__bell" type="button" aria-label="Notifications" data-toast="No notifications yet.">${I.bell}</button>
      <span class="mhead__avatar" aria-hidden="true">${esc(first[0].toUpperCase())}</span>
    </div>
  </header>
  <div class="m-home" data-top="${topLook}">
    ${HERO[topLook]()}
    <div class="m-home__body">
      ${topLook === "spotlight" ? "" : profileCard(false)}
      ${quick}
      ${ask}
      ${dataKeys.map((k) => mSection(k, data)).join("")}
      ${journey}
      ${guidance}
      ${signoff}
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

// The live dashboard hides itself on phones (MobileBlocker)
if (LIVE) {
  const b = document.querySelector("[data-blocker]");
  b.innerHTML = `<div class="blocker__art" aria-hidden="true">${I.home}</div><p class="blocker__title">Best Viewed on Desktop</p><p class="blocker__text">This experience has been designed for larger screens to help you navigate and manage everything more effectively.</p>`;
  b.hidden = false;
}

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
  window.addEventListener("proto:data", (e) => { data = DATA.includes(e.detail) ? e.detail : "ready"; dataKeys.forEach((k) => setSection(k, data)); });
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
  // The next-step card: opens from a locked stage and from the guidance card.
  document.addEventListener("click", (e) => { if (e.target.closest("[data-nextstep]")) document.querySelector("[data-nx]")?.showModal(); });
}

// What the drawn page does: Ask me anything, the next-step card, and on phones the header that
// turns white once the top section has scrolled away.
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

  const mhead = document.querySelector("[data-mhead]");
  if (mhead) {
    const hero = document.querySelector(".mhero");
    const onScroll = () => {
      // Over a dark top: clear at first, dark glass once the page moves, white once the top has
      // gone. Over a light top: white as soon as anything passes under it.
      const dark = mhead.classList.contains("is-dark") && hero;
      const edge = dark ? hero.offsetHeight - mhead.offsetHeight - 24 : 4;
      mhead.classList.toggle("is-glass", !!dark && scrollY > 4 && scrollY <= edge);
      mhead.classList.toggle("is-solid", scrollY > edge);
    };
    removeEventListener("scroll", window.__mheadScroll || (() => {}));
    window.__mheadScroll = onScroll;
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
}

// Draw the page: the phone home under 600px (ours only), the computer's otherwise. Crossing the
// line (turning a tablet, resizing a window) draws it again.
function draw() {
  const phone = !LIVE && PHONE.matches;
  document.body.classList.toggle("is-phone", phone);
  panelEl.innerHTML = phone ? phoneView() : header + `<div class="dash__body">${LIVE ? live : ours()}</div>`;
  if (!LIVE) wireOurs();
}
PHONE.addEventListener("change", () => { if (!LIVE) draw(); });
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
