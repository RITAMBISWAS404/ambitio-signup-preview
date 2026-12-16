// A new student's first dashboard, the end of the signup flow (flow.html).
// Shell: the live student dashboard's (sidebar on the grey ground, one white panel).
// Content: the mobile app's Home in Figma (greeting, profile analysis, quick actions, best-fit
// programs), in its first state, before the profile is complete: nothing is made up, so where
// Figma shows matched programs there is the design system's empty state, built from the answers.
// Reads the answers saved by the flow; opened directly, it uses sample answers.

const KEY = "ambitio-flow";
const SAMPLE = { name: "Aarav", degree: "Master’s", countries: ["us", "gb", "de"], field: "Computer Science", intake: "Fall 2027" };
const load = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch { return null; }
};
const a = { ...SAMPLE, ...(load() || {}) };
const isPhD = a.degree === "PhD";
const first = (a.name || "there").trim().split(/\s+/)[0];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  home: svg('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9v11h14V9"/><path d="M10 20v-6h4v6"/>'),
  ai: svg('<path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
  course: svg('<path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5"/>'),
  college: svg('<path d="M3 21h18"/><path d="M5 21V10M19 21V10M9 21V10M15 21V10"/><path d="M3 10l9-6 9 6z"/>'),
  award: svg('<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>'),
  medal: svg('<path d="M8 3h8l-2 6h-4z"/><circle cx="12" cy="15" r="6"/><path d="M12 12.5v5"/>'),
  list: svg('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'),
  doc: svg('<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  folder: svg('<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>'),
  people: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2.2.6 3.5 2.6 3.5 6"/>'),
  money: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  bell: svg('<path d="M6 16V11a6 6 0 1112 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 004 0"/>'),
  arrow: svg('<path d="M4 12h16M14 6l6 6-6 6"/>'),
  chevron: svg('<path d="M9 6l6 6-6 6"/>'),
  calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  explore: svg('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  pencil: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  tick: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
};
// The empty state's filled icon (a bank: universities), Grey 300 as in the design system.
const BANK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#C4C4C4" d="M12.4 2.1l8.6 3.6c.6.2 1 .8 1 1.4v.9c0 .8-.7 1.5-1.5 1.5h-17C2.7 9.5 2 8.8 2 8V7.1c0-.6.4-1.2 1-1.4l8.6-3.6c.3-.1.5-.1.8 0zM4 11h2.5v7H4zm4.5 0H11v7H8.5zM13 11h2.5v7H13zm4.5 0H20v7h-2.5zM3 19.5h18c.6 0 1 .4 1 1v.5c0 .6-.4 1-1 1H3c-.6 0-1-.4-1-1v-.5c0-.6.4-1 1-1z"/></svg>`;

const COUNTRY = { us: "USA", gb: "UK", ca: "Canada", au: "Australia", ie: "Ireland", de: "Germany", fr: "France", nl: "Netherlands", ch: "Switzerland", it: "Italy", se: "Sweden", nz: "New Zealand", sg: "Singapore" };
const THE = { us: "the USA", gb: "the UK", nl: "the Netherlands" };
const list = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const countries = (a.countries || []).filter((c) => COUNTRY[c]);
const placeNames = list(countries.map((c) => THE[c] || COUNTRY[c]));

// Real Ambitio students from the success stories (the map's stories).
const ADMITS = [
  { uni: "University of Cambridge", country: "gb", logo: "assets/stories/logo-cambridge-judge.png", student: "Ritvik", degree: "MBA" },
  { uni: "Stanford University", country: "us", logo: "assets/stories/logo-stanford.png", student: "Hiranmai", degree: "Master’s" },
  { uni: "Max Planck Institute", country: "de", logo: "assets/stories/logo-max-planck.png", student: "Ankita", degree: "PhD" },
  { uni: "Purdue University", country: "us", logo: "assets/stories/logo-purdue.png", student: "Aadrit", degree: "Master’s" },
  { uni: "University of Essex", country: "gb", logo: "assets/stories/logo-essex.png", student: "Aishwarya", degree: "PhD" },
  { uni: "ETH Zürich", country: "ch", logo: "assets/stories/logo-eth-zurich.png", student: "Raunak", degree: "Master’s" },
  { uni: "TU Delft", country: "nl", logo: "assets/stories/logo-tu-delft.png", student: "Raunak", degree: "Master’s" },
];

// ---------- Menu, by degree, as in the live dashboard ----------
const finder = isPhD ? "PhD Finder" : "Course Finder";
const NAV = [
  { items: [["Home", "home", true], ["Ask Lisa", "ai"], isPhD ? ["Research Profile Audit", "doc"] : ["Profile Builder", "user"]] },
  {
    label: "Explore",
    items: isPhD
      ? [["PhD Finder", "course"], ["Supervisor Finder", "people"], ["Funding Finder", "money"], ["Scholarship Finder", "award"], ["Admit Finder", "medal"]]
      : [["Course Finder", "course"], ["College Finder", "college"], ["Scholarship Finder", "award"], ["Admit Finder", "medal"], ["Shortlist Builder", "list"]],
  },
  { label: "Applications", items: [["Manage Shortlist", "list"], ["Manage Documents", "folder"], ["Manage Applications", "doc"]] },
];
document.querySelector("[data-nav]").innerHTML = NAV.map(
  (g) => `
  <div class="dash__group">
    ${g.label ? `<p class="dash__label">${g.label}</p>` : ""}
    ${g.items.map(([name, ic, on]) => `<a class="dash__link${on ? " is-on" : ""}" href="#" ${on ? 'aria-current="page"' : `data-toast="${name} isn’t part of this prototype yet."`}><span class="dash__pill r10">${I[ic]}<span>${name}</span></span></a>`).join("")}
  </div>`,
).join("") + `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><linearGradient id="dash-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b1060f"/><stop offset="1" stop-color="#4b0306"/></linearGradient></defs></svg>`;

// Phones: the mobile app's tab bar (Figma: Home, Explore, Lisa, Profile)
document.querySelector("[data-tabs]").innerHTML = [["Home", "home", true], ["Explore", "explore"], ["Lisa", "ai"], ["Profile", "user"]]
  .map(([nm, ic, on]) => `<a class="dash__tab${on ? " is-on" : ""}" href="#" ${on ? 'aria-current="page"' : `data-toast="${nm} isn’t part of this prototype yet."`}>${I[ic]}<span>${nm}</span></a>`).join("");

document.querySelectorAll("[data-i]").forEach((b) => (b.innerHTML = I[b.dataset.i]));
document.querySelector("[data-avatar]").textContent = first[0].toUpperCase();

// ---------- The page ----------
// Profile sections: the signup answers count as the first ones done (illustrative).
const PROFILE = [
  ["Study preferences", true],
  ["Basic details", true],
  ["Academics", false],
  ["Test scores", false],
  [isPhD ? "Research experience" : "Work experience", false],
];
const done = PROFILE.filter((p) => p[1]).length;
const pct = Math.round((done / PROFILE.length) * 100);
const focus = new URLSearchParams(location.search).get("next") === "profile";
const nextUp = PROFILE.findIndex((p) => !p[1]);

const plan = [a.degree && a.field ? `${a.degree} in ${a.field}` : a.degree || a.field, countries.map((c) => COUNTRY[c]).join(", "), a.intake]
  .filter(Boolean)
  .map((p) => `<span>${esc(p)}</span>`)
  .join(`<i aria-hidden="true"></i>`);

const picked = ADMITS.filter((x) => countries.includes(x.country));
const pool = picked.length >= 3 ? picked : [...picked, ...ADMITS.filter((x) => !picked.includes(x))];
const admits = [...pool.filter((x) => x.degree === a.degree), ...pool.filter((x) => x.degree !== a.degree)].slice(0, 4);

const where = countries.length ? ` in ${placeNames}` : "";
const QUICK = [
  ["calendar", "Book a free strategy call", "Talk through your plans with an Ambitio expert", "Booking isn’t part of this prototype yet."],
  ["ai", "Ask Lisa", "Your AI counsellor, for any study abroad question", "Lisa isn’t part of this prototype yet."],
  isPhD
    ? ["people", "Find supervisors", `Researchers in ${a.field || "your area"}${where}`, "Supervisor Finder isn’t part of this prototype yet."]
    : ["course", "Explore programs", `${a.field || "Programs"}${where}`, `${finder} isn’t part of this prototype yet.`],
];

let n = 0;
const at = () => `style="animation-delay:${[0, 50, 90, 130, 160, 190, 220][Math.min(n++, 6)]}ms"`;

document.querySelector("[data-body]").innerHTML = `
  <section class="hello ds-enter" ${at()}>
    <h2 class="hello__title type-title">Hey <span class="hello__name">${esc(first)}</span></h2>
    <p class="hello__plan">${plan}<a class="ds-link hello__edit" href="flow.html#degree">${I.pencil}<span>Edit</span></a></p>
  </section>

  <section class="ds-card hero ds-enter${focus ? " is-focus" : ""}" id="profile" ${at()} aria-labelledby="hero-title">
    <div class="hero__main">
      <span class="ds-pill ds-pill--grey">${done} of ${PROFILE.length} done</span>
      <h3 class="hero__title type-heading" id="hero-title">Complete your profile to see your <span class="hero__accent">profile analysis</span></h3>
      <p class="hero__text">See your strengths, your gaps, and where students with profiles like yours got in.</p>
      <div class="hero__progress">
        <div class="ds-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Profile complete"><i style="width:${pct}%"></i></div>
        <span class="type-caption fg-secondary">${pct}%</span>
      </div>
      <div class="hero__cta">
        <a class="ds-btn ds-btn--dark ds-btn--44" href="#" data-toast="The profile builder comes next in this prototype."><span class="ds-btn__face"><span class="ds-arrow-label">Continue profile${I.arrow}</span></span></a>
        <span class="type-caption fg-secondary">About 5 minutes</span>
      </div>
    </div>
    <ol class="steps r12" aria-label="Profile sections">
      ${PROFILE.map(([name, ok], i) => `
        <li><a class="steps__row r10${ok ? " is-done" : ""}${i === nextUp ? " is-next" : ""}" href="#" data-toast="${name} isn’t part of this prototype yet.">
          <span class="steps__tick" aria-hidden="true">${ok ? I.tick : ""}</span>
          <span class="steps__name">${name}</span>
          <span class="steps__state">${ok ? "Done" : i === nextUp ? "Up next" : ""}</span>
          ${ok ? "" : I.chevron}
        </a></li>`).join("")}
    </ol>
  </section>

  <section class="quick ds-enter" ${at()} aria-labelledby="quick-title">
    <h3 class="section-title type-body-large" id="quick-title">Quick actions</h3>
    <div class="quick__row">
      ${QUICK.map(([ic, t, s, msg]) => `
        <a class="ds-card ds-card--tap quick__card" href="#" data-toast="${msg}">
          <span class="quick__icon r10">${I[ic]}</span>
          <span class="quick__text"><b>${esc(t)}</b><span>${esc(s)}</span></span>
          <span class="quick__go">${I.chevron}</span>
        </a>`).join("")}
    </div>
  </section>

  <div class="dash__grid">
    <section class="ds-card ds-enter" ${at()} aria-labelledby="fit-title">
      <div class="ds-card__head ds-dashed-b">
        <h3 class="ds-card__title" id="fit-title">${isPhD ? "Best-fit PhD positions" : "Best-fit programs"}</h3>
      </div>
      <div class="empty" role="status">
        <div class="empty__cards" aria-hidden="true">
          ${[0, 1, 2].map((i) => `<div class="empty__card r12 ds-drop" style="animation-delay:${200 + i * 60}ms"><span class="empty__icon r8">${BANK}</span><span class="empty__bars"><i></i><i></i></span></div>`).join("")}
        </div>
        <p class="empty__title type-heading">Your matches will show here</p>
        <p class="empty__text">Complete your profile and we’ll match ${esc(isPhD ? `PhD positions in ${a.field || "your area"}` : `${a.field || ""} programs`.trim())}${esc(where)} to it.</p>
        <a class="ds-btn ds-btn--white" href="#" data-toast="${finder} isn’t part of this prototype yet."><span class="ds-btn__face"><span class="ds-arrow-label">Browse ${isPhD ? "positions" : "programs"} now${I.arrow}</span></span></a>
      </div>
    </section>

    <section class="ds-card ds-enter" ${at()} aria-labelledby="went-title">
      <div class="ds-card__head ds-dashed-b">
        <h3 class="ds-card__title" id="went-title">Where students like you went</h3>
      </div>
      <ul class="went">
        ${admits.map((x) => `
          <li class="went__row">
            <span class="went__logo r10"><img src="${x.logo}" alt=""></span>
            <span class="went__text"><b>${esc(x.uni)}</b><span>${esc(x.student)}, ${esc(x.degree)}, ${esc(COUNTRY[x.country])}</span></span>
          </li>`).join("")}
      </ul>
      <p class="went__foot ds-dashed-t"><a class="ds-link" href="#" data-toast="Admit Finder isn’t part of this prototype yet.">See more in Admit Finder${I.chevron}</a></p>
    </section>
  </div>`;

if (focus) document.getElementById("profile").scrollIntoView({ block: "center" });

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
  const el = e.target.closest("[data-toast]");
  if (!el) return;
  e.preventDefault();
  toast(el.dataset.toast);
});
