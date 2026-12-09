// University stories: the right panel shows the campus of the university a student went to,
// washed in that university's colour, with their testimonial card sliding in front. Every few
// seconds the card slides on and the campus behind it crossfades to the next student's.
//
// Content: testimonials, names, photos and logos are the live website testimonials (Figma
// "Website" page, cards marked "confirm before use"). Only students whose card names a single
// university are included, so the background is never a guess.
// Campus photos are PLACEHOLDERS from Wikimedia Commons (credits in assets/stories/CREDITS.md)
// until final photography is supplied: swap `photo`, `focus` and `credit` per story.

const STORIES = [
  {
    name: "Ritvik Foujdar",
    uni: "University of Cambridge",
    quote: "For an admit as competitive as Cambridge MBA, the margin for error is extremely small. Ambitio helped me position my profile with clear strategy, strong narrative, and sharp execution. Every decision felt deliberate, data backed, and aligned with the school’s expectations.",
    avatar: "assets/stories/ritvik.jpg",
    logo: "assets/stories/logo-cambridge-judge.png",
    logoAlt: "University of Cambridge Judge Business School",
    photo: "assets/stories/cambridge.jpg",
    focus: "50% 45%",
    tint: "#a3c1ad",   // Cambridge blue
    credit: "Placeholder photo: Sandra Humphrey, CC BY-SA 2.0",
  },
  {
    name: "Ankita Sarda",
    uni: "Max Planck Institute for Terrestrial Microbiology",
    quote: "Applying for a PhD felt overwhelming after a previous unsuccessful attempt. Ambitio supported me with supervisor shortlisting, proposal refinement, and strategic outreach, turning a complex research application into a structured process. That clarity and depth of guidance helped me secure my PhD admit.",
    avatar: "assets/stories/ankita.jpg",
    logo: "assets/stories/logo-max-planck.png",
    logoAlt: "Max Planck Institute for Terrestrial Microbiology",
    photo: "assets/stories/max-planck.jpg",
    focus: "88% 30%",
    tint: "#006c66",   // Max Planck green
    credit: "Placeholder photo: Aram M, public domain",
  },
  {
    name: "Aishwarya",
    uni: "University of Essex",
    quote: "PhD applications are rigorous and technical, and I wasn’t sure how to approach them alone. Ambitio helped me identify my scholarship potential and guided me through supervisor outreach and proposal strategy, leading to my PhD admit.",
    avatar: "assets/stories/aishwarya.jpg",
    logo: "assets/stories/logo-essex.png",
    logoAlt: "University of Essex",
    photo: "assets/stories/essex.jpg",
    focus: "55% 50%",
    tint: "#7f8f6a",   // taken from the campus photo; confirm the Essex brand colour
    credit: "Placeholder photo: John Ben Hall, CC BY-SA 4.0",
  },
];

const DURATION = 7000; // ms per story
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

const el = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

document.querySelectorAll("[data-stories]").forEach((root) => {
  const scenes = root.querySelector(".stories__scenes");
  const rail = root.querySelector(".stories__rail");
  const dots = root.querySelector(".stories__dots");
  const credit = root.querySelector(".stories__credit");
  const toggle = root.querySelector(".stories__toggle");
  const n = STORIES.length;

  // Campus scenes, one per story.
  const sceneEls = STORIES.map((s, i) => {
    const wrap = el("div", "stories__scene");
    const img = el("img", "", { src: s.photo, alt: "", decoding: "async" });
    img.style.objectPosition = s.focus;
    if (i > 0) img.fetchPriority = "low"; // load every campus up front so a crossfade never lands on a blank frame
    wrap.append(img);
    scenes.append(wrap);
    // Only fade a campus in once it is decoded: animating an image mid-decode can leave Chromium
    // painting an empty tile.
    const ready = () => wrap.classList.add("is-decoded");
    img.decode().catch(() => {}).then(ready);
    setTimeout(ready, 2500);
    return wrap;
  });

  // Cards. With fewer than five stories the list is repeated, so a card that wraps around
  // always travels off-screen instead of flying across the visible rail.
  const slots = [];
  while (slots.length < Math.max(5, n)) slots.push(...STORIES.map((s, i) => i));
  const m = slots.length;
  const cards = slots.map((si, k) => {
    const s = STORIES[si];
    const card = el("figure", "story-card", { role: "group", "aria-roledescription": "slide", "aria-label": `${si + 1} of ${n}` });
    const quote = el("blockquote", "story-card__quote");
    quote.textContent = `“${s.quote}”`;
    const author = el("figcaption", "story-card__author");
    const avatar = el("img", "story-card__avatar", { src: s.avatar, alt: "", width: "40", height: "40" });
    const who = el("span", "story-card__who");
    const name = el("span", "story-card__name"); name.textContent = s.name;
    const uni = el("span", "story-card__uni"); uni.textContent = s.uni;
    who.append(name, uni);
    const logo = el("img", "story-card__logo", { src: s.logo, alt: s.logoAlt });
    author.append(avatar, who, logo);
    card.append(quote, author);
    card.style.setProperty("--card-tint", s.tint);
    card.addEventListener("click", () => { const o = offsetOf(k); if (o) go(cur + o, true); });
    rail.append(card);
    return card;
  });

  // Dots: one per story, each a real button. The current one fills over the story's duration.
  const dotEls = STORIES.map((s, i) => {
    const b = el("button", "stories__dot", { type: "button", "aria-label": `Show story ${i + 1} of ${n}: ${s.name}` });
    b.addEventListener("click", () => goToStory(i, true));
    dots.insertBefore(b, toggle);
    return b;
  });

  let cur = 0;          // current slot
  let timer = 0, started = 0, left = DURATION, paused = false, hold = false;
  const storyOf = (slot) => slots[((slot % m) + m) % m];
  const offsetOf = (k) => {
    const half = Math.floor(m / 2);
    return ((k - cur + m + half) % m) - half;
  };

  const render = () => {
    const si = storyOf(cur);
    cards.forEach((c, k) => {
      const o = offsetOf(k);
      c.style.setProperty("--o", o);
      c.classList.toggle("is-current", o === 0);
      c.classList.toggle("is-side", Math.abs(o) === 1);
      c.classList.toggle("is-away", Math.abs(o) > 1);
      c.inert = o !== 0;
      c.setAttribute("aria-hidden", o !== 0 ? "true" : "false");
    });
    sceneEls.forEach((s, i) => s.classList.toggle("is-current", i === si));
    dotEls.forEach((d, i) => { d.classList.toggle("is-current", i === si); d.setAttribute("aria-current", i === si ? "true" : "false"); });
    root.style.setProperty("--tint", STORIES[si].tint);
    credit.textContent = STORIES[si].credit;
  };

  // ---------- autoplay (paused on hover, focus, hidden tab, reduced motion, or the toggle) ----------
  const schedule = () => {
    clearTimeout(timer);
    const stop = paused || hold || document.hidden || reduce.matches;
    root.classList.toggle("is-paused", stop);
    if (stop) return;
    started = performance.now();
    timer = setTimeout(() => { left = DURATION; go(cur + 1); }, left);
  };
  const freeze = () => {
    if (!root.classList.contains("is-paused")) left = Math.max(400, left - (performance.now() - started));
    clearTimeout(timer);
  };
  const restartProgress = () => {
    left = DURATION;
    root.style.setProperty("--dur", `${DURATION}ms`);
    dotEls.forEach((d) => { d.classList.remove("is-running"); void d.offsetWidth; });
    dotEls[storyOf(cur)].classList.add("is-running");
  };

  const go = (slot, user = false) => {
    cur = ((slot % m) + m) % m;
    render();
    restartProgress();
    if (user) root.classList.add("was-touched");
    schedule();
  };
  const goToStory = (i, user) => {
    // Pick the slot for story i that is nearest the current one, so the rail moves the short way.
    let best = cur, bestD = Infinity;
    slots.forEach((si, k) => { if (si === i) { const d = Math.abs(offsetOf(k)); if (d < bestD) { bestD = d; best = k; } } });
    go(best, user);
  };

  const setHold = (v) => { if (hold === v) return; if (v) freeze(); hold = v; schedule(); };
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") setHold(true); });
  root.addEventListener("pointerleave", () => setHold(root.contains(document.activeElement)));
  root.addEventListener("focusin", () => setHold(true));
  root.addEventListener("focusout", () => setTimeout(() => setHold(root.matches(":hover") || root.contains(document.activeElement)), 0));
  document.addEventListener("visibilitychange", () => { if (document.hidden) freeze(); schedule(); });
  reduce.addEventListener?.("change", schedule);

  toggle.addEventListener("click", () => {
    if (!paused) freeze();
    paused = !paused;
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.setAttribute("aria-label", paused ? "Play stories" : "Pause stories");
    schedule();
  });

  // Keyboard and swipe.
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, true); }
  });
  let sx = null, sy = 0;
  rail.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
  rail.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), true);
  });

  render();
  restartProgress();
  // Let the first frame paint without transitions, then enable them.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("is-live")));
  setTimeout(() => root.classList.add("is-live"), 300);
  schedule();
});
