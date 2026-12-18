// The Atlas's top (prototype settings: Atlas top): how the numbers are told with the design team's
// map on the computer signup's right half (the map itself: scripts/atlas-final.js).
//   headline   Flags to pick a place, then one sentence that changes with the map: its number rolls
//              over while the map flies, and the place's logos land when the map does.
//   logos      The numbers, then two rows of university logos gliding past. The numbers turn to the
//              place the map flies to, the rows speed up with the flight, and as the map lands the
//              place's logos stay in colour while the rest turn grey.
//   mapfirst   The map on top; under it the flags, the place's three numbers, and the route from
//              India filling in with the map's trail.
//   mapcard    The map fills the panel; a card floats on it with the flags, the sentence and the
//              route from India.
//   headlogos  The headline, with every logo of the place gliding past under it.
// Every figure comes from the Atlas data (atlas-data.js): nothing is made up. A count added up across
// several countries keeps the Atlas's small star.
//
// The map tells each top how its flight goes: show(i, how, { wait, dur }) as a step starts (the
// flight leaves after wait ms and takes dur ms; both 0 when the map just jumps), so the words move
// with it: the old place's logos leave as its tags do, the number rolls while the map flies, the new
// logos come in as it lands. Then hold(ms) as it settles (-1: held by a click), pause(on) while the
// pointer is over the panel, and clear() for the part of the map the top leaves uncovered. A click
// on a step in the top calls ctx.pick(i).
import { CITIES } from "./atlas-data.js?v=166";

export const DEFAULT_TOP = "mapcard";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// The map's flight ease (atlas-final.js), for whatever moves with the flight.
const fl = (t) => 3 * t * t - 2 * t * t * t + 0.35 * (t * t * t - t * t);
const FLIGHT = CSS.supports("animation-timing-function", "linear(0, 1)")
  ? `linear(${Array.from({ length: 25 }, (_, i) => fl(i / 24).toFixed(4)).join(", ")})`
  : "cubic-bezier(0.45, 0, 0.35, 1)";

// A destination in a sentence.
const PLACE = { USA: "the United States", UK: "the United Kingdom", Germany: "Germany", "Rest of Europe": "the rest of Europe", "Asia and Oceania": "Asia and Oceania", Americas: "Canada" };
// The round flags on file (circle-flags, MIT).
const flagImg = (f, s) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="${s}" height="${s}">`;
const flagStack = (fl, s = 24, max = 3) => `<span class="atop-flags" style="--s:${s}px">${fl.slice(0, max).map((f) => flagImg(f, s)).join("")}</span>`;
const GLOBE = `<svg class="atop-globe" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3c2.3 2.4 3.5 5.4 3.5 9s-1.2 6.6-3.5 9c-2.3-2.4-3.5-5.4-3.5-9S9.7 5.4 12 3z"/></svg>`;
const STAR = `<sup class="atop-star" title="Added up across its countries">*</sup>`;
const destSteps = (D) => [{ dest: null }, ...D.map((d) => ({ dest: d.id }))];
const stepName = (D, s) => (s.dest ? D.find((d) => d.id === s.dest).name : "All destinations");
const placeOf = (ctx, steps, i) => (i > 0 && steps[i].dest ? ctx.byId.get(steps[i].dest) : null);

// A university's logo at an even weight whatever its shape: wide ones lower, square ones taller.
const logoSize = (ar, area, maxH, maxW) => {
  let w = Math.sqrt(area * ar), h = w / ar;
  if (h > maxH) { h = maxH; w = h * ar; }
  if (w > maxW) { w = maxW; h = w / ar; }
  return [Math.round(w), Math.round(h)];
};
const logoImg = (t, area = 22 * 80, maxH = 30, maxW = 104, cls = "") => {
  const [w, h] = logoSize(t.ar, area, maxH, maxW);
  return `<img${cls ? ` class="${cls}"` : ""} src="assets/atlas/logos/${t.logo}.png" alt="${esc(t.uni)}" width="${w}" height="${h}">`;
};

// When things happen in a step, from the map's flight: the words change as it takes off, the number
// rolls while it flies, the logos come in as it lands. A first look or a key: everything at once.
const beats = (how, t) => {
  const w = t?.wait || 0, d = t?.dur || 0, instant = how === "init" || how === "key";
  return {
    instant, wait: w, dur: d,
    take: w + (d ? Math.min(240, d * 0.18) : 0),
    land: w + d + (d ? 380 : 120),   // with the map's logo tags, which come once its settle stops
    roll: d ? Math.max(760, Math.min(1500, d)) : 900,
    ease: d ? FLIGHT : EASE,
  };
};

// New words for a line: the old ones rise away (at `out`), the new ones come up into place (at `at`).
const swap = (host, html, { at = 0, out = at, instant = false, reduce } = {}) => {
  const old = [...host.children];
  const nu = document.createElement("span");
  nu.className = "atop-swap";
  nu.innerHTML = html;
  host.append(nu);
  if (instant || !old.length) { old.forEach((o) => o.remove()); return nu; }
  const still = reduce.matches;
  old.forEach((o) => {
    o.setAttribute("aria-hidden", "true");
    o.inert = true;
    // Words that were still waiting to come in simply go.
    if (o._in && o._in.playState !== "finished" && o._in.currentTime < (o._in.effect.getTiming().delay || 0)) { o.remove(); return; }
    o.animate([{ opacity: 0, transform: still ? "none" : "translateY(-6px)" }], { duration: 220, delay: out, easing: "ease", fill: "forwards" })
      .onfinish = () => { o._gone?.(); o.remove(); };
  });
  nu._in = nu.animate([{ opacity: 0, transform: still ? "none" : "translateY(10px)" }, { opacity: 1, transform: "none" }],
    { duration: still ? 240 : 640, delay: at + 90, easing: still ? "ease" : EASE, fill: "backwards" });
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
          // A new number of digits: new reels, each starting where the old digit in its place was.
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

// The places as round flags (the world first), with a white knob gliding to the one the map shows;
// a red line in the knob fills while the map holds there.
const flagNav = (host, ctx, steps) => {
  const { D, reduce, pick } = ctx;
  host.innerHTML = `<span class="atop-nav__knob" aria-hidden="true"><b></b></span>${steps.map((s, k) => {
    const d = s.dest && ctx.byId.get(s.dest), name = stepName(D, s);
    return `<button type="button" class="atop-nav__dot" data-k="${k}" aria-pressed="false" aria-label="${esc(name)}" title="${esc(name)}">${d ? flagStack(d.flags, 20, 2) : GLOBE}</button>`;
  }).join("")}`;
  const knob = host.querySelector(".atop-nav__knob"), bar = knob.querySelector("b");
  const dots = [...host.querySelectorAll(".atop-nav__dot")];
  dots.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));
  let at = 0, anim = null;
  const put = (instant) => {
    const still = instant || reduce.matches;
    knob.style.transition = still ? "none" : "";
    knob.style.transform = `translateX(${dots[at].offsetLeft}px)`;
    if (still) { knob.getBoundingClientRect(); knob.style.transition = ""; }
  };
  const ro = new ResizeObserver(() => put(true));
  ro.observe(host);
  return {
    move(i, instant) {
      at = Math.max(0, i);
      put(instant);
      dots.forEach((x, k) => x.setAttribute("aria-pressed", String(k === at)));
      anim?.cancel(); anim = null; bar.style.transform = "scaleX(0)";
    },
    hold(ms) {
      anim?.cancel(); anim = null;
      if (ms < 0 || reduce.matches) { bar.style.transform = "scaleX(1)"; return; }
      anim = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
    },
    pause(on) { if (anim && anim.playState !== "finished") on ? anim.pause() : anim.play(); },
    destroy() { ro.disconnect(); anim?.cancel(); },
  };
};

// The route from India: a red dot runs along the line while the map flies (on the flight's own
// ease), the red fills in behind it, and once the map lands the red draws in after it, as the
// map's trail does.
const route = (host, reduce) => {
  host.innerHTML = `
    <span class="atop-route__from"><i class="atop-route__home"></i>India</span>
    <span class="atop-route__line" aria-hidden="true"><i class="atop-route__fill"></i><span class="atop-route__head"><i></i></span></span>
    <span class="atop-route__to atop-swapper"></span>`;
  const fill = host.querySelector(".atop-route__fill"), head = host.querySelector(".atop-route__head"), to = host.querySelector(".atop-route__to");
  return {
    go(html, b) {
      swap(to, html, { reduce, instant: b.instant, at: b.take });
      [fill, head].forEach((x) => x.getAnimations().forEach((a) => a.cancel()));
      if (b.instant) return;
      if (reduce.matches || !b.dur) { head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: b.take, easing: "ease", fill: "backwards" }); return; }
      const at = Math.max(b.wait, 180);
      head.animate([{ opacity: 0 }], { duration: 160, easing: "ease", fill: "forwards" });
      head.animate([{ transform: "translateX(0%)", opacity: 0 }, { transform: "translateX(0%)", opacity: 1, offset: 0.06 }, { transform: "translateX(100%)", opacity: 1 }],
        { duration: b.dur, delay: at, easing: FLIGHT, fill: "forwards" });
      fill.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: b.dur, delay: at, easing: FLIGHT, fill: "forwards" });
      fill.animate([{ transform: "translateX(0) scaleX(1)" }, { transform: "translateX(100%) scaleX(0)" }],
        { duration: 420, delay: at + b.dur + 60, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "forwards" });
    },
  };
};

// A row of logos gliding past at a steady speed (hovering stops it); a row that fits stands still.
// While the map flies the row speeds up with it, and slows back down as it lands.
const glide = (lane, reduce, { speed = 30, reverse = false } = {}) => {
  const row = lane.querySelector(".atop-lane__row");
  let anim = null, held = false, raf = 0, w = 0;
  const setup = () => {
    anim?.cancel(); anim = null;
    row.querySelectorAll("[data-copy]").forEach((n) => n.remove());
    const set = [...row.children];
    w = row.scrollWidth;
    const lw = lane.clientWidth;
    lane.dataset.still = !w || !lw || w <= lw ? "1" : "0";
    if (lane.dataset.still === "1" || reduce.matches) return;
    for (let k = Math.ceil(lw / w); k > 0; k--) set.forEach((c) => { const n = c.cloneNode(true); n.dataset.copy = ""; n.setAttribute("aria-hidden", "true"); row.append(n); });
    anim = row.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-w}px)` }],
      { duration: (w / speed) * 1000, iterations: Infinity, direction: reverse ? "reverse" : "normal" });
    if (held) anim.pause();
  };
  let lastW = 0;
  const ro = new ResizeObserver(() => { if (lane.clientWidth !== lastW) { lastW = lane.clientWidth; setup(); } });
  ro.observe(lane);
  return {
    pause(on) { held = on; if (anim) on ? anim.pause() : anim.play(); },
    surge(b) {
      if (!anim || reduce.matches || !b.dur) return;
      cancelAnimationFrame(raf);
      const t0 = performance.now() + b.wait;
      const step = (now) => {
        const p = (now - t0) / b.dur;
        if (!anim) return;
        if (p >= 1) { anim.playbackRate = 1; return; }
        anim.playbackRate = p <= 0 ? 1 : 1 + 3.2 * Math.sin(Math.PI * p) ** 2;
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    },
    destroy() { ro.disconnect(); cancelAnimationFrame(raf); anim?.cancel(); },
  };
};
const laneHTML = (tags, chip) => `<div class="atop-lane"><ul class="atop-lane__row">${tags.map(chip).join("")}</ul></div>`;

// The words for a place (or the world): its number, the word after it, and the rest of the sentence.
const words = (ctx, d) => {
  const { ATLAS, MORE } = ctx;
  if (!d) return {
    n: ATLAS.universities, star: false, unit: "universities", place: `in <em>${ATLAS.countries} countries</em>`,
    more: "made offers to our students, including", to: `${ATLAS.countries} countries`,
    sr: `${ATLAS.universities} universities in ${ATLAS.countries} countries made our students offers`,
  };
  const c = MORE[d.id].countries;
  return {
    n: d.students, star: d.sum, unit: "students", place: `got offers in <em>${PLACE[d.id]}</em>`,
    more: `from ${d.unis} universities${c > 1 ? ` in ${c} countries` : ""}, including`, to: d.name,
    sr: `${d.students} students got offers in ${PLACE[d.id]}, from ${d.unis} universities`,
  };
};

// ================================================================================================
// Headline (and Headline with logos): the flags, then one sentence that changes with the map.
// ================================================================================================
const lead = (ctx, { glideLogos = false } = {}) => {
  const { el, D, ATLAS, reduce } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <div class="atop-nav" role="group" aria-label="Destinations" style="--i:0"></div>
    <h2 class="atop-h__lead" id="atlasf-title" style="--i:1"><span class="atop-sr"></span><span class="atop-odo" aria-hidden="true"></span><span class="atop-h__unit atop-swapper" aria-hidden="true"></span></h2>
    <p class="atop-h__place atop-swapper" aria-hidden="true" style="--i:2"></p>
    <p class="atop-h__more atop-swapper" style="--i:3"></p>
    <div class="atop-h__logos atop-swapper${glideLogos ? " atop-h__logos--glide" : ""}" style="--i:4"></div>`;
  const nav = flagNav(el.querySelector(".atop-nav"), ctx, steps);
  const odo = odometer(el.querySelector(".atop-odo"), reduce);
  const sr = el.querySelector(".atop-sr"), unit = el.querySelector(".atop-h__unit");
  const placeEl = el.querySelector(".atop-h__place"), more = el.querySelector(".atop-h__more"), logos = el.querySelector(".atop-h__logos");
  const WORLD = D.flatMap((d) => d.tags.slice(0, glideLogos ? 2 : 1));
  // Four logos and how many more, or (with logos) every logo of the place gliding past.
  const chips = (tags, total) => {
    const shown = tags.slice(0, 4), rest = total - shown.length;
    return shown.map((t) => `<span class="atop-chip">${logoImg(t, 20 * 70, 24, 92)}</span>`).join("")
      + (rest > 0 ? `<span class="atop-h__rest">and ${rest} more</span>` : "");
  };
  const chip = (t) => `<li class="atop-chip atop-lane__chip">${logoImg(t, 22 * 78, 28, 104)}</li>`;
  let lane = null;
  return {
    steps,
    show(i, how, t) {
      const b = beats(how, t), d = placeOf(ctx, steps, i), w = words(ctx, d), o = { reduce, instant: b.instant };
      nav.move(i, b.instant);
      ctx.root.dataset.place = d ? d.id : "";
      odo.set(w.n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease, star: w.star });
      sr.textContent = w.sr;
      swap(unit, w.unit, { ...o, at: b.take });
      swap(placeEl, w.place, { ...o, at: b.take + 60 });
      swap(more, glideLogos ? w.more.replace(/, including$/, "") : w.more, { ...o, at: b.take + 120 });
      // The logos leave with the map's tags and come back as it lands.
      if (!glideLogos) { swap(logos, chips(d ? d.tags : WORLD, d ? d.unis : ATLAS.universities), { ...o, out: 0, at: b.land }); return; }
      const was = lane;
      const nu = swap(logos, laneHTML(d ? d.tags : WORLD, chip), { ...o, out: 0, at: b.land });
      lane = glide(nu.querySelector(".atop-lane"), reduce, { speed: 26 });
      if (was) { const ln = was; setTimeout(() => ln.destroy(), b.instant ? 0 : 900); }
    },
    hold: (ms) => nav.hold(ms),
    pause(on) { nav.pause(on); lane?.pause(on); },
    clear: () => ({ t: 16, b: 0 }),
    destroy() { nav.destroy(); lane?.destroy(); delete ctx.root.dataset.place; },
  };
};
const headline = (ctx) => lead(ctx);
const headlogos = (ctx) => lead(ctx, { glideLogos: true });

// ================================================================================================
// Logos: the numbers, then two rows of university logos gliding past.
// ================================================================================================
function logos(ctx) {
  const { el, box, D, ATLAS, reduce } = ctx;
  const steps = destSteps(D);
  // Two rows; each takes every other logo of every destination, so every place shows in both.
  const rowsData = [0, 1].map((r) => {
    const lists = D.map((d) => d.tags.filter((_, k) => k % 2 === r).map((t) => ({ ...t, dest: d.id })));
    const out = [];
    for (let k = 0; lists.some((l) => k < l.length); k++) lists.forEach((l) => { if (k < l.length) out.push(l[k]); });
    return out;
  });
  // Each logo twice: in colour, and in grey for when the map is somewhere else.
  const chip = (t) => `<li class="atop-chip atop-lane__chip atop-l__chip" data-dest="${esc(t.dest)}">${logoImg(t, 24 * 84, 32, 112, "c")}${logoImg(t, 24 * 84, 32, 112, "g").replace(/alt="[^"]*"/, 'alt=""')}</li>`;
  el.innerHTML = `
    <h2 class="atop__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <div class="atop-l__nums" style="--i:1">
      <p><span class="atop-sr"></span><b class="atop-odo" aria-hidden="true"></b><span class="atop-l__label atop-swapper"></span></p>
      <p><span class="atop-sr"></span><b class="atop-odo" aria-hidden="true"></b><span class="atop-l__label atop-swapper"></span></p>
    </div>
    <div class="atop-l__wall" style="--i:2">
      ${rowsData.map((r) => laneHTML(r, chip)).join("")}
    </div>`;
  const nums = [...el.querySelectorAll(".atop-l__nums p")].map((p) => ({ odo: odometer(p.querySelector(".atop-odo"), reduce), sr: p.querySelector(".atop-sr"), label: p.querySelector(".atop-l__label") }));
  const wall = el.querySelector(".atop-l__wall");
  const lanes = [...wall.querySelectorAll(".atop-lane")].map((l, k) => glide(l, reduce, { speed: 30, reverse: k === 1 }));
  // The card on the map: where it is now.
  box.insertAdjacentHTML("beforeend", `<div class="atop-cap" aria-hidden="true"><span class="atop-cap__in atop-swapper"></span></div>`);
  const cap = box.querySelector(".atop-cap"), capIn = cap.querySelector(".atop-cap__in");
  let litT = 0;
  return {
    steps,
    show(i, how, t) {
      const b = beats(how, t), d = placeOf(ctx, steps, i), o = { reduce, instant: b.instant };
      const vals = d
        ? [[d.unis, false, `universities in ${PLACE[d.id]}`], [d.students, d.sum, "students got offers there"]]
        : [[ATLAS.universities, false, "universities made our students offers"], [ATLAS.countries, false, "countries, from the United States to New Zealand"]];
      nums.forEach((n, k) => {
        const [v, star, label] = vals[k];
        n.odo.set(v, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease, star });
        n.sr.textContent = `${v} `;
        swap(n.label, label, { ...o, at: b.take + k * 60 });
      });
      lanes.forEach((l) => l.surge(b));
      // As the map lands: the place's logos keep their colour, the rest turn grey; the card names it.
      clearTimeout(litT);
      const lit = () => {
        wall.querySelectorAll(".atop-l__chip").forEach((c) => { c.dataset.lit = !d || c.dataset.dest === d.id ? "1" : "0"; });
        if (d) cap.dataset.on = "1";
      };
      if (!d) cap.dataset.on = "0";
      if (b.instant) lit(); else litT = setTimeout(lit, b.land);
      if (d) swap(capIn, `${flagStack(d.flags, 20)}<b>${d.name}</b>`, { ...o, instant: b.instant || cap.dataset.on !== "1", out: 0, at: b.land - 90 });
    },
    pause(on) { lanes.forEach((l) => l.pause(on)); },
    clear: () => ({ t: 16, b: 64 }),
    destroy() { clearTimeout(litT); lanes.forEach((l) => l.destroy()); cap.remove(); },
  };
}

// ================================================================================================
// Map first: the map on top; under it the flags, the place's three numbers and the route.
// ================================================================================================
function mapfirst(ctx) {
  const { el, box, D, ATLAS, MORE, reduce } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <div class="atop-nav" role="group" aria-label="Destinations" style="--i:0"></div>
    <div class="atop-f__stats" style="--i:1">
      ${[0, 1, 2].map(() => `<p><span class="atop-sr"></span><b class="atop-odo" aria-hidden="true"></b><span class="atop-f__label atop-swapper"></span></p>`).join("")}
    </div>
    <div class="atop-route" style="--i:2"></div>`;
  box.insertAdjacentHTML("beforeend", `
    <div class="atop-f__over">
      <h2 class="atop-f__title" id="atlasf-title">Where our students got offers</h2>
      <p class="atop-pill">${flagStack(["us", "gb", "de"], 18)}<span><b>${ATLAS.countries}</b> countries</span><i></i><span><b>${ATLAS.universities}</b> universities</span></p>
    </div>`);
  const over = box.querySelector(".atop-f__over");
  const nav = flagNav(el.querySelector(".atop-nav"), ctx, steps);
  const stats = [...el.querySelectorAll(".atop-f__stats p")].map((p) => ({ odo: odometer(p.querySelector(".atop-odo"), reduce), sr: p.querySelector(".atop-sr"), label: p.querySelector(".atop-f__label") }));
  const way = route(el.querySelector(".atop-route"), reduce);
  return {
    steps,
    layout: "mapfirst",
    show(i, how, t) {
      const b = beats(how, t), d = placeOf(ctx, steps, i), o = { reduce, instant: b.instant };
      nav.move(i, b.instant);
      const vals = d
        ? [[d.students, d.sum, "students got offers"], [d.unis, false, "universities"], [MORE[d.id].cities.length, false, "cities"]]
        : [[ATLAS.universities, false, "universities"], [ATLAS.countries, false, "countries"], [CITIES.length, false, "cities"]];
      stats.forEach((s, k) => {
        const [v, star, label] = vals[k];
        s.odo.set(v, { instant: b.instant, delay: b.wait + k * 60, dur: b.roll, ease: b.ease, star });
        s.sr.textContent = `${v} `;
        swap(s.label, label, { ...o, at: b.take + k * 60 });
      });
      way.go(d ? `${flagStack(d.flags, 18, 2)}<b>${d.name}</b>` : `${GLOBE}<b>${ATLAS.countries} countries</b>`, b);
    },
    hold: (ms) => nav.hold(ms),
    pause: (on) => nav.pause(on),
    clear: () => ({ t: over.offsetTop + over.offsetHeight + 12, b: 0 }),
    destroy() { nav.destroy(); over.remove(); },
  };
}

// ================================================================================================
// Map card: the map fills the panel; a card floats on it with the flags, the sentence and the route.
// ================================================================================================
function mapcard(ctx) {
  const { el, box, D, reduce } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <h2 class="atop-c__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <section class="atop-c__card" style="--i:1">
      <div class="atop-nav" role="group" aria-label="Destinations"></div>
      <p class="atop-c__lead"><span class="atop-sr"></span><span class="atop-odo" aria-hidden="true"></span><span class="atop-c__unit atop-swapper" aria-hidden="true"></span></p>
      <p class="atop-c__place atop-swapper" aria-hidden="true"></p>
      <div class="atop-route"></div>
    </section>`;
  const card = el.querySelector(".atop-c__card"), title = el.querySelector(".atop-c__title");
  const nav = flagNav(el.querySelector(".atop-nav"), ctx, steps);
  const odo = odometer(el.querySelector(".atop-odo"), reduce);
  const sr = el.querySelector(".atop-sr"), unit = el.querySelector(".atop-c__unit"), placeEl = el.querySelector(".atop-c__place");
  const way = route(el.querySelector(".atop-route"), reduce);
  // The card's height sets how much of the map is clear: frame the map again if it changes.
  let h = 0;
  const ro = new ResizeObserver(() => { if (card.offsetHeight !== h) { h = card.offsetHeight; ctx.refit(); } });
  ro.observe(card);
  return {
    steps,
    layout: "float",
    show(i, how, t) {
      const b = beats(how, t), d = placeOf(ctx, steps, i), w = words(ctx, d), o = { reduce, instant: b.instant };
      nav.move(i, b.instant);
      odo.set(w.n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease, star: w.star });
      sr.textContent = w.sr;
      swap(unit, w.unit, { ...o, at: b.take });
      swap(placeEl, w.place, { ...o, at: b.take + 60 });
      way.go(d ? `${flagStack(d.flags, 18, 2)}<b>${d.name}</b><span>${d.unis} universities</span>` : `${GLOBE}<b>${w.to}</b>`, b);
    },
    hold: (ms) => nav.hold(ms),
    pause: (on) => nav.pause(on),
    clear() {
      const r = box.getBoundingClientRect(), tr = title.getBoundingClientRect(), cr = card.getBoundingClientRect();
      return { t: Math.max(16, tr.bottom - r.top + 12), b: Math.max(0, r.bottom - cr.top + 12) };
    },
    destroy() { nav.destroy(); ro.disconnect(); },
  };
}

export const TOPS = { headline, logos, mapfirst, mapcard, headlogos };
