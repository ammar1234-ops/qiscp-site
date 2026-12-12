// Pitch visuals on qiscp.com: the QISC Optimize prototype and the CORE turntable. The stack
// and the data diagram are pure CSS. Under reduced motion everything shows a finished, static frame.
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 6. QISC Optimize, a design prototype on sample figures. Wording follows the app's Optimize screen.
//    Measured values never move; predicted values follow the slider and stay styled
//    as predictions.
const opt = document.getElementById("pv-opt");
if (opt) {
  const perf = document.getElementById("pv-perf"), cost = document.getElementById("pv-cost");
  const money = (v) => `$${v.toFixed(2)}`, num = (v) => Math.round(v).toLocaleString("en-GB");
  const show = (p) => {
    perf.value = String(p); cost.value = String(100 - p);
    document.getElementById("pv-perf-v").textContent = `${p}%`;
    document.getElementById("pv-cost-v").textContent = `${100 - p}%`;
    perf.setAttribute("aria-valuetext", `${p}% performance`);
    cost.setAttribute("aria-valuetext", `${100 - p}% computational cost`);
    document.getElementById("pv-sum").textContent = `Performance ${p}%, computational cost ${100 - p}% (always 100% together).`;
    const q = p / 100, c = 1 - q;   // a toy model for the prototype: sample figures, not a forecast of anything real
    const set = (k, v) => { opt.querySelector(`[data-p="${k}"]`).textContent = `≈ ${v}`; };
    set("tasks", num(42 * (1 + 0.16 * q - 0.05 * c)));
    set("accept", `${Math.round(81 + 7 * q - 2 * c)}%`);
    set("cost", money(3.4 * (1.12 - 0.55 * c)));
    set("cpu", num(5900 * (1.1 - 0.4 * c)));
  };
  perf.addEventListener("input", () => show(Number(perf.value)));
  cost.addEventListener("input", () => show(100 - Number(cost.value)));
  show(70);
}

// 7. The CORE turntable: Blender frames listed in frames.json turn slowly while on screen; drag to turn it.
//    With no frames.json (or under reduced motion) the poster stays: a clean still.
const turn = document.getElementById("pv-turn");
if (turn) {
  const cv = turn.querySelector("canvas"), cx = cv.getContext("2d"), base = turn.dataset.frames, imgs = [];
  let count = 0, f = 0, vis = false, drag = null, last = 0;
  // Forty-eight rendered frames a turn (full render, 12 Dec 2026): neighbouring frames are cross-faded so the turn reads as smooth motion.
  const draw = () => {
    const at = (i) => imgs[((i % count) + count) % count], i0 = Math.floor(f), mix = f - i0;
    const a = at(i0), b = at(i0 + 1);
    if (!a || !a.complete || !a.naturalWidth) return;
    if (cv.width !== a.naturalWidth) { cv.width = a.naturalWidth; cv.height = a.naturalHeight; }
    cx.globalAlpha = 1; cx.fillStyle = getComputedStyle(turn).getPropertyValue("--bg").trim() || "#000"; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(a, 0, 0);
    if (mix > 0.01 && b && b.complete && b.naturalWidth) { cx.globalAlpha = mix; cx.drawImage(b, 0, 0); cx.globalAlpha = 1; }
    turn.classList.add("live");
  };
  const FV = "20261212e";   // cache tag for the 48-frame render: a browser never mixes in the old 12
  const load = () => fetch(`${base}frames.json?v=${FV}`).then((r) => (r.ok ? r.json() : null)).then((j) => {
    if (!j || !j.count) return;
    count = j.count;
    for (let i = 0; i < count; i++) { const im = new Image(); im.decoding = "async"; im.onload = draw; im.src = `${base}${j.scene}_${String(i + 1).padStart(2, "0")}.webp?v=${FV}`; imgs[i] = im; }
  }).catch(() => {});
  if (!reduce && "IntersectionObserver" in window) {
    let loaded = false;
    new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && !loaded) { loaded = true; load(); } }, { rootMargin: "40% 0px" }).observe(turn);
    const tick = (t) => {
      const dt = Math.min(64, t - (last || t)); last = t;
      if (vis && count && !drag) { f += dt * count / 7000; draw(); }   // one full turn every seven seconds
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    turn.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, f }; turn.setPointerCapture(e.pointerId); });
    turn.addEventListener("pointermove", (e) => { if (drag && count) { f = drag.f - (e.clientX - drag.x) / turn.clientWidth * count; draw(); } });
    const end = () => { drag = null; };
    turn.addEventListener("pointerup", end);
    turn.addEventListener("pointercancel", end);
  }
}
