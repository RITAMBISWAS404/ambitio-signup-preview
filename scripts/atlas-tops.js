// The Atlas's top (prototype settings: Atlas top): how the numbers are told on the design team's
// map on the computer signup's right half (the map itself: scripts/atlas-final.js). The map sits on
// the Atlas's grey ground, as on our website, and the words sit straight on it: behind them the map
// fades into that grey on a long, eased curve. No frames or cards inside the panel, and no logos
// outside the map (its tags already show them).
//   bars       Our pick. The destinations as a small bar chart at the foot, students per place, the
//              one the map shows in our red; the place and its universities and cities on top.
//   corner     A big red number in the top corner, the map fading in round it; the flags down the
//              right edge.
//   headline   Flags, then one sentence that changes with the map.
//   stats      The two numbers, in our red, that turn to the place the map flies to.
//   mapfirst   The map takes the panel; the place, its three numbers and the flags at its foot.
// Every figure comes from the Atlas data (atlas-data.js): nothing is made up. A count added up across
// several countries keeps the Atlas's small star.
//
// The map tells each top how its flight goes: show(i, how, { wait, dur }) as a step starts (the
// flight leaves after wait ms and takes dur ms; both 0 when the map just jumps), so the words move
// with it: they change as it takes off, the number rolls while it flies, the details land with it.
// Then hold(ms) as it settles (-1: held by a click), pause(on) while the pointer is over the panel,
// and clear() for the part of the map the words leave clear. A click on a flag calls ctx.pick(i).
import { CITIES } from "./atlas-data.js?v=168";

export const DEFAULT_TOP = "bars";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// The map's flight ease (atlas-final.js), for whatever moves with the flight.
const fl = (t) => 3 * t * t - 2 * t * t * t + 0.35 * (t * t * t - t * t);
const FLIGHT = CSS.supports("animation-timing-function", "linear(0, 1)")
  ? `linear(${Array.from({ length: 25 }, (_, i) => fl(i / 24).toFixed(4)).join(", ")})`
  : "cubic-bezier(0.45, 0, 0.35, 1)";

// A destination in a sentence.
const PLACE = { USA: "the United States", UK: "the United Kingdom", Germany: "Germany", "Rest of Europe": "the rest of Europe", "Asia and Oceania": "Asia and Oceania", Americas: "Canada" };
const flagImg = (f, s) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="${s}" height="${s}">`;
const flagStack = (fl, s = 24, max = 3) => `<span class="atop-flags" style="--s:${s}px">${fl.slice(0, max).map((f) => flagImg(f, s)).join("")}</span>`;
const GLOBE = `<svg class="atop-globe" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3c2.3 2.4 3.5 5.4 3.5 9s-1.2 6.6-3.5 9c-2.3-2.4-3.5-5.4-3.5-9S9.7 5.4 12 3z"/></svg>`;
const destSteps = (D) => [{ dest: null }, ...D.map((d) => ({ dest: d.id }))];
const stepName = (D, s) => (s.dest ? D.find((d) => d.id === s.dest).name : "All destinations");
const placeOf = (ctx, steps, i) => (i > 0 && steps[i].dest ? ctx.byId.get(steps[i].dest) : null);
const citiesOf = (ctx, d) => (d ? ctx.MORE[d.id].cities.length : CITIES.length);

// When things happen in a step, from the map's flight: the words change as it takes off, the number
// rolls while it flies, the details land with it. A key: everything at once. The first look
// ("intro"): the count rolls up from nothing while the map's offers ripple out from India.
const beats = (how, t, from, to) => {
  const intro = how === "intro", w = intro ? 240 : t?.wait || 0, d = t?.dur || 0, instant = how === "init" || how === "key";
  return {
    instant, intro, wait: w, dur: d,
    dir: from && to && from !== to ? Math.sign(to.end[0] - from.end[0]) : 0,
    take: w + (d ? Math.min(240, d * 0.18) : 0),
    land: w + d + (d ? 380 : 120),   // with the map's logo tags, which come once its settle stops
    roll: intro ? 1500 : d ? Math.max(760, Math.min(1500, d)) : 900,
    ease: d ? FLIGHT : EASE,
  };
};

// New words for a line: the old ones leave (at `out`), the new ones come into place (at `at`). They
// move the way the map does: flying east, the words go out to the left and come in from the right
// (dir 1); west, the other way (dir -1); to or from the world, they rise (dir 0).
const swap = (host, html, { at = 0, out = at, instant = false, reduce, dir = 0 } = {}) => {
  const old = [...host.children];
  const nu = document.createElement("span");
  nu.className = "atop-swap";
  nu.innerHTML = html;
  host.append(nu);
  if (instant || !old.length) { old.forEach((o) => o.remove()); return nu; }
  const still = reduce.matches;
  old.forEach((o) => {
    o.setAttribute("aria-hidden", "true");
    // Words that were still waiting to come in simply go.
    if (o._in && o._in.playState !== "finished" && o._in.currentTime < (o._in.effect.getTiming().delay || 0)) { o.remove(); return; }
    o.animate([{ opacity: 0, transform: still ? "none" : dir ? `translateX(${-dir * 14}px)` : "translateY(-6px)" }], { duration: 220, delay: out, easing: "ease", fill: "forwards" })
      .onfinish = () => o.remove();
  });
  nu._in = nu.animate([{ opacity: 0, transform: still ? "none" : dir ? `translateX(${dir * 24}px)` : "translateY(10px)" }, { opacity: 1, transform: "none" }],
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

// The places as round flags (the world first), with no track behind them: the one the map shows is
// in full colour, a short line under it (or beside it, down the side) that fills in red while the
// map holds there.
const tabs = (host, ctx, steps, { down = false } = {}) => {
  const S = down ? "scaleY" : "scaleX";
  const { D, reduce, pick } = ctx;
  host.innerHTML = steps.map((s, k) => {
    const d = s.dest && ctx.byId.get(s.dest), name = stepName(D, s);
    return `<button type="button" class="atop-tab" data-k="${k}" aria-pressed="false" aria-label="${esc(name)}" title="${esc(name)}">${d ? flagStack(d.flags, 22, 2) : GLOBE}</button>`;
  }).join("") + `<span class="atop-tabs__line" aria-hidden="true"><b></b></span>`;
  const line = host.querySelector(".atop-tabs__line"), bar = line.querySelector("b");
  const btns = [...host.querySelectorAll(".atop-tab")];
  btns.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));
  let at = 0, anim = null;
  const put = (instant) => {
    const b = btns[at], still = instant || reduce.matches;
    line.style.transition = still ? "none" : "";
    line.style.transform = down
      ? `translateY(${b.offsetTop + (b.offsetHeight - line.offsetHeight) / 2}px)`
      : `translateX(${b.offsetLeft + (b.offsetWidth - line.offsetWidth) / 2}px)`;
    if (still) { line.getBoundingClientRect(); line.style.transition = ""; }
  };
  const ro = new ResizeObserver(() => put(true));
  ro.observe(host);
  return {
    move(i, instant) {
      at = Math.max(0, i);
      put(instant);
      btns.forEach((x, k) => x.setAttribute("aria-pressed", String(k === at)));
      anim?.cancel(); anim = null; bar.style.transform = `${S}(0)`;
    },
    hold(ms) {
      anim?.cancel(); anim = null;
      if (ms < 0 || reduce.matches) { bar.style.transform = `${S}(1)`; return; }
      anim = bar.animate([{ transform: `${S}(0)` }, { transform: `${S}(1)` }], { duration: ms, easing: "linear", fill: "forwards" });
    },
    pause(on) { if (anim && anim.playState !== "finished") on ? anim.pause() : anim.play(); },
    destroy() { ro.disconnect(); anim?.cancel(); },
  };
};

// The grey the map fades into behind the words, as on our website's Atlas: solid under them, then a
// long eased fade. Words in the top half of the panel get it from the top, words in the bottom half
// from the bottom; with { corner }, the words in the top corner get it round them instead. Where no
// words sit, the map runs to the panel's edge. The map keeps its places clear of the words (clear()).
// Measured from the layout, so the parts rising into place do not throw it off.
const FADE = 160;
const stage = (ctx, { corner = false } = {}) => {
  const { root, el } = ctx;
  let t = -1, b = -1, r = -1;
  const lay = () => {
    const H = root.clientHeight, ox = el.offsetLeft, oy = el.offsetTop;
    if (!H || !el.offsetHeight) return;
    let top = 0, foot = 0, right = 0;
    for (const c of el.children) {
      if (!c.offsetHeight || getComputedStyle(c).position === "absolute") continue;
      const y0 = oy + c.offsetTop, y1 = y0 + c.offsetHeight;
      if ((y0 + y1) / 2 < H / 2) { top = Math.max(top, y1 + 16); right = Math.max(right, ox + c.offsetLeft + c.offsetWidth + 16); }
      else foot = Math.max(foot, H - y0 + 16);
    }
    if (Math.abs(top - t) < 2 && Math.abs(foot - b) < 2 && Math.abs(right - r) < 2) return;
    const big = Math.abs(top - t) > 20 || Math.abs(foot - b) > 20;
    t = top; b = foot; r = right;
    const set = (k, v) => root.style.setProperty(k, `${v}px`);
    if (corner) { root.dataset.fade = "corner"; set("--atlas-corner-x", r); set("--atlas-corner-y", t); set("--atlas-solid-t", 0); set("--atlas-fade-t", 0); }
    else { delete root.dataset.fade; set("--atlas-solid-t", t); set("--atlas-fade-t", t ? FADE : 0); }
    set("--atlas-solid-b", b); set("--atlas-fade-b", b ? FADE : 0);
    if (big) ctx.refit();
  };
  const ro = new ResizeObserver(lay);
  ro.observe(root); ro.observe(el);
  [...el.children].forEach((c) => ro.observe(c));
  lay();
  return {
    clear() {
      lay();
      const side = Math.round(Math.min(40, root.clientWidth * 0.04));
      // In a corner, the places sit below the words (the map still runs up beside them), and the
      // tags keep out from under them (k).
      if (corner) return { t: t + 8, b: b ? b + FADE * 0.5 : 32, l: side, r: 88, k: [r, t] };
      return { t: t ? t + FADE * 0.5 : 32, b: b ? b + FADE * 0.5 : 32, l: side, r: side };
    },
    destroy() {
      ro.disconnect(); delete root.dataset.fade;
      ["--atlas-solid-t", "--atlas-solid-b", "--atlas-fade-t", "--atlas-fade-b", "--atlas-corner-x", "--atlas-corner-y"].forEach((k) => root.style.removeProperty(k));
    },
  };
};

// The words for a place, or the world.
const words = (ctx, d) => {
  const { ATLAS, MORE } = ctx;
  if (!d) return {
    n: ATLAS.universities, star: false, unit: "universities", place: `in <em>${ATLAS.countries} countries</em>`,
    more: "have made offers to our students",
    sr: `${ATLAS.universities} universities in ${ATLAS.countries} countries have made offers to our students`,
  };
  const c = MORE[d.id].countries, cities = MORE[d.id].cities.length;
  return {
    n: d.students, star: d.sum, unit: "students", place: `got offers in <em>${PLACE[d.id]}</em>`,
    more: `at ${d.unis} universities in ${cities} ${cities === 1 ? "city" : "cities"}${c > 1 ? `, across ${c} countries` : ""}`,
    sr: `${d.students} students got offers in ${PLACE[d.id]}, at ${d.unis} universities`,
  };
};

// ================================================================================================
// Headline: the flags, then one sentence that changes with the map.
// ================================================================================================
function headline(ctx) {
  const { el, D, reduce } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <div class="atop-tabs" role="group" aria-label="Destinations" style="--i:0"></div>
    <h2 class="atop-h__lead" id="atlasf-title" style="--i:1"><span class="atop-sr"></span><span class="atop-odo" aria-hidden="true"></span><span class="atop-h__unit atop-swapper" aria-hidden="true"></span></h2>
    <p class="atop-h__place atop-swapper" aria-hidden="true" style="--i:2"></p>
    <p class="atop-h__more atop-swapper" aria-hidden="true" style="--i:3"></p>`;
  const nav = tabs(el.querySelector(".atop-tabs"), ctx, steps);
  const odo = odometer(el.querySelector(".atop-odo"), reduce);
  const sr = el.querySelector(".atop-sr"), unit = el.querySelector(".atop-h__unit");
  const placeEl = el.querySelector(".atop-h__place"), more = el.querySelector(".atop-h__more");
  const st = stage(ctx);
  let was = null;
  return {
    steps,
    show(i, how, t) {
      const d = placeOf(ctx, steps, i), b = beats(how, t, was, d), w = words(ctx, d), o = { reduce, instant: b.instant, dir: b.dir };
      was = d;
      nav.move(i, b.instant);
      odo.set(w.n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease, star: w.star });
      sr.textContent = w.sr;
      swap(unit, w.unit, { ...o, at: b.take });
      swap(placeEl, w.place, { ...o, at: b.take + 60 });
      swap(more, w.more, { ...o, out: b.take, at: b.land });
    },
    hold: (ms) => nav.hold(ms),
    pause: (on) => nav.pause(on),
    clear: () => st.clear(),
    destroy() { nav.destroy(); st.destroy(); },
  };
}

// ================================================================================================
// Numbers: the two numbers, in our red, turning to the place the map flies to.
// ================================================================================================
function stats(ctx) {
  const { el, D, ATLAS, reduce } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <h2 class="atop__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <div class="atop-n" style="--i:1">
      ${[0, 1].map(() => `<p><span class="atop-sr"></span><b class="atop-odo atop-odo--red" aria-hidden="true"></b><span class="atop-n__label atop-swapper" aria-hidden="true"></span></p>`).join("")}
    </div>`;
  const nums = [...el.querySelectorAll(".atop-n p")].map((p) => ({ odo: odometer(p.querySelector(".atop-odo"), reduce), sr: p.querySelector(".atop-sr"), label: p.querySelector(".atop-n__label") }));
  const st = stage(ctx);
  let was = null;
  return {
    steps,
    show(i, how, t) {
      const d = placeOf(ctx, steps, i), b = beats(how, t, was, d), o = { reduce, instant: b.instant, dir: b.dir };
      was = d;
      const vals = d
        ? [[d.unis, false, `universities in ${PLACE[d.id]}`], [d.students, d.sum, "students got offers there"]]
        : [[ATLAS.universities, false, "universities"], [ATLAS.countries, false, "countries"]];
      nums.forEach((n, k) => {
        const [v, star, label] = vals[k];
        n.odo.set(v, { instant: b.instant, delay: b.wait + k * 80, dur: b.roll, ease: b.ease, star });
        n.sr.textContent = `${v} ${label}`;
        swap(n.label, label, { ...o, at: b.take + k * 60 });
      });
    },
    clear: () => st.clear(),
    destroy() { st.destroy(); },
  };
}

// ================================================================================================
// Map first: the map takes the panel; at its foot the flags, the place and its three numbers.
// ================================================================================================
function mapfirst(ctx) {
  const { el, D, ATLAS, reduce } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <h2 class="atop-f__place atop-swapper" id="atlasf-title" style="--i:0"></h2>
    <div class="atop-f__stats" style="--i:1">
      ${[0, 1, 2].map(() => `<p><span class="atop-sr"></span><b class="atop-odo" aria-hidden="true"></b><span class="atop-f__label atop-swapper" aria-hidden="true"></span></p>`).join("")}
    </div>
    <div class="atop-tabs" role="group" aria-label="Destinations" style="--i:2"></div>`;
  const nav = tabs(el.querySelector(".atop-tabs"), ctx, steps);
  const placeEl = el.querySelector(".atop-f__place");
  const stats = [...el.querySelectorAll(".atop-f__stats p")].map((p) => ({ odo: odometer(p.querySelector(".atop-odo"), reduce), sr: p.querySelector(".atop-sr"), label: p.querySelector(".atop-f__label") }));
  const st = stage(ctx);
  let was = null;
  return {
    steps,
    layout: "bottom",
    show(i, how, t) {
      const d = placeOf(ctx, steps, i), b = beats(how, t, was, d), o = { reduce, instant: b.instant, dir: b.dir };
      was = d;
      nav.move(i, b.instant);
      swap(placeEl, d ? `Our students in <em>${PLACE[d.id]}</em>` : `Our students, <em>worldwide</em>`, { ...o, at: b.take });
      const vals = d
        ? [[d.students, d.sum, "got offers"], [d.unis, false, "universities"], [citiesOf(ctx, d), false, "cities"]]
        : [[ATLAS.universities, false, "universities"], [ATLAS.countries, false, "countries"], [citiesOf(ctx, null), false, "cities"]];
      stats.forEach((s, k) => {
        const [v, star, label] = vals[k];
        s.odo.set(v, { instant: b.instant, delay: b.wait + k * 80, dur: b.roll, ease: b.ease, star });
        s.sr.textContent = `${v} ${label}`;
        swap(s.label, label, { ...o, at: b.take + 60 + k * 60 });
      });
    },
    hold: (ms) => nav.hold(ms),
    pause: (on) => nav.pause(on),
    clear: () => st.clear(),
    destroy() { nav.destroy(); st.destroy(); },
  };
}

// ================================================================================================
// Bars: the destinations as a small bar chart at the foot (students per place, tallest first), the
// one the map shows in our red. On top, the place and its universities and cities. A bar is also the
// way to pick a place.
// ================================================================================================
function bars(ctx) {
  const { el, D, ATLAS, reduce, pick } = ctx;
  const order = [...D].sort((a, b) => b.students - a.students);
  const steps = [{ dest: null }, ...order.map((d) => ({ dest: d.id }))];
  const most = Math.max(...order.map((d) => d.students));
  el.innerHTML = `
    <div class="atop-b__head" style="--i:0">
      <h2 class="atop-b__title" id="atlasf-title">Where our students got offers</h2>
      <p class="atop-b__place atop-swapper" aria-hidden="true"></p>
      <p class="atop-b__more"><span class="atop-sr"></span><b class="atop-odo" aria-hidden="true"></b><span class="atop-b__unit atop-swapper" aria-hidden="true"></span></p>
    </div>
    <div class="atop-b" role="group" aria-label="Students with offers, by destination" style="--i:1">
      ${order.map((d, k) => `<button type="button" class="atop-b__col" data-k="${k + 1}" aria-pressed="false" aria-label="${esc(d.name)}: ${d.students} students" style="--h:${(d.students / most).toFixed(3)};--j:${k}">
        <span class="atop-b__n">${d.students}${d.sum ? "<i>*</i>" : ""}</span>
        <span class="atop-b__bar"><i></i></span>
        ${flagStack(d.flags, 20, 2)}
      </button>`).join("")}
      <span class="atop-b__line" aria-hidden="true"><b></b></span>
    </div>`;
  const placeEl = el.querySelector(".atop-b__place"), sr = el.querySelector(".atop-b__more .atop-sr");
  const odo = odometer(el.querySelector(".atop-b__more .atop-odo"), reduce), unit = el.querySelector(".atop-b__unit");
  const group = el.querySelector(".atop-b"), cols = [...group.querySelectorAll(".atop-b__col")];
  const line = group.querySelector(".atop-b__line"), fill = line.querySelector("b");
  cols.forEach((c) => c.addEventListener("click", (e) => pick(Number(c.dataset.k), e)));
  let at = 0, anim = null;
  const put = (instant) => {
    const c = cols[at - 1];
    group.dataset.on = c ? "1" : "0";
    if (!c) return;
    line.style.transition = instant || reduce.matches ? "none" : "";
    line.style.transform = `translateX(${c.offsetLeft + (c.offsetWidth - line.offsetWidth) / 2}px)`;
    if (instant) { line.getBoundingClientRect(); line.style.transition = ""; }
  };
  const ro = new ResizeObserver(() => put(true));
  ro.observe(group);
  const st = stage(ctx);
  let was = null;
  return {
    steps,
    layout: "bars",
    show(i, how, t) {
      const d = placeOf(ctx, steps, i), b = beats(how, t, was, d), o = { reduce, instant: b.instant, dir: b.dir };
      was = d;
      at = Math.max(0, i);
      // The bar lights as the map takes off, so it reads as where the map is going.
      const light = () => cols.forEach((c, k) => c.setAttribute("aria-pressed", String(k + 1 === at)));
      if (b.instant || !b.take) light(); else setTimeout(light, b.take);
      put(b.instant);
      anim?.cancel(); anim = null; fill.style.transform = "scaleX(0)";
      swap(placeEl, d ? `<em>${PLACE[d.id]}</em>` : `<em>${ATLAS.countries} countries</em>`, { ...o, at: b.take });
      const unis = d ? d.unis : ATLAS.universities, cities = citiesOf(ctx, d);
      odo.set(unis, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease });
      swap(unit, `universities in ${cities} ${cities === 1 ? "city" : "cities"}`, { ...o, at: b.take + 60 });
      sr.textContent = d ? `${d.students} students got offers in ${PLACE[d.id]}, at ${d.unis} universities in ${cities} cities` : `${ATLAS.universities} universities in ${ATLAS.countries} countries`;
    },
    hold(ms) {
      anim?.cancel(); anim = null;
      if (ms < 0 || reduce.matches) { fill.style.transform = "scaleX(1)"; return; }
      anim = fill.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
    },
    pause(on) { if (anim && anim.playState !== "finished") on ? anim.pause() : anim.play(); },
    clear: () => st.clear(),
    destroy() { ro.disconnect(); anim?.cancel(); st.destroy(); },
  };
}

// ================================================================================================
// Corner: a big red number in the top corner, the map fading in round it; the flags down the right.
// ================================================================================================
function corner(ctx) {
  const { el, D, reduce } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <div class="atop-k" style="--i:0">
      <h2 class="atop-k__h" id="atlasf-title">
        <span class="atop-sr"></span>
        <span class="atop-odo atop-odo--red" aria-hidden="true"></span>
        <span class="atop-k__unit atop-swapper" aria-hidden="true"></span>
        <span class="atop-k__place atop-swapper" aria-hidden="true"></span>
      </h2>
      <p class="atop-k__more atop-swapper" aria-hidden="true"></p>
    </div>
    <div class="atop-tabs atop-tabs--down" role="group" aria-label="Destinations" style="--i:1"></div>`;
  const nav = tabs(el.querySelector(".atop-tabs"), ctx, steps, { down: true });
  const odo = odometer(el.querySelector(".atop-odo"), reduce);
  const sr = el.querySelector(".atop-sr"), unit = el.querySelector(".atop-k__unit"), placeEl = el.querySelector(".atop-k__place"), more = el.querySelector(".atop-k__more");
  const st = stage(ctx, { corner: true });
  let was = null;
  return {
    steps,
    layout: "corner",
    show(i, how, t) {
      const d = placeOf(ctx, steps, i), b = beats(how, t, was, d), w = words(ctx, d), o = { reduce, instant: b.instant, dir: b.dir };
      was = d;
      nav.move(i, b.instant);
      odo.set(w.n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease, star: w.star });
      sr.textContent = w.sr;
      const [lead, rest] = w.place.split(" <em>");
      swap(unit, `${w.unit} ${lead}`, { ...o, at: b.take });
      swap(placeEl, `<em>${rest}`, { ...o, at: b.take + 60 });
      swap(more, w.more, { ...o, out: b.take, at: b.land });
    },
    hold: (ms) => nav.hold(ms),
    pause: (on) => nav.pause(on),
    clear: () => st.clear(),
    destroy() { nav.destroy(); st.destroy(); },
  };
}

export const TOPS = { bars, corner, headline, stats, mapfirst };
