// Assemble your intelligence (preview, 6 Dec 2026): the departments a visitor picks become live agent nodes around the
// QISC core, in the style of qisct.com's "How QISC thinks". You set an objective at the top; QISC plans; work flows out
// along pathways that light red to each department and its two seats; results flow back and are checked at the core's
// check ring; only then does the verified answer go to you. It loops while on screen, re-forms when you change the
// departments, and the drawing holds on hover, on a tap, or with Pause. The typed captions never pause (Ammar, 7 Dec 2026,
// APR-000578/579): while the drawing holds they keep typing and cycling through the section's sentences. Under reduced
// motion it is one finished still with the full sentences.
// An illustration only: no figures, no timings that stand for anything real.
import { C, FONT, clamp, lerp, ease, fitCanvas, onScreenLoop, check, verifiedBadge, mark, tag, reducedMotion } from "./kit.js";
import { typedCaption, haptic, hapticToggles } from "./motion.js";

const chart = document.getElementById("chart");
if (chart) start(chart);

function start(chart) {
  const fig = chart.querySelector(".hqs"), cv = fig.querySelector("canvas"), empty = chart.querySelector(".hq-empty");
  const pauseBtn = fig.querySelector(".hq-pause"), cap = typedCaption(fig.querySelector(".tcap"));
  const still = reducedMotion();
  const OBJECTIVE = "Launch the spring catalogue";

  // ---- departments in play: each keeps an animated position so changes glide rather than jump ---------------------
  let depts = [];            // [{ name, seats:[a,b], key }]
  const nodes = new Map();   // key -> { x, y, a (alpha), tx, ty, ta, seats:[{x,y,tx,ty}] }
  let firstPass = true;
  const names = (l) => (l.length <= 1 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

  // ---- one cycle of work, timed in seconds (an illustration, not a measurement) --------------------------------------
  const TRAVEL = 0.9, SEAT = 0.55, WORK = 1.5;
  let T = null;
  function plan() {
    const n = depts.length, tD = 2.3;
    const per = depts.map((d, i) => {
      const out0 = tD + i * 0.24, out1 = out0 + TRAVEL, seat1 = out1 + SEAT, back0 = seat1 + WORK, back1 = back0 + SEAT, home = back1 + TRAVEL;
      return { out0, out1, seat1, back0, back1, home };
    });
    const lastHome = n ? Math.max(...per.map((p) => p.home)) : tD;
    const ans = lastHome + 0.45;
    return { tAsk: 0, tPlan: 1.0, tD, per, tCheck: n ? Math.min(...per.map((p) => p.back1)) : tD, ans, got: ans + TRAVEL, end: ans + TRAVEL + 2.6 };
  }
  const CAPS = () => [
    `You set an objective: ${OBJECTIVE.toLowerCase()}.`,
    "QISC plans the work and splits it between your departments.",
    depts.length ? `Work flows out to ${names(depts.map((d) => d.name))}.` : "Choose at least one department.",
    "Each result comes back and is checked before it counts.",
    "Only checked work comes back to you.",
  ];
  function phase(t) { if (!T) return 0; return t >= T.ans ? 4 : t >= T.tCheck ? 3 : t >= T.tD ? 2 : t >= T.tPlan ? 1 : 0; }

  // ---- layout ------------------------------------------------------------------------------------------------------
  let G = null;
  function layout(W, H) {
    const narrow = W < 560;
    const c = { x: W / 2, y: H * 0.5 };
    const br = clamp(Math.min(W, H) * 0.085, 24, 48), rv = br * 1.5;
    const you = { x: W / 2, y: 26 };
    const leadR = { x: Math.min(W * (narrow ? 0.29 : 0.25), 300), y: H * 0.27 }, helpR = { x: Math.min(W * (narrow ? 0.42 : 0.37), 440), y: H * 0.39 };
    G = { W, H, narrow, c, br, rv, you, leadR, helpR, fs: narrow ? 10.5 : 12 };
    place(true);
  }
  // Target angles: one department sits below the core, two face each other, more share a right and a left arc.
  function angles(n) {
    if (n === 1) return [90]; if (n === 2) return [0, 180];
    const right = Math.ceil(n / 2), left = n - right, arc = (k, m, a0, a1) => (m === 1 ? (a0 + a1) / 2 : lerp(a0, a1, k / (m - 1)));
    return depts.map((_, i) => (i < right ? arc(i, right, -38, 58) : arc(i - right, left, 122, 218)));
  }
  function place(snap = false) {
    if (!G) return;
    const { c, leadR, helpR, narrow } = G, deg = Math.PI / 180, A = angles(depts.length);
    const live = new Set(depts.map((d) => d.key));
    depts.forEach((d, i) => {
      const th = A[i] * deg, spread = (narrow ? 17 : 12) * deg;
      let nd = nodes.get(d.key);
      if (!nd) { nd = { x: c.x, y: c.y, a: 0, seats: [0, 1].map(() => ({ x: c.x, y: c.y })) }; nodes.set(d.key, nd); }
      nd.tx = c.x + Math.cos(th) * leadR.x; nd.ty = c.y + Math.sin(th) * leadR.y; nd.ta = 1;
      nd.seats.forEach((s, k) => { const t2 = th + (k ? 1 : -1) * spread; s.tx = c.x + Math.cos(t2) * helpR.x; s.ty = c.y + Math.sin(t2) * helpR.y; });
      if (snap) { nd.x = nd.tx; nd.y = nd.ty; nd.a = 1; nd.seats.forEach((s) => { s.x = s.tx; s.y = s.ty; }); }
    });
    for (const [k, nd] of nodes) if (!live.has(k)) { nd.ta = 0; nd.tx = c.x; nd.ty = c.y; nd.seats.forEach((s) => { s.tx = c.x; s.ty = c.y; }); }
  }
  function glide(dt) {
    const k = 1 - Math.exp(-dt * 7);
    for (const [key, nd] of nodes) {
      nd.x += (nd.tx - nd.x) * k; nd.y += (nd.ty - nd.y) * k; nd.a += (nd.ta - nd.a) * k;
      nd.seats.forEach((s) => { s.x += (s.tx - s.x) * k; s.y += (s.ty - s.y) * k; });
      if (nd.ta === 0 && nd.a < 0.02) nodes.delete(key);
    }
  }

  // ---- drawing -----------------------------------------------------------------------------------------------------
  const ringPt = (P, Q, r) => { const d = Math.hypot(Q.x - P.x, Q.y - P.y) || 1; return { x: P.x + (Q.x - P.x) / d * r, y: P.y + (Q.y - P.y) / d * r }; };
  const curve = (A, B, rA, rB, bend = 0.1) => {
    const p0 = ringPt(A, B, rA), p1 = ringPt(B, A, rB), mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
    return { p0, p1, cp: { x: mx - (p1.y - p0.y) * bend, y: my + (p1.x - p0.x) * bend } };
  };
  const bez = (P, u) => { const v = 1 - u; return { x: v * v * P.p0.x + 2 * v * u * P.cp.x + u * u * P.p1.x, y: v * v * P.p0.y + 2 * v * u * P.cp.y + u * u * P.p1.y }; };
  const stroke = (cx, P) => { cx.beginPath(); cx.moveTo(P.p0.x, P.p0.y); cx.quadraticCurveTo(P.cp.x, P.cp.y, P.p1.x, P.p1.y); };
  function packet(cx, P, u, back, big = false) {
    for (let s = 4; s >= 0; s--) {
      const p = bez(P, clamp(u - s * 0.035));
      cx.beginPath(); cx.arc(p.x, p.y, (big ? 4.5 : 3) * (1 - s * 0.15), 0, Math.PI * 2);
      cx.fillStyle = back ? `rgba(244,244,244,${1 - s * 0.2})` : `rgba(255,74,84,${1 - s * 0.2})`; cx.fill();
    }
  }
  function path(cx, P, on, used, now) {
    stroke(cx, P);
    cx.strokeStyle = on ? "rgba(213,30,41,0.85)" : used ? "rgba(141,144,151,0.45)" : C.line; cx.lineWidth = on ? 1.6 : 1; cx.stroke();
    if (on) { cx.setLineDash([3, 11]); cx.lineDashOffset = -now * 34; cx.strokeStyle = C.redHi; cx.lineWidth = 2; cx.stroke(); cx.setLineDash([]); }
  }

  function draw(t, now) {
    if (!G) return;
    const { cx } = view, { W, H, c, br, rv, you, narrow, fs } = G;
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);
    const answered = T && depts.length && t >= T.ans, got = T && depts.length && t >= T.got;
    const thinking = T ? clamp((t - T.tPlan) / 0.6) * (answered ? clamp(1 - (t - T.ans) / 1.5, 0.25, 1) : 1) : 0;

    // You, and the line to the core.
    const yb = curve(you, c, 8, rv, 0);
    cx.beginPath(); cx.moveTo(yb.p0.x, yb.p0.y); cx.lineTo(yb.p1.x, yb.p1.y); cx.strokeStyle = C.line; cx.lineWidth = 1; cx.stroke();
    cx.beginPath(); cx.arc(you.x, you.y, 6, 0, Math.PI * 2); cx.fillStyle = C.white; cx.fill();
    cx.font = `600 ${fs + 1}px ${FONT}`; cx.textBaseline = "middle"; cx.textAlign = "right"; cx.fillStyle = C.white; cx.fillText("You", you.x - 13, you.y);
    if (got) { verifiedBadge(cx, you.x + 20, you.y, 7); cx.font = `500 ${fs}px ${FONT}`; cx.textAlign = "left"; cx.fillStyle = C.white; cx.fillText("Verified answer", you.x + 32, you.y); }
    else { cx.font = `400 ${fs}px ${FONT}`; cx.textAlign = "left"; cx.fillStyle = C.text; cx.fillText(`“${OBJECTIVE}”`, you.x + 13, you.y); }

    // Departments: pathways first, then nodes over them.
    const verifiedAt = [];
    depts.forEach((d, i) => {
      const nd = nodes.get(d.key); if (!nd) return;
      const p = T.per[i], lead = { x: nd.x, y: nd.y }, lr = narrow ? 6 : 7.5, sr = narrow ? 3 : 3.8;
      cx.globalAlpha = nd.a;
      const main = curve(c, lead, rv, lr + 2, 0.12), mainBack = curve(lead, c, lr + 2, rv, -0.12);
      const outOn = t >= p.out0 && t < p.home, used = t >= p.home;
      path(cx, main, outOn, used, now);
      nd.seats.forEach((s) => {
        const sp = curve(lead, s, lr + 2, sr + 2, 0);
        path(cx, sp, t >= p.out1 && t < p.back1, t >= p.back1, now);
        if (t >= p.out1 && t < p.seat1) packet(cx, sp, ease((t - p.out1) / SEAT), false);
        if (t >= p.back0 && t < p.back1) packet(cx, curve(s, lead, sr + 2, lr + 2, 0), ease((t - p.back0) / SEAT), true);
      });
      if (t >= p.out0 && t < p.out1) packet(cx, main, ease((t - p.out0) / TRAVEL), false);
      if (t >= p.back1 && t < p.home) packet(cx, mainBack, ease((t - p.back1) / TRAVEL), true);
      if (t >= p.home) verifiedAt.push({ pt: main.p0, fresh: clamp(1 - (t - p.home) / 0.9), a: nd.a });

      // Lead node and its two seats: idle outline, busy white with a turning arc, done metal.
      const leadBusy = t >= p.out1 && t < p.back1 + 0.01, seatBusy = t >= p.seat1 && t < p.back0, done = t >= p.home;
      const node = (x, y, r, busy, dn) => {
        cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2);
        cx.fillStyle = busy ? C.white : dn ? C.metal : C.bg; cx.fill();
        cx.strokeStyle = busy ? C.white : dn ? C.metal : "#5d6067"; cx.lineWidth = 1.2; cx.stroke();
        if (busy) { const a0 = now * 3 + x * 0.05; cx.beginPath(); cx.arc(x, y, r + 3.5, a0, a0 + 1.7); cx.strokeStyle = "rgba(244,244,244,0.75)"; cx.stroke(); }
      };
      nd.seats.forEach((s, k) => {
        node(s.x, s.y, sr, seatBusy, done || t >= p.back1);
        if (!narrow) { cx.font = `500 ${fs - 1}px ${FONT}`; cx.textAlign = s.x >= c.x ? "left" : "right"; cx.textBaseline = "middle"; cx.fillStyle = seatBusy ? C.text : "#6f7278"; cx.fillText(d.seats[k], s.x + (s.x >= c.x ? 9 : -9), s.y); }
      });
      node(lead.x, lead.y, lr, leadBusy, done);
      cx.font = `600 ${fs}px ${FONT}`; const lw = cx.measureText(d.name).width;
      const ly = lead.y + lr + fs + 3, lx = clamp(lead.x, lw / 2 + 4, W - lw / 2 - 4);
      cx.fillStyle = "rgba(11,11,12,0.82)"; cx.fillRect(lx - lw / 2 - 4, ly - fs * 0.75, lw + 8, fs * 1.5);   // keeps pathways off the words
      cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillStyle = leadBusy ? C.white : C.mute; cx.fillText(d.name, lx, ly);
      cx.globalAlpha = 1;
    });
    // Departments that are leaving fade out where they stand.
    for (const [key, nd] of nodes) if (nd.ta === 0) { cx.globalAlpha = nd.a * 0.6; cx.beginPath(); cx.arc(nd.x, nd.y, 6, 0, Math.PI * 2); cx.strokeStyle = C.metal; cx.stroke(); cx.globalAlpha = 1; }

    // The core: a breathing ring of memory nodes around the QISC mark, busier while it thinks.
    const R = br * (1 + 0.018 * Math.sin(now * 1.6));
    const g = cx.createRadialGradient(c.x, c.y, R * 0.2, c.x, c.y, R * 1.9);
    g.addColorStop(0, `rgba(244,244,244,${0.07 + 0.08 * thinking})`); g.addColorStop(1, "rgba(244,244,244,0)");
    cx.fillStyle = g; cx.beginPath(); cx.arc(c.x, c.y, R * 1.9, 0, Math.PI * 2); cx.fill();
    const nm = 10, rot = now * 0.12, ring = Array.from({ length: nm }, (_, i) => { const a = rot + (i / nm) * Math.PI * 2; return { x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R }; });
    cx.lineWidth = 1; cx.strokeStyle = "rgba(141,144,151,0.55)";
    cx.beginPath(); ring.forEach((p, i) => { const n2 = ring[(i + 3) % nm]; cx.moveTo(p.x, p.y); cx.lineTo(n2.x, n2.y); }); cx.stroke();
    cx.beginPath(); cx.arc(c.x, c.y, R, 0, Math.PI * 2); cx.strokeStyle = C.line2; cx.stroke();
    ring.forEach((p, i) => { const f = 0.45 + 0.55 * thinking * (0.5 + 0.5 * Math.sin(now * 5 + i * 1.9)); cx.beginPath(); cx.arc(p.x, p.y, 2.4, 0, Math.PI * 2); cx.fillStyle = `rgba(244,244,244,${f})`; cx.fill(); });
    mark(cx, c.x - R * 0.04, c.y - R * 0.04, R * 0.5, thinking, narrow ? 1.6 : 2);

    // The check ring: every result stops here and is checked before it counts.
    cx.beginPath(); cx.setLineDash([2, 5]); cx.arc(c.x, c.y, rv, 0, Math.PI * 2);
    cx.strokeStyle = answered ? "rgba(213,30,41,0.9)" : "rgba(163,165,170,0.6)"; cx.lineWidth = answered ? 1.6 : 1; cx.stroke(); cx.setLineDash([]);
    for (const v of verifiedAt) {
      cx.globalAlpha = v.a;
      if (v.fresh > 0) verifiedBadge(cx, v.pt.x, v.pt.y, 6 + 2 * v.fresh, (0.5 + 0.5 * v.fresh) * v.a);
      else { cx.beginPath(); cx.arc(v.pt.x, v.pt.y, 6, 0, Math.PI * 2); cx.fillStyle = C.bg; cx.fill(); check(cx, v.pt.x, v.pt.y, 7, C.white, 1.6); }
      cx.globalAlpha = 1;
    }
    // Under the core: what it is, in the section's own words.
    tag(cx, narrow ? "QISC" : "QISC PLANS AND VERIFIES", c.x, c.y + rv + 14, C.mute, "center", narrow ? 9.5 : 10.5);

    // The objective coming in, and the verified answer going back up.
    if (T && t >= T.tAsk && t < T.tAsk + TRAVEL) packet(cx, curve(you, c, 8, rv, 0), ease((t - T.tAsk) / TRAVEL), false);
    if (answered && t < T.got) packet(cx, curve(c, you, rv, 8, 0), ease((t - T.ans) / TRAVEL), true, true);
  }

  // ---- control ------------------------------------------------------------------------------------------------------
  let t = 0, userPaused = false, hover = false, tapUntil = 0, capOn = -1, sayAfter = 0, capDwell = 0;
  const paused = () => userPaused || hover || tapUntil > performance.now();
  const view = fitCanvas(cv, (s) => { layout(s.w, s.h); if (still) paintStill(); });
  function paintStill() { if (!T) return; draw(T.got + 1, 2.3); cap.set(CAPS().join(" ")); }

  function setDepts(list, fromUser) {
    depts = list.map((d) => ({ name: d[0], seats: d[2], key: d[0] }));
    T = plan(); place(still);
    empty.hidden = depts.length > 0;
    cv.setAttribute("aria-label", `Illustration: you set an objective; QISC plans the work and sends it to ${depts.length ? names(depts.map((d) => d.name)) : "no departments yet"}; each result comes back and is checked before the verified answer goes to you.`);
    if (fromUser) haptic(10);
    if (still) { paintStill(); return; }
    // A change restarts the cycle at the hand-out, so the new organization is seen working at once.
    t = fromUser ? Math.max(0, T.tD - 0.6) : 0; capOn = -1;
    if (fromUser) sayAfter = 2.2;
    if (fromUser) cap.say(depts.length ? `${names(depts.map((d) => d.name))} ${depts.length === 1 ? "is" : "are"} ready to work.` : "Choose at least one department.", { announce: true });
  }
  chart.addEventListener("hq:depts", (e) => setDepts(e.detail, true));
  setDepts(chart.hqDepts || [], false);

  pauseBtn.addEventListener("click", () => {
    userPaused = !userPaused; haptic(8);
    pauseBtn.setAttribute("aria-pressed", String(userPaused)); pauseBtn.textContent = userPaused ? "Play" : "Pause";
  });
  cv.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
  cv.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hover = false; });
  cv.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { tapUntil = tapUntil > performance.now() ? 0 : performance.now() + 6000; haptic(8); } });
  hapticToggles();

  if (still) { pauseBtn.hidden = true; return; }
  let held = false;
  onScreenLoop(fig, (dt, now) => {
    const p = paused();
    if (p !== held) { held = p; fig.classList.toggle("held", p); }
    sayAfter -= dt; capDwell += dt;
    if (!p) {                        // while held, the last frame stays on screen
      glide(dt); t += dt;
      if (T && t >= T.end) { t = 0; firstPass = false; }
      const k = phase(t);
      if (k !== capOn && sayAfter <= 0) { capOn = k; capDwell = 0; cap.say(CAPS()[k], { announce: firstPass }); }
    } else if (sayAfter <= 0) {
      // The text never pauses: while the drawing holds, the caption keeps cycling through the section's sentences
      // (typed, held, erased, next). Not announced again, so a screen reader hears each sentence once.
      const list = CAPS(), cur = list[capOn] || "";
      if (capOn < 0 || capDwell >= cur.length / 56 + cur.length / 160 + 2.6) { capOn = (capOn + 1) % list.length; capDwell = 0; cap.say(list[capOn], { announce: false }); }
    }
    cap.step(dt);
    if (!p) draw(t, now);
  });
}
