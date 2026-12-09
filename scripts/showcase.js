// Showcase panels: a gentle depth parallax plus a decode-gated entrance.
//
// Parallax: every [data-depth] layer inside a [data-showcase] panel leans towards the cursor by
// up to 10px x depth horizontally and 8px x depth-y vertically (depth-y defaults to depth), eased so
// the panel feels weighty, not twitchy. Layers at different depths move at different rates.
// The values land in --px / --py, which each layer's CSS feeds into its transform.
//
// Entrance: a [data-reveal] layer starts hidden (CSS, only when JS runs) and gets .is-ready once its
// image has decoded. Animating a large image while it is still decoding can leave Chromium holding
// an empty tile. No rAF here (it never fires in background tabs), plus a timeout so nothing can
// stay hidden.
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-showcase]").forEach((panel) => {
  panel.querySelectorAll("[data-reveal]").forEach((el) => {
    const img = el.tagName === "IMG" ? el : el.querySelector("img");
    const reveal = () => el.classList.add("is-ready");
    setTimeout(reveal, 2500);
    if (img && img.decode) img.decode().catch(() => {}).then(reveal);
    else reveal();
  });

  const layers = [...panel.querySelectorAll("[data-depth]")].map((el) => ({
    el,
    dx: parseFloat(el.dataset.depth) || 0,
    dy: parseFloat(el.dataset.depthY ?? el.dataset.depth) || 0,
  }));
  if (!layers.length) return;

  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  let raf = 0;

  const tick = () => {
    cur.x += (target.x - cur.x) * 0.06;
    cur.y += (target.y - cur.y) * 0.06;
    for (const l of layers) {
      l.el.style.setProperty("--px", `${(cur.x * 10 * l.dx).toFixed(2)}px`);
      l.el.style.setProperty("--py", `${(cur.y * 8 * l.dy).toFixed(2)}px`);
    }
    raf = Math.abs(target.x - cur.x) + Math.abs(target.y - cur.y) > 0.001 ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

  panel.addEventListener("pointermove", (e) => {
    if (reduce.matches || e.pointerType === "touch") return;
    const r = panel.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    kick();
  }, { passive: true });
  panel.addEventListener("pointerleave", () => { target.x = 0; target.y = 0; kick(); });
});
