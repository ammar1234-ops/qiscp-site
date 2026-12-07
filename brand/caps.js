// What QISC can do: twelve capabilities in a 4 x 3 grid (preview, 6 Dec 2026). Autoplay is always running: each box is
// lit in turn for about 1.7 s with a quick vignette of what QISC does there, one full cycle in about 20 s. Clicking a box
// pauses the cycle and opens it: a larger vignette and the plain explanation. Closing it (or Escape) resumes the cycle.
// Same language as "How QISC thinks" and the week: dark stage, white and metal, red only for an active pathway and the
// verified moment. Drawn live in Canvas 2D (brand/kit.js). On qiscp.com (Ammar, 7 Dec 2026, APR-000573) it sits on the
// home page as "What QISCP can do"; typed captions and haptics come from the site's one helper, brand/motion.js.
import { C, clamp, lerp, ease, fitCanvas, onScreenLoop, check, cross, verifiedBadge, mark, tag, reducedMotion } from "./kit.js";
import { tick, doubleTick, hapticToggles, typedCaption } from "./motion.js";

export const CAPS = [
  ["Personal Data Center", "Turn your computer into a private environment for models, databases, agents, software and computational jobs."],
  ["Autonomous Agent HQ", "Create, customize, coordinate and supervise an entire specialized workforce."],
  ["Persistent Intelligence", "Continuously manage objectives, schedules, projects and changing operational conditions."],
  ["Local AI", "Install and execute compatible open-weight models with intelligent hardware allocation."],
  ["Permanent Knowledge", "Ingest documents, repositories and datasets into persistent, searchable, source-backed memory."],
  ["Mathematical Optimization", "Solve supported scheduling, allocation, selection and routing problems."],
  ["Quantum Computing", "Design, simulate and submit compatible workloads to supported external quantum providers.",
    "Quantum hardware runs only when a problem needs it, within the plan's monthly quantum allowance."],
  ["Simulation Laboratory", "Compare scenarios and proposed decisions before implementing them."],
  ["Autonomous Engineering", "Develop, test, repair and maintain software through coordinated agents."],
  ["Scientific Research", "Reproducible experiments, symbolic mathematics and supported formal verification."],
  ["Professional Environments", "Specialized workspaces with agents, models, tools and workflows."],
  ["Universal API", "Connect external applications and businesses to QISC's computational capabilities."],
];
// One short typed line per box while it is lit (said within each box's own text, nothing added).
const SAYS = ["Your computer becomes a private environment.", "Create and supervise a specialized workforce.", "Objectives and schedules, managed continuously.",
  "Open-weight models, run on your own hardware.", "Documents become searchable, source-backed memory.", "Supported scheduling and routing problems, solved.",
  "Workloads designed, simulated, sent when needed.", "Scenarios compared before you decide.", "Agents develop, test and repair software.",
  "Reproducible experiments, verified where supported.", "Workspaces with agents, models and tools.", "Your apps, connected to QISC."];
const CYCLE = 20, SLOT = CYCLE / CAPS.length;   // about 1.67 s a box
const seg = (p, a, b) => clamp((p - a) / (b - a));

// ---- the twelve vignettes, each drawn in a 200 x 120 design box ------------------------------------------------------
// p: 0..1 progress of the motion (1 = finished frame, also the still frame); now: seconds, for ambient motion.
function line(cx, pts, color, w) { cx.beginPath(); pts.forEach(([x, y], i) => (i ? cx.lineTo(x, y) : cx.moveTo(x, y))); cx.strokeStyle = color; cx.lineWidth = w; cx.stroke(); }
function dot(cx, x, y, r, color) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fillStyle = color; cx.fill(); }
function ring(cx, x, y, r, color, w) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.strokeStyle = color; cx.lineWidth = w; cx.stroke(); }
function box(cx, x, y, w, h, color, lw, fill) { if (fill) { cx.fillStyle = fill; cx.fillRect(x, y, w, h); } cx.strokeStyle = color; cx.lineWidth = lw; cx.strokeRect(x, y, w, h); }
// A partial path: draw only the first q (0..1) of a polyline; returns the head point.
function partial(cx, pts, q, color, w) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let left = tot * q; cx.beginPath(); cx.moveTo(pts[0][0], pts[0][1]); let head = pts[0];
  for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / L[i - 1]); head = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; cx.lineTo(head[0], head[1]); left -= L[i - 1]; }
  cx.strokeStyle = color; cx.lineWidth = w; cx.stroke(); return head;
}
const RED = "rgba(213,30,41,0.95)";

const V = [
  // 01 Personal Data Center: a computer; models, a database, agents and jobs move in; a private boundary closes round it.
  (cx, p, now, u) => {
    box(cx, 56, 14, 88, 62, C.white, 1.6 * u); line(cx, [[100, 76], [100, 88]], C.white, 1.6 * u); line(cx, [[82, 90], [118, 90]], C.white, 1.6 * u);
    const items = [[78, 32], [122, 32], [78, 58], [122, 58]];
    items.forEach(([x, y], i) => {
      const q = ease(seg(p, i * 0.12, i * 0.12 + 0.28)); if (!q) return;
      const sx = lerp(i % 2 ? 196 : 4, x, q), sy = lerp(y, y, q);
      cx.globalAlpha = q;
      if (i === 0) mark(cx, sx, sy, 7, 0, 1.1 * u);
      if (i === 1) { cx.beginPath(); cx.ellipse(sx, sy - 6, 9, 3, 0, 0, Math.PI * 2); cx.moveTo(sx - 9, sy - 6); cx.lineTo(sx - 9, sy + 6); cx.ellipse(sx, sy + 6, 9, 3, 0, Math.PI, 0, true); cx.lineTo(sx + 9, sy - 6); cx.strokeStyle = C.white; cx.lineWidth = 1.3 * u; cx.stroke(); }
      if (i === 2) [-7, 0, 7].forEach((d) => dot(cx, sx + d, sy, 2.6, C.white));
      if (i === 3) [0, 1, 2].forEach((k) => { cx.fillStyle = k === 2 ? C.metal : C.white; cx.fillRect(sx - 10, sy - 6 + k * 5, 20 * (k === 1 ? 0.6 : 1) * (0.5 + 0.5 * Math.abs(Math.sin(now * 2 + k))), 3); });
      cx.globalAlpha = 1;
    });
    const b = seg(p, 0.6, 0.92), pts = [[44, 6], [156, 6], [156, 100], [44, 100], [44, 6]];
    if (b > 0) { cx.setLineDash([4 * u, 4 * u]); const h = partial(cx, pts, b, b < 1 ? RED : C.metal, 1.3 * u); cx.setLineDash([]); if (b < 1) dot(cx, h[0], h[1], 2.5, C.redHi); }
    if (p >= 0.95) { box(cx, 150, 2, 12, 9, C.white, 1.3 * u, C.bg); cx.beginPath(); cx.arc(156, 2, 4, Math.PI, 0); cx.strokeStyle = C.white; cx.stroke(); }
  },
  // 02 Autonomous Agent HQ: agents of different kinds appear round a supervisor and link to it.
  (cx, p, now, u) => {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = 100 + Math.cos(a) * 70, y = 60 + Math.sin(a) * 44;
      const q = seg(p, 0.05 + i * 0.06, 0.25 + i * 0.06); if (!q) continue;
      const hx = lerp(100, x, ease(q)), hy = lerp(60, y, ease(q));
      line(cx, [[100, 60], [hx, hy]], q < 1 ? RED : C.line2, (q < 1 ? 1.4 : 1) * u);
      const k = i % 3; cx.fillStyle = C.white;
      if (k === 0) dot(cx, hx, hy, 4.2, C.white); else if (k === 1) cx.fillRect(hx - 3.8, hy - 3.8, 7.6, 7.6);
      else { cx.beginPath(); cx.moveTo(hx, hy - 5); cx.lineTo(hx + 4.6, hy + 3.5); cx.lineTo(hx - 4.6, hy + 3.5); cx.closePath(); cx.fill(); }
    }
    const a0 = now * 1.4; cx.beginPath(); cx.arc(100, 60, 19, a0, a0 + 4.2); cx.strokeStyle = C.white; cx.lineWidth = 1.3 * u; cx.stroke();
    dot(cx, 100, 60, 14, C.bg); mark(cx, 99, 59, 8, 1, 1.2 * u);
  },
  // 03 Persistent Intelligence: a schedule toward an objective; a change lands, the plan re-forms, the objective holds.
  (cx, p, now, u) => {
    line(cx, [[16, 96], [184, 96]], C.line2, 1.2 * u);
    line(cx, [[176, 96], [176, 70]], C.white, 1.4 * u); cx.fillStyle = C.white; cx.beginPath(); cx.moveTo(176, 70); cx.lineTo(190, 75); cx.lineTo(176, 80); cx.fill();
    const nowX = 16 + ((now * 22) % 150); line(cx, [[nowX, 90], [nowX, 102]], C.metal, 1.2 * u);
    const mv = ease(seg(p, 0.45, 0.8));
    const blocks = [[20, 22, 40, 0, 20], [66, 22, 46, 0, 0], [20, 52, 54, 64, 52], [80, 52, 40, 110, 52]];
    blocks.forEach(([x, y, w, x2, y2], i) => {
      const nx = i === 2 ? lerp(x, 128, mv) : i === 3 ? lerp(x, 86, mv) : x, ny = y; const moving = mv > 0 && mv < 1 && i >= 2;
      box(cx, nx, ny, w, 18, moving ? C.redHi : C.white, 1.3 * u, i % 2 ? C.panel : C.bg);
    });
    const ch = seg(p, 0.2, 0.4); if (ch > 0) { const y = lerp(-10, 52, ease(ch)); box(cx, 22, y, 50, 18, C.metal, 1.3 * u, C.metal); cross(cx, 47, y + 9, 8, C.bg, 1.8 * u); }
    if (p >= 0.88) verifiedBadge(cx, 176, 58, 6);
  },
  // 04 Local AI: a model arrives and the hardware is allocated to it, cell by cell.
  (cx, p, now, u) => {
    const q = ease(seg(p, 0, 0.3)), mx = lerp(4, 40, q);
    [0, 1, 2].forEach((k) => box(cx, mx - 18, 40 + k * 12, 36, 9, C.white, 1.2 * u, k === 1 ? C.white : C.bg));
    line(cx, [[62, 60], [86, 60]], p > 0.3 && p < 0.8 ? RED : C.line2, 1.3 * u);
    box(cx, 90, 16, 98, 88, C.metal, 1.3 * u);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c, f = seg(p, 0.3 + i * 0.018, 0.36 + i * 0.018);
      const x = 96 + c * 15.2, y = 22 + r * 20;
      cx.fillStyle = f ? (i % 7 === 3 ? C.metal : `rgba(244,244,244,${0.5 + 0.5 * f})`) : C.panel; cx.fillRect(x, y, 12, 15);
    }
    for (let k = 0; k < 8; k++) line(cx, [[94 + k * 12.5, 104], [94 + k * 12.5, 110]], C.line2, 1 * u);
  },
  // 05 Permanent Knowledge: documents go into memory; a search finds one answer with its source.
  (cx, p, now, u) => {
    for (let k = 0; k < 4; k++) {
      const q = ease(seg(p, k * 0.08, k * 0.08 + 0.3)), x = lerp(14 + k * 4, 118, q), y = lerp(14 + k * 22, 60, q), a = 1 - seg(p, k * 0.08 + 0.25, k * 0.08 + 0.32);
      if (a <= 0) continue; cx.globalAlpha = a; box(cx, x, y, 18, 22, C.white, 1.2 * u, C.bg);
      [6, 11, 16].forEach((d) => line(cx, [[x + 4, y + d], [x + 14, y + d]], C.metal, 1 * u)); cx.globalAlpha = 1;
    }
    [0, 1, 2].forEach((k) => { cx.beginPath(); cx.ellipse(146, 50 + k * 14, 34, 9, 0, 0, Math.PI * 2); cx.fillStyle = C.bg; cx.fill(); cx.strokeStyle = k === 1 && p > 0.7 ? C.white : C.metal; cx.lineWidth = 1.3 * u; cx.stroke(); });
    const s = seg(p, 0.5, 0.75); if (s > 0) { const x = lerp(30, 120, ease(s)); ring(cx, x, 102, 6, C.white, 1.4 * u); line(cx, [[x + 4, 106], [x + 9, 111]], C.white, 1.6 * u); }
    if (p > 0.72) { const q = seg(p, 0.72, 0.9); line(cx, [[146, 64], [lerp(146, 26, q), lerp(64, 30, q)]], q < 1 ? RED : C.metal, 1.3 * u);
      if (q >= 1) { box(cx, 16, 18, 20, 24, C.white, 1.4 * u, C.bg); check(cx, 26, 30, 9, C.white, 1.6 * u); } }
  },
  // 06 Mathematical Optimization: a tangled route becomes a clean one, then it is checked.
  (cx, p, now, u) => {
    const P = [[30, 30], [70, 18], [120, 22], [168, 40], [160, 88], [110, 100], [56, 92], [28, 66]];
    const bad = [0, 4, 1, 6, 2, 7, 3, 5, 0].map((i) => P[i]), good = [0, 1, 2, 3, 4, 5, 6, 7, 0].map((i) => P[i]);
    const f = seg(p, 0.15, 0.45); cx.globalAlpha = 1 - f * 0.85; line(cx, bad, C.metal, 1.2 * u); cx.globalAlpha = 1;
    const g = seg(p, 0.35, 0.8); if (g > 0) { const h = partial(cx, good, g, g < 1 ? RED : C.white, 1.8 * u); if (g < 1) dot(cx, h[0], h[1], 3, C.redHi); }
    P.forEach(([x, y], i) => { dot(cx, x, y, 4.2, C.bg); ring(cx, x, y, 4.2, C.white, 1.3 * u); });
    cx.fillStyle = C.white; cx.fillRect(26, 26, 8, 8);
    if (p >= 0.88) verifiedBadge(cx, 100, 60, 8);
  },
  // 07 Quantum Computing: a circuit is designed, simulated, then submitted to an external provider only when needed.
  (cx, p, now, u) => {
    [34, 60, 86].forEach((y) => line(cx, [[14, y], [120, y]], C.metal, 1.1 * u));
    const gates = [[30, 34], [30, 60], [58, 86], [86, 34], [86, 60]];
    gates.forEach(([x, y], i) => { const q = seg(p, i * 0.06, i * 0.06 + 0.12); if (!q) return; cx.globalAlpha = q; box(cx, x - 7, y - 7, 14, 14, C.white, 1.3 * u, C.bg); cx.globalAlpha = 1; });
    if (p > 0.3) { line(cx, [[58, 34], [58, 60]], C.white, 1.3 * u); dot(cx, 58, 34, 3, C.white); ring(cx, 58, 60, 5, C.white, 1.3 * u); }
    const s = seg(p, 0.4, 0.6); for (let k = 0; k < 6; k++) { const h = s * (8 + 22 * Math.abs(Math.sin(k * 1.7 + 0.6))); cx.fillStyle = C.white; cx.fillRect(128 + k * 8, 100 - h, 5, h); }
    line(cx, [[124, 102], [176, 102]], C.line2, 1 * u);
    const sub = seg(p, 0.62, 0.85); box(cx, 160, 16, 32, 26, sub >= 1 ? C.white : C.line2, 1.3 * u, C.bg);
    if (sub >= 1) { [0, 1].forEach((r) => [0, 1, 2].forEach((c) => dot(cx, 168 + c * 8, 24 + r * 10, 2, C.white))); }
    if (sub > 0 && sub < 1) { line(cx, [[124, 34], [158, 29]], RED, 1.4 * u); dot(cx, lerp(124, 158, sub), lerp(34, 29, sub), 3, C.redHi); }
    tag(cx, "WHEN NEEDED", 174, 52, C.mute, "center", 6.5);
  },
  // 08 Simulation Laboratory: one decision, three scenarios played forward, the best one chosen before acting.
  (cx, p, now, u) => {
    const ends = [[184, 22], [184, 60], [184, 98]];
    const pts = ends.map(([x, y]) => Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [lerp(18, x, t), lerp(60, y, t) + Math.sin(t * 6 + y) * 5 * t]; }));
    const g = seg(p, 0.05, 0.6), best = 1;
    pts.forEach((pp, k) => { const h = partial(cx, pp, g, p > 0.75 ? (k === best ? C.white : C.line2) : g < 1 ? RED : C.metal, (p > 0.75 && k === best ? 2 : 1.2) * u); if (g < 1) dot(cx, h[0], h[1], 2.6, C.redHi); });
    dot(cx, 18, 60, 5, C.white);
    if (p > 0.62) ends.forEach(([x, y], k) => { const w = seg(p, 0.62, 0.75) * [10, 18, 7][k]; cx.fillStyle = k === best ? C.white : C.metal; cx.fillRect(x - 26 - w, y - 3, w, 6); });
    if (p >= 0.85) verifiedBadge(cx, 172, 46, 6);
  },
  // 09 Autonomous Engineering: code is written, tests run, one fails, an agent repairs it, all pass.
  (cx, p, now, u) => {
    const widths = [60, 44, 70, 36, 56, 48];
    widths.forEach((w, k) => { const q = seg(p, k * 0.05, k * 0.05 + 0.1); const fix = k === 3 && p > 0.55 && p < 0.72; cx.fillStyle = fix ? C.redHi : k % 3 === 1 ? C.metal : C.white; cx.fillRect(14 + (k % 2) * 8, 16 + k * 15, w * q, 5); });
    for (let k = 0; k < 8; k++) {
      const x = 118 + (k % 4) * 18, y = 34 + Math.floor(k / 4) * 28, ran = p > 0.35 + k * 0.025, failed = k === 5 && p < 0.74;
      if (!ran) { ring(cx, x, y, 6, C.line2, 1.2 * u); continue; }
      dot(cx, x, y, 6, failed ? C.metal : C.white);
      if (failed) cross(cx, x, y, 6, C.bg, 1.6 * u); else check(cx, x, y, 7, C.bg, 1.6 * u);
    }
    if (p > 0.55 && p < 0.74) { const q = seg(p, 0.55, 0.65); line(cx, [[154, 62], [lerp(154, 70, q), lerp(62, 63, q)]], RED, 1.4 * u); dot(cx, lerp(154, 70, q), lerp(62, 63, q), 3, C.redHi); }
    if (p >= 0.86) verifiedBadge(cx, 145, 100, 7);
  },
  // 10 Scientific Research: an experiment's points, a fitted curve, a second run that lands on it, a checked proof.
  (cx, p, now, u) => {
    line(cx, [[16, 12], [16, 104], [120, 104]], C.line2, 1.2 * u);
    const f = (x) => 96 - 70 * (1 - Math.exp(-(x - 16) / 34));
    const xs = [24, 36, 50, 64, 80, 96, 112];
    xs.forEach((x, k) => { if (seg(p, k * 0.04, k * 0.04 + 0.05) > 0) dot(cx, x, f(x) + [3, -4, 2, -3, 4, -2, 1][k], 2.8, C.white); });
    const c = seg(p, 0.3, 0.5); if (c > 0) { const pts = Array.from({ length: 30 }, (_, i) => { const x = 18 + i * 3.4; return [x, f(x)]; }); partial(cx, pts, c, c < 1 ? RED : C.metal, 1.4 * u); }
    xs.forEach((x, k) => { if (seg(p, 0.45 + k * 0.03, 0.5 + k * 0.03) > 0) ring(cx, x, f(x) + [2, -3, 3, -2, 3, -3, 2][k], 3.6, C.white, 1.1 * u); });
    const tree = [[150, 24], [136, 52], [164, 52], [128, 80], [144, 80], [172, 80]];
    [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]].forEach(([a, b], k) => { if (p > 0.6 + k * 0.04) line(cx, [tree[a], tree[b]], C.metal, 1.1 * u); });
    tree.forEach(([x, y], k) => { if (p > 0.6 + k * 0.03) { dot(cx, x, y, 4.5, C.bg); ring(cx, x, y, 4.5, C.white, 1.2 * u); } });
    if (p >= 0.88) verifiedBadge(cx, 150, 24, 7);
  },
  // 11 Professional Environments: workspaces tile in, each with its agents, model and tools, joined by a workflow.
  (cx, p, now, u) => {
    const W3 = [[10, 14, 58, 92], [74, 14, 58, 92], [138, 14, 54, 92]];
    W3.forEach(([x, y, w, h], k) => {
      const q = ease(seg(p, k * 0.12, k * 0.12 + 0.3)); if (!q) return; const yy = lerp(y + 30, y, q);
      cx.globalAlpha = q; box(cx, x, yy, w, h, C.white, 1.3 * u, C.bg); cx.fillStyle = C.white; cx.fillRect(x, yy, w, 8);
      const mx = x + w / 2, my = yy + 44;
      if (k === 0) [-10, 0, 10].forEach((d) => dot(cx, mx + d, my, 3.5, C.white));
      if (k === 1) mark(cx, mx, my, 10, 0, 1.2 * u);
      if (k === 2) { line(cx, [[mx - 9, my + 9], [mx + 5, my - 5]], C.white, 2 * u); ring(cx, mx + 7, my - 7, 5, C.white, 1.6 * u); }
      cx.globalAlpha = 1;
    });
    const fl = seg(p, 0.5, 0.85); if (fl > 0) { const pts = [[39, 88], [103, 88], [165, 88]]; cx.setLineDash([3 * u, 5 * u]); cx.lineDashOffset = -now * 20; partial(cx, pts, fl, RED, 1.5 * u); cx.setLineDash([]); [0, 1, 2].forEach((k) => { if (fl * 2 >= k) dot(cx, pts[k][0], pts[k][1], 3, C.white); }); }
  },
  // 12 Universal API: outside apps send requests to QISC and get answers back.
  (cx, p, now, u) => {
    const apps = [[14, 18], [14, 50], [14, 82]];
    apps.forEach(([x, y]) => { box(cx, x, y, 34, 22, C.white, 1.3 * u, C.bg); line(cx, [[x + 5, y + 8], [x + 22, y + 8]], C.metal, 1 * u); line(cx, [[x + 5, y + 14], [x + 28, y + 14]], C.metal, 1 * u); });
    dot(cx, 160, 60, 22, C.bg); ring(cx, 160, 60, 22, C.line2, 1.2 * u); mark(cx, 159, 59, 11, 1, 1.3 * u);
    apps.forEach(([x, y], k) => {
      const a = [x + 34, y + 11], b = [138, 60 + (k - 1) * 8];
      const out = seg(p, 0.1 + k * 0.08, 0.4 + k * 0.08), back = seg(p, 0.5 + k * 0.06, 0.78 + k * 0.06);
      line(cx, [a, b], out > 0 && back < 1 ? RED : C.line2, 1.2 * u);
      if (out > 0 && out < 1) dot(cx, lerp(a[0], b[0], ease(out)), lerp(a[1], b[1], ease(out)), 3, C.redHi);
      if (back > 0 && back < 1) dot(cx, lerp(b[0], a[0], ease(back)), lerp(b[1], a[1], ease(back)), 3, C.white);
      if (back >= 1) check(cx, x + 42, y - 2, 7, C.white, 1.5 * u);
    });
  },
];

// Draw one vignette into a canvas of any size, centred, at a uniform scale.
function paint(view, k, p, now) {
  const { cx, size } = view, { w, h } = size; if (w < 2) return;
  cx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
  cx.fillStyle = C.bg; cx.fillRect(0, 0, w, h);
  const s = Math.min(w / 200, h / 120), ox = (w - 200 * s) / 2, oy = (h - 120 * s) / 2;
  cx.setTransform(size.dpr * s, 0, 0, size.dpr * s, size.dpr * ox, size.dpr * oy);
  V[k](cx, p, now, Math.max(0.7, 1 / s) * (s > 2 ? 1.6 : 1));
  cx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
}

// ---- the component ----------------------------------------------------------------------------------------------------
const root = document.getElementById("caps");
if (root) start(root);

function start(root) {
  const still = reducedMotion();
  const grid = root.querySelector(".cp-grid"), dlg = root.querySelector(".cp-dlg"), pauseBtn = root.querySelector(".cp-pause");
  grid.innerHTML = CAPS.map(([t, d, note], i) => `<li><button class="cp-box" type="button" id="cp-${i}" tabindex="${i ? -1 : 0}" aria-haspopup="dialog" aria-describedby="cp-d-${i}">
    <span class="cp-n" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><canvas aria-hidden="true"></canvas>
    <span class="cp-t">${t}</span><span class="cp-d" id="cp-d-${i}">${d}${note ? ` ${note}` : ""}</span><i class="cp-pg" aria-hidden="true"><i></i></i></button></li>`).join("");
  const boxes = [...grid.querySelectorAll(".cp-box")], bars = boxes.map((b) => b.querySelector(".cp-pg i"));
  let cur = 0, t = 0, open = -1, openT = 0, userPaused = false, focusIn = false, big = null;
  const views = [];
  function idle(k) { if (views[k]) paint(views[k], k, 1, 1.2); }
  boxes.forEach((b, k) => { views[k] = fitCanvas(b.querySelector("canvas"), () => idle(k)); idle(k); });
  big = fitCanvas(dlg.querySelector("canvas"), () => { if (big && open >= 0) paint(big, open, 1, 0); });
  hapticToggles();
  const ty = typedCaption(root.querySelector(".cp-ty"), { cps: 70, erase: 160 });

  function setCur(k) {
    const prev = cur; cur = (k + CAPS.length) % CAPS.length; t = 0;
    boxes[prev].classList.remove("on"); bars[prev].style.transform = "scaleX(0)"; idle(prev);
    boxes[cur].classList.add("on");
  }
  function openBox(k) {
    open = k; openT = 0;
    dlg.querySelector(".cp-dn").textContent = String(k + 1).padStart(2, "0");
    dlg.querySelector("h3").textContent = CAPS[k][0];
    dlg.querySelector(".cp-dt").textContent = CAPS[k][1];
    const note = dlg.querySelector(".cp-note"); note.textContent = CAPS[k][2] || ""; note.hidden = !CAPS[k][2];
    if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    paint(big, k, 1, 0); doubleTick();
  }
  dlg.addEventListener("close", () => { const k = open; open = -1; if (k >= 0) { setCur(k); boxes[k].focus(); } });
  dlg.querySelector(".cp-close").addEventListener("click", () => { tick(); dlg.close(); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   // a click on the backdrop closes it
  boxes.forEach((b, k) => b.addEventListener("click", () => openBox(k)));
  // Arrow keys move between boxes in the grid as it is laid out now (4, 3 or 2 across); Home and End jump.
  grid.addEventListener("keydown", (e) => {
    const k = boxes.indexOf(document.activeElement); if (k < 0) return;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const to = { ArrowRight: k + 1, ArrowLeft: k - 1, ArrowDown: k + cols, ArrowUp: k - cols, Home: 0, End: CAPS.length - 1 }[e.key];
    if (to == null || to < 0 || to >= CAPS.length) return;
    e.preventDefault(); boxes[k].tabIndex = -1; boxes[to].tabIndex = 0; boxes[to].focus(); tick();
    if (!still) setCur(to);
  });
  grid.addEventListener("focusin", () => { focusIn = true; const k = boxes.indexOf(document.activeElement); if (k >= 0 && !still && k !== cur) setCur(k); });
  grid.addEventListener("focusout", (e) => { if (!grid.contains(e.relatedTarget)) focusIn = false; });
  pauseBtn?.addEventListener("click", () => { userPaused = !userPaused; pauseBtn.setAttribute("aria-pressed", String(userPaused)); pauseBtn.textContent = userPaused ? "Play" : "Pause"; tick(); });

  if (still) { root.classList.add("still"); return; }
  boxes[0].classList.add("on");
  onScreenLoop(root, (dt, now) => {
    if (open >= 0) {   // the open box loops its vignette slowly; the grid holds where it was
      openT += dt; const per = 3.6; const q = (openT % per) / per;
      paint(big, open, Math.min(1, q / 0.8), now); return;
    }
    if (!userPaused && !focusIn) { t += dt; if (t >= SLOT) setCur(cur + 1); }
    const q = t / SLOT;
    ty.say(`${String(cur + 1).padStart(2, "0")} · ${SAYS[cur]}`, { announce: false }); ty.step(dt);   // the boxes hold the real text
    paint(views[cur], cur, Math.min(1, q / 0.82), now);
    bars[cur].style.transform = `scaleX(${q.toFixed(4)})`;
  });
}
