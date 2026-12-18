// The Atlas's top (prototype settings: Atlas top): the words over the design team's map on the
// computer signup's right half (the map itself: scripts/atlas-final.js). Five ways to tell it:
//   original   Our first Atlas after the website's, as built: 19 countries, 163 universities and the
//              top destinations on white, the map under them, fading up into the white.
//   statement  The same order of type as a sentence: our students got offers from 163 universities
//              in 19 countries. The map starts at India and hops from there to each place; at its
//              foot, the hop (India to the place) and the place's figures in a row.
//   poster     The place's students as big as the panel allows, at the map's foot, its name and
//              figures set in a column that starts at the top of the digits and ends on their foot.
//   deck       The first Atlas's numbers on top; at the map's foot, a stack of cards, one a place,
//              the next ones peeking out behind; with each hop the front card goes and the next comes.
//   journey    One big number for the place, and under it the trip as a line of stops: India, then
//              each place's flag, a red dot running along the line with the map's flight.
// Every figure comes from the Atlas data (atlas-data.js): nothing is made up, and nothing is added up
// across places (a student can hold offers in more than one).
//
// The map tells the top how each flight goes: show(i, how, { wait, dur }) as a step starts (the
// flight leaves after wait ms and takes dur ms; both 0 when the map just jumps), so whatever changes
// moves with it. hold(ms) says how long the place will stay (-1: picked, it stays), pause(true) that
// the walk has stopped for now. clear() says which part of the map the top leaves clear; map lists
// what the map adds for this version (home: it starts at India rather than the world). A click on a
// place calls ctx.pick(i).
import { CITIES } from "./atlas-data.js?v=178";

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
    dur: d,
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
// The other tops. Each keeps our first Atlas's order of type: a 28px title, one big red number with
// its word in our accent type and a grey line under it, and only then the smaller figures. What
// changes is where the place the map flies to is told, and how.
// ================================================================================================
const nameOf = (d) => SHORT[d.id] || d.name;
const flagRow = (flags, max = 3) => `<span class="atop-fl">${flags.slice(0, max).map((f) => flagImg(f, 40)).join("")}</span>`;
const ring = () => `<span class="atop-ring" aria-hidden="true"></span>`;
// The world's three biggest places' flags, for "19 countries".
const worldFlags = (D) => D.slice(0, 3).map((x) => x.flags[0]);
// The hop's arrow, from India to the place.
const HOP = `<svg class="atop-hop__arrow" viewBox="0 0 24 16" width="24" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8h19m0 0-4.5-4.5M21 8l-4.5 4.5"/></svg>`;

const makeTop = (ctx, o) => {
  const { root, el, D, byId, ATLAS, MORE, reduce, pick } = ctx;
  // The first step: India, where every hop starts (map.home), or the world.
  const home = !!o.map.home;
  const steps = [{ dest: null, hold: o.firstHold }, ...D.map((d) => ({ dest: d.id }))];
  const destOf = (i) => (i > 0 && steps[i]?.dest ? byId.get(steps[i].dest) : null);
  const H = {
    D, ATLAS, nameOf, home,
    cities: (d) => MORE[d.id].cities.length,
    label: (d) => esc(`${nameOf(d)}, ${d.students} students`),
    // The places in order: a short line each, the one on show filling red while it holds.
    seg: () => `
      <div class="atop-seg" role="group" aria-label="Destinations">${D.map((d, k) => `
        <button type="button" class="atop-seg__b" data-k="${k + 1}" aria-pressed="false" aria-label="${H.label(d)}" title="${esc(nameOf(d))}"><i class="atop-seg__done"></i><i class="atop-seg__on"></i></button>`).join("")}
      </div>`,
    // The big number: on reels, in our red, with its word in our accent type and a grey line under.
    num: () => `
      <p class="atlas__num atop-num" aria-hidden="true">
        <b class="atop-odo atop-odo--red" data-odo="big"></b>
        <span><em class="atop-em atop-swapper"></em><i class="atop-sub atop-swapper"></i></span>
      </p>`,
    // A row of figures, each on reels with its word under it.
    stats: (n) => `
      <div class="atop-stats" aria-hidden="true">${Array.from({ length: n }, (_, k) => `
        <p><b class="atop-odo" data-odo="s${k + 1}"></b><i class="atop-swapper"></i></p>`).join("")}
      </div>`,
  };

  el.classList.add("atlas__top");
  const view = o.build(H);
  el.innerHTML = `${view.top}<span class="atop-sr"></span>`;
  // Parts that sit on the map rather than over it (a foot): in the panel, after the map.
  const extras = (view.extras || []).map(({ cls, html }) => {
    const x = document.createElement("div");
    x.className = cls;
    x.innerHTML = html;
    root.append(x);
    return x;
  });
  const scopes = [el, ...extras];
  const $ = (s) => { for (const sc of scopes) { const f = sc.querySelector(s); if (f) return f; } return null; };
  const $$ = (s) => scopes.flatMap((sc) => [...sc.querySelectorAll(s)]);
  const sr = el.querySelector(".atop-sr");
  const buttons = $$("button[data-k]");
  buttons.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));
  const odo = Object.fromEntries($$("[data-odo]").map((h) => [h.dataset.odo, odometer(h, reduce)]));
  const segOf = (i) => buttons.find((x) => Number(x.dataset.k) === i && x.classList.contains("atop-seg__b"));

  let at = -1, first = true, markT = 0, wide = 0;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth === wide) return;
    wide = el.clientWidth;
    o.resize?.({ $, at });
  });
  ro.observe(el);

  // ---- The hold: the place's line fills while it stays, and stops while the walk is paused ----
  let fill = null;
  const fillOff = () => {
    fill?.cancel(); fill = null;
    $$(".atop-seg__on").forEach((x) => { x.style.transform = ""; });
  };
  const hold = (ms) => {
    fillOff();
    const f = segOf(at)?.querySelector(".atop-seg__on");
    if (!f) return;
    if (ms < 0 || reduce.matches) { f.style.transform = "scaleX(1)"; return; }
    fill = f.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
  };

  return {
    steps, start: 0, layout: o.layout, map: o.map,
    show(i, how, t) {
      const d = destOf(i), from = destOf(at), b = beats(how, t, from, d);
      at = i;
      fillOff();
      sr.textContent = d
        ? `${d.students} students got offers in ${PLACE[d.id]}, at ${d.unis} universities`
        : `${home ? "From India: " : ""}${ATLAS.universities} universities in ${ATLAS.countries} countries`;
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
      // New words for a line, leaving and landing with the flight (the same words stay put).
      const words = (sel, html, extra = 0) => {
        const host = typeof sel === "string" ? $(sel) : sel;
        if (!host || (!first && host.dataset.was === html)) return;
        host.dataset.was = html;
        swap(host, html, { at: b.take + extra, instant, reduce, dir: b.dir });
      };
      const roll = (k, n) => {
        if (!odo[k]) return;
        if (first) { odo[k].set(0, { instant: true }); odo[k].set(n, { delay: 260 + (k === "big" ? 0 : 120), dur: 1400 }); }
        else odo[k].set(n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease });
      };
      // Totals that never change count up once, as the top comes in.
      if (first) $$("[data-to]").forEach((n, k) => countUp(n, Number(n.dataset.to), 260 + k * 80, reduce));
      o.render({ d, i, b, instant, first, words, roll, $, H, reduce });
      first = false;
    },
    hold,
    pause(p) { if (!fill) return; if (p) fill.pause(); else fill.play(); },
    clear: () => o.clear({ el, extras, $ }),
    destroy() {
      ro.disconnect(); fillOff(); clearTimeout(markT);
      o.destroy?.();
      extras.forEach((x) => x.remove());
      el.classList.remove("atlas__top");
    },
  };
};

// A row of figures for a place, or for the start; a null leaves its column out.
const putStats = (r, list) => {
  const cols = [...(r.$(".atop-stats")?.children || [])];
  cols.forEach((p, k) => {
    const v = list[k];
    const off = () => { p.dataset.off = v ? "0" : "1"; };
    if (r.instant) off(); else setTimeout(off, r.b.take);
    if (!v) return;
    r.roll(`s${k + 1}`, v[0]);
    r.words(p.querySelector(":scope > i"), v[1], 40 + k * 30);
  });
};

// ---- Statement: the sentence as our first Atlas's numbers; the hop at the map's foot ----
// "Our students got offers from / 163 universities / in 19 countries", then the map, which starts at
// India and hops to each place. At its foot: India to the place, and the place's figures in a row.
const statement = (ctx) => makeTop(ctx, {
  firstHold: 2600, layout: "window",
  map: { home: true, ripple: true },
  build: ({ ATLAS, seg, stats }) => ({
    top: `
      <h2 class="atlas__title" id="atlasf-title" style="--i:0">Our students got offers from</h2>
      <p class="atlas__num" aria-hidden="true" style="--i:1">
        <b class="atop-big" data-to="${ATLAS.universities}">${ATLAS.universities}</b>
        <span><em>universities</em><i>in ${ATLAS.countries} countries</i></span>
      </p>`,
    extras: [{ cls: "atop-foot atop-st", html: `
      <div class="atop-hop" aria-hidden="true">
        <span class="atop-hop__from">${ring()}<b>India</b></span>
        <span class="atop-hop__to atop-swapper"></span>
      </div>
      ${stats(3)}
      ${seg()}` }],
  }),
  render: (r) => {
    const { d, H } = r;
    r.words(".atop-hop__to", `<span class="atop-hop__go">${HOP}${flagRow(d ? d.flags : worldFlags(H.D), d ? 2 : 3)}<b>${d ? esc(H.nameOf(d)) : `${H.ATLAS.countries} countries`}</b></span>`);
    putStats(r, d
      ? [[d.students, "students"], [d.unis, "universities"], [H.cities(d), "cities"]]
      : [[H.ATLAS.universities, "universities"], [CITIES.length, "cities"], null]);
  },
  clear: ({ el, extras }) => ({ t: el.offsetHeight, b: Math.max(96, extras[0].offsetHeight - 48), l: 16, r: 16 }),
});

// ---- Poster: the place's number as big as the panel allows, at the map's foot ----
// Its name and figures sit in a column beside it that starts level with the top of the digits and
// ends on their foot, so the number and the words read as one block.
const poster = (ctx) => makeTop(ctx, {
  layout: "window",
  map: { worldDots: true, ripple: true },
  build: ({ seg }) => ({
    top: `<h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>`,
    extras: [{ cls: "atop-foot atop-poster", html: `
      <div class="atop-poster__lock" aria-hidden="true">
        <b class="atop-odo atop-odo--red atop-poster__n" data-odo="big"></b>
        <div class="atop-poster__side">
          <span class="atop-poster__place atop-swapper"></span>
          <span class="atop-poster__lines"><i class="atop-swapper"></i><i class="atop-swapper"></i></span>
        </div>
      </div>
      ${seg()}` }],
  }),
  render: (r) => {
    const { d, H } = r;
    r.roll("big", d ? d.students : H.ATLAS.universities);
    r.words(".atop-poster__place", `<span class="atop-poster__name">${d ? flagRow(d.flags, 2) : ""}<em>${d ? esc(H.nameOf(d)) : "Worldwide"}</em></span>`);
    const lines = r.$(".atop-poster__lines").children;
    r.words(lines[0], d ? "students got offers" : "universities made offers", 40);
    r.words(lines[1], d ? `at ${d.unis} universities, in ${H.cities(d)} cities` : `in ${H.ATLAS.countries} countries, ${CITIES.length} cities`, 70);
  },
  clear: ({ el, extras }) => ({ t: el.offsetHeight, b: Math.max(120, extras[0].offsetHeight - 40), l: 16, r: 16 }),
});

// ---- Deck: the first Atlas's numbers on top, a stack of place cards at the map's foot ----
// The card in front is the place on show; the next two peek out behind it. With each hop the front
// card drops away and the one behind comes forward.
const deck = (ctx) => {
  let swapT = 0, outT = 0;
  const n = ctx.D.length + 1;
  return makeTop(ctx, {
    firstHold: 2600, layout: "stack",
    map: { home: true, ripple: true },
    build: ({ D, ATLAS, seg, nameOf: nm, cities }) => ({
      top: `
        <h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
        <p class="atlas__num" aria-hidden="true" style="--i:1">
          <b class="atop-big" data-to="${ATLAS.countries}">${ATLAS.countries}</b>
          <span><em>countries</em><i><span class="atop-unis" data-to="${ATLAS.universities}">${ATLAS.universities}</span> universities</i></span>
        </p>`,
      extras: [{ cls: "atop-foot atop-deck", html: `
        <div class="atop-cards" aria-hidden="true">
          <div class="atop-card" data-p="0"><div class="atop-card__in">
            ${ring()}
            <span class="atop-card__t"><b>From India</b><i>to ${ATLAS.countries} countries</i></span>
            <span class="atop-card__n"><b>${CITIES.length}</b><i>cities</i></span>
          </div></div>${D.map((d) => `
          <div class="atop-card" data-p="1"><div class="atop-card__in">
            ${flagRow(d.flags, 2)}
            <span class="atop-card__t"><b>${esc(nm(d))}</b><i>${d.unis} universities, ${cities(d)} cities</i></span>
            <span class="atop-card__n"><b>${d.students}</b><i>students</i></span>
          </div></div>`).join("")}
        </div>
        ${seg()}` }],
    }),
    render: (r) => {
      const { i, b, instant, reduce } = r;
      const cards = [...r.$(".atop-cards").children];
      const place = () => {
        cards.forEach((c, k) => {
          const p = (k - i + n) % n;
          const was = c.dataset.p;
          // The card that was in front drops away, then waits at the back of the stack, unseen.
          if (!instant && was === "0" && p !== 0) {
            c.dataset.p = "out";
            clearTimeout(outT);
            outT = setTimeout(() => { c.style.transition = "none"; c.dataset.p = String(Math.min(p, 3)); c.getBoundingClientRect(); c.style.transition = ""; }, reduce.matches ? 200 : 380);
            return;
          }
          if (instant) c.style.transition = "none";
          c.dataset.p = String(Math.min(p, 3));
          if (instant) { c.getBoundingClientRect(); c.style.transition = ""; }
        });
      };
      clearTimeout(swapT);
      if (instant) place(); else swapT = setTimeout(place, b.take);
    },
    clear: ({ el, extras }) => ({ t: 40, b: Math.max(120, extras[0].offsetHeight - 40), l: 16, r: 16 }),
    destroy: () => { clearTimeout(swapT); clearTimeout(outT); },
  });
};

// ---- Journey: one big number for the place, and under it the trip as a line of stops ----
// India first, then each place's flag; the red line fills to the place on show, and a dot runs
// along it with the map's flight, tucking under the flag where it lands.
const journey = (ctx) => {
  const put = ({ $, at }, { ms = 0, delay = 0, ease = EASE } = {}) => {
    const line = $(".atop-stops__line"), dot = $(".atop-stops__dot"), done = $(".atop-stops__done");
    if (!line) return;
    const f = Math.max(0, at) / ctx.D.length, x = f * line.offsetWidth;
    const tr = ms && !ctx.reduce.matches ? `transform ${ms}ms ${ease} ${delay}ms` : "none";
    dot.style.transition = tr; done.style.transition = tr;
    dot.style.transform = `translateX(${x.toFixed(1)}px)`;
    done.style.transform = `scaleX(${f.toFixed(4)})`;
  };
  return makeTop(ctx, {
    firstHold: 2600, layout: "window",
    map: { home: true, ripple: true },
    build: ({ D, num, label, nameOf: nm }) => ({
      top: `<h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>`,
      extras: [{ cls: "atop-foot atop-jour", html: `
        ${num()}
        <div class="atop-stops" role="group" aria-label="Destinations">
          <span class="atop-stops__line" aria-hidden="true"><i class="atop-stops__done"></i><i class="atop-stops__dot"></i></span>
          <button type="button" class="atop-stop atop-stop--home" data-k="0" aria-pressed="false" aria-label="India, where it starts" title="India">${ring()}</button>${D.map((d, k) => `
          <button type="button" class="atop-stop" data-k="${k + 1}" aria-pressed="false" aria-label="${label(d)}" title="${esc(nm(d))}">${flagRow(d.flags, 2)}</button>`).join("")}
        </div>` }],
    }),
    render: (r) => {
      const { d, H, b, instant } = r;
      r.roll("big", d ? d.students : H.ATLAS.countries);
      r.words(".atop-jour .atop-em", d ? esc(H.nameOf(d)) : "countries");
      r.words(".atop-jour .atop-sub", d ? `students got offers, at ${d.unis} universities` : `${H.ATLAS.universities} universities, from India`, 40);
      put({ $: r.$, at: r.i }, instant ? {} : { ms: Math.max(900, b.dur), delay: b.wait, ease: b.ease });
    },
    resize: (s) => put(s),
    clear: ({ el, extras }) => ({ t: el.offsetHeight, b: Math.max(120, extras[0].offsetHeight - 40), l: 16, r: 16 }),
  });
};

export const TOPS = { original, statement, poster, deck, journey };
