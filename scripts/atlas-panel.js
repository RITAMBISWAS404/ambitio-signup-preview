// The Atlas panel: the computer signup's right half (prototype settings: Right panel, Atlas).
// The design team's Atlas section ("Where our students got offers"), stacked: the numbers and the
// top destinations on top, the map under them. It walks through the destinations on its own;
// hovering the panel holds it, and a click picks one (it stays until the pointer leaves).
//
// The map: the world outline (Natural Earth, scripts/world-outline.js) on a canvas, white land on
// a soft grey sea, as the Atlas draws it. The world view shows a route from India to every country
// with an offer. A destination shows a red dot on every city with an offer, the route from India,
// and its universities' logos on small white tags, placed one by one so none overlap (the Atlas's
// own rules: above the dot first, then below, then to a side).
//
// States to try: ?atlas=nomap shows the panel when the map cannot draw (the list still works).
import { OUTLINE } from "./world-outline.js?v=193";
import { ATLAS, CITIES, ROUTES } from "./atlas-data.js?v=193";

const root = document.querySelector("[data-atlas]");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// ---------- geo (Web Mercator map units, as in map-outline.js) ----------
const geoY = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const toMap = ([lon, lat]) => [(lon + 180) / 360, geoY(lat) - OUTLINE.y0];

const decodeLand = () => {
  const bytes = Uint8Array.from(atob(OUTLINE.data), (c) => c.charCodeAt(0));
  const Q = OUTLINE.q;
  let p = 0;
  const read = () => {
    let n = 0, s = 0, b;
    do { b = bytes[p++]; n |= (b & 0x7f) << s; s += 7; } while (b & 0x80);
    return (n >>> 1) ^ -(n & 1);
  };
  const path = new Path2D();
  OUTLINE.countries.forEach((c) => c.r.forEach((len) => {
    let x = 0, y = 0;
    for (let i = 0; i < len; i++) {
      x += read(); y += read();
      if (i) path.lineTo(x / Q, y / Q); else path.moveTo(x / Q, y / Q);
    }
    path.closePath();
  }));
  return path;
};

// The shortest way round the globe between two points, in map units (as the Atlas draws routes).
const vec = ([lon, lat]) => {
  const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180;
  return [Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a), Math.sin(b)];
};
const arc = (from, to, n = 72) => {
  const a = vec(from), b = vec(to);
  const om = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  const pts = [];
  let last = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = Math.sin(om) || 1, u = Math.sin((1 - t) * om) / s, v = Math.sin(t * om) / s;
    const x = u * a[0] + v * b[0], y = u * a[1] + v * b[1], z = u * a[2] + v * b[2];
    let lon = (Math.atan2(y, x) * 180) / Math.PI;
    const lat = (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI;
    if (last !== null) while (lon - last > 180) lon -= 360;
    if (last !== null) while (last - lon > 180) lon += 360;
    last = lon;
    pts.push(toMap([lon, lat]));
  }
  return pts;
};

// Smooth zoom between two views [cx, cy, width] (van Wijk & Nuij; the Atlas flies with rho 1.42).
const flight = (p0, p1, rho = 1.42) => {
  const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1;
  const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy, rho2 = rho * rho;
  if (d2 < 1e-12) {
    const S = Math.log(w1 / w0) / rho;
    return { S, at: (t) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)] };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + rho2 * rho2 * d2) / (2 * w0 * rho2 * d1);
  const b1 = (w1 * w1 - w0 * w0 - rho2 * rho2 * d2) / (2 * w1 * rho2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / rho;
  return {
    S,
    at: (t) => {
      const s = t * S, u = (w0 / (rho2 * d1)) * (Math.cosh(r0) * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * Math.cosh(r0)) / Math.cosh(rho * s + r0)];
    },
  };
};

// Flights ease in and come fully to rest (flat at both ends), so the map is still as the tags
// come in. Fades use a plain ease-out.
const glide = (t) => t * t * t * (t * (6 * t - 15) + 10);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// The Atlas's "ambitio" map colours.
const SEA = "#f1f1f1", LAND = "#ffffff", EDGE = "rgba(158, 158, 158, 0.7)";
const RED = "#b1060f";
const WORLD = [[-180, -48], [180, 76]];
const HOLD = 5600;          // ms a destination stays once its tags are in
const WORLD_HOLD = 2800;    // ms the world view stays before the first flight
const FADE = 420;           // ms for the routes to give way to the city dots (and back)

if (root) {
  const list = root.querySelector("[data-atlas-list]");
  const box = root.querySelector(".atlas__map");
  const canvas = box.querySelector("canvas");
  const home = box.querySelector(".atlas__home");
  const tagLayer = box.querySelector(".atlas__tags");
  const D = ATLAS.dests;
  const byId = new Map(D.map((d) => [d.id, d]));
  const HOME = ATLAS.home.at;

  // ---------- The numbers and the list ----------
  const setNum = (sel, n) => { const el = root.querySelector(sel); if (el) el.textContent = n; return el; };
  const countries = setNum("[data-atlas-countries]", ATLAS.countries);
  const unis = setNum("[data-atlas-unis]", ATLAS.universities);
  const ARROW = `<svg class="atlas__arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5"/></svg>`;
  list.innerHTML = D.map((d, i) => `
    <li style="--i:${i + 4}">
      <button type="button" class="atlas__row" data-dest="${d.id}" aria-pressed="false">
        <span class="atlas__flags">${d.flags.map((f) => `<img src="assets/atlas/flags/${f}.svg" alt="" width="28" height="28">`).join("")}</span>
        <span class="atlas__name">${d.name}<i>${d.unis} universities</i></span>
        <span class="atlas__count"><b${d.sum ? ` data-sum title="Added up across its countries"` : ""}>${d.students}</b><i>students</i></span>
        ${ARROW}
      </button>
    </li>`).join("");
  const rows = [...list.querySelectorAll(".atlas__row")];

  // The two totals count up once, as the panel comes in. Each keeps its final width from the start,
  // so nothing beside it moves.
  const countUp = (el, to, delay) => {
    if (!el || reduce.matches) return;
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    el.textContent = "0";
    const t0 = performance.now() + delay, ms = 1100;
    const step = (now) => {
      const t = clamp01((now - t0) / ms);
      el.textContent = t >= 1 ? to : Math.round(to * expoOut(t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { countUp(countries, ATLAS.countries, 260); countUp(unis, ATLAS.universities, 320); });

  // ---------- The map ----------
  const ctx = new URLSearchParams(location.search).get("atlas") === "nomap" ? null : canvas.getContext("2d");
  if (!ctx) {
    // Error: no map. The numbers and the list stay; the map's room says so quietly.
    root.classList.add("is-nomap");
    box.insertAdjacentHTML("beforeend", `<p class="atlas__nomap">The map could not load here. The numbers above are still right.</p>`);
  }
  const land = ctx ? decodeLand() : null;
  const routes = ROUTES.map(([lon, lat, n]) => ({ pts: arc(HOME, [lon, lat]), end: toMap([lon, lat]), op: 0.3 + 0.6 * (n / 59) }));
  const cityPts = CITIES.map(toMap);
  const homePt = toMap(HOME);

  let W = 0, H = 0, dpr = 1;
  let view = null, fly = null, cur = null;
  let wFrom = 1, wTo = 1, wAt = 0;              // 1: the world look (routes), 0: a destination (dots)
  let legs = [];                                // routes from India to the destination, drawn as it flies
  let raf = 0, tagToken = 0;

  const pad = () => (cur
    ? [Math.min(84, H * 0.26), 36, 28, 36]      // room above the dots for the tags
    : [24, 12, 16, 12]);
  // A destination never comes closer than about 26 degrees across, so a small one (three cities
  // in Canada) still shows its coast and borders around it.
  const MIN_W = 0.072;
  const fit = ([[w, s], [e, n]], [pt, pr, pb, pl]) => {
    const [x0, y1] = toMap([w, s]), [x1, y0] = toMap([e, n]);
    const aw = Math.max(40, W - pl - pr), ah = Math.max(40, H - pt - pb);
    const k = Math.min(aw / (x1 - x0), ah / (y1 - y0), aw / MIN_W);
    return [(x0 + x1) / 2 + (pr - pl) / 2 / k, (y0 + y1) / 2 + (pb - pt) / 2 / k, W / k];
  };
  const target = () => fit(cur ? byId.get(cur).bounds : WORLD, pad());

  const worldness = (now) => wFrom + (wTo - wFrom) * easeOut(clamp01((now - wAt) / FADE));

  const draw = (now) => {
    if (!ctx || !W || !view) return false;
    let moving = false;
    if (fly) {
      const t = clamp01((now - fly.t0) / fly.dur);
      view = fly.f.at(glide(t));
      moving = true;
      if (t >= 1) { fly = null; view = target(); landed(); }
    }
    const k = W / view[2], ox = W / 2 - view[0] * k, oy = H / 2 - view[1] * k;
    const P = ([x, y]) => [ox + x * k, oy + y * k];

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = SEA;
    ctx.fillRect(0, 0, W, H);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
    ctx.fillStyle = LAND;
    ctx.fill(land);
    ctx.lineWidth = 0.5 / k;
    ctx.strokeStyle = EDGE;
    ctx.stroke(land);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    // The world look: a route to every country, stronger where more students went.
    const wk = worldness(now);
    if (wk < 1 && wk > 0) moving = true;
    if (wk > 0.01) {
      ctx.strokeStyle = RED; ctx.lineWidth = 1.2;
      routes.forEach((r) => {
        ctx.globalAlpha = r.op * wk;
        ctx.beginPath();
        r.pts.forEach((p, i) => { const [x, y] = P(p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.stroke();
      });
      ctx.globalAlpha = wk;
      ctx.beginPath();
      routes.forEach((r) => { const [x, y] = P(r.end); ctx.moveTo(x + 3.4, y); ctx.arc(x, y, 3.4, 0, 6.2832); });
      ctx.fillStyle = RED; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4;
      ctx.fill(); ctx.stroke();
    }

    // A destination: the route from India draws itself as the map flies; the one before fades.
    legs = legs.filter((g) => !g.goneAt || now - g.goneAt < 320);
    legs.forEach((g) => {
      const grow = clamp01((now - g.t0) / g.dur), out = g.goneAt ? 1 - clamp01((now - g.goneAt) / 320) : 1;
      if (grow < 1 || g.goneAt) moving = true;
      const n = Math.max(1, Math.round(easeOut(grow) * (g.pts.length - 1)));
      ctx.globalAlpha = 0.85 * out;
      ctx.strokeStyle = RED; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) { const [x, y] = P(g.pts[i]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    });

    // Every city with an offer: a small red dot.
    if (wk < 0.99) {
      ctx.globalAlpha = 1 - wk;
      ctx.fillStyle = RED;
      ctx.beginPath();
      cityPts.forEach((p) => { const [x, y] = P(p); if (x > -4 && x < W + 4 && y > -4 && y < H + 4) { ctx.moveTo(x + 2.5, y); ctx.arc(x, y, 2.5, 0, 6.2832); } });
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // India: the ring and its name, kept on the map's own layer (DOM, so the text stays sharp).
    const [hx, hy] = P(homePt);
    const inView = hx > 8 && hx < W - 60 && hy > 24 && hy < H - 12;
    home.style.transform = `translate(${hx.toFixed(1)}px, ${hy.toFixed(1)}px)`;
    if (home.dataset.vis !== (inView ? "1" : "0")) home.dataset.vis = inView ? "1" : "0";
    return moving;
  };

  const tick = (now) => { raf = 0; if (draw(now)) raf = requestAnimationFrame(tick); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  // ---------- Logo tags (the Atlas's sizes and spots) ----------
  const logos = new Map();
  const loadLogo = (slug) => {
    if (!logos.has(slug)) logos.set(slug, new Promise((res) => {
      const im = new Image();
      const done = (ok) => res(ok ? im : null);
      im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => done(true));
      im.onerror = () => done(false);
      setTimeout(() => done(im.complete && im.naturalWidth > 0), 4000);
      im.src = `assets/atlas/logos/${slug}.png`;
    }));
    return logos.get(slug);
  };
  const even = (v) => Math.round(v / 2) * 2;
  const sizeOf = (narrow, ar, maxW) => {
    const U = narrow ? 0.85 : 1;
    let lh = (ar >= 2.2 ? 24 : ar >= 1.4 ? 30 : 34) * U, lw = lh * ar;
    if (lw > 132 * U) { lw = 132 * U; lh = lw / ar; }
    if (maxW && lw > maxW) { lw = maxW; lh = lw / ar; }
    lw = Math.max(lw, 24 * U);
    return { lw: Math.round(lw), lh: Math.round(lh), w: even(lw + 24), h: even(lh + 16) };
  };
  const spots = (x, y, w, h, g) => {
    const q = Math.max(10, w / 2 - 16);
    return [["b", x - w / 2, y - g - h], ["t", x - w / 2, y + g], ["l", x + g, y - h / 2], ["r", x - g - w, y - h / 2],
      ["b", x - w / 2 - q, y - g - h], ["b", x - w / 2 + q, y - g - h], ["t", x - w / 2 - q, y + g], ["t", x - w / 2 + q, y + g]]
      .map(([d, l, t]) => ({ d, l, t, r: l + w, b: t + h, cx: x - l }));
  };
  const hideTags = () => { tagToken++; tagLayer.dataset.on = "0"; };
  const placeTags = async (animate) => {
    const my = ++tagToken, d = byId.get(cur);
    if (!d || !ctx) return;
    const items = await Promise.all(d.tags.map(async (t) => ({ t, im: await loadLogo(t.logo) })));
    if (my !== tagToken || fly || !W) return;
    const k = W / view[2], ox = W / 2 - view[0] * k, oy = H / 2 - view[1] * k;
    const P = (ll) => { const [x, y] = toMap(ll); return [ox + x * k, oy + y * k]; };
    const clear = { l: 12, t: 30, r: W - 20, b: H - 14 };
    const narrow = W < 520, max = W < 420 ? 4 : W < 560 ? 6 : 9;
    const cands = items.filter((it) => it.im).map((it) => { const [x, y] = P(it.t.at); return { ...it, x, y }; })
      .filter((c) => c.x >= clear.l + 4 && c.x <= clear.r - 4 && c.y >= clear.t + 4 && c.y <= clear.b - 4);
    const placed = [];
    for (const c of cands) {
      if (placed.length >= max) break;
      const g = sizeOf(narrow, c.t.ar, c.im.naturalWidth / 2);
      for (const strict of [true, false]) {
        const s = spots(c.x, c.y, g.w, g.h, 7).find((s) => s.l >= 16 && s.r <= clear.r && s.t >= clear.t && s.b <= Math.min(clear.b, H - 16)
          && !placed.some((p) => s.l < p.r + 6 && s.r > p.l - 6 && s.t < p.b + 6 && s.b > p.t - 6)
          && !(strict && cands.some((o) => o !== c && o.x > s.l - 5 && o.x < s.r + 5 && o.y > s.t - 5 && o.y < s.b + 5)));
        if (s) { placed.push({ ...s, g, c }); break; }
      }
    }
    tagLayer.textContent = "";
    placed.forEach((p, i) => {
      const el = document.createElement("div");
      el.className = "atlas__tag";
      el.dataset.dir = p.d;
      el.style.cssText = `width:${p.g.w}px;height:${p.g.h}px;transform:translate(${p.l.toFixed(1)}px,${p.t.toFixed(1)}px);--cx:${p.cx.toFixed(1)}px;--d:${animate ? i * 40 : 0}ms`;
      const im = document.createElement("img");
      im.src = p.c.im.src; im.alt = ""; im.width = p.g.lw; im.height = p.g.lh;
      el.append(im);
      tagLayer.append(el);
    });
    tagLayer.dataset.on = "1";
  };

  // ---------- Moving between destinations ----------
  let timer = 0, waiting = false;
  const paused = { hover: false, hidden: document.hidden, off: false, pick: false };
  const isPaused = () => paused.hover || paused.hidden || paused.off || paused.pick;
  const schedule = (ms) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (isPaused()) { waiting = true; return; }
      const i = cur ? D.findIndex((d) => d.id === cur) : -1;
      go(i + 1 < D.length ? D[i + 1].id : null, "auto");
    }, ms);
  };
  const resume = () => { if (waiting && !isPaused()) { waiting = false; schedule(1400); } };

  function landed() {
    if (cur) placeTags(!reduce.matches);
    if (!paused.pick) schedule(cur ? HOLD : WORLD_HOLD);
  }

  const go = (id, how) => {
    if (id === cur) return;
    cur = id;
    rows.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dest === id)));
    hideTags();
    clearTimeout(timer); waiting = false;
    if (!ctx || !W) { schedule(cur ? HOLD : WORLD_HOLD); return; }
    const now = performance.now(), had = !!view;
    wFrom = worldness(now); wTo = id ? 0 : 1; wAt = now;
    legs.forEach((g) => { if (!g.goneAt) g.goneAt = now; });
    const to = target();
    const still = reduce.matches || how === "key" || !view;
    if (still) {
      view = to; fly = null; wFrom = wTo;
      if (id) legs.push({ pts: arc(HOME, byId.get(id).end), t0: now - 1e4, dur: 1 });
      if (reduce.matches && had && how !== "key") canvas.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 280, easing: "ease-out" });
      kick(); landed();
      return;
    }
    const f = flight(view, to);
    fly = { f, t0: now, dur: Math.min(2400, Math.max(1100, Math.abs(f.S) * 640)) };
    if (id) legs.push({ pts: arc(HOME, byId.get(id).end), t0: now + fly.dur * 0.15, dur: fly.dur * 0.8 });
    kick();
  };

  rows.forEach((b) => b.addEventListener("click", (e) => {
    paused.pick = true;
    go(b.dataset.dest, e.detail === 0 ? "key" : "pick");
  }));
  // Hovering holds the walk; a pick holds it until the pointer leaves, then the next one waits a
  // full turn.
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { paused.hover = true; } });
  root.addEventListener("pointerleave", () => {
    paused.hover = false;
    if (paused.pick) { paused.pick = false; schedule(HOLD); }
    resume();
  });
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget) && paused.pick && !paused.hover) { paused.pick = false; schedule(HOLD); } });
  document.addEventListener("visibilitychange", () => { paused.hidden = document.hidden; resume(); });

  // ---------- Size ----------
  const layout = () => {
    const r = box.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    paused.off = !W || !H;
    if (!ctx || !W || !H) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // A flight keeps going (it is in map units); a still map takes its view again at the new size.
    if (!fly) view = target();
    draw(performance.now());
    if (cur && !fly) placeTags(false);
    resume();
  };
  new ResizeObserver(layout).observe(box);
  layout();
  schedule(WORLD_HOLD + 600);
}
