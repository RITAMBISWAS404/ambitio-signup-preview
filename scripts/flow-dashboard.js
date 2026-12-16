// A new student's first dashboard, the end of the signup flow (flow.html).
// Reads the answers saved by the flow; opened directly, it uses sample answers.
// The menu follows the live dashboard's (constants/index.js), by intended degree.

const KEY = "ambitio-flow";
const SAMPLE = { name: "Aarav", degree: "Master’s", countries: ["us", "gb", "de"], field: "Computer Science", intake: "Fall 2027" };
const load = () => {
  try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch { return null; }
};
const a = { ...SAMPLE, ...(load() || {}) };
const isPhD = a.degree === "PhD";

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
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  chevron: svg('<path d="M9 6l6 6-6 6"/>'),
  phone: svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>'),
  send: svg('<path d="M4 12l16-8-6 16-2.5-6.5z"/><path d="M11.5 13.5L20 4"/>'),
  pencil: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
};

const COUNTRY = { us: "USA", gb: "UK", ca: "Canada", au: "Australia", ie: "Ireland", de: "Germany", fr: "France", nl: "Netherlands", ch: "Switzerland", it: "Italy", se: "Sweden", nz: "New Zealand", sg: "Singapore" };

// ---------- Menu, by degree, as in the live dashboard ----------
const NAV = [
  { items: [["Home", "home", true], ["Ask AI", "ai"], isPhD ? ["Research Profile Audit", "doc"] : ["Profile Builder", "user"]] },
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
    ${g.items.map(([name, ic, on]) => `<a class="dash__link${on ? " is-on" : ""}" href="#" ${on ? 'aria-current="page"' : `data-toast="${name} isn’t part of this prototype yet."`}>${I[ic]}<span>${name}</span></a>`).join("")}
  </div>`,
).join("");

document.querySelectorAll("[data-i]").forEach((b) => (b.innerHTML = I[b.dataset.i]));
document.querySelector("[data-menu]").innerHTML = I.menu;
document.querySelector("[data-avatar]").textContent = (a.name || "A").trim()[0].toUpperCase();

// ---------- The page ----------
const finder = isPhD ? "PhD Finder" : "Course Finder";
const thing = isPhD ? "programs and supervisors" : "programs";
const countries = (a.countries || []).map((c) => COUNTRY[c]).filter(Boolean);
const plan = [a.degree, a.field, a.intake && !/not sure/i.test(a.intake) ? a.intake : null].filter(Boolean);

// Profile sections: the signup answers count as the first ones done (illustrative).
const PROFILE = [
  ["Study plans", true],
  ["Basic details", true],
  ["Academic background", false],
  ["Test scores", false],
  [isPhD ? "Research experience" : "Work experience", false],
];
const done = PROFILE.filter((p) => p[1]).length;
const pct = Math.round((done / PROFILE.length) * 100);
const focus = new URLSearchParams(location.search).get("next") === "profile";

const prompts = isPhD
  ? [`How do I find supervisors in ${a.field || "my field"}?`, "How does PhD funding work?", "What should my research proposal include?"]
  : [`Which countries suit a ${a.degree || "Master’s"} in ${a.field || "my field"}?`, `What should I do first for ${a.intake && !/later|not sure/i.test(a.intake) ? a.intake : "my intake"}?`, "How do scholarships work?"];

document.querySelector("[data-body]").innerHTML = `
  <section class="dash__hello motion">
    <h2 class="dash__greet">Welcome, ${esc(a.name || "there")}</h2>
    <p class="dash__sub">Here’s where to start${plan.length ? ` for your ${esc(plan.slice(0, 2).join(" in "))}` : ""}${plan[2] ? `, starting ${esc(plan[2])}` : ""}.</p>
    <div class="dash__plan">
      ${plan.map((p) => `<span class="pill">${esc(p)}</span>`).join("")}
      ${countries.length ? `<span class="pill">${esc(countries.join(", "))}</span>` : ""}
      <a class="link-tap" href="flow.html#degree">${I.pencil}<span>Edit</span></a>
    </div>
  </section>

  <div class="dash__grid">
    <div class="dash__col">
      <section class="card motion${focus ? " is-focus" : ""}" id="profile" style="animation-delay:40ms">
        <div class="card__head"><h3>Complete your profile</h3><span class="card__meta">${done} of ${PROFILE.length} done</span></div>
        <p class="card__text">A complete profile gives you better matches for ${thing} and scholarships.</p>
        <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Profile complete"><i style="width:${pct}%"></i></div>
        <ul class="rows">
          ${PROFILE.map(([n, ok]) => `
            <li><a class="row${ok ? " is-done" : ""}" href="#" data-toast="${n} isn’t part of this prototype yet.">
              <span class="row__tick" aria-hidden="true">${ok ? svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>') : ""}</span>
              <span class="row__name">${n}</span>
              <span class="row__state">${ok ? "Done" : "To do"}</span>${I.chevron}
            </a></li>`).join("")}
        </ul>
        <div class="card__foot"><a class="btn btn--dark" href="#" data-toast="The profile builder isn’t part of this prototype yet."><span>Continue profile</span>${I.arrow}</a></div>
      </section>

      <section class="card motion" style="animation-delay:80ms">
        <div class="card__head"><h3>Your shortlist</h3></div>
        <div class="empty">
          <div class="empty__art" aria-hidden="true"><i></i><i></i><i>${I.list}</i></div>
          <p class="empty__title">No ${thing} shortlisted yet</p>
          <p class="empty__text">Find ${thing} that fit your plans and save them here.</p>
          <a class="btn btn--white" href="#" data-toast="${finder} isn’t part of this prototype yet."><span>Open ${finder}</span>${I.arrow}</a>
        </div>
      </section>
    </div>

    <div class="dash__col">
      <section class="card motion" style="animation-delay:60ms">
        <div class="card__head"><h3>Talk to an expert</h3></div>
        <p class="card__text">Book a free strategy call to talk through your plans with an Ambitio expert.</p>
        <div class="card__foot"><a class="btn btn--white" href="#" data-toast="Booking isn’t part of this prototype yet."><span>Book a free call</span>${I.arrow}</a></div>
      </section>

      <section class="card motion" style="animation-delay:100ms">
        <div class="card__head"><h3>Ask Lisa</h3></div>
        <p class="card__text">Your AI assistant for anything about studying abroad.</p>
        <div class="ask">
          ${prompts.map((p) => `<button class="ask__chip" type="button" data-toast="Lisa isn’t part of this prototype yet.">${esc(p)}</button>`).join("")}
        </div>
        <label class="ask__field">
          <span class="visually-hidden">Ask Lisa</span>
          <input type="text" placeholder="Ask anything" data-ask>
          <button class="ask__send" type="button" aria-label="Send" data-toast="Lisa isn’t part of this prototype yet.">${I.send}</button>
        </label>
      </section>
    </div>
  </div>`;

if (focus) document.getElementById("profile").scrollIntoView({ block: "center" });

// ---------- Phone menu ----------
const side = document.querySelector("[data-side]");
const scrim = document.querySelector("[data-scrim]");
const openMenu = (on) => {
  side.classList.toggle("is-open", on);
  scrim.hidden = !on;
};
document.querySelector("[data-menu]").addEventListener("click", () => openMenu(true));
scrim.addEventListener("click", () => openMenu(false));
document.addEventListener("keydown", (e) => e.key === "Escape" && openMenu(false));

// ---------- Links outside the prototype ----------
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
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
document.querySelector("[data-ask]").addEventListener("keydown", (e) => {
  if (e.key === "Enter") toast("Lisa isn’t part of this prototype yet.");
});
