// The Atlas's top (prototype settings: Atlas top): the numbers over the design team's map on the
// computer signup's right half (the map itself: scripts/atlas-final.js). All six are our first
// Atlas after the website's: the numbers and the top destinations on white, the map under them,
// fading up into the white. The first is that one as it was built, to compare against; each of the
// other five changes one or two things in it, and no more:
//   original   As first built: 19 countries, 163 universities and the top destinations; the map
//              below flies from place to place, its cities in red, the universities on small tags.
//   live       The big number follows the map: each place's students, its name in our accent type.
//   ranked     A thin bar in each row for its students, filling red for the place on the map. Out
//              at the world, a dot for every city with an offer, rippling out from India.
//   routes     Out at the world, a line from India to each country our students got into, thicker
//              where more of them went, drawn in while the count rolls up.
//   countries  At a place the map names each country, with its students, so Rest of Europe and Asia
//              and Oceania read at a glance; their rows say how many countries they hold.
//   framed     The map in a rounded box under the list, a small caption in its corner naming the
//              place and its cities.
//   cards      Live's number, with the title, on the left; instead of the list, a row of small square
//              maps on its right, one per step, the place on the big map leading and the next ones
//              waiting smaller and fading; the row slides along with each flight. The top takes half
//              the height the list did, so the big map gets the room.
//   flags      The map on top, the whole width of the panel; under it, past a hairline, a slim bar:
//              the title small, Live's number with the place's name, and on the right a row of small
//              square cards, each holding the place's round flags, the current one leading in our
//              selected-chip style. The row slides along with each flight.
//   tray, spot, tiles   Three more takes on Flag cards (see barTop below).
// Every figure comes from the Atlas data (atlas-data.js): nothing is made up. A count added up across
// several countries keeps the Atlas's small star (not in the card versions, where it read as noise).
//
// The map tells the top how each flight goes: show(i, how, { wait, dur }) as a step starts (the
// flight leaves after wait ms and takes dur ms; both 0 when the map just jumps), so whatever changes
// moves with it. clear() says which part of the map the top leaves clear; map lists what the map adds
// for this version. A click on a row calls ctx.pick(i).
import { CITIES } from "./atlas-data.js?v=175";
import { cardSpecs, drawCards } from "./atlas-cards.js?v=175";

export const DEFAULT_TOP = "flags";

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
const flagStack = (fl, s = 24, max = 3) => `<span class="atop-flags" style="--s:${s}px">${fl.slice(0, max).map((f) => flagImg(f, s)).join("")}</span>`;
const GLOBE = `<svg class="atop-globe" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3c2.3 2.4 3.5 5.4 3.5 9s-1.2 6.6-3.5 9c-2.3-2.4-3.5-5.4-3.5-9S9.7 5.4 12 3z"/></svg>`;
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
// The one top all six share: our first Atlas's numbers and list, with what each version changes.
// ================================================================================================
const atlasTop = (ctx, o = {}) => {
  const { el, box, D, byId, ATLAS, MORE, reduce, pick } = ctx;
  const steps = [{ dest: null, hold: o.worldHold }, ...D.map((d) => ({ dest: d.id }))];
  const destOf = (i) => (i > 0 && steps[i]?.dest ? byId.get(steps[i].dest) : null);
  const maxS = Math.max(...D.map((d) => d.students));
  const sub = (d) => (o.countries && MORE[d.id].countries > 1 ? `${MORE[d.id].countries} countries, ${d.unis} universities` : `${d.unis} universities`);

  el.classList.add("atlas__top");
  el.innerHTML = `
    <h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <p class="atlas__num${o.live ? " atop-live" : ""}" style="--i:1">
      <b class="atop-big${o.live ? " atop-odo atop-odo--red" : ""}" aria-hidden="true"></b>
      <span aria-hidden="true"><em class="atop-em atop-swapper"></em><i class="atop-sub atop-swapper"></i></span>
      <span class="atop-sr"></span>
    </p>
    <hr class="atlas__rule" style="--i:2">
    <h3 class="atlas__label" style="--i:3">Top destinations</h3>
    <ul class="atlas__list atlasf__list${o.ranked ? " atop-ranked" : ""}">${D.map((d, k) => `
      <li style="--i:${k + 4}">
        <button type="button" class="atlas__row" data-k="${k + 1}" aria-pressed="false">
          <span class="atlas__flags">${d.flags.map((f) => flagImg(f, 28)).join("")}</span>
          <span class="atlas__name">${esc(d.name)}<i>${sub(d)}</i></span>
          <span class="atlas__count"><b${d.sum ? ` data-sum title="Added up across its countries"` : ""}>${d.students}</b><i>students</i></span>
          ${ARROW}
          ${o.ranked ? `<span class="atop-bar" style="--v:${(d.students / maxS).toFixed(3)};--j:${k}" aria-hidden="true"><i></i></span>` : ""}
        </button>
      </li>`).join("")}
      <li class="atlasf__hl" aria-hidden="true"></li>
    </ul>`;
  const big = el.querySelector(".atop-big"), em = el.querySelector(".atop-em"), subEl = el.querySelector(".atop-sub"), sr = el.querySelector(".atop-sr");
  const list = el.querySelector(".atlas__list");
  const rows = [...list.querySelectorAll(".atlas__row")];
  rows.forEach((r) => r.addEventListener("click", (e) => pick(Number(r.dataset.k), e)));
  const odo = o.live ? odometer(big, reduce) : null;

  // The picked row's grey: one shape that glides from row to row with the map (a key moves it at
  // once); on the world view it fades away where it is.
  const hl = list.querySelector(".atlasf__hl");
  let hlOn = false, at = -1;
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

  // The world's figures: 19 countries, 163 universities, counted up once as the top comes in.
  const worldWords = (counted) => {
    swap(em, "countries", { instant: true, reduce });
    const n = swap(subEl, `<span class="atop-unis">${ATLAS.universities}</span> universities`, { instant: true, reduce });
    if (counted) countUp(n.querySelector(".atop-unis"), ATLAS.universities, 320, reduce);
  };
  let first = true;

  // The caption in the map's corner (framed): the place, and how many cities its offers came from.
  let cap = null;
  if (o.frame) {
    cap = document.createElement("div");
    cap.className = "atop-cap atop-swapper";
    cap.setAttribute("aria-hidden", "true");
    box.append(cap);
  }
  const capHtml = (d) => d
    ? `${flagStack(d.flags, 20, 3)}<b>${esc(SHORT[d.id] || d.name)}</b><i>${MORE[d.id].countries > 1 ? `${MORE[d.id].countries} countries, ` : ""}${MORE[d.id].cities.length} cities</i>`
    : `${GLOBE}<b>Every destination</b><i>${ATLAS.countries} countries, ${CITIES.length} cities</i>`;

  return {
    steps, start: 0, layout: o.frame ? "framed" : "stack",
    map: { worldDots: !!o.worldDots, routes: !!o.routes, ripple: !!o.ripple, labels: !!o.labels, homeWorld: !!o.routes },
    show(i, how, t) {
      const d = destOf(i), from = destOf(at), b = beats(how, t, from, d);
      at = i;
      rows.forEach((r) => r.setAttribute("aria-pressed", String(Number(r.dataset.k) === i)));
      moveHl(i, b.instant);
      sr.textContent = d
        ? `${d.students} students got offers in ${PLACE[d.id]}, at ${d.unis} universities`
        : `${ATLAS.countries} countries, ${ATLAS.universities} universities`;

      // The big number: as first built, the world's countries, counted up as the top comes in.
      if (!o.live) {
        if (first) { countUp(big, ATLAS.countries, 260, reduce); worldWords(true); }
      } else {
        // Live: it rolls to the place the map flies to, its name in our accent type beside it.
        const n = d ? d.students : ATLAS.countries;
        if (first) { odo.set(0, { instant: true }); odo.set(n, { delay: 260, dur: 1400, star: !!d?.sum }); }
        else odo.set(n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease, star: !!d?.sum });
        if (first && !d) worldWords(true);
        else {
          const dir = b.dir;
          swap(em, d ? esc(SHORT[d.id] || d.name) : "countries", { at: b.take, instant: b.instant, reduce, dir });
          swap(subEl, d
            ? `students at ${d.unis} universities in ${MORE[d.id].countries > 1 ? `${MORE[d.id].countries} countries` : `${MORE[d.id].cities.length} cities`}`
            : `${ATLAS.universities} universities`, { at: b.take + 40, instant: b.instant, reduce, dir });
        }
      }
      if (cap) swap(cap, `<span class="atop-cap__in">${capHtml(d)}</span>`, { at: first ? 0 : b.land, instant: b.instant || first, reduce });
      first = false;
    },
    // The part of the map the top leaves clear: under the white the map fades up into (or, framed,
    // inside the box, above its caption).
    clear: () => (o.frame ? { t: 16, b: 64, l: 12, r: 12 } : { t: 40, b: 0, l: 0, r: 0 }),
    destroy() { ro.disconnect(); cap?.remove(); el.classList.remove("atlas__top"); },
  };
};

// ================================================================================================
// Map cards and flag cards: Live's number on the left, and on its right a row of small cards that
// slides with the big map: little maps (scripts/atlas-cards.js), or each place's round flags in a
// bar under the map.
// ================================================================================================
const cardsTop = (ctx, o = {}) => {
  const flags = !!o.flags;
  const { el, D, byId, ATLAS, MORE, reduce, pick } = ctx;
  const steps = [{ dest: null }, ...D.map((d) => ({ dest: d.id }))];
  // The row's cards, by step: every step for map cards; for flags, only the places (the world shows
  // first, with nothing picked, and the row waits with the first place at its front).
  const deckSteps = flags ? D.map((_, k) => k + 1) : steps.map((_, k) => k);
  const N = deckSteps.length;
  const destOf = (i) => (i > 0 && steps[i]?.dest ? byId.get(steps[i].dest) : null);
  const nameOf = (i) => { const d = destOf(i); return d ? SHORT[d.id] || d.name : "All destinations"; };
  const labelOf = (i) => { const d = destOf(i); return d ? `${nameOf(i)}, ${d.students} students` : `All destinations, ${ATLAS.countries} countries`; };
  const subOf = (d) => (d
    ? `students at ${d.unis} universities in ${MORE[d.id].countries > 1 ? `${MORE[d.id].countries} countries` : `${MORE[d.id].cities.length} cities`}`
    : `${ATLAS.universities} universities`);

  // A flag card: the place's round flags (a stack of up to three for a group), or the globe.
  const faceOf = (k) => {
    const d = destOf(k);
    if (flags) return d
      ? `<span class="atop-fc__flags" data-n="${Math.min(3, d.flags.length)}">${d.flags.slice(0, 3).map((f) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="28" height="28">`).join("")}</span>`
      : `<span class="atop-fc__globe">${GLOBE}</span>`;
    return `<canvas aria-hidden="true"></canvas><span class="atop-card__name">${esc(nameOf(k))}</span>`;
  };

  el.classList.add("atlas__top");
  el.innerHTML = `
    <div class="atop-lead" style="--i:0">
      <h2 class="atlas__title" id="atlasf-title">Where our students got offers</h2>
      <p class="atlas__num atop-live">
        <b class="atop-big atop-odo atop-odo--red" aria-hidden="true"></b>
        <span aria-hidden="true"><em class="atop-em atop-swapper"></em><i class="atop-sub atop-swapper"></i></span>
        <span class="atop-sr"></span>
      </p>
    </div>
    <ul class="atop-deck" style="--i:2" aria-label="Destinations">${deckSteps.map((k) => `
      <li class="atop-card" data-k="${k}">
        <button type="button" aria-pressed="false" aria-label="${esc(labelOf(k))}"${flags ? ` title="${esc(nameOf(k))}"` : ""}>
          <span class="atop-card__face">${faceOf(k)}</span>
        </button>
      </li>`).join("")}
    </ul>`;
  const lead = el.querySelector(".atop-lead"), big = el.querySelector(".atop-big"), em = el.querySelector(".atop-em");
  const subEl = el.querySelector(".atop-sub"), sr = el.querySelector(".atop-sr"), deck = el.querySelector(".atop-deck");
  const cards = [...deck.querySelectorAll(".atop-card")];
  const canvases = flags ? [] : cards.map((c) => c.querySelector("canvas"));
  const specs = flags ? [] : cardSpecs(D, MORE);
  cards.forEach((c) => c.querySelector("button").addEventListener("click", (e) => pick(Number(c.dataset.k), e)));
  const odo = odometer(big, reduce);

  // The left column keeps one width through every step (the widest name and line it will show), so
  // the cards never shift as the words change.
  const sizeLead = () => {
    const probe = (host, html) => {
      const s = document.createElement("span");
      s.className = "atop-swap"; s.style.cssText = "position:absolute;visibility:hidden"; s.innerHTML = html;
      host.append(s); const w = s.getBoundingClientRect().width; s.remove(); return w;
    };
    const names = Math.max(...["countries", ...D.map((d) => SHORT[d.id] || d.name)].map((n) => probe(em, esc(n))));
    const line = Math.max(...[null, ...D].map((d) => probe(subEl, subOf(d))));
    const cs = getComputedStyle(big), t = document.createElement("span");
    t.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    ["fontFamily", "fontSize", "fontWeight", "letterSpacing", "fontVariantNumeric"].forEach((k) => { t.style[k] = cs[k]; });
    t.textContent = "88";
    el.append(t); const digits = t.getBoundingClientRect().width; t.remove();
    const gap = parseFloat(getComputedStyle(big.parentElement).columnGap) || 12;
    // Map cards: the number and the name on one line, the line under them on its own. Flags: the
    // name and the line stacked beside the number.
    const num = digits + parseFloat(cs.fontSize) * 0.24 + gap;
    lead.style.setProperty("--lead", `${Math.ceil((flags ? num + Math.max(names, line) : Math.max(num + names, line)) + 2)}px`);
  };

  // The row: the leading card full size, the next ones a step smaller, fading as they go; the rest
  // wait unseen past the edge. A card that leaves the front slips away to the left, then waits at
  // the back of the row.
  // Flags: all of them usually fit, the ones further back a little fainter; map cards fade faster.
  const OPACITY = flags ? [1, 0.72, 0.62, 0.54, 0.46, 0.4, 0.34] : [1, 0.5, 0.3, 0.18, 0.1];
  const SMALL = flags ? 44 / 56 : 0.84, GAP = flags ? 8 : 12;
  let geo = null;
  const measure = () => {
    const S = cards[0].offsetWidth;
    if (!S) return false;
    const xs = [0];
    for (let k = 1; k <= N; k++) xs.push(k === 1 ? S + GAP : xs[k - 1] + S * SMALL + GAP);
    const room = deck.clientWidth - (flags ? 16 : 12);
    let n = 1;
    while (n < N && xs[n] < room - 24) n++;
    geo = { xs, n };
    return true;
  };
  const rel = new Array(N).fill(-1);
  let calm = false;   // flags at the world: none picked, the whole row a step back
  const place = (card, r, { ms = 0, delay = 0, ease = EASE } = {}) => {
    const shown = r < geo.n;
    card.style.transition = ms ? `transform ${ms}ms ${ease} ${delay}ms, opacity ${Math.min(ms, 700)}ms ease ${delay}ms` : "none";
    card.style.transform = `translateX(${geo.xs[Math.min(r, geo.n)]}px) scale(${r ? SMALL : 1})`;
    card.style.opacity = shown ? OPACITY[Math.min(r + (calm ? 1 : 0), OPACITY.length - 1)] : 0;
    card.inert = !shown;
  };
  const leave = (card, r, delay) => {
    card.style.transition = `transform 480ms ${EASE} ${delay}ms, opacity 260ms ease ${delay}ms`;
    card.style.transform = `translateX(${flags ? -12 : -20}px) scale(${SMALL})`;
    card.style.opacity = 0;
    card.inert = true;
    card._t = setTimeout(() => {
      place(card, geo.n);
      if (r < geo.n) requestAnimationFrame(() => requestAnimationFrame(() => place(card, r, { ms: 600 })));
    }, delay + 500);
  };
  const layout = () => {
    if (!measure()) return;
    cards.forEach((c, k) => { if (rel[k] >= 0) { clearTimeout(c._t); place(c, rel[k]); } });
    drawCards(canvases, specs);
  };
  const ro = new ResizeObserver(layout);
  ro.observe(deck);
  const onResize = () => { sizeLead(); layout(); };
  addEventListener("resize", onResize);
  sizeLead();
  document.fonts?.ready.then(() => { if (el.isConnected) sizeLead(); });
  // The maps are drawn just after the top comes in, so the outlines' decoding never holds it up.
  const draw0 = setTimeout(() => { if (el.isConnected) drawCards(canvases, specs); }, 0);

  let first = true, at = -1;
  const worldWords = () => {
    swap(em, "countries", { instant: true, reduce });
    const n = swap(subEl, `<span class="atop-unis">${ATLAS.universities}</span> universities`, { instant: true, reduce });
    countUp(n.querySelector(".atop-unis"), ATLAS.universities, 320, reduce);
  };

  return {
    steps, start: 0, layout: flags ? "bar" : "stack",
    map: { worldDots: false, routes: false, ripple: true, labels: false, homeWorld: false },
    show(i, how, t) {
      const d = destOf(i), from = destOf(at), b = beats(how, t, from, d);
      at = i;
      sr.textContent = d
        ? `${d.students} students got offers in ${PLACE[d.id]}, at ${d.unis} universities`
        : `${ATLAS.countries} countries, ${ATLAS.universities} universities`;

      // The number rolls to the place the map flies to, its name in our accent type beside it.
      const n = d ? d.students : ATLAS.countries;
      // No star on a total here: the figure reads the same for a group as for a country.
      if (first) { odo.set(0, { instant: true }); odo.set(n, { delay: 260, dur: 1400 }); }
      else odo.set(n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease });
      if (first && !d) worldWords();
      else {
        swap(em, d ? esc(SHORT[d.id] || d.name) : "countries", { at: b.take, instant: b.instant, reduce, dir: b.dir });
        swap(subEl, subOf(d), { at: b.take + 40, instant: b.instant, reduce, dir: b.dir });
      }

      // The row slides with the flight: the card for the new place to the front.
      if (!geo) measure();
      if (geo) {
        const still = b.instant || first || reduce.matches;
        const front = flags ? Math.max(0, i - 1) : i, picked = !flags || i > 0;
        calm = !picked;
        cards.forEach((card, k) => {
          const r = (k - front + N) % N, was = rel[k], on = picked && r === 0;
          clearTimeout(card._t); clearTimeout(card._on);
          card.querySelector("button").setAttribute("aria-pressed", String(on));
          // The picked look moves as the row starts to slide, not before.
          if (still) card.classList.toggle("is-on", on);
          else card._on = setTimeout(() => card.classList.toggle("is-on", on), b.wait);
          if (still || was < 0) place(card, r);
          else if (r > was && was < geo.n) leave(card, r, b.wait);
          else place(card, r, { ms: b.roll, delay: b.wait, ease: b.ease });
          rel[k] = r;
        });
        if (reduce.matches && !b.instant && !first) deck.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 280, easing: "ease" });
      } else {
        const front = flags ? Math.max(0, i - 1) : i, picked = !flags || i > 0;
        calm = !picked;
        cards.forEach((card, k) => { rel[k] = (k - front + N) % N; const on = picked && rel[k] === 0; card.querySelector("button").setAttribute("aria-pressed", String(on)); card.classList.toggle("is-on", on); });
      }
      first = false;
    },
    // Flags: the map is its own space above the bar; its foot fades into the bar, so places keep
    // above that.
    clear: () => (flags ? { t: 24, b: 56, l: 24, r: 24 } : { t: 40, b: 0, l: 0, r: 0 }),
    destroy() {
      ro.disconnect(); removeEventListener("resize", onResize); clearTimeout(draw0);
      cards.forEach((c) => { clearTimeout(c._t); clearTimeout(c._on); });
      el.classList.remove("atlas__top");
    },
  };
};

// ================================================================================================
// Three more takes on Flag cards: the same map on top fading into the same grey bar, with the same
// words, each laying the bar out its own way.
//   tray   The number on the left, as in Flag cards. On the right the places sit still, in order, in
//          one soft tray; a white thumb glides from flag to flag with the map, and a thin line under
//          the flag fills while the place holds, so it's clear the walk goes on by itself.
//   spot   The place on show gets the spotlight: one white card holds its flags, its number and its
//          name. The places still to come wait beside it, the next one first, and each lifts into the
//          card in turn.
//   tiles  The number over a row of equal tiles, one per place, each with its flags and its own
//          count, so the places compare at a glance; the place on show turns white.
// ================================================================================================
const barTop = (ctx, o) => {
  const kind = o.kind;
  const { el, D, byId, ATLAS, MORE, reduce, pick } = ctx;
  const steps = [{ dest: null }, ...D.map((d) => ({ dest: d.id }))];
  const N = D.length;
  const destOf = (i) => (i > 0 && steps[i]?.dest ? byId.get(steps[i].dest) : null);
  const nameOf = (d) => SHORT[d.id] || d.name;
  const subOf = (d) => (d
    ? `students at ${d.unis} universities in ${MORE[d.id].countries > 1 ? `${MORE[d.id].countries} countries` : `${MORE[d.id].cities.length} cities`}`
    : `${ATLAS.universities} universities`);
  const flagsOf = (fl) => `<span class="atop-fc__flags" data-n="${Math.min(3, fl.length)}">${fl.slice(0, 3).map((f) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="28" height="28">`).join("")}</span>`;
  // Out at the world, the spotlight holds the first three places' flags together.
  const WORLD_FLAGS = D.slice(0, 3).map((d) => d.flags[0]);
  const btn = (d, k, inner, cls) => `<button type="button" class="${cls}" data-k="${k}" aria-pressed="false" aria-label="${esc(`${nameOf(d)}, ${d.students} students`)}" title="${esc(nameOf(d))}">${inner}</button>`;
  const title = `<h2 class="atlas__title" id="atlasf-title">Where our students got offers</h2>`;
  const num = `<p class="atlas__num atop-live">
        <b class="atop-big atop-odo atop-odo--red" aria-hidden="true"></b>
        <span aria-hidden="true"><em class="atop-em atop-swapper"></em><i class="atop-sub atop-swapper"></i></span>
        <span class="atop-sr"></span>
      </p>`;

  el.classList.add("atlas__top");
  if (kind === "tray") el.innerHTML = `
    <div class="atop-lead" style="--i:0">${title}${num}</div>
    <div class="atop-tray" role="group" aria-label="Destinations" style="--i:1">
      <span class="atop-thumb" aria-hidden="true"><i class="atop-prog"></i></span>
      ${D.map((d, k) => btn(d, k + 1, flagsOf(d.flags), "atop-slot")).join("")}
    </div>`;
  else if (kind === "tiles") el.innerHTML = `
    <div class="atop-lead" style="--i:0">${title}${num}</div>
    <div class="atop-tiles" role="group" aria-label="Destinations" style="--i:1">
      ${D.map((d, k) => btn(d, k + 1, `<span class="atop-tile__in">${flagsOf(d.flags)}<b>${d.students}</b></span>`, "atop-tile")).join("")}
    </div>`;
  else el.innerHTML = `
    ${title}
    <span class="atop-next" aria-hidden="true">Up next</span>
    <div class="atop-spot" style="--i:0">
      <span class="atop-spot__flag atop-swapper" aria-hidden="true"></span>
      ${num}
    </div>
    <ul class="atop-queue" aria-label="Destinations" style="--i:1">${D.map((d, k) => `
      <li class="atop-q" data-k="${k + 1}">${btn(d, k + 1, flagsOf(d.flags), "atop-q__b")}</li>`).join("")}
    </ul>`;

  const big = el.querySelector(".atop-big"), em = el.querySelector(".atop-em"), subEl = el.querySelector(".atop-sub");
  const sr = el.querySelector(".atop-sr"), prog = el.querySelector(".atop-prog");
  const odo = odometer(big, reduce);
  const buttons = [...el.querySelectorAll("button[data-k]")];
  buttons.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));

  // The words keep one width through every step (the widest name and line they will show), so
  // nothing beside them shifts as they change.
  const sizeWords = () => {
    const probe = (host, html) => {
      const s = document.createElement("span");
      s.className = "atop-swap"; s.style.cssText = "position:absolute;visibility:hidden"; s.innerHTML = html;
      host.append(s); const w = s.getBoundingClientRect().width; s.remove(); return w;
    };
    const names = Math.max(...["countries", ...D.map(nameOf)].map((n) => probe(em, esc(n))));
    const line = Math.max(...[null, ...D].map((d) => probe(subEl, subOf(d))));
    const cs = getComputedStyle(big), t = document.createElement("span");
    t.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    ["fontFamily", "fontSize", "fontWeight", "letterSpacing", "fontVariantNumeric"].forEach((k) => { t.style[k] = cs[k]; });
    t.textContent = "88";
    el.append(t); const digits = t.getBoundingClientRect().width; t.remove();
    const gap = parseFloat(getComputedStyle(big.parentElement).columnGap) || 12;
    el.style.setProperty("--words", `${Math.ceil(digits + parseFloat(cs.fontSize) * 0.24 + gap + Math.max(names, line) + 2)}px`);
  };

  // ---- Tray: a white thumb glides between still flags ----
  const slots = kind === "tray" ? buttons : [];
  const thumb = el.querySelector(".atop-thumb");
  let thumbAt = 0;
  const putThumb = (k, { ms = 0, delay = 0, ease = EASE, on = true } = {}) => {
    const s = slots[k - 1];
    if (!s) return;
    thumb.style.width = `${s.offsetWidth}px`;
    if (reduce.matches && ms >= 0) {
      // Reduced motion: no glide, it just fades in at the new flag.
      thumb.style.transition = "none";
      thumb.style.transform = `translateX(${s.offsetLeft - slots[0].offsetLeft}px)`;
      thumb.dataset.on = on ? "1" : "0";
      if (on) thumb.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay, easing: "ease", fill: "backwards" });
      return;
    }
    thumb.style.transition = ms < 0 ? "none" : ms
      ? `transform ${ms}ms ${ease} ${delay}ms, opacity 240ms ease ${delay}ms`
      : `opacity ${on ? 320 : 200}ms ease ${delay}ms, transform ${on ? 320 : 200}ms ${EASE} ${delay}ms`;
    thumb.style.transform = `translateX(${s.offsetLeft - slots[0].offsetLeft}px) scale(${on ? 1 : 0.92})`;
    thumb.dataset.on = on ? "1" : "0";
  };

  // ---- Spotlight: the places still to come, in a row beside the card ----
  const qs = kind === "spot" ? [...el.querySelectorAll(".atop-q")] : [];
  const queue = el.querySelector(".atop-queue");
  const Q_OPACITY = [1, 0.8, 0.66, 0.54, 0.44, 0.36];
  let qgeo = null;
  const qrel = new Array(N).fill(-2);     // -1: in the card; 0 on: its place in the row
  const qMeasure = () => {
    const S = qs[0]?.offsetWidth;
    if (!S) return false;
    const GAP = 8, room = queue.clientWidth;
    let n = 0;
    while (n < N && n * (S + GAP) + S <= room - 8) n++;
    qgeo = { S, GAP, n: Math.max(1, n) };
    return true;
  };
  const qPlace = (q, r, { ms = 0, delay = 0, ease = EASE } = {}) => {
    const shown = r >= 0 && r < qgeo.n;
    q.style.transition = ms ? `transform ${ms}ms ${ease} ${delay}ms, opacity ${Math.min(ms, 600)}ms ease ${delay}ms` : "none";
    q.style.transform = `translateX(${Math.max(0, Math.min(r, qgeo.n)) * (qgeo.S + qgeo.GAP)}px)`;
    q.style.opacity = shown ? Q_OPACITY[Math.min(r, Q_OPACITY.length - 1)] : 0;
    q.inert = !shown;
  };
  // The next place lifts into the card: it slips left towards it as it fades, while the card's
  // flags come in from the right.
  const qLift = (q, delay) => {
    q.style.transition = `transform 360ms ${EASE} ${delay}ms, opacity 220ms ease ${delay}ms`;
    q.style.transform = "translateX(-20px) scale(0.92)";
    q.style.opacity = 0;
    q.inert = true;
  };
  // A place back in the row after its turn waits unseen at its spot, then fades in there.
  const qReturn = (q, r, delay) => {
    qPlace(q, r);
    q.style.opacity = 0;
    q.getBoundingClientRect();
    q._t = setTimeout(() => qPlace(q, r, { ms: 420 }), delay);
  };
  const relOf = (k, cur) => (cur > 0 ? (k === cur ? -1 : (k - cur - 1 + N) % N) : k - 1);

  const layout = () => {
    if (kind === "tray" && thumbAt > 0) putThumb(thumbAt, { ms: -1 });
    if (kind === "spot" && qMeasure()) qs.forEach((q, k) => { if (qrel[k] >= 0) { clearTimeout(q._t); qPlace(q, qrel[k]); } });
  };
  const ro = new ResizeObserver(layout);
  ro.observe(el);
  const onResize = () => sizeWords();
  addEventListener("resize", onResize);
  sizeWords();
  document.fonts?.ready.then(() => { if (el.isConnected) { sizeWords(); layout(); } });

  // ---- The hold line (tray): fills while a place holds, stops while paused ----
  let line = null, onT = 0;
  const lineOff = () => { line?.cancel(); line = null; if (prog) prog.dataset.on = "0"; };
  const hold = (ms) => {
    lineOff();
    if (!prog || ms <= 0 || at <= 0 || reduce.matches) return;
    prog.dataset.on = "1";
    line = prog.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
  };

  let first = true, at = -1;
  return {
    steps, start: 0, layout: "bar",
    map: { worldDots: false, routes: false, ripple: true, labels: false, homeWorld: false },
    show(i, how, t) {
      const d = destOf(i), from = destOf(at), b = beats(how, t, from, d);
      at = i;
      lineOff();
      sr.textContent = d
        ? `${d.students} students got offers in ${PLACE[d.id]}, at ${d.unis} universities`
        : `${ATLAS.countries} countries, ${ATLAS.universities} universities`;
      const n = d ? d.students : ATLAS.countries;
      if (first) { odo.set(0, { instant: true }); odo.set(n, { delay: 260, dur: 1400 }); }
      else odo.set(n, { instant: b.instant, delay: b.wait, dur: b.roll, ease: b.ease });
      if (first && !d) {
        swap(em, "countries", { instant: true, reduce });
        const u = swap(subEl, `<span class="atop-unis">${ATLAS.universities}</span> universities`, { instant: true, reduce });
        countUp(u.querySelector(".atop-unis"), ATLAS.universities, 320, reduce);
      } else {
        swap(em, d ? esc(nameOf(d)) : "countries", { at: b.take, instant: b.instant, reduce, dir: b.dir });
        swap(subEl, subOf(d), { at: b.take + 40, instant: b.instant, reduce, dir: b.dir });
      }
      const still = b.instant || first || reduce.matches;
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(Number(x.dataset.k) === i)));
      // The picked look moves as the map takes off, not before.
      const mark = () => buttons.forEach((x) => x.classList.toggle("is-on", Number(x.dataset.k) === i));
      clearTimeout(onT);
      if (still) mark(); else onT = setTimeout(mark, b.wait);

      if (kind === "tray") {
        if (i <= 0) { if (thumbAt > 0) putThumb(thumbAt, { on: false, delay: still ? 0 : b.wait }); thumbAt = 0; }
        else if (thumbAt > 0 && !still) { putThumb(i, { ms: b.roll, delay: b.wait, ease: b.ease }); thumbAt = i; }
        else {
          // From the world (or at once): it settles in at the new flag where it is.
          putThumb(i, { ms: -1, on: false }); thumb.getBoundingClientRect();
          putThumb(i, { delay: still ? 0 : b.wait }); thumbAt = i;
        }
        if (reduce.matches && !b.instant && !first) el.querySelector(".atop-tray").animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 280, easing: "ease" });
      }

      if (kind === "spot") {
        swap(el.querySelector(".atop-spot__flag"), flagsOf(d ? d.flags : WORLD_FLAGS), { at: b.take, instant: still, reduce, dir: b.dir });
        if (!qgeo) qMeasure();
        // The walk's own step: the front place lifts into the card, the rest move up one. Any other
        // change (a click further along) is a reshuffle: the row fades, settles in its new order
        // and comes back front first, rather than places crossing over each other.
        const step = qrel[i - 1] === 0;
        if (qgeo) qs.forEach((q, k) => {
          const r = relOf(k + 1, i), before = qrel[k];
          clearTimeout(q._t);
          if (still || before === -2) { qPlace(q, r < 0 ? qgeo.n : r); if (r < 0) q.style.opacity = 0; }
          else if (r === -1) qLift(q, b.wait);
          else if (before === -1) qReturn(q, r, b.wait + 360);
          else if (step || i <= 0) { if (r !== before) qPlace(q, r, { ms: b.roll, delay: b.wait, ease: b.ease }); }
          else {
            q.style.transition = `opacity 160ms ease ${b.wait}ms`;
            q.style.opacity = 0;
            q.inert = true;
            q._t = setTimeout(() => qReturn(q, r, 40 * Math.min(r, 4)), b.wait + 180);
          }
          qrel[k] = r;
        });
        if (reduce.matches && !b.instant && !first) queue.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 280, easing: "ease" });
      }
      first = false;
    },
    hold,
    pause(p) { if (!line) return; if (p) line.pause(); else line.play(); },
    clear: () => ({ t: 24, b: 56, l: 24, r: 24 }),
    destroy() {
      ro.disconnect(); removeEventListener("resize", onResize); clearTimeout(onT); lineOff();
      qs.forEach((q) => clearTimeout(q._t));
      el.classList.remove("atlas__top");
      el.style.removeProperty("--words");
    },
  };
};

const original = (ctx) => atlasTop(ctx);
const live = (ctx) => atlasTop(ctx, { live: true, ripple: true });
const ranked = (ctx) => atlasTop(ctx, { ranked: true, worldDots: true });
const routes = (ctx) => atlasTop(ctx, { routes: true, worldHold: 4400 });
const countries = (ctx) => atlasTop(ctx, { countries: true, labels: true });
const framed = (ctx) => atlasTop(ctx, { frame: true, worldDots: true });

const cards = (ctx) => cardsTop(ctx);
const flagsTop = (ctx) => cardsTop(ctx, { flags: true });

const tray = (ctx) => barTop(ctx, { kind: "tray" });
const spot = (ctx) => barTop(ctx, { kind: "spot" });
const tiles = (ctx) => barTop(ctx, { kind: "tiles" });

export const TOPS = { original, live, cards, flags: flagsTop, tray, spot, tiles, ranked, routes, countries, framed };
