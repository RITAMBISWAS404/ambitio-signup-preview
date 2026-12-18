// The Atlas's top (prototype settings: Atlas top): the words over the design team's map on the
// computer signup's right half (the map itself: scripts/atlas-final.js). Six ways to tell it:
//   original   Our first Atlas after the website's, as built: 19 countries, 163 universities and the
//              top destinations on white, the map under them, fading up into the white.
//   statement  The same order of type as a sentence: our students got offers from 163 universities
//              in 19 countries. The map starts at India and hops from there to each place; at its
//              foot, India to the place, and the place's figures in a row.
//   The other four keep our first Atlas's head as it is and change only where the places go, so
//   the map keeps the middle of the panel:
//   sheet      The top destinations list, as it is, on a white sheet floating over the map's foot.
//   tiles      The places as six small cards at the map's foot, each with its students and a bar
//              for how many that is next to the most; the place on show is the raised one.
//   deck       A stack of place cards at the map's foot, the next two peeking out behind; with each
//              flight the front card slides away and the next comes forward.
//   carousel   Place cards in a row at the map's foot, like our student stories: the place on show
//              in the middle, its neighbours fading out at the sides, gliding along with the flight.
// The map opens on India, then flies to each place in turn (Statement goes back to India after
// the last place; the others show India once, at the start).
// Every figure comes from the Atlas data (atlas-data.js): nothing is made up, and nothing is added up
// across places (a student can hold offers in more than one).
//
// The map tells the top how each flight goes: show(i, how, { wait, dur }) as a step starts (the
// flight leaves after wait ms and takes dur ms; both 0 when the map just jumps), so whatever changes
// moves with it. hold(ms) says how long the place will stay (-1: picked, it stays), pause(true) that
// the walk has stopped for now. clear() says which part of the map the top leaves clear; map lists
// what the map adds for this version (home: it starts at India rather than the world). A click on a
// place calls ctx.pick(i).
import { CITIES } from "./atlas-data.js?v=179";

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
// India's round flag, where every trip starts.
const india = () => flagRow(["in"], 1);
// Our first Atlas's head, as it is: the title, then 19 countries and 163 universities, counted up once.
const atlasHead = (ATLAS) => `
  <h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
  <p class="atlas__num" aria-hidden="true" style="--i:1">
    <b class="atop-big" data-to="${ATLAS.countries}">${ATLAS.countries}</b>
    <span><em>countries</em><i><span class="atop-unis" data-to="${ATLAS.universities}">${ATLAS.universities}</span> universities</i></span>
  </p>`;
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
    steps, start: 0, loopFrom: o.loopFrom || 0, layout: o.layout, map: o.map,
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
        <span class="atop-hop__from">${india()}<b>India</b></span>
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

// ---- Sheet: the top destinations list, as it is, on a white sheet over the map's foot ----
const sheet = (ctx) => makeTop(ctx, {
  firstHold: 2600, loopFrom: 1, layout: "stack",
  map: { home: true, ripple: true },
  build: ({ D, ATLAS }) => ({
    top: atlasHead(ATLAS),
    extras: [{ cls: "atop-sheet", html: `
      <h3 class="atlas__label">Top destinations<span class="atop-sheet__by">, by students</span></h3>
      <ul class="atlas__list">${D.map((d, k) => `
        <li><button type="button" class="atlas__row" data-k="${k + 1}" aria-pressed="false">
          <span class="atlas__flags">${d.flags.map((f) => flagImg(f, 28)).join("")}</span>
          <span class="atlas__name">${esc(d.name)}<i>${d.unis} universities</i><i class="atop-sheet__alt">${d.students} students</i></span>
          <span class="atlas__count"><b>${d.students}</b><i>students</i></span>
        </button></li>`).join("")}
      </ul>` }],
  }),
  render: () => {},
  clear: ({ extras }) => ({ t: 40, b: extras[0].offsetHeight + 24, l: 16, r: 16 }),
});

// ---- Tiles: the places as six small cards at the map's foot ----
// Each card: the flag, the students, the name, and a bar for how many that is next to the place with
// the most. The place on show is raised, white, its number and bar in our red.
const tiles = (ctx) => makeTop(ctx, {
  firstHold: 2600, loopFrom: 1, layout: "stack",
  map: { home: true, ripple: true },
  build: ({ D, ATLAS, label, nameOf: nm }) => {
    const most = Math.max(...D.map((d) => d.students));
    return {
      top: atlasHead(ATLAS),
      extras: [{ cls: "atop-foot atop-tiles", html: `
        <h3 class="atlas__label">Top destinations</h3>
        <div class="atop-tiles__grid" role="group" aria-label="Destinations">${D.map((d, k) => `
          <button type="button" class="atop-tl" data-k="${k + 1}" aria-pressed="false" aria-label="${label(d)}" style="--i:${k}">
            <span class="atop-tl__top">${flagRow(d.flags, 2)}<b>${d.students}</b></span>
            <span class="atop-tl__name">${esc(nm(d))}</span>
            <span class="atop-tl__bar" aria-hidden="true"><i style="transform: scaleX(${(d.students / most).toFixed(3)})"></i></span>
          </button>`).join("")}
        </div>` }],
    };
  },
  render: () => {},
  clear: ({ extras }) => ({ t: 40, b: Math.max(120, extras[0].offsetHeight - 40), l: 16, r: 16 }),
});

// ---- Deck: a stack of place cards at the map's foot ----
// The front card is the place on show; the next two peek out behind it. With each flight the front
// card slides away (the way the map goes) and the one behind comes forward.
const deck = (ctx) => {
  let swapT = 0, outT = 0;
  const P = ctx.D.length;
  // A card: the flag and the name, then under a dashed line the students, big, with the
  // universities and the cities beside them.
  const fig = (n, w) => `<p class="atop-card__sm"><b>${n}</b><i>${w}</i></p>`;
  const card = (k, flags, name, big, word, a, b) => `
    <div class="atop-card" data-p="${Math.min(k, 3)}"><div class="atop-card__in">
      <div class="atop-card__head">${flagRow(flags, 2)}<b>${name}</b>${k ? `<span class="atop-card__k">${k} of ${P}</span>` : ""}</div>
      <div class="atop-card__foot"><p class="atop-card__big"><b>${big}</b><i>${word}</i></p>${fig(...a)}${fig(...b)}</div>
    </div></div>`;
  return makeTop(ctx, {
    firstHold: 2600, loopFrom: 1, layout: "stack",
    map: { home: true, ripple: true },
    build: ({ D, ATLAS, seg, nameOf: nm, cities }) => ({
      top: atlasHead(ATLAS),
      extras: [{ cls: "atop-foot atop-deck", html: `
        <div class="atop-cards" aria-hidden="true">
          ${card(0, ["in"], "From India", CITIES.length, "cities", [ATLAS.universities, "universities"], [ATLAS.countries, "countries"])}
          ${D.map((d, k) => card(k + 1, d.flags, esc(nm(d)), d.students, "students", [d.unis, "universities"], [cities(d), "cities"])).join("")}
        </div>
        ${seg()}` }],
    }),
    render: (r) => {
      const { i, b, instant, reduce } = r;
      const cards = [...r.$(".atop-cards").children];
      // Where each card sits: 0 in front, 1 and 2 peeking out behind, 3 at the back, unseen.
      const pos = (k) => (i === 0 ? k : k === 0 ? P : ((k - i) % P + P) % P);
      const place = () => cards.forEach((c, k) => {
        const p = Math.min(pos(k), 3);
        if (!instant && c.dataset.p === "0" && p !== 0) {
          // The front card slides away, then waits at the back of the stack.
          c.style.setProperty("--go", b.dir ? -b.dir : -1);
          c.dataset.p = "out";
          clearTimeout(outT);
          outT = setTimeout(() => { c.style.transition = "none"; c.dataset.p = String(p); c.getBoundingClientRect(); c.style.transition = ""; }, reduce.matches ? 220 : 460);
          return;
        }
        if (instant) c.style.transition = "none";
        c.dataset.p = String(p);
        if (instant) { c.getBoundingClientRect(); c.style.transition = ""; }
      });
      clearTimeout(swapT);
      if (instant) place(); else swapT = setTimeout(place, b.take);
    },
    clear: ({ extras }) => ({ t: 40, b: Math.max(120, extras[0].offsetHeight - 40), l: 16, r: 16 }),
    destroy: () => { clearTimeout(swapT); clearTimeout(outT); },
  });
};

// ---- Carousel: place cards in a row at the map's foot, like our student stories ----
// The place on show in the middle; its neighbours at the sides, smaller and faded, the row fading
// out at the panel's edges. The row glides along with the map's flight.
const carousel = (ctx) => {
  let moveT = 0, prev = -1;
  const P = ctx.D.length;
  // A card like our student stories': the figure where the quote would be, the place where the
  // student's name would be.
  const card = (k, flags, name, big, word, line) => `
    <${k ? `button type="button" data-k="${k}" tabindex="-1"` : "div"} class="atop-qc">
      <span class="atop-qc__n"><b>${big}</b><i>${word}</i></span>
      <span class="atop-qc__q">${line}</span>
      <span class="atop-qc__by">${flagRow(flags, 2)}<b>${name}</b></span>
    </${k ? "button" : "div"}>`;
  return makeTop(ctx, {
    firstHold: 2600, loopFrom: 1, layout: "stack",
    map: { home: true, ripple: true },
    build: ({ D, ATLAS, seg, nameOf: nm, cities }) => ({
      top: atlasHead(ATLAS),
      extras: [{ cls: "atop-foot atop-car", html: `
        <div class="atop-qcs" aria-hidden="true">
          ${card(0, ["in"], "From India", CITIES.length, "cities with offers", `At ${ATLAS.universities} universities in ${ATLAS.countries} countries`)}
          ${D.map((d, k) => card(k + 1, d.flags, esc(nm(d)), d.students, "students got offers", `At ${d.unis} universities in ${cities(d)} cities`)).join("")}
        </div>
        ${seg()}` }],
    }),
    render: (r) => {
      const { i, b, instant, reduce } = r;
      const cards = [...r.$(".atop-qcs").children];
      // Each card's place in the row: 0 in the middle, -1 and 1 at the sides, the rest out of sight.
      // India comes first, and is the card on the left only just after it; then the places go round,
      // so the first comes after the last.
      const fromHome = i === 1 && prev <= 0;
      const at = (k) => {
        if (i === 0) return k;
        if (k === 0) return fromHome ? -1 : -2;
        const d = ((k - i) % P + P) % P, n = d > P / 2 ? d - P : d;
        return fromHome && n === -1 ? -2 : n;
      };
      prev = i;
      const move = () => cards.forEach((c, k) => {
        const n = at(k), was = Number(c.dataset.r ?? n);
        const jump = instant || Math.abs(n - was) > 1 || reduce.matches;
        c.style.transition = jump ? (reduce.matches && !instant ? "opacity 240ms ease" : "none") : `transform ${b.roll}ms ${b.ease}, opacity 420ms ease`;
        c.dataset.r = String(n);
        c.style.setProperty("--r", n);
        c.classList.toggle("is-mid", n === 0);
        c.classList.toggle("is-off", Math.abs(n) > 1);
      });
      clearTimeout(moveT);
      if (instant) move(); else moveT = setTimeout(move, b.wait);
    },
    clear: ({ extras }) => ({ t: 40, b: Math.max(120, extras[0].offsetHeight - 40), l: 16, r: 16 }),
    destroy: () => clearTimeout(moveT),
  });
};

export const TOPS = { original, statement, sheet, tiles, deck, carousel };
