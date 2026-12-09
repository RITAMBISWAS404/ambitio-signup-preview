// Dashboard showcase: a gentle depth parallax. The dashboard leans a few pixels towards the
// cursor and the glow drifts the other way, both eased so the panel feels weighty, not twitchy.
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll("[data-showcase]").forEach((panel) => {
  const dash = panel.querySelector(".showcase__dashboard");
  const glow = panel.querySelector(".showcase__glow");
  if (!dash || !glow) return;

  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  let raf = 0;

  const tick = () => {
    cur.x += (target.x - cur.x) * 0.06;
    cur.y += (target.y - cur.y) * 0.06;
    dash.style.setProperty("--dx", `${(cur.x * 10).toFixed(2)}px`);
    dash.style.setProperty("--dy", `${(cur.y * 8).toFixed(2)}px`);
    glow.style.setProperty("--gx", `${(cur.x * -18).toFixed(2)}px`);
    glow.style.setProperty("--gy", `${(cur.y * -12).toFixed(2)}px`);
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
