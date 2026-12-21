// The Atlas's top (prototype settings: Atlas top): the words over the design team's map on the
// computer signup's right half (the map itself: scripts/atlas-final.js). Thirteen ways to tell it:
//   strategy   The design team's sign-in panel: a line at the top, the map, the places as tabs at its
//              foot. Our pick (the default).
//   original   Our first Atlas after the website's, as built: 19 countries, 163 universities and the
//              top destinations on white, the map under them, fading up into the white.
//   statement  The same order of type as a sentence: our students got offers from 163 universities
//              in 19 countries. At the map's foot, India to the place, and the place's figures.
//   The rest loop with no end and have no India card; their flags are rounded squares.
//   A pile:    deck (a pile of cards, the one on show swiped away to the back), rolodex (the same
//              pile as sentences, each card flipping down), fan (three tiles fanned out).
//   A row:     spotlight (the card on show large in the middle), belt (small cards in a row from
//              the left, moving along), wheel (the places on a turning drum), bento (the place as
//              tiles).
//   Split:     the map on top; under it our first Atlas's head on the left, and on the right dial
//              (a drum turning behind one card, its figures rolling), stack (a pile of cards, the
//              front one lifted away) or board (our first Atlas's rows rolling up, the top one a card).
// The map opens on India, then flies to each place in turn (Statement goes back to India after
// the last place; the others show India once, at the start). Each place has one round badge (its
// flag, or a group's flags together in one circle); while the place holds, a thin red ring fills
// round it, and when it closes the map moves on. That ring is the only progress there is.
// Every figure comes from the Atlas data (atlas-data.js): nothing is made up, and nothing is added up
// across places (a student can hold offers in more than one).
//
// The map tells the top how each flight goes: show(i, how, { wait, dur }) as a step starts (the
// flight leaves after wait ms and takes dur ms; both 0 when the map just jumps), so whatever changes
// moves with it. hold(ms) says how long the place will stay (-1: picked, it stays), pause(true) that
// the walk has stopped for now. clear() says which part of the map the top leaves clear; map lists
// what the map adds for this version (home: it starts at India rather than the world). A click on a
// place calls ctx.pick(i).
import { CITIES } from "./atlas-data.js?v=193";

export const DEFAULT_TOP = "strategy";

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
// A ring that fills red round a flag while the place holds (hold()): two halves, each turning a half
// ring into view, so only transforms move.
const RING = `<span class="atop-tm" aria-hidden="true"><span class="atop-tm__h atop-tm__h--r"><i></i></span><span class="atop-tm__h atop-tm__h--l"><i></i></span></span>`;
// One round badge per place, with the ring round it. A single flag fills it. A group shares it
// between two of its flags, half and half, a thin white cut between them, so a place is always one
// circle the size of a flag and the ring never runs over a flag beside it. Each pair is set so both
// halves read: the left half shows the left of its flag, the right half the right of its.
const PAIRS = { "nl,fr,ie": ["fr", "nl"], "au,sg,nz": ["sg", "au"] };
const badge = (flags) => {
  const two = flags.length > 1 ? (PAIRS[flags.join(",")] || flags.slice(0, 2)) : null;
  return `<span class="atop-bd" data-n="${two ? 2 : 1}"><span class="atop-bd__f">${(two || flags.slice(0, 1)).map((f) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="40" height="40">`).join("")}${two ? "<i></i>" : ""}</span>${RING}</span>`;
};

const makeTop = (ctx, o) => {
  const { root, el, D, byId, ATLAS, MORE, reduce, pick } = ctx;
  // The first step: India, where every hop starts (map.home), or the world.
  const home = !!o.map.home;
  const steps = [{ dest: null, hold: o.firstHold }, ...D.map((d) => ({ dest: d.id }))];
  const destOf = (i) => (i > 0 && steps[i]?.dest ? byId.get(steps[i].dest) : null);
  const H = {
    D, ATLAS, nameOf, home,
    cities: (d) => MORE[d.id].cities.length,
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

  let at = -1, first = true, markT = 0, wide = 0;
  const ro = new ResizeObserver(() => {
    if (el.clientWidth === wide) return;
    wide = el.clientWidth;
    o.resize?.({ $, at });
  });
  ro.observe(el);

  // ---- The hold: the ring round the place's badge fills while it stays, and stops while the walk
  // is paused ----
  let fills = [];
  const fillOff = () => {
    fills.forEach((a) => a.cancel()); fills = [];
    $$(".atop-tm i").forEach((x) => { x.style.transform = ""; x.style.opacity = ""; });
  };
  // The rings of the place on show: none in words on their way out, and in a part made for one
  // step (data-stop), only that step's.
  const rings = () => $$(".atop-tm").filter((t) => {
    if (t.closest(".atop-swap[aria-hidden='true']")) return false;
    const st = t.closest("[data-stop]");
    return !st || Number(st.dataset.stop) === at;
  });
  // The second half waits unseen (atlas-tops.css) until its turn, so its edge never shows as a tick.
  const TURN = [{ transform: "rotate(45deg)", opacity: 1 }, { transform: "rotate(225deg)", opacity: 1 }];
  const hold = (ms) => {
    fillOff();
    const rs = rings();
    if (ms < 0 || reduce.matches) {
      rs.forEach((t) => t.querySelectorAll("i").forEach((x) => { x.style.transform = "rotate(225deg)"; x.style.opacity = "1"; }));
      return;
    }
    rs.forEach((t) => {
      const [rt, lf] = t.querySelectorAll("i");
      fills.push(rt.animate(TURN, { duration: ms / 2, easing: "linear", fill: "forwards" }),
        lf.animate(TURN, { duration: ms / 2, delay: ms / 2, easing: "linear", fill: "forwards" }));
    });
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
      $$("[data-stop]").forEach((x) => x.classList.toggle("is-stop", Number(x.dataset.stop) === i));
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
    pause(p) { fills.forEach((a) => (p ? a.pause() : a.play())); },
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
// India and hops to each place. At its foot: India to the place, the ring round its badge filling
// while it holds, then the place's figures in a row.
const statement = (ctx) => makeTop(ctx, {
  firstHold: 2600, layout: "full",
  map: { home: true, ripple: true },
  build: ({ ATLAS, stats }) => ({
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
      ${stats(3)}` }],
  }),
  render: (r) => {
    const { d, H } = r;
    r.words(".atop-hop__to", `<span class="atop-hop__go">${HOP}${badge(d ? d.flags : worldFlags(H.D))}<b>${d ? esc(H.nameOf(d)) : `${H.ATLAS.countries} countries`}</b></span>`);
    putStats(r, d
      ? [[d.students, "students"], [d.unis, "universities"], [H.cities(d), "cities"]]
      : [[H.ATLAS.universities, "universities"], [CITIES.length, "cities"], null]);
  },
  clear: ({ el, extras }) => ({ t: el.offsetHeight + 8, b: extras[0].offsetHeight - 40, l: 16, r: 16 }),
});

// ================================================================================================
// Nine more, in three families: a pile of cards, a row of cards, and the figures as a chart. Every
// one is a loop with no end: after the last place comes the first again, the card that leaves one
// side coming back round at the other. No India card: the map opens on India for a moment and the
// cards start at the first place. Their flags are rounded squares, from the same set.
// ================================================================================================
const SQF = (f) => `<img src="assets/atlas/flags/sq/${f}.svg?v=193" alt="" width="40" height="40">`;
const sqFlag = (flags) => {
  const two = flags.length > 1 ? (PAIRS[flags.join(",")] || flags.slice(0, 2)) : null;
  return `<span class="atop-sq" data-n="${two ? 2 : 1}">${(two || flags.slice(0, 1)).map(SQF).join("")}${two ? "<i></i>" : ""}</span>`;
};
// A small ring that fills while the place holds, in a card's corner.
const TIMER = `<span class="atop-tmr" aria-hidden="true">${RING}</span>`;
// The card on show for a step: at the start, while the map is still on India, the first place's.
const cardAt = (i) => Math.max(i, 1) - 1;
// A card's place from the one on show (0): either side of it (a row), or after it (a pile).
const around = (k, c, P) => { const d = ((k - c) % P + P) % P; return d > P / 2 ? d - P : d; };
const after = (k, c, P) => ((k - c) % P + P) % P;

// Moves cards round their loop: `place(n)` gives the look of the nth place. A card moving one or two
// places glides there with the flight; one that runs off an end goes out that way, then comes back
// in, unseen, from past the other end.
const looper = (cards, place, rel, reduce, zt = false, custom = null) => {
  const P = cards.length;
  let timers = [], anims = [];
  const put = (c, n, tr) => {
    const p = place(n);
    c.style.transition = tr;
    c.style.transform = p.t || "none";
    c.style.opacity = String(p.o ?? 1);
    c.style.zIndex = String(p.z ?? 1);
    c.style.pointerEvents = (p.o ?? 1) > 0 ? "" : "none";
    c.dataset.n = String(n);
    c.classList.toggle("is-mid", n === 0);
  };
  const move = (i, { instant, wait, roll, ease }) => {
    timers.forEach(clearTimeout); timers = [];
    anims.forEach((a) => a.cancel()); anims = [];
    if (instant) cards[0]?.parentElement.style.removeProperty("--stk-in");
    const ci = cardAt(i);
    const go = () => cards.forEach((c, k) => {
      const n = rel(k, ci, P), was = c.dataset.n == null ? null : Number(c.dataset.n);
      if (instant || was === null) { put(c, n, "none"); return; }
      if (n === was) return;
      if (reduce.matches) { put(c, n, "opacity 240ms ease"); return; }
      // custom: a version's own moves (Stack's lift); true when it moved the card, or the animation it plays.
      const own = custom?.(c, n, was, put, roll);
      if (own) { if (own !== true) anims.push(own); return; }
      // zt: the order front to back turns with the cards (a wheel), so the one coming in passes in front
      // halfway, not at once.
      const tr = `transform ${roll}ms ${ease}, opacity ${Math.round(roll * 0.5)}ms ease${zt ? `, z-index ${roll}ms ${ease}` : ""}`;
      if (Math.abs(n - was) <= 2) { put(c, n, tr); return; }
      const e = n > was ? -1 : 1;
      put(c, was + e, tr);
      timers.push(setTimeout(() => { put(c, n - e, "none"); c.getBoundingClientRect(); put(c, n, tr); }, Math.round(roll * 0.55)));
    });
    if (instant) go(); else timers.push(setTimeout(go, wait));
  };
  return { move, stop: () => { timers.forEach(clearTimeout); anims.forEach((a) => a.cancel()); } };
};

// The shared frame of a card version: our first Atlas's head, a part at the foot, the cards moving
// round with the flight.
const cardTop = (ctx, { cls, html, place, rel, sel, clearB, extra }) => {
  let L;
  return makeTop(ctx, {
    firstHold: 2600, loopFrom: 1, layout: "full",
    map: { home: true, ripple: true },
    build: (H) => ({ top: atlasHead(H.ATLAS), extras: [{ cls, html: html(H) }] }),
    render: (r) => {
      if (!L) L = looper([...r.$(sel).children], place, rel, r.reduce);
      L.move(r.i, { instant: r.instant, wait: r.b.wait, roll: r.b.roll, ease: r.b.ease });
      extra?.(r);
    },
    clear: ({ el, extras }) => ({ t: el.offsetHeight + 8, b: extras[0].offsetHeight + (clearB ?? 8), l: 16, r: 16 }),
    destroy: () => L?.stop(),
  });
};
const tag = (k) => (k ? `button type="button" data-k="${k}" tabindex="-1"` : "div");
const end = (k) => (k ? "button" : "div");

// ---------------------------------- Family 1: a pile of cards ----------------------------------

// ---- Deck: a pile at the map's foot, the next two cards' edges showing behind ----
// The card on show: the place's flag, from India to its name, its universities and cities, and its
// students. When the map flies on, the card is swiped away to the left and goes to the back.
const rowCard = (d, k, H) => `
  <div class="atop-rc" data-stop="${k + 1}">
    ${sqFlag(d.flags)}
    <span class="atop-rc__t"><i>From India to</i><b>${esc(H.nameOf(d))}</b></span>
    <span class="atop-rc__f"><span><b>${d.unis}</b><i>universities</i></span><span><b>${H.cities(d)}</b><i>cities</i></span></span>
    <span class="atop-rc__n"><b>${d.students}</b><i>students</i></span>
  </div>`;
const DECK = (n) => (n === -1 ? { t: "translateX(-64%) rotate(-8deg)", o: 0, z: 12 }
  : n === 0 ? { t: "none", z: 10 }
  : n <= 2 ? { t: `translateY(${-12 * n}px) scale(${1 - 0.05 * n})`, z: 10 - n }
  : { t: "translateY(-36px) scale(0.85)", o: 0, z: 1 });
const deck = (ctx) => cardTop(ctx, {
  cls: "atop-xb atop-pile", sel: ".atop-deck", place: DECK, rel: after,
  html: (H) => `<div class="atop-deck" aria-hidden="true">${H.D.map((d, k) => rowCard(d, k, H)).join("")}</div>`,
});

// ---- Rolodex: the same pile, read as a sentence, each card flipping down to show the next ----
// The students lead: 59, students got offers in the United States, then where.
const sentenceCard = (d, k, H) => `
  <div class="atop-rc atop-rc--s" data-stop="${k + 1}">
    ${sqFlag(d.flags)}
    <b class="atop-rc__big">${d.students}</b>
    <span class="atop-rc__t"><i>students got offers in</i><b>${esc(PLACE[d.id])}</b></span>
    <span class="atop-rc__w"><i>${d.unis} universities</i><i>${H.cities(d)} cities</i></span>
  </div>`;
const ROLO = (n) => (n === -1 ? { t: "perspective(800px) rotateX(-92deg)", o: 0, z: 12 }
  : n === 0 ? { t: "perspective(800px) rotateX(0deg)", z: 10 }
  : n <= 2 ? { t: `translateY(${-12 * n}px) scale(${1 - 0.05 * n})`, z: 10 - n }
  : { t: "translateY(-36px) scale(0.85)", o: 0, z: 1 });
const rolodex = (ctx) => cardTop(ctx, {
  cls: "atop-xb atop-pile atop-pile--flip", sel: ".atop-deck", place: ROLO, rel: after,
  html: (H) => `<div class="atop-deck" aria-hidden="true">${H.D.map((d, k) => sentenceCard(d, k, H)).join("")}</div>`,
});

// ---- Fan: three tiles fanned out, the place on show in front ----
// Each tile: the place's flag and name, its students large, its universities and cities. The one on
// the left goes round behind and comes back in on the right.
const tile = (d, k, H) => `
  <${tag(k + 1)} class="atop-ft" data-stop="${k + 1}">
    <span class="atop-ft__h">${sqFlag(d.flags)}<b>${esc(H.nameOf(d))}</b>${TIMER}</span>
    <span class="atop-ft__n"><b>${d.students}</b><i>students</i></span>
    <span class="atop-ft__s">${d.unis} universities, ${H.cities(d)} cities</span>
  </${end(k + 1)}>`;
const FAN = (n) => {
  const a = Math.abs(n), s = Math.sign(n);
  if (!a) return { t: "none", z: 10 };
  if (a === 1) return { t: `translateX(${s * 64}%) scale(0.84) rotate(${s * 6}deg)`, z: 9 };
  return { t: `translateX(${s * 96}%) scale(0.7) rotate(${s * 11}deg)`, o: 0, z: 8 };
};
const fan = (ctx) => cardTop(ctx, {
  cls: "atop-xb atop-fanw", sel: ".atop-fan", place: FAN, rel: around,
  html: (H) => `<div class="atop-fan">${H.D.map((d, k) => tile(d, k, H)).join("")}</div>`,
});

// ---------------------------------- Family 2: a row of cards -----------------------------------

// ---- Spotlight: the place on show large in the middle, the ones before and after tucked behind ----
const spotCard = (d, k, H) => `
  <${tag(k + 1)} class="atop-spc" data-stop="${k + 1}">
    <span class="atop-spc__h">${sqFlag(d.flags)}<b>${esc(H.nameOf(d))}</b>${TIMER}</span>
    <span class="atop-spc__n"><b>${d.students}</b><i>students</i></span>
    <span class="atop-spc__w"><i>${d.unis} universities</i><i>${H.cities(d)} cities</i></span>
    <span class="atop-spc__e" aria-hidden="true"><span class="atop-spc__eh"><b>${esc(H.nameOf(d))}</b>${sqFlag(d.flags)}</span><span class="atop-spc__en"><b>${d.students}</b><i>students</i></span></span>
  </${end(k + 1)}>`;
// The cards either side tuck in behind the middle one, their flag and name showing: the next one's
// mirrored, on its outer edge, so nothing is cut.
const SPOT = (n) => {
  const a = Math.abs(n);
  return { t: `translateX(${n * 56}%) scale(${(1 - Math.min(a, 2) * 0.12).toFixed(2)})`, o: a > 1 ? 0 : 1, z: 10 - a };
};
const spotlight = (ctx) => cardTop(ctx, {
  cls: "atop-xb atop-spw", sel: ".atop-sps", place: SPOT, rel: around,
  html: (H) => `<div class="atop-sps">${H.D.map((d, k) => spotCard(d, k, H)).join("")}</div>`,
});

// ---- Belt: every place as a small card in a row from the left, the one on show first ----
// The row moves along one card with each flight; the first card leaves on the left and comes back in
// at the end. Over it, the place on show as a line.
const chip = (d, k, H) => `
  <${tag(k + 1)} class="atop-blc" data-stop="${k + 1}">
    ${sqFlag(d.flags)}
    <span class="atop-blc__t"><b>${esc(H.nameOf(d))}</b><i>${d.students} students</i></span>
    ${TIMER}
  </${end(k + 1)}>`;
const BELT = (n) => ({ t: `translateX(calc(${n} * (100% + 8px)))`, o: n < 0 ? 0 : 1, z: 10 - Math.abs(n) });
const belt = (ctx) => cardTop(ctx, {
  cls: "atop-foot atop-blw", sel: ".atop-bls", place: BELT, rel: after, clearB: -40,
  html: (H) => `
    <p class="atop-bl__cap atop-swapper" aria-hidden="true"></p>
    <div class="atop-bls">${H.D.map((d, k) => chip(d, k, H)).join("")}</div>`,
  extra: (r) => {
    const d = r.H.D[cardAt(r.i)];
    r.words(".atop-bl__cap", `<b>${d.students} students</b> got offers in ${esc(PLACE[d.id])}, at ${d.unis} universities`);
  },
});

// ---- Wheel: the places on a turning drum at the foot, the place on show in a white band ----
// Beside it, the place's figures, rolling over with each flight.
const wheelRow = (d, k, H) => `
  <${tag(k + 1)} class="atop-whr" data-stop="${k + 1}">${sqFlag(d.flags)}<b>${esc(H.nameOf(d))}</b></${end(k + 1)}>`;
const WHEEL = (n) => {
  const a = Math.abs(n);
  return { t: `translateY(${n * 40}px) rotateX(${-n * 24}deg) scale(${1 - a * 0.05})`, o: [1, 0.5, 0.18][a] ?? 0, z: 10 - a };
};
const wheel = (ctx) => cardTop(ctx, {
  cls: "atop-foot atop-whw", sel: ".atop-wh", place: WHEEL, rel: around, clearB: -40,
  html: (H) => `
    <div class="atop-wh">${H.D.map((d, k) => wheelRow(d, k, H)).join("")}</div>
    <div class="atop-whd" aria-hidden="true">
      <p class="atop-whd__n"><b class="atop-odo" data-odo="n1"></b><i>students got offers</i></p>
      <p class="atop-whd__w atop-swapper"></p>
    </div>`,
  extra: (r) => {
    const d = r.H.D[cardAt(r.i)];
    r.roll("n1", d.students);
    r.words(".atop-whd__w", `${d.unis} universities in ${r.H.cities(d)} cities`, 60);
  },
});

// ------------------------------- Family 3: the map on top, two halves under it -------------------------------
// The map has the panel's top. Under it, on white: on the left, our first Atlas's head as it is (the
// title, 19 countries, 163 universities); on the right, the place on show, with all its figures, in a
// part that keeps turning round. Dial: a drum of the places turning behind one card. Stack: a pile
// of cards, the front one lifted away to the back. Board: our first Atlas's rows rolling up, the top
// one opened into a card. Reel: the same cards as Stack on a wheel, the ones before and after leaning
// away above and below the one on show.
// Every one lines up with the head on the left: the card's top with the title's capitals, its foot
// with the 19's baseline (styles: --sx-a and --sx-b, the part's room above and below its card).
const splitTop = (ctx, { kind, html, place, rel, sel, extra, zt, custom }) => {
  let L;
  return makeTop(ctx, {
    firstHold: 2600, loopFrom: 1, layout: "split",
    map: { home: true, ripple: true },
    build: (H) => ({
      top: "",
      extras: [{ cls: `atop-foot atop-sx atop-sx--${kind}`, html: `<div class="atop-sx__l">${splitHead(H.ATLAS)}</div><div class="atop-sx__r">${html(H)}</div>` }],
    }),
    render: (r) => {
      if (!L) L = looper([...r.$(sel).children], place, rel, r.reduce, zt, custom);
      L.move(r.i, { instant: r.instant, wait: r.b.wait, roll: r.b.roll, ease: r.b.ease });
      extra?.(r);
    },
    clear: ({ extras }) => ({ t: 24, b: extras[0].offsetHeight - 40, l: 16, r: 16 }),
    destroy: () => L?.stop(),
  });
};
// New words that rise into place, as the drum turns (rather than moving with the flight's side).
const rise = (r, sel, html, extra = 0) => {
  const host = r.$(sel);
  if (!host || (!r.first && host.dataset.was === html)) return;
  host.dataset.was = html;
  swap(host, html, { at: r.b.take + extra, instant: r.instant, reduce: r.reduce, dir: 0 });
};
// The head on the left: the title in one of three wordings (Settings, Split heading), only the one
// picked shown, over 19 countries and 163 universities.
const splitHead = (ATLAS) => `
  <h2 class="atlas__title atop-sxh" id="atlasf-title" style="--i:0"><span class="atop-sxh__a">Offers across</span><span class="atop-sxh__o">Our students got offers in</span><span class="atop-sxh__t">Where our students got offers</span></h2>
  <p class="atlas__num" aria-hidden="true" style="--i:1">
    <b class="atop-big" data-to="${ATLAS.countries}">${ATLAS.countries}</b>
    <span><em>countries</em><i><span class="atop-unis" data-to="${ATLAS.universities}">${ATLAS.universities}</span> universities</i></span>
  </p>`;
// A card's three figures: students, universities and cities, each with its word under it.
const figs = (d, H) => `
  <span class="atop-fg"><span><b>${d.students}</b><i>students</i></span><span><b>${d.unis}</b><i>universities</i></span><span><b>${H.cities(d)}</b><i>cities</i></span></span>`;

// ---- Dial: the places on a drum turning behind one card, its figures rolling ----
const dialRow = (d, k, H) => `
  <${tag(k + 1)} class="atop-dlr" data-stop="${k + 1}">${sqFlag(d.flags)}<b>${esc(H.nameOf(d))}</b><i>${d.students}</i></${end(k + 1)}>`;
const DIAL = (n) => {
  const a = Math.abs(n);
  return { t: `translateY(${n * 84}px) rotateX(${-n * 30}deg) scale(${(1 - Math.min(a, 2) * 0.06).toFixed(2)})`, o: [0, 0.6, 0.16][a] ?? 0, z: 10 - a };
};
const dial = (ctx) => splitTop(ctx, {
  kind: "dial", sel: ".atop-dl__drum", place: DIAL, rel: around,
  html: (H) => `
    <div class="atop-dl">
      <div class="atop-dl__drum">${H.D.map((d, k) => dialRow(d, k, H)).join("")}</div>
      <div class="atop-dl__card" aria-hidden="true">
        <span class="atop-dl__h"><span class="atop-dl__p atop-swapper"></span>${TIMER}</span>
        <span class="atop-fg"><span><b class="atop-odo" data-odo="s1"></b><i>students</i></span><span><b class="atop-odo" data-odo="s2"></b><i>universities</i></span><span><b class="atop-odo" data-odo="s3"></b><i>cities</i></span></span>
      </div>
    </div>`,
  extra: (r) => {
    const d = r.H.D[cardAt(r.i)];
    rise(r, ".atop-dl__p", `<span class="atop-dl__id">${sqFlag(d.flags)}<span><i>From India to</i><b>${esc(r.H.nameOf(d))}</b></span></span>`);
    r.roll("s1", d.students); r.roll("s2", d.unis); r.roll("s3", r.H.cities(d));
  },
});

// ---- Stack: a pile of cards, the next two showing under the front one ----
// Each flight lifts the front card up and away; it goes to the back of the pile, and the next one
// comes forward.
const placeCard = (cls) => (d, k, H) => `
  <${tag(k + 1)} class="${cls}" data-stop="${k + 1}">
    <span class="atop-stc__h">${sqFlag(d.flags)}<span><i>From India to</i><b>${esc(H.nameOf(d))}</b></span>${TIMER}</span>
    ${figs(d, H)}
  </${end(k + 1)}>`;
const STACK = (n) => (n === -1 ? { t: "translateY(-28px) scale(1.02)", o: 0, z: 12 }
  : n === 0 ? { t: "none", z: 10 }
  : n <= 2 ? { t: `translateY(${12 * n}px) scale(${(1 - 0.05 * n).toFixed(2)})`, z: 10 - n }
  : { t: "translateY(24px) scale(0.9)", o: 0, z: 1 });
// Stack's turn, like a hand cycling a deck: the front card is lifted off (up 64, a touch smaller, tilting
// 2 degrees), slips in behind at the top of its lift and settles as the stack's last card, while the
// ones behind step forward a place each, the nearer first, on expo out. Its words fade as it lifts; the new
// front card's rise in as it lands (--stk-in). The card new at the back shows only as the lifted one
// reaches its place, both blank there, so the stack never shows four. Within 960 to 1200ms.
const STACK_LIFT = "translateY(-64px) scale(0.96) rotate(-2deg)";
const stackMove = (c, n, was, put, roll) => {
  const D = Math.max(960, Math.min(1200, roll));
  c.parentElement.style.setProperty("--stk-in", `${Math.round(D * 0.42)}ms`);
  if (was === 0 && n > 2) {
    c.style.setProperty("--stk-out", `${Math.round(D * 0.34)}ms`);   // its words fade over the lift
    put(c, n, "none");   // where it ends: hidden at the back; the lift plays over that
    return c.animate([
      { offset: 0, transform: "translateY(0px) scale(1) rotate(0deg)", opacity: 1, zIndex: 12, easing: "cubic-bezier(0.25, 0.8, 0.3, 1)" },
      { offset: 0.4, transform: STACK_LIFT, opacity: 1, zIndex: 12 },
      { offset: 0.4, transform: STACK_LIFT, opacity: 1, zIndex: 7, easing: "cubic-bezier(0.55, 0, 0.25, 1)" },
      { offset: 1, transform: "translateY(24px) scale(0.9) rotate(0deg)", opacity: 1, zIndex: 7 },
    ], { duration: D });
  }
  if (was > 2 && n === 2) { put(c, n, `opacity 0ms linear ${D - 60}ms`); return true; }
  if (n < was) { put(c, n, `transform ${Math.round(D * 0.6)}ms ${EASE} ${Math.round(D * (n === 0 ? 0.1 : 0.16))}ms`); return true; }
  return false;
};
const stack = (ctx) => splitTop(ctx, {
  kind: "stack", sel: ".atop-stk", place: STACK, rel: after, custom: stackMove,
  html: (H) => `<div class="atop-stk">${H.D.map((d, k) => placeCard("atop-stc")(d, k, H)).join("")}</div>`,
});

// ---- Reel: Stack's cards on a wheel, turning up one place each flight ----
// The card on show faces us; the one before leans away above it and the one after below it, as on a
// drum seen side on, so the turn reads as a wheel going round.
const REEL = (n) => {
  const a = Math.abs(n), s = Math.sign(n);
  return a === 0 ? { t: "translateY(0px) rotateX(0deg) scale(1)", z: 20 }
    : a === 1 ? { t: `translateY(${s * 58}px) rotateX(${-s * 48}deg) scale(0.92)`, z: 10 }
    : { t: `translateY(${s * 92}px) rotateX(${-s * 80}deg) scale(0.84)`, o: 0, z: 0 };
};
const reel = (ctx) => splitTop(ctx, {
  kind: "reel", sel: ".atop-rl", place: REEL, rel: around, zt: true,
  html: (H) => `<div class="atop-rl">${H.D.map((d, k) => placeCard("atop-rlc")(d, k, H)).join("")}</div>`,
});

// ---- Board: our first Atlas's rows, rolling up one place each flight ----
// The top row opens into a card with all its figures; the one that leaves goes back in at the foot.
const boardRow = (d, k, H) => `
  <div class="atop-bdr" data-stop="${k + 1}">
    <button type="button" class="atop-bdr__row" data-k="${k + 1}" tabindex="-1" aria-label="${esc(`${H.nameOf(d)}, ${d.students} students`)}">
      <span class="atlas__flags">${d.flags.map((f) => flagImg(f, 28)).join("")}</span>
      <span class="atlas__name">${esc(H.nameOf(d))}<i class="atop-bdr__s"><span>${d.unis} universities</span><span>From India</span></i></span>
      <span class="atop-bdr__c"><span class="atlas__count"><b>${d.students}</b><i>students</i></span>${TIMER}</span>
    </button>
    <span class="atop-bdr__x" aria-hidden="true">${figs(d, H)}</span>
  </div>`;
const BOARD = (n) => (n === -1 ? { t: "translateY(-24px)", o: 0, z: 9 }
  : n === 0 ? { t: "none", z: 10 }
  : { t: `translateY(${134 + (n - 1) * 56}px)`, o: n === 1 ? 1 : 0, z: 10 - n });
const board = (ctx) => splitTop(ctx, {
  kind: "board", sel: ".atop-brd", place: BOARD, rel: after,
  html: (H) => `<div class="atop-brd">${H.D.map((d, k) => boardRow(d, k, H)).join("")}</div>`,
});

// ------------------------------- And the place as tiles ------------------------------
const chartTop = (ctx, { cls, html, render, destroy }) => makeTop(ctx, {
  firstHold: 2600, loopFrom: 1, layout: "full",
  map: { home: true, ripple: true },
  build: (H) => ({ top: atlasHead(H.ATLAS), extras: [{ cls, html: html(H) }] }),
  render: (r) => { const d = r.H.D[cardAt(r.i)]; render?.(r, d); },
  clear: ({ el, extras }) => ({ t: el.offsetHeight + 8, b: extras[0].offsetHeight - 40, l: 16, r: 16 }),
  destroy,
});

// ---- Bento: the place as tiles, its name in a wide one, each figure in its own ----
const bento = (ctx) => chartTop(ctx, {
  cls: "atop-foot atop-bnw",
  html: () => `
    <div class="atop-bn" aria-hidden="true">
      <div class="atop-bnt atop-bnt--a"><span class="atop-bnt__fl atop-swapper"></span><span class="atop-bnt__t"><i>From India to</i><b class="atop-bnt__nm atop-swapper"></b></span></div>
      <div class="atop-bnt"><b class="atop-odo atop-odo--red" data-odo="s1"></b><i>students</i></div>
      <div class="atop-bnt"><b class="atop-odo" data-odo="s2"></b><i>universities</i></div>
      <div class="atop-bnt"><b class="atop-odo" data-odo="s3"></b><i>cities</i></div>
    </div>`,
  render: (r, d) => {
    r.words(".atop-bnt__fl", sqFlag(d.flags));
    r.words(".atop-bnt__nm", esc(r.H.nameOf(d)), 40);
    r.roll("s1", d.students); r.roll("s2", d.unis); r.roll("s3", r.H.cities(d));
  },
});

// ================================================================================================
// Strategy: the design team's sign-in panel (their Figma, Login Flow). A line at the top, the map
// under it at full height, and the places as a row of tabs at its foot: USA, UK, Germany, Australia,
// Canada. The map opens on India, then flies to each tab's place in turn and goes round again; a
// click on a tab flies there and stays. No figures: the line says it.
// Australia is the Atlas's "Asia and Oceania" cut to Australia's cities and logos (atlas-final.js);
// Canada is the Atlas's "Americas", which is Canada alone. Rest of Europe has no tab and is left out.
// ================================================================================================
const TABS = [["USA", "USA", "us"], ["UK", "UK", "gb"], ["Germany", "Germany", "de"], ["Australia", "Australia", "au"], ["Americas", "Canada", "ca"]];
const strategy = (ctx) => {
  const D = TABS.map(([id]) => ctx.byId.get(id)).filter(Boolean);
  const tab = new Map(TABS.map(([id, name, flag]) => [id, { name, flag }]));
  return makeTop({ ...ctx, D }, {
    firstHold: 2600, loopFrom: 1, layout: "full",
    map: { home: true, ripple: true },
    build: (H) => ({
      top: `
        <h2 class="atop-sg__t" id="atlasf-title" style="--i:0"><em>7x better outcomes</em> with the right strategy</h2>
        <p class="atop-sg__s" style="--i:1">Stronger strategy leads to higher-rank admits, achieved through intelligent planning.</p>`,
      extras: [{ cls: "atop-foot atop-sg", html: `
        <div class="atop-seg" role="group" aria-label="Where our students got offers">${H.D.map((d, k) => `
          <button type="button" class="atop-seg__b" data-k="${k + 1}" aria-pressed="false">
            <img src="assets/atlas/flags/${tab.get(d.id).flag}.svg" alt="" width="16" height="16"><span>${esc(tab.get(d.id).name)}</span>
          </button>`).join("")}
        </div>` }],
    }),
    // For screen readers: the place on show, no figures (the tabs show none).
    render: ({ d, $ }) => { $(".atop-sr").textContent = d ? `Where our students got offers: ${tab.get(d.id).name}` : "Where our students got offers, starting from India"; },
    clear: ({ el, extras }) => ({ t: el.offsetHeight + 36, b: extras[0].offsetHeight - 24, l: 24, r: 24 }),
  });
};

export const TOPS = { strategy, original, statement, deck, rolodex, fan, spotlight, belt, wheel, bento, dial, stack, reel, board };
