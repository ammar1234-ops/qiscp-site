// One objective. Every layer moves (preview, 6 Dec 2026). Replaces the Blender flow video with a live scene in
// qisct.com's language: four layers (your objective, your workforce, QISC, computing). Work drops from the objective to
// the agents suited to it, down to QISC, which routes it to CPU and GPU, or to quantum hardware when the problem needs it;
// results come back up, are checked at QISC's ring, and a checked answer returns to the objective. The five numbered
// steps beside it light in step. Alternate passes show a classical route and a quantum one. Pause, hover and a tap hold
// it; reduced motion shows one finished still.
import { C, FONT, clamp, lerp, ease, fitCanvas, onScreenLoop, check, verifiedBadge, mark, tag, reducedMotion } from "./kit.js";
import { typedCaption, haptic, hapticToggles } from "./motion.js";

const fig = document.getElementById("flowscene");
if (fig) start(fig);

function start(fig) {
  const cv = fig.querySelector("canvas"), steps = [...document.querySelectorAll("#flowsteps li")];
  const pauseBtn = fig.querySelector(".fl-pause"), cap = typedCaption(fig.querySelector(".tcap"));
  const still = reducedMotion();
  const OBJECTIVE = "Launch the spring catalogue";
  // Phase starts (seconds). An illustration: the timings stand for nothing real.
  const P = [0, 1.6, 3.8, 5.8, 8.6], END = 12.8, TRAVEL = 1.0;
  const SUITED = [1, 2, 3];   // the agents suited to this objective
  let pass = 0;
  const quantum = () => pass % 2 === 1;
  const CAPS = [
    () => `Your objective: ${OBJECTIVE.toLowerCase()}, within your limits.`,
    () => "The agents suited to it pick it up and plan the tasks.",
    () => "QISC turns each task into maths and picks the method.",
    () => (quantum() ? "This problem needs quantum hardware, so it runs on the QPU, within a monthly quantum allowance." : "This time CPU and GPU are enough."),
    () => "The answer is re-checked against your rules, then comes back with its record.",
  ];

  let G = null;
  let ready = false;   // the still is painted only once the scene's state exists (and again on resize)
  const view = fitCanvas(cv, (s) => { G = geo(s.w, s.h); if (still && ready) paintStill(); });
  function geo(W, H) {
    const narrow = W < 520, cxm = W / 2 + (narrow ? 34 : 30);
    const y = [H * (narrow ? 0.14 : 0.11), H * 0.36, H * 0.6, H * 0.84];
    const agents = Array.from({ length: 5 }, (_, i) => ({ x: cxm + (i - 2) * Math.min(W * (narrow ? 0.12 : 0.14), 90), y: y[1] }));
    const chips = ["CPU", "GPU", "QPU"].map((n, i) => ({ n, x: cxm + (i - 1) * Math.min(W * (narrow ? 0.22 : 0.25), 150), y: y[3] }));
    return { W, H, narrow, y, cx: cxm, agents, chips, rv: narrow ? 26 : 32, fs: narrow ? 10.5 : 12 };
  }
  const phaseAt = (t) => { let k = 0; P.forEach((p, i) => { if (t >= p) k = i; }); return k; };
  const usedChips = () => (quantum() ? [0, 2] : [0, 1]);

  function line(cx, a, b, on, used, now) {
    cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y);
    cx.strokeStyle = on ? "rgba(213,30,41,0.85)" : used ? "rgba(141,144,151,0.45)" : C.line; cx.lineWidth = on ? 1.6 : 1; cx.stroke();
    if (on) { cx.setLineDash([3, 11]); cx.lineDashOffset = -now * 34; cx.strokeStyle = C.redHi; cx.lineWidth = 2; cx.stroke(); cx.setLineDash([]); }
  }
  function dot(cx, a, b, u, back, big = false) {
    for (let s = 4; s >= 0; s--) {
      const uu = clamp(u - s * 0.04), x = lerp(a.x, b.x, uu), y = lerp(a.y, b.y, uu);
      cx.beginPath(); cx.arc(x, y, (big ? 4.5 : 3) * (1 - s * 0.15), 0, Math.PI * 2);
      cx.fillStyle = back ? `rgba(244,244,244,${1 - s * 0.2})` : `rgba(255,74,84,${1 - s * 0.2})`; cx.fill();
    }
  }

  function draw(t, now) {
    if (!G) return;
    const { cx } = view, { W, H, narrow, y, agents, chips, rv, fs } = G, mid = G.cx;
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
    const k = phaseAt(t), q = { x: mid, y: y[2] }, obj = { x: mid, y: y[0] };
    const used = usedChips();

    // Layer bands and their names, left.
    ["OBJECTIVE", "WORKFORCE", "QISC", narrow ? "COMPUTING" : "CPU · GPU · QPU"].forEach((n, i) => {
      cx.strokeStyle = C.line; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(12, y[i] + (i === 3 ? 46 : 22)); cx.lineTo(W - 12, y[i] + (i === 3 ? 46 : 22)); cx.stroke();
      tag(cx, n, 14, y[i] - (i === 2 ? 0 : 0), i === k || (i === 3 && k === 3) ? C.white : C.mute, "left", narrow ? 9 : 10.5);
    });

    // Objective -> suited agents (step 1), agents -> QISC (step 2), QISC -> chips (step 3), back up (step 4).
    SUITED.forEach((i, j) => {
      const a = agents[i];
      line(cx, { x: obj.x, y: obj.y + 8 }, { x: a.x, y: a.y - 8 }, t >= P[0] + 0.3 && t < P[2], t >= P[2], now);
      line(cx, { x: a.x, y: a.y + 8 }, { x: q.x + (a.x - q.x) * 0.25, y: q.y - rv }, t >= P[2] && t < P[3] + 0.4, t >= P[3] + 0.4, now);
      if (t >= P[0] + 0.3 && t < P[0] + 0.3 + TRAVEL) dot(cx, obj, a, ease((t - P[0] - 0.3) / TRAVEL), false);
      const t2 = P[2] + j * 0.2; if (t >= t2 && t < t2 + TRAVEL) dot(cx, a, { x: q.x + (a.x - q.x) * 0.25, y: q.y - rv }, ease((t - t2) / TRAVEL), false);
    });
    chips.forEach((c, i) => {
      const on = used.includes(i), top = { x: c.x, y: c.y - 22 }, from = { x: q.x + (c.x - q.x) * 0.3, y: q.y + rv };
      line(cx, from, top, on && t >= P[3] && t < P[4] + 0.2, on && t >= P[4] + 0.2, now);
      if (on && t >= P[3] && t < P[3] + TRAVEL) dot(cx, from, top, ease((t - P[3]) / TRAVEL), false);
      const tb = P[4] + used.indexOf(i) * 0.25; if (on && t >= tb && t < tb + TRAVEL) dot(cx, top, from, ease((t - tb) / TRAVEL), true);
    });
    const tAns = P[4] + 1.7;
    line(cx, { x: q.x, y: q.y - rv }, { x: obj.x, y: obj.y + 10 }, false, false, now);
    if (t >= tAns && t < tAns + TRAVEL * 1.2) dot(cx, { x: q.x, y: q.y - rv }, { x: obj.x, y: obj.y + 10 }, ease((t - tAns) / (TRAVEL * 1.2)), true, true);

    // Objective.
    const got = t >= tAns + TRAVEL * 1.2;
    cx.beginPath(); cx.arc(obj.x, obj.y, 7, 0, Math.PI * 2); cx.fillStyle = C.red; cx.fill();
    if (k === 0) { const r = (now * 0.9) % 1; cx.beginPath(); cx.arc(obj.x, obj.y, 9 + r * 14, 0, Math.PI * 2); cx.strokeStyle = `rgba(213,30,41,${0.7 * (1 - r)})`; cx.lineWidth = 1.2; cx.stroke(); }
    cx.font = `${got ? 600 : 400} ${fs}px ${FONT}`; cx.textBaseline = "middle";
    // On a phone the words sit above the dot, centred, so they never run off the edge.
    const tx = narrow ? W / 2 : obj.x + 16, ty = narrow ? obj.y - 22 : obj.y;
    if (got) { if (narrow) { cx.textAlign = "center"; verifiedBadge(cx, obj.x + 18, obj.y, 7); cx.fillStyle = C.white; cx.fillText("Checked answer", tx, ty); } else { cx.textAlign = "left"; verifiedBadge(cx, obj.x + 22, obj.y, 8); cx.fillStyle = C.white; cx.fillText("Checked answer", obj.x + 36, obj.y); } }
    else { cx.textAlign = narrow ? "center" : "left"; cx.fillStyle = C.text; cx.fillText(`“${OBJECTIVE}”`, tx, ty); }

    // Agents: suited ones work in step 1; idle ones stay outlined.
    agents.forEach((a, i) => {
      const suited = SUITED.includes(i), busy = suited && t >= P[0] + 0.3 + TRAVEL && t < P[2] + 0.4, done = suited && t >= P[2] + 0.4;
      cx.beginPath(); cx.arc(a.x, a.y, narrow ? 5 : 6, 0, Math.PI * 2);
      cx.fillStyle = busy ? C.white : done ? C.metal : C.bg; cx.fill(); cx.strokeStyle = busy ? C.white : done ? C.metal : "#5d6067"; cx.lineWidth = 1.2; cx.stroke();
      if (busy) { const a0 = now * 3 + a.x * 0.05; cx.beginPath(); cx.arc(a.x, a.y, (narrow ? 5 : 6) + 3.5, a0, a0 + 1.7); cx.strokeStyle = "rgba(244,244,244,0.75)"; cx.stroke(); }
    });

    // QISC: the mark, thinking while it routes, and its check ring that results must pass.
    const thinking = t >= P[2] + 0.8 && t < P[4] + 1.6 ? 1 : 0.2;
    const g = cx.createRadialGradient(q.x, q.y, 4, q.x, q.y, rv * 1.8); g.addColorStop(0, `rgba(244,244,244,${0.05 + 0.08 * thinking})`); g.addColorStop(1, "rgba(244,244,244,0)");
    cx.fillStyle = g; cx.beginPath(); cx.arc(q.x, q.y, rv * 1.8, 0, Math.PI * 2); cx.fill();
    mark(cx, q.x - 1, q.y - 1, rv * 0.48, thinking, narrow ? 1.5 : 1.8);
    const checked = t >= P[4] + 1.1;
    cx.beginPath(); cx.setLineDash([2, 5]); cx.arc(q.x, q.y, rv, 0, Math.PI * 2);
    cx.strokeStyle = checked ? "rgba(213,30,41,0.9)" : "rgba(163,165,170,0.6)"; cx.lineWidth = checked ? 1.6 : 1; cx.stroke(); cx.setLineDash([]);
    used.forEach((i, j) => {
      const tb = P[4] + j * 0.25 + TRAVEL; if (t < tb) return;
      const c = chips[i], p = { x: q.x + (c.x - q.x) * 0.3, y: q.y + rv }, fresh = clamp(1 - (t - tb) / 0.9);
      if (fresh > 0) verifiedBadge(cx, p.x, p.y, 6 + 2 * fresh);
      else { cx.beginPath(); cx.arc(p.x, p.y, 6, 0, Math.PI * 2); cx.fillStyle = C.bg; cx.fill(); check(cx, p.x, p.y, 7, C.white, 1.6); }
    });

    // Computing: three chips. The QPU is a small qubit lattice that wakes only when the problem needs it.
    chips.forEach((c, i) => {
      const on = used.includes(i), busy = on && t >= P[3] + TRAVEL && t < P[4] + used.indexOf(i) * 0.25, s = narrow ? 18 : 22;
      cx.globalAlpha = i === 2 && !on ? 0.45 : 1;
      cx.fillStyle = busy ? C.white : C.panel; cx.fillRect(c.x - s, c.y - s, s * 2, s * 2);
      cx.strokeStyle = busy ? C.white : on && t >= P[4] ? C.metal : C.line2; cx.lineWidth = 1.2; cx.strokeRect(c.x - s + 0.5, c.y - s + 0.5, s * 2 - 1, s * 2 - 1);
      for (let p = -1; p <= 1; p++) { cx.beginPath(); cx.moveTo(c.x + p * s * 0.5, c.y - s); cx.lineTo(c.x + p * s * 0.5, c.y - s - 4); cx.moveTo(c.x + p * s * 0.5, c.y + s); cx.lineTo(c.x + p * s * 0.5, c.y + s + 4); cx.strokeStyle = C.line2; cx.stroke(); }
      if (i === 2) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const f = busy ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(now * 3.1 + a * 0.9 - b * 1.4)) : 0.5;
        cx.beginPath(); cx.arc(c.x + a * s * 0.45, c.y + b * s * 0.45, 2.2, 0, Math.PI * 2); cx.fillStyle = busy ? `rgba(11,11,12,${f})` : `rgba(244,244,244,${f})`; cx.fill();
      } else { cx.font = `600 ${narrow ? 9.5 : 10.5}px ${FONT}`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillStyle = busy ? C.bg : C.mute; cx.fillText(c.n, c.x, c.y); }
      if (i === 2) tag(cx, narrow ? "QPU" : "QPU · WHEN NEEDED", c.x, c.y + s + 14, on ? C.white : C.mute, "center", narrow ? 9 : 10);
      cx.globalAlpha = 1;
    });
  }

  function light(k) { steps.forEach((li, i) => li.classList.toggle("on", i === k)); }

  // ---- control ------------------------------------------------------------------------------------------------------
  let t = 0, userPaused = false, hover = false, tapUntil = 0, capOn = -1;
  const paused = () => userPaused || hover || tapUntil > performance.now();
  pauseBtn.addEventListener("click", () => { userPaused = !userPaused; haptic(8); pauseBtn.setAttribute("aria-pressed", String(userPaused)); pauseBtn.textContent = userPaused ? "Play" : "Pause"; });
  cv.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
  cv.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hover = false; });
  cv.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { tapUntil = tapUntil > performance.now() ? 0 : performance.now() + 6000; haptic(8); } });
  hapticToggles();

  function paintStill() { if (!G) return; pass = 1; draw(END - 0.5, 1.4); cap.set(CAPS.map((f) => f()).join(" ")); }
  if (still) { pauseBtn.hidden = true; ready = true; paintStill(); return; }

  let firstPass = true;
  onScreenLoop(fig, (dt, now) => {
    const p = paused(); fig.classList.toggle("held", p);
    if (p) return;
    t += dt; if (t >= END) { t = 0; pass++; firstPass = false; }
    const k = phaseAt(t);
    if (k !== capOn) { capOn = k; light(k); cap.say(CAPS[k](), { announce: firstPass }); }
    cap.step(dt);
    draw(t, now);
  });
}
