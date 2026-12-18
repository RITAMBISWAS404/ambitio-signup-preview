// The Atlas's top (prototype settings: Atlas top): how the numbers are told beside the design
// team's map on the computer signup's right half (the map itself: scripts/atlas-final.js).
//   offers     Real offers come in as a small stack of cards (the university, the student, the
//              program), from wherever the map is.
//   headline   One sentence that changes with the map, its number rolling over.
//   spotlight  One card per destination slides along with the map; a bar under it fills.
//   bento      Universities and countries as two tiles, beside students by destination as bars.
//   logos      The two numbers, then two rows of university logos gliding past.
//   mapfirst   The map on top; under it one student at a time, and the map flies to where they
//              got in.
//   list       The first Atlas's numbers and top destinations (the design before these).
// Every figure comes from the Atlas data (atlas-data.js) or the admits (admits.js): nothing is made
// up. A count added up across several countries keeps the Atlas's small star.
//
// Each top gives the steps the map walks through ({ dest } is a destination, or null for the
// world) and answers as it moves: show(i) when a step starts, hold(ms) when it settles there
// (-1: held by a click), pause(on) while the pointer is over the panel. A click on a step in the
// top calls ctx.pick(i).
import { ADMITS, markSrc, photoSrc, logoSrc } from "./admits.js?v=165";

export const DEFAULT_TOP = "offers";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

// Where each admit's country sits among the Atlas's destinations.
const DEST_OF = { us: "USA", gb: "UK", de: "Germany", ca: "Americas", au: "Asia and Oceania", sg: "Asia and Oceania", nz: "Asia and Oceania", ae: "Asia and Oceania", hk: "Asia and Oceania" };
const destOf = (c) => DEST_OF[c] || "Rest of Europe";
// A destination in a sentence.
const PLACE = { USA: "the United States", UK: "the United Kingdom", Germany: "Germany", "Rest of Europe": "the rest of Europe", "Asia and Oceania": "Asia and Oceania", Americas: "Canada" };
const who = (x) => x.shortName || x.name || "";

// The round flags on file (circle-flags, MIT); a country without one shows no flag.
const FLAGS = new Set(["au", "ca", "de", "fr", "gb", "ie", "nl", "nz", "sg", "us"]);
const flagImg = (f, s) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="${s}" height="${s}">`;
const flagStack = (fl, s = 24, max = 3) => `<span class="atop-flags" style="--s:${s}px">${fl.slice(0, max).map((f) => flagImg(f, s)).join("")}</span>`;
const GLOBE = `<svg class="atop-globe" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3c2.3 2.4 3.5 5.4 3.5 9s-1.2 6.6-3.5 9c-2.3-2.4-3.5-5.4-3.5-9S9.7 5.4 12 3z"/></svg>`;
const ARROW_L = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8H3m0 0 4.5-4.5M3 8l4.5 4.5"/></svg>`;
const ARROW_R = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5"/></svg>`;
const STAR = `<sup class="atop-star" title="Added up across its countries">*</sup>`;
const students = (d) => `${d.students}${d.sum ? STAR : ""}`;

// A university's logo at an even weight whatever its shape: wide ones lower, square ones taller.
const logoSize = (ar, area, maxH, maxW) => {
  let w = Math.sqrt(area * ar), h = w / ar;
  if (h > maxH) { h = maxH; w = h * ar; }
  if (w > maxW) { w = maxW; h = w / ar; }
  return [Math.round(w), Math.round(h)];
};
const logoImg = (t, area = 22 * 80, maxH = 30, maxW = 104) => {
  const [w, h] = logoSize(t.ar, area, maxH, maxW);
  return `<img src="assets/atlas/logos/${t.logo}.png" alt="${esc(t.uni)}" width="${w}" height="${h}">`;
};
const destSteps = (D) => [{ dest: null }, ...D.map((d) => ({ dest: d.id }))];
const stepName = (D, s) => (s.dest ? D.find((d) => d.id === s.dest).name : "All destinations");

// A number counting up once as the panel comes in, holding its final width so nothing beside it moves.
const countUp = (el, to, delay, reduce) => {
  el.style.minWidth = `${String(to).length}ch`;
  if (reduce.matches) { el.textContent = to; return; }
  el.textContent = "0";
  const t0 = performance.now() + delay, ms = 1100;
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - t0) / ms));
    el.textContent = Math.round(to * expoOut(t));
    if (t < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const countAll = (el, reduce, base = 260) => {
  const go = () => el.querySelectorAll("[data-count]").forEach((n, i) => countUp(n, Number(n.dataset.count), base + i * 60, reduce));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
};

// New words for a line: the old ones rise away as the new ones come up into place.
const swap = (host, html, { instant = false, delay = 0, reduce } = {}) => {
  const nu = document.createElement("span");
  nu.className = "atop-swap";
  nu.innerHTML = html;
  const old = [...host.children];
  host.append(nu);
  if (instant || !old.length) { old.forEach((o) => o.remove()); return nu; }
  const still = reduce.matches;
  old.forEach((o) => {
    o.setAttribute("aria-hidden", "true");
    o.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: still ? "none" : "translateY(-6px)" }], { duration: 200, easing: "ease", fill: "forwards" })
      .onfinish = () => o.remove();
  });
  nu.animate([{ opacity: 0, transform: still ? "none" : "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: still ? 240 : 640, delay: 90 + delay, easing: still ? "ease" : EASE, fill: "backwards" });
  return nu;
};

// Thin bars, one per step: the ones before full, the one now filling while it holds.
const progress = (host, labels, onPick, reduce) => {
  host.innerHTML = labels.map((l) => `<button type="button" class="atop-seg" aria-label="${esc(l)}"><i><b></b></i></button>`).join("");
  const btns = [...host.children];
  btns.forEach((b, i) => b.addEventListener("click", (e) => onPick(i, e)));
  let anim = null, at = -1;
  return {
    set(i) {
      at = i; anim?.cancel(); anim = null;
      btns.forEach((b, k) => {
        b.dataset.s = k < i ? "done" : k === i ? "now" : "";
        if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
        b.querySelector("b").style.transform = "";
      });
    },
    hold(ms) {
      anim?.cancel(); anim = null;
      const b = btns[at]?.querySelector("b");
      if (!b) return;
      if (ms < 0 || reduce.matches) { b.style.transform = "scaleX(1)"; return; }
      b.style.transform = "";
      anim = b.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
    },
    pause(on) { if (anim && anim.playState !== "finished") on ? anim.pause() : anim.play(); },
  };
};

// Cards in a row: the one now in place, the next peeking in at the right. After the last, the row
// moves on to a copy of the first, which then quietly takes its place, so it never rewinds.
const carousel = (view, n, reduce) => {
  const track = view.querySelector(".atop-track");
  const cards = [...track.children];
  let at = -1, token = 0;
  const place = (i, instant) => {
    track.classList.toggle("is-snap", !!instant);
    track.style.transform = `translateX(calc(${-i} * (100% + var(--gap))))`;
    cards.forEach((c, k) => { c.dataset.on = k === i ? "1" : "0"; c.inert = k !== i; });
    if (instant) { track.getBoundingClientRect(); track.classList.remove("is-snap"); }
  };
  return {
    to(i, how) {
      const last = at, t = ++token;
      at = i;
      if (how === "init" || how === "key" || reduce.matches) {
        place(i, true);
        if (reduce.matches && how !== "init") track.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
        return;
      }
      if (i === 0 && last === n - 1) {
        place(n);
        setTimeout(() => { if (t === token) place(0, true); }, 900);
      } else place(i);
    },
  };
};

// ================================================================================================
// Offers: real offers come in as a small stack of cards, from wherever the map is.
// ================================================================================================
function offers(ctx) {
  const { el, D, ATLAS, reduce } = ctx;
  const steps = destSteps(D);
  const card = (x) => ({ uni: x.uni, line: [who(x), x.course].filter(Boolean).join(" · "), photo: x.photo ? photoSrc(x) : "", mark: markSrc(x.logo), flag: x.country });
  const mono = (s) => s.split(/\s+/).filter((w) => !/^(of|the|and|&)$/i.test(w)).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  // Each place's offers: students with a photo first, then those with a name, then the rest. A
  // place with few on file is topped up with universities the map shows there.
  const rank = (x) => (x.photo ? 0 : x.name ? 1 : 2);
  const pools = new Map();
  D.forEach((d) => {
    const own = ADMITS.filter((x) => destOf(x.country) === d.id).sort((a, b) => rank(a) - rank(b)).map(card);
    d.tags.filter((t) => !own.some((o) => o.uni === t.uni)).slice(0, Math.max(0, 3 - own.length))
      .forEach((t) => own.push({ uni: t.uni, line: PLACE[d.id].replace(/^the /, "").replace(/^./, (c) => c.toUpperCase()), mono: mono(t.uni), flag: d.flags[0] }));
    pools.set(d.id, own);
  });
  pools.set(null, ADMITS.filter((x) => x.photo).map(card));
  const turn = new Map();

  el.innerHTML = `
    <h2 class="atop__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <p class="atop-o__sum" style="--i:1"><b data-count="${ATLAS.universities}">${ATLAS.universities}</b> universities in <b data-count="${ATLAS.countries}">${ATLAS.countries}</b> countries</p>
    <div class="atop-o__bar" style="--i:2"><span class="atop-o__place atop-swapper"></span><span class="atop-o__count atop-swapper"></span></div>
    <ol class="atop-o__feed" style="--i:3" aria-label="Offers our students got"></ol>`;
  countAll(el, reduce);
  const placeEl = el.querySelector(".atop-o__place"), countEl = el.querySelector(".atop-o__count"), feed = el.querySelector(".atop-o__feed");

  // How many cards stand in the stack: three, or two on a shorter screen so the map keeps its room.
  const SLOT = 76;
  let slots = 3;
  const fit = () => {
    slots = innerHeight < 800 ? 2 : 3;
    feed.dataset.slots = slots;
    feed.style.height = `${slots * SLOT - 8}px`;
    cards.forEach((c, k) => { c.dataset.slot = k; c.style.setProperty("--slot", k); if (k >= slots) c.dataset.out = "1"; });
  };
  let cards = [];
  const shown = (c) => cards.some((x) => x.dataset.key === c.uni + c.line);
  const nextCard = (dest) => {
    const pool = pools.get(dest) || [];
    for (let tries = 0; tries < pool.length; tries++) {
      const k = turn.get(dest) || 0;
      turn.set(dest, k + 1);
      const c = pool[k % pool.length];
      if (!shown(c) || pool.length <= slots) return c;
    }
    return null;
  };
  const make = (c) => {
    const li = document.createElement("li");
    li.className = "atop-o__card";
    li.dataset.key = c.uni + c.line;
    const pic = c.photo
      ? `<img class="atop-o__photo" src="${c.photo}" alt="" width="44" height="44">`
      : c.mono ? `<span class="atop-o__mono">${esc(c.mono)}</span>` : `<span class="atop-o__mark"><img src="${c.mark}" alt="" onerror="this.remove()"></span>`;
    li.innerHTML = `<span class="atop-o__pic">${pic}${FLAGS.has(c.flag) ? `<span class="atop-o__flag">${flagImg(c.flag, 16)}</span>` : ""}</span>
      <span class="atop-o__text"><b>${esc(c.uni)}</b><i>${esc(c.line)}</i></span>`;
    return li;
  };
  const push = (dest, instant) => {
    const c = nextCard(dest);
    if (!c) return;
    const li = make(c);
    if (!instant && !reduce.matches) li.dataset.enter = "1";
    feed.prepend(li);
    cards.unshift(li);
    li.getBoundingClientRect();
    delete li.dataset.enter;
    cards.forEach((x, k) => { x.dataset.slot = k; x.style.setProperty("--slot", k); if (k >= slots) x.dataset.out = "1"; });
    const gone = cards.splice(slots);
    gone.forEach((x) => setTimeout(() => x.remove(), instant ? 0 : 700));
  };

  // A new place fills the whole stack with its own offers in quick turn (so the cards always match
  // the place named over them); then one more comes in every so often while the map stays there.
  let place = null, tick = 0, held = false, burst = [];
  const EVERY = 1800, QUICK = 420;
  const loop = () => { clearInterval(tick); tick = held ? 0 : setInterval(() => push(place), EVERY); };
  const stop = () => { burst.forEach(clearTimeout); burst = []; clearInterval(tick); tick = 0; };
  const bar = (i, instant) => {
    const d = i >= 0 && steps[i].dest ? ctx.byId.get(steps[i].dest) : null;
    swap(placeEl, d ? `${flagStack(d.flags, 20)}<b>${d.name}</b>` : `${GLOBE}<b>Every destination</b>`, { instant, reduce });
    swap(countEl, d ? `${students(d)} students · ${d.unis} universities` : `${D.length} regions, ${ATLAS.countries} countries`, { instant, reduce, delay: 40 });
  };
  fit();
  addEventListener("resize", fit);
  return {
    steps,
    show(i, how) {
      place = i >= 0 ? steps[i].dest : null;
      bar(i, how === "init");
      stop();
      if (how === "init") { for (let k = 0; k < slots; k++) push(place, true); loop(); return; }
      for (let k = 0; k < slots; k++) burst.push(setTimeout(() => push(place), k * QUICK));
      burst.push(setTimeout(loop, slots * QUICK));
    },
    pause(on) { if (on === held) return; held = on; if (!burst.length || on) loop(); },
    destroy() { stop(); removeEventListener("resize", fit); },
  };
}

// ================================================================================================
// Headline: one sentence that changes with the map, its number rolling over.
// ================================================================================================
function headline(ctx) {
  const { el, D, ATLAS, MORE, reduce, pick } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <div class="atop-h__nav" role="group" aria-label="Destinations" style="--i:0">
      <span class="atop-h__knob" aria-hidden="true"><b></b></span>
      ${steps.map((s, k) => {
        const d = s.dest && ctx.byId.get(s.dest), name = stepName(D, s);
        return `<button type="button" class="atop-h__dot" data-k="${k}" aria-pressed="false" aria-label="${esc(name)}" title="${esc(name)}">${d ? flagStack(d.flags, 20, 2) : GLOBE}</button>`;
      }).join("")}
    </div>
    <h2 class="atop-h__lead" id="atlasf-title" style="--i:1"><span class="atop-h__num" aria-hidden="true"></span><span class="atop-h__unit atop-swapper"></span></h2>
    <p class="atop-h__place atop-swapper" style="--i:2"></p>
    <p class="atop-h__more atop-swapper" style="--i:3"></p>
    <div class="atop-h__logos atop-swapper" style="--i:4"></div>`;
  const nav = el.querySelector(".atop-h__nav"), knob = nav.querySelector(".atop-h__knob"), bar = knob.querySelector("b");
  const dots = [...nav.querySelectorAll(".atop-h__dot")];
  dots.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));
  const num = el.querySelector(".atop-h__num"), unit = el.querySelector(".atop-h__unit");
  const placeEl = el.querySelector(".atop-h__place"), more = el.querySelector(".atop-h__more"), logos = el.querySelector(".atop-h__logos");

  // The number: a reel of digits for each place, rolling to the next number.
  let reels = [];
  const setNum = (n, instant) => {
    const s = String(n);
    if (reels.length !== s.length) {
      num.innerHTML = [...s].map(() => `<span class="atop-h__digit"><span class="atop-h__reel">${"0123456789".split("").map((c) => `<i>${c}</i>`).join("")}</span></span>`).join("");
      reels = [...num.querySelectorAll(".atop-h__reel")];
      reels.forEach((r) => { r.style.transition = "none"; r.style.transform = "translateY(0)"; });
      num.getBoundingClientRect();
      reels.forEach((r) => (r.style.transition = ""));
      if (!instant && !reduce.matches) num.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease" });
    }
    num.setAttribute("data-n", s);
    reels.forEach((r, k) => {
      r.style.transitionDelay = instant ? "0ms" : `${k * 70}ms`;
      if (instant || reduce.matches) r.style.transition = "none";
      r.style.transform = `translateY(${-Number(s[k]) * 10}%)`;
      if (instant || reduce.matches) { r.getBoundingClientRect(); r.style.transition = ""; }
    });
    if (reduce.matches && !instant) num.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 240, easing: "ease" });
  };
  const chips = (tags, total) => {
    const shown = tags.slice(0, 4);
    const rest = total - shown.length;
    return shown.map((t) => `<span class="atop-chip">${logoImg(t, 20 * 70, 24, 92)}</span>`).join("")
      + (rest > 0 ? `<span class="atop-h__rest">and ${rest} more</span>` : "");
  };
  const WORLD_TAGS = D.map((d) => d.tags[0]);
  let anim = null;
  const moveKnob = (i, instant) => {
    const b = dots[Math.max(0, i)];
    knob.style.transition = instant || reduce.matches ? "none" : "";
    knob.style.transform = `translateX(${b.offsetLeft}px)`;
    if (instant || reduce.matches) { knob.getBoundingClientRect(); knob.style.transition = ""; }
    dots.forEach((x, k) => x.setAttribute("aria-pressed", String(k === Math.max(0, i))));
  };
  return {
    steps,
    show(i, how) {
      const instant = how === "init", d = i > 0 ? ctx.byId.get(steps[i].dest) : null;
      moveKnob(i, instant || how === "key");
      anim?.cancel(); anim = null; bar.style.transform = "scaleX(0)";
      ctx.root.dataset.place = d ? d.id : "";
      const o = { instant, reduce };
      if (d) {
        setNum(d.students, instant);
        num.dataset.star = d.sum ? "1" : "0";
        swap(unit, "students", o);
        swap(placeEl, `got offers in <em>${PLACE[d.id]}</em>`, { ...o, delay: 60 });
        const c = MORE[d.id].countries;
        swap(more, `from ${d.unis} universities${c > 1 ? ` in ${c} countries` : ""}, including`, { ...o, delay: 120 });
        swap(logos, chips(d.tags, d.unis), { ...o, delay: 180 });
      } else {
        setNum(ATLAS.universities, instant);
        num.dataset.star = "0";
        swap(unit, "universities", o);
        swap(placeEl, `in <em>${ATLAS.countries} countries</em>`, { ...o, delay: 60 });
        swap(more, "have made offers to our students, including", { ...o, delay: 120 });
        swap(logos, chips(WORLD_TAGS, ATLAS.universities), { ...o, delay: 180 });
      }
    },
    hold(ms) {
      anim?.cancel(); anim = null;
      if (ms < 0 || reduce.matches) { bar.style.transform = "scaleX(1)"; return; }
      anim = bar.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: ms, easing: "linear", fill: "forwards" });
    },
    pause(on) { if (anim && anim.playState !== "finished") on ? anim.pause() : anim.play(); },
    destroy() { anim?.cancel(); delete ctx.root.dataset.place; },
  };
}

// ================================================================================================
// Spotlight: one card per destination slides along with the map.
// ================================================================================================
function spotlight(ctx) {
  const { el, D, ATLAS, MORE, reduce, pick } = ctx;
  const steps = destSteps(D);
  const cardHTML = (s) => {
    const d = s.dest && ctx.byId.get(s.dest);
    if (!d) return `
      <article class="atop-s__card">
        <header class="atop-s__head">${GLOBE}<h3>All destinations</h3></header>
        <div class="atop-s__body">
          <div class="atop-s__stats">
            <p><b>${ATLAS.universities}</b><span>universities</span></p>
            <p><b>${ATLAS.countries}</b><span>countries</span></p>
          </div>
          <div class="atop-s__logos">${D.map((x) => `<span class="atop-chip">${logoImg(x.tags[0], 18 * 64, 22, 84)}</span>`).slice(0, 4).join("")}</div>
        </div>
      </article>`;
    const c = MORE[d.id].countries;
    return `
      <article class="atop-s__card">
        <header class="atop-s__head">${flagStack(d.flags, 24)}<h3>${d.name}</h3>${c > 1 ? `<span class="atop-s__note">${c} countries</span>` : ""}</header>
        <div class="atop-s__body">
          <div class="atop-s__stats">
            <p><b>${students(d)}</b><span>students got offers</span></p>
            <p><b>${d.unis}</b><span>universities</span></p>
          </div>
          <div class="atop-s__logos">${d.tags.slice(0, 4).map((t) => `<span class="atop-chip">${logoImg(t, 18 * 64, 22, 84)}</span>`).join("")}</div>
        </div>
      </article>`;
  };
  el.innerHTML = `
    <div class="atop-s__top" style="--i:0">
      <h2 class="atop__title" id="atlasf-title">Where our students got offers</h2>
      <div class="atop-arrows">
        <button type="button" class="atop-arrow" data-dir="-1" aria-label="Previous destination">${ARROW_L}</button>
        <button type="button" class="atop-arrow" data-dir="1" aria-label="Next destination">${ARROW_R}</button>
      </div>
    </div>
    <div class="atop-view" style="--i:1" aria-roledescription="carousel" aria-label="Destinations">
      <div class="atop-track">${steps.map(cardHTML).join("")}${cardHTML(steps[0]).replace("<article", '<article aria-hidden="true"')}</div>
    </div>
    <div class="atop-segs" style="--i:2"></div>`;
  const car = carousel(el.querySelector(".atop-view"), steps.length, reduce);
  const bars = progress(el.querySelector(".atop-segs"), steps.map((s) => stepName(D, s)), pick, reduce);
  let at = 0;
  el.querySelectorAll(".atop-arrow").forEach((b) => b.addEventListener("click", (e) => pick((at + Number(b.dataset.dir) + steps.length) % steps.length, e)));
  return {
    steps,
    show(i, how) { at = i; car.to(i, how); bars.set(i); },
    hold: (ms) => bars.hold(ms),
    pause: (on) => bars.pause(on),
  };
}

// ================================================================================================
// Bento: universities and countries as two tiles, beside students by destination as bars.
// ================================================================================================
function bento(ctx) {
  const { el, D, ATLAS, reduce, pick } = ctx;
  const steps = destSteps(D);
  const max = Math.max(...D.map((d) => d.students));
  const MARKS = ["stanford", "cambridge-judge", "eth-zurich", "max-planck", "nus"];
  const FLAGS = ["us", "gb", "de", "nl", "au"];
  el.innerHTML = `
    <h2 class="atop__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <div class="atop-b" style="--i:1">
      <section class="atop-b__tile atop-b__bars" aria-labelledby="atop-b-label">
        <h3 class="atop-b__label" id="atop-b-label">Students by destination</h3>
        <ul>${D.map((d, k) => `
          <li><button type="button" class="atop-b__row" data-k="${k + 1}" aria-pressed="false">
            <span class="atop-b__name">${d.name}</span>
            <span class="atop-b__track"><span class="atop-b__fill" style="--v:${(d.students / max).toFixed(3)}"><i class="k"></i><i class="g"></i><i class="r"></i></span></span>
            <span class="atop-b__n">${students(d)}</span>
          </button></li>`).join("")}
        </ul>
      </section>
      <section class="atop-b__tile atop-b__stat">
        <p><b data-count="${ATLAS.universities}">${ATLAS.universities}</b><span>universities</span></p>
        <span class="atop-b__marks">${MARKS.map((m) => `<span><img src="${markSrc(m)}" alt=""></span>`).join("")}<span class="atop-b__more">+${ATLAS.universities - MARKS.length}</span></span>
      </section>
      <section class="atop-b__tile atop-b__stat">
        <p><b data-count="${ATLAS.countries}">${ATLAS.countries}</b><span>countries</span></p>
        <span class="atop-b__marks atop-b__marks--flags">${FLAGS.map((f) => `<span>${flagImg(f, 28)}</span>`).join("")}<span class="atop-b__more">+${ATLAS.countries - FLAGS.length}</span></span>
      </section>
    </div>`;
  countAll(el, reduce, 320);
  const rows = [...el.querySelectorAll(".atop-b__row")];
  rows.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));
  // The bars grow in once, one after another.
  if (!reduce.matches) el.querySelectorAll(".atop-b__fill").forEach((f, k) =>
    f.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 1000, delay: 300 + k * 60, easing: EASE, fill: "backwards" }));
  const wrap = el.querySelector(".atop-b");
  return {
    steps,
    show(i) {
      wrap.dataset.place = i > 0 ? "1" : "0";
      rows.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.k) === i)));
    },
  };
}

// ================================================================================================
// Logos: the two numbers, then two rows of university logos gliding past; a card on the map says
// where it is.
// ================================================================================================
function logos(ctx) {
  const { el, box, D, ATLAS, reduce } = ctx;
  const steps = destSteps(D);
  // Two rows, each mixing three destinations (one from each in turn).
  const mix = (ids) => {
    const lists = ids.map((id) => ctx.byId.get(id).tags.map((t) => ({ ...t, dest: id })));
    const out = [];
    for (let k = 0; lists.some((l) => k < l.length); k++) lists.forEach((l) => { if (k < l.length) out.push(l[k]); });
    return out;
  };
  const rowsData = [mix(["USA", "Germany", "Asia and Oceania"]), mix(["UK", "Rest of Europe", "Americas"])];
  const chip = (t, copy) => `<li class="atop-l__chip" data-dest="${esc(t.dest)}"${copy ? ' aria-hidden="true"' : ""}>${logoImg(t, 24 * 84, 32, 112)}</li>`;
  el.innerHTML = `
    <h2 class="atop__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <div class="atop-l__nums" style="--i:1">
      <p><b data-count="${ATLAS.universities}">${ATLAS.universities}</b><span>universities made our students offers</span></p>
      <p><b data-count="${ATLAS.countries}">${ATLAS.countries}</b><span>countries, from the United States to New Zealand</span></p>
    </div>
    <div class="atop-l__wall" style="--i:2" aria-label="Some of the universities">
      ${rowsData.map((r, k) => `<div class="atop-l__lane"><ul class="atop-l__row" data-k="${k}">${r.map((t) => chip(t)).join("")}${r.map((t) => chip(t, true)).join("")}</ul></div>`).join("")}
    </div>`;
  countAll(el, reduce);
  // Every row moves at the same speed, whatever its length.
  const rows = [...el.querySelectorAll(".atop-l__row")];
  const speed = () => rows.forEach((r) => r.style.setProperty("--dur", `${Math.max(20, r.scrollWidth / 2 / 32).toFixed(1)}s`));
  speed();
  el.querySelectorAll("img").forEach((im) => { if (!im.complete) im.addEventListener("load", speed, { once: true }); });

  // The card on the map: where it is, and its numbers.
  box.insertAdjacentHTML("beforeend", `<div class="atop-cap" data-on="0" aria-hidden="true"><span class="atop-cap__in atop-swapper"></span></div>`);
  const cap = box.querySelector(".atop-cap"), capIn = cap.querySelector(".atop-cap__in");
  return {
    steps,
    show(i, how) {
      const id = i > 0 ? steps[i].dest : null, d = id && ctx.byId.get(id);
      cap.dataset.on = d ? "1" : "0";
      if (d) swap(capIn, `${flagStack(d.flags, 20)}<b>${d.name}</b><span>${students(d)} students · ${d.unis} universities</span>`, { instant: how === "init" || cap.dataset.was !== "1", reduce });
      cap.dataset.was = d ? "1" : "0";
    },
    pause(on) { el.classList.toggle("is-paused", on); },
    destroy() { cap.remove(); },
  };
}

// ================================================================================================
// Map first: the map on top; under it one student at a time, and the map flies to where they got in.
// ================================================================================================
function mapfirst(ctx) {
  const { el, box, D, ATLAS, reduce, pick } = ctx;
  const ORDER = ["hiranmai", "ritvik", "raunak", "ankita", "aadrit", "aishwarya"];
  const OTHERS = { nyu: "New York University", "tu-delft": "TU Delft" };
  const S = ORDER.map((p) => ADMITS.find((x) => x.photo === p)).filter(Boolean);
  const steps = S.map((x) => ({ dest: destOf(x.country), x }));
  const cardHTML = (x, copy) => {
    const also = (x.others || []).map((o) => OTHERS[o]).filter(Boolean);
    const at = x.course.startsWith("Master") || x.course === "PhD" || x.course === "MBA" ? `${x.course} at ${x.uni}` : `${x.course}, ${x.uni}`;
    return `
      <article class="atop-m__card"${copy ? ' aria-hidden="true"' : ""}>
        <span class="atop-m__pic"><img class="atop-m__photo" src="${photoSrc(x)}" alt="" width="52" height="52"><span class="atop-m__crest"><img src="${markSrc(x.logo)}" alt=""></span></span>
        <span class="atop-m__text"><b>${esc(who(x))}</b><i>${esc(at)}</i>${also.length ? `<em>Also got into ${esc(also.join(" and "))}</em>` : ""}</span>
        <img class="atop-m__logo" src="${logoSrc(x.logo)}" alt="${esc(x.uni)}">
      </article>`;
  };
  el.innerHTML = `
    <div class="atop-m__top" style="--i:0">
      <h3 class="atop-m__label">Students who got in</h3>
      <div class="atop-arrows">
        <button type="button" class="atop-arrow" data-dir="-1" aria-label="Previous student">${ARROW_L}</button>
        <button type="button" class="atop-arrow" data-dir="1" aria-label="Next student">${ARROW_R}</button>
      </div>
    </div>
    <div class="atop-view" style="--i:1" aria-roledescription="carousel" aria-label="Students who got in">
      <div class="atop-track">${S.map((x) => cardHTML(x)).join("")}${cardHTML(S[0], true)}</div>
    </div>
    <div class="atop-segs" style="--i:2"></div>`;
  box.insertAdjacentHTML("beforeend", `
    <div class="atop-m__over">
      <h2 class="atop-m__title" id="atlasf-title">Where our students got offers</h2>
      <p class="atop-m__sum">${flagStack(["us", "gb", "de"], 18)}<span><b>${ATLAS.countries}</b> countries</span><i></i><span><b>${ATLAS.universities}</b> universities</span></p>
    </div>`);
  const over = box.querySelector(".atop-m__over");
  const car = carousel(el.querySelector(".atop-view"), steps.length, reduce);
  const bars = progress(el.querySelector(".atop-segs"), S.map((x) => `${who(x)}, ${x.uni}`), pick, reduce);
  let at = 0;
  el.querySelectorAll(".atop-arrow").forEach((b) => b.addEventListener("click", (e) => pick((Math.max(0, at) + Number(b.dataset.dir) + steps.length) % steps.length, e)));
  return {
    steps,
    start: -1,          // the world first, then the first student
    mapFirst: true,
    show(i, how) {
      at = Math.max(0, i);
      car.to(at, how === "init" || i < 0 ? "init" : how);
      bars.set(i < 0 ? -1 : i);
    },
    hold: (ms) => bars.hold(ms),
    pause: (on) => bars.pause(on),
    destroy() { over.remove(); },
  };
}

// ================================================================================================
// List: the first Atlas's numbers and top destinations, as before (for comparing).
// ================================================================================================
function list(ctx) {
  const { el, D, ATLAS, reduce, pick } = ctx;
  const steps = destSteps(D);
  el.innerHTML = `
    <h2 class="atlas__title" id="atlasf-title" style="--i:0">Where our students got offers</h2>
    <p class="atlas__num" style="--i:1"><b data-count="${ATLAS.countries}">${ATLAS.countries}</b><span><em>countries</em><i><span data-count="${ATLAS.universities}">${ATLAS.universities}</span> universities</i></span></p>
    <hr class="atlas__rule" style="--i:2">
    <h3 class="atlas__label" style="--i:3">Top destinations</h3>
    <ul class="atlas__list atlasf__list"></ul>`;
  countAll(el, reduce);
  const ul = el.querySelector("ul");
  ul.innerHTML = D.map((d, i) => `
    <li style="--i:${i + 4}">
      <button type="button" class="atlas__row" data-k="${i + 1}" aria-pressed="false">
        <span class="atlas__flags">${d.flags.map((f) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="28" height="28">`).join("")}</span>
        <span class="atlas__name">${d.name}<i>${d.unis} universities</i></span>
        <span class="atlas__count"><b${d.sum ? ` data-sum title="Added up across its countries"` : ""}>${d.students}</b><i>students</i></span>
        <svg class="atlas__arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5"/></svg>
      </button>
    </li>`).join("") + `<li class="atlasf__hl" aria-hidden="true"></li>`;
  const rows = [...ul.querySelectorAll(".atlas__row")];
  rows.forEach((b) => b.addEventListener("click", (e) => pick(Number(b.dataset.k), e)));
  // The picked row's grey glides from row to row with the map; on the world view it fades away.
  const hl = ul.querySelector(".atlasf__hl");
  let hlOn = false, now = 0;
  const moveHl = (i, instant) => {
    const li = i > 0 ? rows[i - 1].parentElement : null;
    if (!li) { hl.dataset.on = "0"; hlOn = false; return; }
    const jump = instant || !hlOn || reduce.matches;
    hl.style.transition = jump ? "opacity 200ms ease" : "";
    hl.style.width = `${li.offsetWidth}px`; hl.style.height = `${li.offsetHeight}px`;
    hl.style.transform = `translate(${li.offsetLeft}px, ${li.offsetTop}px)`;
    hl.dataset.on = "1"; hlOn = true;
  };
  const ro = new ResizeObserver(() => { if (now > 0) moveHl(now, true); });
  ro.observe(ul);
  return {
    steps,
    show(i, how) {
      now = i;
      rows.forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.k) === i)));
      moveHl(i, how === "key" || how === "init");
    },
    destroy() { ro.disconnect(); },
  };
}

export const TOPS = { offers, headline, spotlight, bento, logos, mapfirst, list };
