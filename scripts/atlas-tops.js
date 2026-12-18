// The Atlas's top (prototype settings: Atlas top): the words over the design team's map on the
// computer signup's right half (the map itself: scripts/atlas-final.js). Four ways to tell it:
//   original   Our first Atlas after the website's, as built: 19 countries, 163 universities and the
//              top destinations on white, the map under them, fading up into the white.
//   statement  One plain sentence on top: our students got offers from 163 universities in 19
//              countries. The map in the middle draws a route from India to each country, and the
//              place it flies to comes up at its foot, on the white the map fades into, with a line
//              per place that fills while the place holds.
//   figures    Three numbers on top that roll with the map (students, universities, cities), the
//              place named in our accent type, and the places' round flags to pick one.
//   logos      The map on top, fading into white; under it, offers from 163 universities in 19
//              countries, and the logos of some of the place's universities.
// Every figure comes from the Atlas data (atlas-data.js): nothing is made up, and nothing is added up
// across places (a student can hold offers in more than one).
//
// The map tells the top how each flight goes: show(i, how, { wait, dur }) as a step starts (the
// flight leaves after wait ms and takes dur ms; both 0 when the map just jumps), so whatever changes
// moves with it. hold(ms) says how long the place will stay (-1: picked, it stays), pause(true) that
// the walk has stopped for now. clear() says which part of the map the top leaves clear; map lists
// what the map adds for this version. A click on a place calls ctx.pick(i).
import { CITIES } from "./atlas-data.js?v=176";

export const DEFAULT_TOP = "statement";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// The map's flight ease (atlas-final.js), for whatever moves with the flight.
const fl = (t) => 3 * t * t - 2 * t * t * t + 0.35 * (t * t * t - t * t);
const FLIGHT = CSS.supports("animation-timing-function", "linear(0, 1)")
  ? `linear(${Array.from({ length: 25 }, (_, i) => fl(i / 24).toFixed(4)).join(", ")})`
  : "cubic-bezier(0.45, 0, 0.35, 1)";
const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

// A destination's short name, and where it is in a sentence.
const SHORT = { USA: "United States", UK: "United Kingdom", Americas: "Canada" };
const PLACE = { USA: "the United States", UK: "the United Kingdom", Germany: "Germany", "Rest of Europe": "the rest of Europe", "Asia and Oceania": "Asia and Oceania", Americas: "Canada" };
const flagImg = (f, s) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="${s}" height="${s}">`;
const ARROW = `<svg class="atlas__arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5"/></svg>`;

// When things happen in a step, from the map's flight: the words change as it takes off, the number
// rolls while it flies, the caption lands with it. A key: everything at once.
const beats = (how, t, from, to) => {
  const w = t?.wait || 0, d = t?.dur || 0, instant = how === "init" || how === "key";
  return {
    instant,
    dir: from && to && from !== to ? Math.sign(to.end[0] - from.end[0]) : 0,
    take: w + (d ? Math.min(240, d * 0.18) : 0),
    land: w + d + (d ? 200 : 60),
    wait: w,
    roll: d ? Math.max(760, Math.min(1500, d)) : 900,
    ease: d ? FLIGHT : EASE,
  };
};

// New words for a line: the old ones leave, the new ones come into place, moving the way the map
// does: flying east, out to the left and in from the right (dir 1); west, the other way; to or from
// the world, they rise (dir 0).
const swap = (host, html, { at = 0, instant = false, reduce, dir = 0 } = {}) => {
  const old = [...host.children];
  const nu = document.createElement("span");
  nu.className = "atop-swap";
  nu.innerHTML = html;
  host.append(nu);
  if (instant || !old.length) { old.forEach((o) => o.remove()); return nu; }
  const still = reduce.matches;
  old.forEach((o) => {
    o.setAttribute("aria-hidden", "true");
    if (o._in && o._in.playState !== "finished" && o._in.currentTime < (o._in.effect.getTiming().delay || 0)) { o.remove(); return; }
    o.animate([{ opacity: 0, transform: still ? "none" : dir ? `translateX(${-dir * 12}px)` : "translateY(-6px)" }], { duration: 200, delay: at, easing: "ease", fill: "forwards" })
      .onfinish = () => o.remove();
  });
  nu._in = nu.animate([{ opacity: 0, transform: still ? "none" : dir ? `translateX(${dir * 20}px)` : "translateY(8px)" }, { opacity: 1, transform: "none" }],
    { duration: still ? 240 : 600, delay: at + 80, easing: still ? "ease" : EASE, fill: "backwards" });
  return nu;
};

// A number on reels: each digit rolls to its new place while the map flies, on the map's own ease.
const DIGITS = "0123456789".split("").map((c) => `<i>${c}</i>`).join("");
const odometer = (host, reduce) => {
  let reels = [], token = 0;
  const reel = () => `<span class="atop-odo__d"><span class="atop-odo__r">${DIGITS}</span></span>`;
  const put = (r, digit, ms, delay, ease) => {
    r.style.transition = ms ? `transform ${ms}ms ${ease} ${delay}ms` : "none";
    r.style.transform = `translateY(${-digit * 10}%)`;
    r.dataset.d = digit;
  };
  return {
    set(n, { instant = false, delay = 0, dur = 1100, ease = EASE, star = false } = {}) {
      const t = ++token, s = String(n);
      const go = () => {
        if (t !== token) return;
        host.dataset.star = star ? "1" : "0";
        const still = instant || reduce.matches;
        if (reels.length !== s.length) {
          const old = reels.map((r) => r.dataset.d), off = old.length - s.length;
          host.innerHTML = [...s].map(reel).join("");
          reels = [...host.querySelectorAll(".atop-odo__r")];
          reels.forEach((r, k) => put(r, Number(old[k + off] ?? 0), 0, 0));
          if (!still) reels.forEach((r, k) => { if (old[k + off] == null && old.length) r.parentElement.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: "ease" }); });
          host.getBoundingClientRect();
        }
        reels.forEach((r, k) => put(r, Number(s[k]), still ? 0 : dur, still ? 0 : k * 70, ease));
        if (reduce.matches && !instant) host.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 260, easing: "ease" });
      };
      if (delay > 0 && !instant) setTimeout(go, delay); else go();
    },
  };
};

// Our first Atlas's count-up: from nothing to the figure once, holding its final width from the start
// so the words beside it never shift.
const countUp = (el, to, delay, reduce) => {
  el.style.minWidth = `${String(to).length}ch`;
  if (reduce.matches) { el.textContent = to; return; }
  el.textContent = "0";
  const t0 = performance.now() + delay, ms = 1100;
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - t0) / ms));
    el.textContent = Math.round(to * expoOut(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// ================================================================================================
// Original: our first Atlas's numbers and list.
// ================================================================================================
const original = (ctx) => {
  const { el, D, ATLAS, reduce, pick } = ctx;
  const steps = [{ dest: null }, ...D.map((d) => ({ dest: d.id }))];
  const destOf = (i) => (i > 0 && steps[i]?.dest ? ctx.byId.get(steps[i].dest) : null);

  el.classList.add("atlas__top");
  el.innerHTML = `
    <h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <p class="atlas__num" style="--i:1">
      <b class="atop-big" aria-hidden="true"></b>
      <span aria-hidden="true"><em class="atop-em atop-swapper"></em><i class="atop-sub atop-swapper"></i></span>
      <span class="atop-sr"></span>
    </p>
    <hr class="atlas__rule" style="--i:2">
    <h3 class="atlas__label" style="--i:3">Top destinations</h3>
    <ul class="atlas__list atlasf__list">${D.map((d, k) => `
      <li style="--i:${k + 4}">
        <button type="button" class="atlas__row" data-k="${k + 1}" aria-pressed="false">
          <span class="atlas__flags">${d.flags.map((f) => flagImg(f, 28)).join("")}</span>
          <span class="atlas__name">${esc(d.name)}<i>${d.unis} universities</i></span>
          <span class="atlas__count"><b${d.sum ? ` data-sum title="Added up across its countries"` : ""}>${d.students}</b><i>students</i></span>
          ${ARROW}
        </button>
      </li>`).join("")}
      <li class="atlasf__hl" aria-hidden="true"></li>
    </ul>`;
  const big = el.querySelector(".atop-big"), em = el.querySelector(".atop-em"), subEl = el.querySelector(".atop-sub"), sr = el.querySelector(".atop-sr");
  const list = el.querySelector(".atlas__list");
  const rows = [...list.querySelectorAll(".atlas__row")];
  rows.forEach((r) => r.addEventListener("click", (e) => pick(Number(r.dataset.k), e)));

  // The picked row's grey: one shape that glides from row to row with the map (a key moves it at
  // once); on the world view it fades away where it is.
  const hl = list.querySelector(".atlasf__hl");
  let hlOn = false, at = -1, first = true;
  const moveHl = (i, instant) => {
    const li = i > 0 ? rows[i - 1]?.parentElement : null;
    if (!li) { hl.dataset.on = "0"; hlOn = false; return; }
    const jump = instant || !hlOn || reduce.matches;
    hl.style.transition = jump ? "opacity 200ms ease" : "";
    hl.style.width = `${li.offsetWidth}px`; hl.style.height = `${li.offsetHeight}px`;
    hl.style.transform = `translate(${li.offsetLeft}px, ${li.offsetTop}px)`;
    hl.dataset.on = "1"; hlOn = true;
  };
  const ro = new ResizeObserver(() => { if (at > 0) moveHl(at, true); });
  ro.observe(list);

  return {
    steps, start: 0, layout: "stack",
    map: {},
    show(i, how, t) {
      const d = destOf(i), b = beats(how, t, null, d);
      at = i;
      rows.forEach((r) => r.setAttribute("aria-pressed", String(Number(r.dataset.k) === i)));
      moveHl(i, b.instant);
      sr.textContent = `${ATLAS.countries} countries, ${ATLAS.universities} universities`;
      // The world's figures: 19 countries, 163 universities, counted up once as the top comes in.
      if (first) {
        countUp(big, ATLAS.countries, 260, reduce);
        swap(em, "countries", { instant: true, reduce });
        const n = swap(subEl, `<span class="atop-unis">${ATLAS.universities}</span> universities`, { instant: true, reduce });
        countUp(n.querySelector(".atop-unis"), ATLAS.universities, 320, reduce);
      }
      first = false;
    },
    // The part of the map the top leaves clear: under the white the map fades up into.
    clear: () => ({ t: 40, b: 0, l: 0, r: 0 }),
    destroy() { ro.disconnect(); el.classList.remove("atlas__top"); },
  };
};

// ================================================================================================
// Statement, Figures and Logos: built to be believed at a glance. The totals come first, in plain
// words; then each place the map flies to, with its own figures from the data. No cards: the words
// sit on white, and the map fades into it.
// ================================================================================================
// Logos: a few of each place's universities whose marks read well small (all from the place's own
// list), and one from each place out at the world.
const LOGO_PICK = {
  world: ["yale", "cambridge", "tum", "eth-zurich", "nus", "toronto"],
  USA: ["upenn", "berkeley", "ucla", "michigan", "duke", "yale"],
  UK: ["cambridge", "icl", "edinburgh", "glasgow", "birmingham", "leeds"],
  Germany: ["tum", "charite", "tu-dresden", "frankfurt-school"],
  "Rest of Europe": ["eth-zurich", "tu-delft", "tue", "maastricht", "essec"],
  "Asia and Oceania": ["nus", "monash", "nyu", "anu", "sydney"],
  Americas: ["toronto", "queens", "windsor"],
};
// A logo's size in the row: wide marks lower, square crests taller, so they look the same size.
const logoBox = (ar) => {
  let h = ar >= 4.5 ? 20 : ar >= 3 ? 24 : ar >= 2 ? 28 : 32, w = h * ar;
  if (w > 112) { w = 112; h = w / ar; }
  return [Math.round(w), Math.round(h)];
};
const LOGO_GAP = 28;

const trustTop = (ctx, o) => {
  const kind = o.kind;
  const { root, el, D, byId, ATLAS, MORE, reduce, pick } = ctx;
  const steps = [{ dest: null, hold: o.worldHold }, ...D.map((d) => ({ dest: d.id }))];
  const destOf = (i) => (i > 0 && steps[i]?.dest ? byId.get(steps[i].dest) : null);
  const nameOf = (d) => SHORT[d.id] || d.name;
  const cities = (d) => MORE[d.id].cities.length;
  const TAG = new Map(D.flatMap((d) => d.tags.map((t) => [t.logo, t])));
  const label = (d) => esc(`${nameOf(d)}, ${d.students} students`);
  // The places' round flags, to pick one (Figures, Logos): a group shows its first two.
  const pager = `
      <div class="atop-pager" role="group" aria-label="Destinations">${D.map((d, k) => `
        <button type="button" class="atop-pg" data-k="${k + 1}" aria-pressed="false" aria-label="${label(d)}" title="${esc(nameOf(d))}">
          <span class="atop-pg__flags" data-n="${Math.min(2, d.flags.length)}">${d.flags.slice(0, 2).map((f) => flagImg(f, 24)).join("")}</span>
        </button>`).join("")}
        <span class="atop-pager__line" aria-hidden="true"><i class="atop-prog"></i></span>
      </div>`;
  // A total in a sentence: red, counted up once as the top comes in.
  const total = (n) => `<b class="atop-n" data-to="${n}">${n}</b>`;

  el.classList.add("atlas__top");
  let foot = null;
  if (kind === "statement") {
    el.innerHTML = `
      <h2 class="atop-state" id="atlasf-title" style="--i:0">Our students got offers from ${total(ATLAS.universities)} universities in ${total(ATLAS.countries)} countries</h2>
      <span class="atop-sr"></span>`;
    // The place, at the map's foot: on the white the map fades into, not on a card. It sits in the
    // panel, over the map's last part (the map itself is hidden from screen readers).
    foot = document.createElement("div");
    foot.className = "atop-foot";
    foot.innerHTML = `
      <div class="atop-place" aria-hidden="true">
        <span class="atop-place__who atop-swapper"></span>
        <span class="atop-place__n"><b class="atop-odo"></b><i class="atop-swapper"></i></span>
      </div>
      <div class="atop-seg" role="group" aria-label="Destinations">${D.map((d, k) => `
        <button type="button" class="atop-seg__b" data-k="${k + 1}" aria-pressed="false" aria-label="${label(d)}" title="${esc(nameOf(d))}"><i class="atop-seg__done"></i><i class="atop-seg__on"></i></button>`).join("")}
      </div>`;
    root.append(foot);
  } else if (kind === "figures") {
    el.innerHTML = `
      <h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
      <div class="atop-fig__bar" style="--i:1">
        <p class="atop-fig__place" aria-hidden="true"><em class="atop-swapper"></em></p>
        ${pager}
      </div>
      <div class="atop-figs" aria-hidden="true" style="--i:2">
        <div class="atop-fig"><b class="atop-odo"></b><i class="atop-swapper"></i></div>
        <div class="atop-fig"><b class="atop-odo"></b><i class="atop-swapper"></i></div>
        <div class="atop-fig"><b class="atop-odo"></b><i class="atop-swapper"></i></div>
      </div>
      <span class="atop-sr"></span>`;
  } else {
    el.innerHTML = `
      <h2 class="atop-logos__line" id="atlasf-title" style="--i:0">Offers from ${total(ATLAS.universities)} universities in ${total(ATLAS.countries)} countries</h2>
      <div class="atop-logos__head" style="--i:1">
        <p class="atop-logos__place" aria-hidden="true"><b class="atop-swapper"></b><i class="atop-swapper"></i></p>
        ${pager}
      </div>
      <div class="atop-logos__row" role="list" aria-label="Some of the universities" style="--i:2"></div>
      <span class="atop-sr"></span>`;
  }
  const scope = foot || el;
  const sr = el.querySelector(".atop-sr");
  const buttons = [...scope.querySelectorAll("button[data-k]")];
  buttons.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));
  const odos = [...scope.querySelectorAll(".atop-odo")].map((h) => odometer(h, reduce));

  // ---- The pager's line: under the place's flag, sliding with the map; it fills while the place holds ----
  const line = el.querySelector(".atop-pager__line");
  let lineAt = 0;
  const putLine = (i, { ms = 0, delay = 0, ease = EASE } = {}) => {
    const btn = buttons[i - 1];
    if (!line) return;
    if (!btn) { line.style.transition = `opacity 200ms ease ${delay}ms`; line.dataset.on = "0"; lineAt = 0; return; }
    const x = btn.offsetLeft + btn.offsetWidth / 2 - line.offsetWidth / 2;
    const glide = ms > 0 && lineAt > 0 && !reduce.matches;
    line.style.transition = glide ? `transform ${ms}ms ${ease} ${delay}ms, opacity 200ms ease ${delay}ms` : `opacity 320ms ease ${delay}ms`;
    line.style.transform = `translateX(${x}px)`;
    line.dataset.on = "1";
    lineAt = i;
  };

  // ---- Logos: the place's universities, as many as fit, coming in one after another ----
  const row = el.querySelector(".atop-logos__row");
  let logoKey = null;
  const logosFor = (d) => {
    const room = row.clientWidth;
    const out = [];
    let used = 0;
    for (const slug of LOGO_PICK[d ? d.id : "world"]) {
      const t = TAG.get(slug);
      if (!t) continue;
      const [w, h] = logoBox(t.ar);
      if (used + (out.length ? LOGO_GAP : 0) + w > room) break;
      used += (out.length ? LOGO_GAP : 0) + w;
      out.push(`<img role="listitem" src="assets/atlas/logos/${slug}.png" alt="${esc(t.uni)}" width="${w}" height="${h}">`);
    }
    return out.join("");
  };
  const putLogos = (d, { at = 0, instant = false, dir = 0 } = {}) => {
    logoKey = d ? d.id : "world";
    const old = [...row.children];
    const nu = document.createElement("span");
    nu.className = "atop-logos__set";
    nu.innerHTML = logosFor(d);
    row.append(nu);
    if (instant || !old.length) { old.forEach((x) => x.remove()); return; }
    const still = reduce.matches;
    old.forEach((x) => {
      x.setAttribute("aria-hidden", "true");
      x.animate([{ opacity: 0, transform: still ? "none" : dir ? `translateX(${-dir * 12}px)` : "translateY(-6px)" }], { duration: 200, delay: at, easing: "ease", fill: "forwards" })
        .onfinish = () => x.remove();
    });
    [...nu.children].forEach((im, j) => im.animate(
      [{ opacity: 0, transform: still ? "none" : dir ? `translateX(${dir * 16}px)` : "translateY(8px)" }, { opacity: 1, transform: "none" }],
      { duration: still ? 240 : 560, delay: at + 120 + (still ? 0 : j * 45), easing: still ? "ease" : EASE, fill: "backwards" }));
  };

  // The rows that depend on the panel's width are laid out again when it changes.
  let at = -1, first = true, markT = 0, wide = 0;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth === wide) return;
    wide = el.clientWidth;
    if (lineAt > 0) putLine(lineAt);
    if (row && logoKey) { const d = logoKey === "world" ? null : byId.get(logoKey); row.textContent = ""; putLogos(d, { instant: true }); }
  });
  ro.observe(el);

  // ---- The hold: the place's line fills while it stays, and stops while the walk is paused ----
  let fill = null;
  const fillEl = () => (at > 0 ? (foot ? buttons[at - 1].querySelector(".atop-seg__on") : line?.querySelector(".atop-prog")) : null);
  const fillOff = () => {
    fill?.cancel(); fill = null;
    scope.querySelectorAll(".atop-seg__on, .atop-prog").forEach((x) => { x.style.transform = ""; });
  };
  const hold = (ms) => {
    fillOff();
    const f = fillEl();
    if (!f) return;
    // Picked (it stays), or no motion: the line is simply full.
    if (ms < 0 || reduce.matches) { f.style.transform = "scaleX(1)"; return; }
    fill = f.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
  };

  return {
    steps, start: 0,
    layout: kind === "statement" ? "window" : kind === "logos" ? "under" : "stack",
    map: kind === "statement" ? { routes: true, homeWorld: true, ripple: true }
      : kind === "figures" ? { worldDots: true, ripple: true } : { worldDots: true, ripple: true, tags: false },
    show(i, how, t) {
      const d = destOf(i), from = destOf(at), b = beats(how, t, from, d);
      at = i;
      fillOff();
      sr.textContent = d
        ? `${d.students} students got offers in ${PLACE[d.id]}, at ${d.unis} universities`
        : `${ATLAS.universities} universities in ${ATLAS.countries} countries`;
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(Number(x.dataset.k) === i)));
      // The picked look moves as the map takes off, not before.
      const instant = b.instant || first;
      const mark = () => buttons.forEach((x) => {
        const k = Number(x.dataset.k);
        x.classList.toggle("is-on", k === i);
        x.classList.toggle("is-done", k < i);
      });
      clearTimeout(markT);
      if (instant) mark(); else markT = setTimeout(mark, b.wait);
      const words = (host, html, extra = 0) => swap(host, html, { at: b.take + extra, instant, reduce, dir: b.dir });
      const roll = (k, n) => {
        if (first) { odos[k].set(0, { instant: true }); odos[k].set(n, { delay: 260 + k * 60, dur: 1400 }); }
        else odos[k].set(n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease });
      };
      if (first) el.querySelectorAll(".atop-n").forEach((n, k) => countUp(n, Number(n.dataset.to), 300 + k * 80, reduce));

      if (kind === "statement") {
        // The place, its flags and what it holds move as one, so nothing beside them shifts.
        const q = (s) => foot.querySelector(s);
        words(q(".atop-place__who"), `<span class="atop-who">${d
          ? `<span class="atop-who__fl">${d.flags.slice(0, 3).map((f) => flagImg(f, 32)).join("")}</span>`
          : `<span class="atop-ring" aria-hidden="true"></span>`}<span class="atop-who__t"><b>${d ? esc(nameOf(d)) : "From India"}</b><i>${d
          ? `${d.unis} universities, ${cities(d)} cities` : `to ${ATLAS.countries} countries`}</i></span></span>`);
        roll(0, d ? d.students : CITIES.length);
        const unit = d ? "students" : "cities";
        if (first || q(".atop-place__n > i").textContent !== unit) words(q(".atop-place__n > i"), unit, 40);
      } else if (kind === "figures") {
        words(el.querySelector(".atop-fig__place em"), d ? esc(nameOf(d)) : "Worldwide");
        const labels = el.querySelectorAll(".atop-fig > i");
        const figs = d ? [[d.students, "students"], [d.unis, "universities"], [cities(d), "cities"]]
          : [[ATLAS.countries, "countries"], [ATLAS.universities, "universities"], [CITIES.length, "cities"]];
        figs.forEach(([n, w], k) => {
          roll(k, n);
          if (first || labels[k].textContent !== w) words(labels[k], w, 40 + k * 30);
        });
        putLine(i, { ms: instant ? 0 : b.roll, delay: instant ? 0 : b.wait, ease: b.ease });
      } else {
        words(el.querySelector(".atop-logos__place > b"), d ? esc(nameOf(d)) : "Worldwide");
        words(el.querySelector(".atop-logos__place > i"), d ? `${d.students} students, ${d.unis} universities` : `Some of our ${ATLAS.universities} universities`, 40);
        putLogos(d, { at: b.take + 80, instant, dir: b.dir });
        putLine(i, { ms: instant ? 0 : b.roll, delay: instant ? 0 : b.wait, ease: b.ease });
      }
      first = false;
    },
    hold,
    pause(p) { if (!fill) return; if (p) fill.pause(); else fill.play(); },
    // The part of the map the words leave clear.
    clear: () => (kind === "statement" ? { t: 48, b: Math.max(96, (foot?.offsetHeight || 0) - 40), l: 16, r: 16 }
      : kind === "logos" ? { t: 40, b: 64, l: 16, r: 16 } : { t: 40, b: 0, l: 0, r: 0 }),
    destroy() {
      ro.disconnect(); fillOff(); clearTimeout(markT);
      foot?.remove();
      el.classList.remove("atlas__top");
    },
  };
};

const statement = (ctx) => trustTop(ctx, { kind: "statement", worldHold: 4400 });
const figures = (ctx) => trustTop(ctx, { kind: "figures" });
const logos = (ctx) => trustTop(ctx, { kind: "logos" });

export const TOPS = { original, statement, figures, logos };
