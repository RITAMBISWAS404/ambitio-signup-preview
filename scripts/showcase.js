// Dashboard showcase: a gentle depth parallax. The dashboard leans a few pixels towards the
// cursor, eased so the panel feels weighty, not twitchy. The fluid behind it (lava.js) reacts
// to the same pointer on its own, so the two layers move at different depths.
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-showcase]").forEach((panel) => {
  const dash = panel.querySelector(".showcase__dashboard");
  if (!dash) return;

  // Reveal only once the screenshot is decoded, so the entrance never animates an empty layer.
  // No rAF here (it never fires in background tabs), plus a timeout so it can never stay hidden.
  const shot = dash.querySelector("img");
  const reveal = () => dash.classList.add("is-ready");
  setTimeout(reveal, 2500);
  if (shot && shot.decode) shot.decode().catch(() => {}).then(reveal);
  else reveal();

  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  let raf = 0;

  const tick = () => {
    cur.x += (target.x - cur.x) * 0.06;
    cur.y += (target.y - cur.y) * 0.06;
    dash.style.setProperty("--dx", `${(cur.x * 10).toFixed(2)}px`);
    dash.style.setProperty("--dy", `${(cur.y * 8).toFixed(2)}px`);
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
