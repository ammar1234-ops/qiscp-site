// Assemble your intelligence (preview, 7 Dec 2026, APR-000580): four stages, drawn live on one canvas.
//   01 Speed           MEASURED      200 day-plan problems: solve times drawn as curves, medians counted in.
//   02 Checked         MEASURED      answers re-checked by an independent planner and verifier, a tick per check;
//                                    the hosted API acceptance run; and PROOF 01, which was NOT met, shown as it is.
//   03 Self-improvement ILLUSTRATION a seat works, is measured, proposes a change to itself, tests it on held-out
//                                    work; a win is promoted to a new version, a loss is rolled back.
//   04 Many companies  ILLUSTRATION many seats in many company workspaces learning in parallel; a proven win is
//                                    offered to the same seat elsewhere and each company tests it before adopting it.
// Stages 03 and 04 are labelled Illustration on the canvas and in the step list: the loop is in development and has
// no results yet, so they carry no figures that stand for anything measured.
// The typed captions never pause (Ammar, 7 Dec 2026, APR-000578/579): while the drawing holds on hover, a tap or Pause,
// they keep typing and cycling through the stage's sentences. Under reduced motion all four stages are drawn once,
// finished, with the full sentences as text.
import { C, FONT, clamp, lerp, ease, fitCanvas, onScreenLoop, check, cross, verifiedBadge, reducedMotion } from "./kit.js";
import { typedCaption, haptic, hapticToggles } from "./motion.js";

// ---- MEASURED DATA -------------------------------------------------------------------------------------------------
// Source: quant-intelligence-systems benchmarks/results/itinerary_2026-11-29.json (commit a31092f), written by
// benchmarks/itinerary_bench.py: 200 seeded day-plan problems (3 to 8 stops), one Windows PC, Python 3.12.10.
// "ms" is in-process solve time for one problem; verification is excluded. Each answer is re-checked by
// qis.verification (never by the solver that made it) and compared with LetsNavi's separately written planner.py.
// The 200 per-problem solve times, sorted, for the QISC exact solver ("exact") and for CP-SAT (8 workers):
const EXACT = [0.044,0.049,0.049,0.056,0.06,0.06,0.061,0.064,0.064,0.065,0.066,0.067,0.068,0.069,0.07,0.072,0.074,0.075,0.076,0.078,0.083,0.084,0.085,0.086,0.086,0.087,0.088,0.092,0.092,0.093,0.094,0.095,0.096,0.096,0.097,0.098,0.098,0.101,0.102,0.108,0.109,0.111,0.112,0.115,0.116,0.118,0.123,0.124,0.125,0.126,0.129,0.135,0.135,0.136,0.138,0.139,0.139,0.139,0.139,0.14,0.14,0.14,0.141,0.141,0.142,0.143,0.143,0.149,0.159,0.168,0.17,0.174,0.175,0.176,0.182,0.195,0.198,0.198,0.202,0.203,0.205,0.207,0.209,0.209,0.209,0.212,0.216,0.247,0.25,0.251,0.255,0.259,0.282,0.286,0.303,0.305,0.318,0.32,0.341,0.356,0.357,0.362,0.368,0.386,0.4,0.407,0.41,0.431,0.441,0.455,0.471,0.476,0.484,0.486,0.492,0.527,0.587,0.625,0.64,0.652,0.679,0.709,0.756,0.786,0.802,0.804,0.811,0.825,0.833,0.851,0.854,0.992,1.019,1.027,1.035,1.061,1.117,1.145,1.156,1.162,1.18,1.205,1.242,1.263,1.273,1.296,1.297,1.319,1.324,1.333,1.362,1.369,1.44,1.497,1.506,1.521,1.557,1.74,1.761,1.792,1.926,1.943,1.99,2.031,2.172,2.513,2.649,2.719,2.723,2.997,3.053,3.175,3.246,3.311,3.503,3.507,3.748,3.788,3.87,4.023,4.357,4.618,4.859,5.092,5.229,5.36,5.372,5.989,6.079,6.556,6.73,7.082,7.6,8.921,9.003,15.513,15.636,17.444,17.839,40.501];
const CPSAT = [4.49,4.97,5.39,5.42,5.48,5.85,6.37,6.51,6.84,6.96,7.11,7.2,7.31,7.36,7.55,7.66,7.72,8.15,8.15,8.41,8.46,8.61,8.65,8.68,8.68,8.86,8.97,9.05,9.13,9.19,9.25,9.46,9.7,9.72,9.77,9.79,9.94,10.02,10.18,10.35,10.45,10.59,10.6,10.82,10.82,10.88,10.93,10.99,11.06,11.15,11.2,11.25,11.44,11.48,11.59,11.61,11.73,11.83,11.86,11.86,12.02,12.07,12.12,12.16,12.27,12.35,12.36,12.38,12.49,12.66,12.7,12.74,12.76,12.84,12.91,12.96,12.98,13.22,13.27,13.34,13.36,13.46,13.53,13.55,13.67,13.73,13.85,13.92,13.94,14.01,14.05,14.23,14.32,14.34,14.41,14.77,14.79,14.9,15.15,15.23,15.38,15.61,15.67,15.77,15.87,15.89,15.98,16.01,16.07,16.12,16.38,16.43,16.78,16.83,16.93,17.01,17.27,17.3,17.45,17.51,17.57,17.64,17.66,17.67,17.7,17.75,17.93,18.01,18.06,18.07,18.14,18.14,18.15,18.57,18.66,18.72,18.75,18.8,18.8,19,19.09,19.18,19.22,19.32,19.38,19.49,19.77,19.79,19.93,19.99,20.08,20.42,20.64,21.27,21.3,21.6,21.66,21.71,22.25,22.41,22.6,22.86,22.88,22.93,23.22,23.31,23.36,23.53,23.84,24.19,24.63,24.75,24.81,24.89,25.17,25.19,25.36,25.55,25.74,26.09,26.18,27.24,29.38,29.77,30.3,30.96,31.23,32.73,33.37,33.38,34.54,37.09,37.45,39.88,41.16,42.41,42.45,59.81,62.97,68.26];
// Same file, "summary" block: p50 per method, p95 for exact; agreement_pct and verified_pct 100 for all three methods.
const M = {
  exactP50: 0.357, exactP95: 6.556, cpsatP50: 15.378, annealP50: 72.894,   // itinerary_2026-11-29.json summary
  agree: 200, of: 200,                // rows[].exact.agrees with LetsNavi planner.py: 200 of 200
  verified: 600, verifiedOf: 600,     // rows[].{exact,cpsat,anneal}.verified: 3 x 200, all true
  api: 29, apiOf: 29,                 // ~/.qis/directives/SHIP_QISCP_GAP_LEDGER.md row 38: hosted acceptance 29/29 live
  // PROOF 01, pre-registered, NOT MET: research/frontier/proof01/results_main.json, as reported in
  // docs/reviews/fourth-review-proposal-2026-12-05.md line 71: QISC 155/192, HiGHS 172, SCIP 173, CP-SAT 175.
  p01: 155, p01Of: 192, p01Cpsat: 175, p01Highs: 172, p01Scip: 173,
};
const P95_AT = EXACT.indexOf(M.exactP95), P50_AT = 100;

const chart = document.getElementById("chart");
if (chart) start(chart);

function start(chart) {
  const fig = chart.querySelector(".hqs"), cv = fig.querySelector("canvas"), empty = chart.querySelector(".hq-empty");
  const pauseBtn = fig.querySelector(".hq-pause"), cap = typedCaption(fig.querySelector(".tcap"));
  const stepBtns = [...fig.querySelectorAll(".rsi-steps button")];
  const still = reducedMotion();
  if (still) fig.classList.add("still");

  let depts = [];   // [{ name, seats:[a,b] }]
  const names = (l) => (l.length <= 1 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
  const seatName = () => (depts.length ? depts[0].seats[0] : "Planner");

  // ---- stages ------------------------------------------------------------------------------------------------------
  const STAGES = [
    { dur: 10.5, kind: "m", title: "Speed", draw: speed, caps: () => [
      "Measured: 200 day-plan problems, 3 to 8 stops each, solved on one PC.",
      `The QISC exact solver's median is ${M.exactP50} ms; 95% finish within ${M.exactP95} ms.`,
      `On the same 200 problems, CP-SAT's median is ${M.cpsatP50} ms and annealing's ${M.annealP50} ms.`] },
    { dur: 11.5, kind: "m", title: "Checked", draw: checked, caps: () => [
      "Every answer is re-checked by a separate verifier, never by the solver that made it.",
      `${M.agree} of ${M.of} answers match an independently written planner. The hosted API passes ${M.api} of ${M.apiOf} live checks.`,
      `Misses are shown too: on ${M.p01Of} unseen hard problems QISC solved ${M.p01}; CP-SAT solved ${M.p01Cpsat}. Not met yet.`] },
    { dur: 14.5, kind: "i", title: "Self-improvement", draw: loop, caps: () => [
      `Illustration: the ${seatName().toLowerCase()} seat does its work, and the work is measured.`,
      "It proposes a change to itself and tests it on held-out work it has not seen.",
      "A change that wins becomes the next version; one that loses is rolled back. This loop is in development."] },
    { dur: 11.5, kind: "i", title: "Many companies", draw: companies, caps: () => [
      depts.length ? `Illustration: ${names(depts.map((d) => d.name))} seats in many companies, each learning in parallel.` : "Choose at least one department.",
      "A proven win is offered to the same seat in other companies.",
      "Each company tests it on its own held-out work before it is adopted."] },
  ];
  const CAP_AT = [0, 0.36, 0.68];
  const ALT = () => "Four stages. Measured: 200 day-plan problems; QISC exact median " + M.exactP50 + " ms, 95% within " + M.exactP95 + " ms; CP-SAT median " + M.cpsatP50 + " ms; annealing " + M.annealP50 + " ms. "
    + `${M.agree} of ${M.of} answers match an independent planner; ${M.verified} of ${M.verifiedOf} pass a separate verifier; hosted API acceptance ${M.api} of ${M.apiOf}. `
    + `PROOF 01, not met: QISC solved ${M.p01} of ${M.p01Of} unseen hard problems, CP-SAT ${M.p01Cpsat}. `
    + "Illustration, in development: a seat measures its work, proposes a change to itself, tests it on held-out work, promotes a win as a new version or rolls a loss back, and offers proven wins to the same seat in other companies.";

  // ---- small drawing helpers -------------------------------------------------------------------------------------
  let cx = null, NAR = false;
  const CH = "'Chakra Petch', Archivo, sans-serif";
  function txt(s, x, y, { size = 12, weight = 500, color = C.text, align = "left", base = "middle", font = FONT } = {}) {
    cx.font = `${weight} ${size}px ${font}`; cx.textAlign = align; cx.textBaseline = base; cx.fillStyle = color; cx.fillText(s, x, y);
    return cx.measureText(s).width;
  }
  const pop = (t, t0, d = 0.35) => clamp((t - t0) / d);
  const popScale = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 0.25 * Math.sin(p * Math.PI) );
  function popText(s, x, y, p, opt) {
    if (p <= 0) return;
    cx.save(); cx.globalAlpha = clamp(p * 2); cx.translate(x, y); const k = popScale(p); cx.scale(k, k); txt(s, 0, 0, opt); cx.restore();
  }
  function line(x0, y0, x1, y1, color = C.line2, w = 1, dash) {
    cx.beginPath(); if (dash) cx.setLineDash(dash); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.strokeStyle = color; cx.lineWidth = w; cx.stroke(); cx.setLineDash([]);
  }
  function head(x, y, ang, s = 6, color = C.mute) {
    cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - s * Math.cos(ang - 0.45), y - s * Math.sin(ang - 0.45));
    cx.moveTo(x, y); cx.lineTo(x - s * Math.cos(ang + 0.45), y - s * Math.sin(ang + 0.45)); cx.strokeStyle = color; cx.lineWidth = 1.4; cx.stroke();
  }
  // An arrow drawn from (x0,y0) toward (x1,y1) up to fraction p.
  function arrow(x0, y0, x1, y1, p, color = C.mute, dash) {
    if (p <= 0) return; const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
    line(x0, y0, x, y, color, 1.3, dash); if (p >= 1) head(x1, y1, Math.atan2(y1 - y0, x1 - x0), 6, color);
  }
  function rrect(x, y, w, h, r = 4) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); }
  // A "model" chip: a dark rounded square with a grid of dots, lit dots while it works.
  function chip(x, y, s, { dashed = false, busy = 0, now = 0, ring = 0 } = {}) {
    rrect(x - s / 2, y - s / 2, s, s, s * 0.12); cx.fillStyle = C.panel; cx.fill();
    if (dashed) cx.setLineDash([4, 4]); cx.strokeStyle = dashed ? C.metal : C.line2; cx.lineWidth = 1.2; cx.stroke(); cx.setLineDash([]);
    const n = s > 40 ? 7 : 5, g = s * 0.62 / (n - 1);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const lit = busy > 0 && Math.sin(now * 6 + i * 1.7 + j * 2.3) > 0.55;
      cx.beginPath(); cx.arc(x - s * 0.31 + i * g, y - s * 0.31 + j * g, Math.max(1, s * 0.022), 0, Math.PI * 2);
      cx.fillStyle = lit ? C.white : "#5d6067"; cx.fill();
    }
    if (ring > 0) { rrect(x - s / 2 - 4, y - s / 2 - 4, s + 8, s + 8, s * 0.16); cx.strokeStyle = `rgba(213,30,41,${ring})`; cx.lineWidth = 2; cx.stroke(); }
  }
  // Stage header: number and title at top left, MEASURED or ILLUSTRATION at top right.
  function header(R, i) {
    const S = STAGES[i], fs = NAR ? 11 : 12;
    txt(`0${i + 1}`, R.x + 16, R.y + 22, { size: fs, weight: 600, color: C.mute });
    txt(S.title.toUpperCase(), R.x + 40, R.y + 22, { size: fs, weight: 600, color: C.white });
    const label = S.kind === "m" ? "MEASURED" : "ILLUSTRATION";
    cx.font = `600 ${fs - 1}px ${FONT}`; const w = cx.measureText(label).width + 14, x = R.x + R.w - 16 - w;
    cx.beginPath(); cx.rect(x, R.y + 13, w, 18); if (S.kind === "i") cx.setLineDash([3, 3]);
    cx.strokeStyle = S.kind === "m" ? C.white : C.metal; cx.lineWidth = 1; cx.stroke(); cx.setLineDash([]);
    txt(label, x + 7, R.y + 22.5, { size: fs - 1, weight: 600, color: S.kind === "m" ? C.white : C.mute });
  }
  function foot(R, s) { txt(s, R.x + 16, R.y + R.h - 14, { size: NAR ? 10 : 11, color: "#6f7278" }); }
  // Axes drawn live: y up, then x across.
  function axes(A, p) {
    const py = clamp(p * 2), px = clamp(p * 2 - 1);
    if (py > 0) { line(A.x, A.y + A.h, A.x, A.y + A.h - A.h * py, C.metal, 1.2); if (py >= 1) head(A.x, A.y - 2, -Math.PI / 2, 6, C.metal); }
    if (px > 0) { line(A.x, A.y + A.h, A.x + A.w * px, A.y + A.h, C.metal, 1.2); if (px >= 1) head(A.x + A.w + 4, A.y + A.h, 0, 6, C.metal); }
  }
  const fmt = (v, d) => v.toFixed(d);

  // ---- 01 Speed (measured) ----------------------------------------------------------------------------------------
  function speed(R, t) {
    header(R, 0);
    const fs = NAR ? 10.5 : 12, top = R.y + 50, bot = R.y + R.h - 34;
    const A = NAR ? { x: R.x + 52, y: top + 44, w: R.w - 52 - 26, h: (bot - top) * 0.5 } : { x: R.x + 64, y: top + 48, w: R.w * 0.56 - 64, h: bot - top - 84 };
    const P = NAR ? { x: R.x + 16, y: A.y + A.h + 38, w: R.w - 32 } : { x: R.x + R.w * 0.62, y: top + 40, w: R.w * 0.38 - 20 };
    const ly = (v) => A.y + A.h - (Math.log10(v) + 2) / 4 * A.h, lx = (i) => A.x + (i / 199) * A.w;
    const pa = clamp(t / 0.9); axes(A, pa);
    // decade gridlines and labels
    [0.01, 0.1, 1, 10, 100].forEach((v, k) => {
      const a = clamp(pa * 5 - k * 0.6); if (a <= 0) return; cx.globalAlpha = a;
      if (v > 0.01) line(A.x + 1, ly(v), A.x + A.w, ly(v), "#1b1c20", 1);
      txt(v >= 1 ? `${v} ms` : `${v} ms`, A.x - 8, ly(v), { size: fs - 1, color: C.mute, align: "right" }); cx.globalAlpha = 1;
    });
    if (pa >= 1) txt("200 problems, fastest to slowest", A.x + A.w, A.y + A.h + 16, { size: fs - 1, color: C.mute, align: "right" });
    // the two curves, drawn together
    const pc = clamp((t - 1.0) / 3.4), n = Math.max(0, Math.round(ease(pc) * 200));
    const curve = (D, color, w) => { if (n < 2) return; cx.beginPath(); for (let i = 0; i < n; i++) { const x = lx(i), y = ly(D[i]); i ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.strokeStyle = color; cx.lineWidth = w; cx.lineJoin = "round"; cx.stroke();
      if (n < 200) { cx.beginPath(); cx.arc(lx(n - 1), ly(D[n - 1]), 3, 0, Math.PI * 2); cx.fillStyle = color; cx.fill(); } };
    curve(CPSAT, C.metal, 1.5); curve(EXACT, C.white, 2.2);
    // the counter and the legend, above the chart
    if (t > 0.9) {
      const cy = top + 14;
      txt(String(n), A.x, cy, { size: NAR ? 24 : 30, weight: 700, color: C.white, font: CH });
      cx.font = `700 ${NAR ? 24 : 30}px ${CH}`; const w = cx.measureText(String(n)).width;
      txt(`/ 200 solved`, A.x + w + 8, cy + 2, { size: fs, color: C.mute });
      const lgx = NAR ? A.x : A.x + A.w * 0.5, lgy = NAR ? cy + 24 : cy;
      line(lgx, lgy, lgx + 18, lgy, C.white, 2.2); txt("QISC exact", lgx + 24, lgy, { size: fs, color: C.white });
      const lg2 = lgx + (NAR ? 112 : 120); line(lg2, lgy, lg2 + 18, lgy, C.metal, 1.5); txt("CP-SAT, 8 workers", lg2 + 24, lgy, { size: fs, color: C.mute });
    }
    // median and 95th percentile markers on the QISC curve
    const marker = (i, v, t0, label, above) => {
      const p = pop(t, t0); if (p <= 0) return;
      const x = lx(i), y = ly(v);
      line(A.x, y, lerp(A.x, x, ease(clamp(p * 1.5))), y, "rgba(244,244,244,0.5)", 1, [3, 4]);
      cx.beginPath(); cx.arc(x, y, 4.5 * popScale(p), 0, Math.PI * 2); cx.fillStyle = C.red; cx.fill();
      popText(label, x - 10, y + (above ? -16 : 16), p, { size: fs + 1, weight: 600, color: C.white, align: "right" });
    };
    marker(P50_AT, M.exactP50, 4.7, `median ${M.exactP50} ms`, true);
    marker(P95_AT, M.exactP95, 5.5, `95% within ${M.exactP95} ms`, true);
    // median comparison: bars on a log scale; the number counts up and lands on the measured value
    const pb = clamp((t - 6.1) / 1.6);
    if (t > 5.9) {
      txt("Median solve time, same 200 problems", P.x, P.y, { size: fs, weight: 600, color: C.white });
      const rows = [["QISC exact", M.exactP50, C.white], ["CP-SAT, 8 workers", M.cpsatP50, C.metal], ["Simulated annealing", M.annealP50, "#5d6067"]];
      const bw = P.w - (NAR ? 196 : 96), gap = NAR ? 26 : 44;
      rows.forEach(([nm, v, col], k) => {
        const y = P.y + 22 + k * gap, e = ease(clamp(pb * 1.4 - k * 0.2)), L = (Math.log10(v) + 2) / 4;
        if (NAR) { txt(nm, P.x, y + 5, { size: fs, color: C.text }); }
        else txt(nm, P.x, y + 2, { size: fs, color: C.text });
        const bx = NAR ? P.x + 124 : P.x, by = NAR ? y : y + 12;
        cx.fillStyle = "#1b1c20"; cx.fillRect(bx, by, bw, 9);
        cx.fillStyle = col; cx.fillRect(bx, by, bw * L * e, 9);
        const shown = e >= 1 ? v : Math.pow(10, lerp(-2, Math.log10(v), e));
        if (e > 0) txt(`${fmt(shown, 3)} ms`, bx + bw + 8, by + 5, { size: fs + (e >= 1 ? 1 : 0), weight: 600, color: e >= 1 ? C.white : C.mute, font: CH });
      });
    }
    foot(R, NAR ? "Measured 29 Nov 2026 · one PC · solve time only" : "Measured 29 Nov 2026 · 3 to 8 stops per plan · one Windows PC · solve time only, checks excluded");
  }

  // ---- 02 Checked (measured) --------------------------------------------------------------------------------------
  function grid(x, y, w, n, pass, shown, pitch) {
    const cols = Math.max(1, Math.floor(w / pitch)), s = pitch - 3;
    for (let i = 0; i < n; i++) {
      const gx = x + (i % cols) * pitch, gy = y + Math.floor(i / cols) * pitch;
      if (i < shown && i < pass) { cx.fillStyle = C.white; cx.fillRect(gx, gy, s, s); if (s >= 9) check(cx, gx + s / 2, gy + s / 2, s * 0.62, C.bg, 1.4); }
      else if (i < shown) { cx.strokeStyle = C.metal; cx.lineWidth = 1; cx.strokeRect(gx + 0.5, gy + 0.5, s - 1, s - 1); cross(cx, gx + s / 2, gy + s / 2, s * 0.5, C.metal, 1.1); }
      else { cx.strokeStyle = "#1f2024"; cx.lineWidth = 1; cx.strokeRect(gx + 0.5, gy + 0.5, s - 1, s - 1); }
    }
    return Math.ceil(n / cols) * pitch;
  }
  function checked(R, t, now) {
    header(R, 1);
    const fs = NAR ? 10.5 : 12, pitch = NAR ? 13 : 16;
    // the pipeline: solver -> answer -> independent verifier -> tick
    const py = R.y + 66, s = NAR ? 28 : 34, x0 = R.x + 16 + s / 2, x1 = NAR ? R.x + R.w * 0.5 : R.x + 250, x2 = NAR ? R.x + R.w - 40 : R.x + 470;
    const pp = clamp(t / 0.8);
    cx.globalAlpha = pp;
    chip(x0, py, s, { busy: 1, now }); txt("Solver", x0 + s / 2 + 8, py - 6, { size: fs, color: C.white }); txt("makes the answer", x0 + s / 2 + 8, py + 8, { size: fs - 1, color: C.mute });
    chip(x1, py, s, { dashed: true }); txt("Verifier", x1 + s / 2 + 8, py - 6, { size: fs, color: C.white }); txt("separate code", x1 + s / 2 + 8, py + 8, { size: fs - 1, color: C.mute });
    const ax0 = x0 + s / 2 + (NAR ? 100 : 120), ax1 = x1 - s / 2 - 6;
    if (ax1 > ax0 + 10) arrow(ax0, py, ax1, py, 1, C.mute);
    const u = ((t * 0.9) % 1); if (t > 0.8 && ax1 > ax0 + 10) { cx.beginPath(); cx.arc(lerp(ax0, ax1, ease(u)), py, 3, 0, Math.PI * 2); cx.fillStyle = C.redHi; cx.fill(); }
    if (!NAR) { arrow(x1 + s / 2 + 100, py, x2 - 14, py, 1, C.mute); txt("passes", x2 + 16, py, { size: fs, color: C.white }); }
    verifiedBadge(cx, NAR ? R.x + R.w - 26 : x2, py, 9, t > 0.8 ? 0.6 + 0.4 * Math.abs(Math.sin(now * 2)) : 0.4);
    cx.globalAlpha = 1;

    const top = py + s / 2 + 22;
    const col = (lab, sub, n, pass, t0, t1, x, y, w, cnt) => {
      const shown = Math.floor(clamp((t - t0) / (t1 - t0)) * n), ok = Math.min(shown, pass);
      txt(lab, x, y, { size: fs, weight: 600, color: C.white });
      let yy = y + 10; if (sub) { txt(sub, x, y + 15, { size: fs - 1, color: C.mute }); yy += 14; }
      const h = grid(x, yy + 4, w, n, pass, shown, pitch);
      if (t > t0) txt(cnt ? cnt(ok, shown) : `${ok}/${n}`, x + w, y, { size: fs + 3, weight: 700, color: C.white, align: "right", font: CH });
      return yy + 4 + h;
    };
    let endA, endB, endC;
    if (NAR) {
      const W = R.w - 32, x = R.x + 16;
      endA = col("Matches an independent planner", null, M.of, M.agree, 1.0, 3.6, x, top, W);
      endB = col("Hosted API acceptance, live", null, M.apiOf, M.api, 4.0, 5.2, x, endA + 16, W);
      endC = col("PROOF 01: 192 unseen hard problems", "solved to proven optimum in the time limit", M.p01Of, M.p01, 5.6, 8.4, x, endB + 16, W);
    } else {
      const W = R.w * 0.45, xa = R.x + 16, xc = R.x + R.w * 0.53;
      endA = col("Matches an independently written planner", `and ${M.verified}/${M.verifiedOf} answers from 3 methods pass a separate verifier`, M.of, M.agree, 1.0, 3.6, xa, top, W);
      endB = col("Hosted API acceptance, live", null, M.apiOf, M.api, 4.0, 5.2, xa, endA + 22, W);
      endC = col("PROOF 01: 192 unseen hard problems", "solved to proven optimum within the time limit (pre-registered)", M.p01Of, M.p01, 5.6, 8.4, xc, top, W);
    }
    const pA = pop(t, 3.7); if (pA > 0) { /* all 200 agree */ }
    // The honest result: PROOF 01 was not met. Shown as it is, never as a win.
    const pn = pop(t, 8.7);
    if (pn > 0) {
      const x = NAR ? R.x + 16 : R.x + R.w * 0.53, y = endC + 16;
      cx.globalAlpha = clamp(pn * 2);
      cx.font = `600 ${fs - 1}px ${FONT}`; const w = cx.measureText("NOT MET").width + 12;
      cx.strokeStyle = C.white; cx.lineWidth = 1; cx.strokeRect(x + 0.5, y - 9.5, w, 18); txt("NOT MET", x + 6, y, { size: fs - 1, weight: 600, color: C.white });
      txt(`CP-SAT ${M.p01Cpsat} · SCIP ${M.p01Scip} · HiGHS ${M.p01Highs} of ${M.p01Of}`, x + w + 10, y, { size: fs, color: C.text });
      cx.globalAlpha = 1;
    }
    foot(R, NAR ? "Measured Nov to Dec 2026 · a tick per check" : "Measured · day plans 29 Nov 2026 · PROOF 01 4 Dec 2026 · hosted API acceptance Dec 2026 · a tick per check, a cross per miss");
  }

  // ---- 03 Self-improvement loop (illustration) -------------------------------------------------------------------
  // Illustrative iterations only: no units, no figures. Pass = promoted to the next version; fail = rolled back.
  const ITERS = [[0.11, 1], [-0.06, 0], [0.08, 1], [-0.03, 0], [0.12, 1], [0.07, 1], [-0.05, 0], [0.09, 1]];
  const LS = 1.0, IT = 1.45;
  function loop(R, t, now) {
    header(R, 2);
    const fs = NAR ? 10.5 : 12;
    if (!depts.length) { txt("Choose at least one department.", R.x + R.w / 2, R.y + R.h / 2, { size: 14, color: C.mute, align: "center" }); return; }
    const r = NAR ? Math.min(R.w * 0.28, 100) : Math.min(R.w * 0.17, R.h * 0.3);
    const c = NAR ? { x: R.x + R.w / 2, y: R.y + 70 + r } : { x: R.x + R.w * 0.29, y: R.y + R.h * 0.53 };
    const A = NAR ? { x: R.x + 34, y: c.y + r + 54, w: R.w - 34 - 30, h: 0 } : { x: R.x + R.w * 0.56, y: R.y + 100, w: R.w * 0.38, h: R.h - 190 };
    if (NAR) A.h = R.y + R.h - 44 - A.y;
    const N = ITERS.length, done = clamp((t - LS) / IT, 0, N), k = Math.min(N - 1, Math.floor(done)), u = done >= N ? 1 : done - k;
    // versions so far
    let ver = 1, lvl = 0.18; const pts = [{ i: 0, y: lvl, ok: 1, v: 1 }];
    for (let i = 0; i < N; i++) {
      const at = i < k || done >= N ? 1 : i === k ? u : 0; if (at < 0.6) break;
      const [d, ok] = ITERS[i]; pts.push({ i: i + 1, y: lvl + d, ok, v: ok ? ver + 1 : ver, base: lvl, prom: at >= 0.8 });
      if (ok && at >= 0.8) { ver++; lvl += d; } else if (!ok) { /* rolled back: level stays */ }
    }
    // the loop ring, drawn live
    const pr = clamp(t / 0.8);
    cx.beginPath(); cx.arc(c.x, c.y, r, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); cx.strokeStyle = C.line2; cx.lineWidth = 1.4; cx.stroke();
    const NODES = NAR ? ["Work", "Measure", "Propose", "Held-out|test", "Promote|or roll back"] : ["Do the work", "Measure it", "Propose a change", "Test on held-out work", "Promote|or roll back"];
    const ANG = [-90, -18, 54, 126, 198].map((a) => a * Math.PI / 180);
    const running = t >= LS && done < N;
    if (running) { // the lit arc from the last node to the packet
      const a0 = -Math.PI / 2, a1 = a0 + u * Math.PI * 2;
      cx.beginPath(); cx.arc(c.x, c.y, r, a0, a1); cx.strokeStyle = "rgba(213,30,41,0.85)"; cx.lineWidth = 2; cx.stroke();
      cx.beginPath(); cx.arc(c.x + Math.cos(a1) * r, c.y + Math.sin(a1) * r, 4.5, 0, Math.PI * 2); cx.fillStyle = C.redHi; cx.fill();
    }
    ANG.forEach((a, i) => {
      if (pr < (i + 1) / 5) return;
      const x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r, on = running && u * 5 >= i && u * 5 < i + 1;
      cx.beginPath(); cx.arc(x, y, 6, 0, Math.PI * 2); cx.fillStyle = on ? C.white : C.bg; cx.fill(); cx.strokeStyle = on ? C.white : C.metal; cx.lineWidth = 1.2; cx.stroke();
      const lx = x + Math.cos(a) * 14, ly = y + Math.sin(a) * 14 + (i === 0 ? -2 : 0);
      const al = Math.cos(a) > 0.3 ? "left" : Math.cos(a) < -0.3 ? "right" : "center";
      const ls = NODES[i].split("|");
      ls.forEach((l, j) => txt(l, lx, ly + (j - (ls.length - 1) / 2) * (fs + 3), { size: fs, weight: on ? 600 : 500, color: on ? C.white : C.mute, align: al }));
      head(c.x + Math.cos(a + 0.25) * r, c.y + Math.sin(a + 0.25) * r, a + 0.25 + Math.PI / 2, 5, C.metal);
    });
    // the result at the test node for the current iteration
    if (running && u >= 0.6) {
      const a = ANG[3], x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r, ok = ITERS[k][1];
      if (ok) verifiedBadge(cx, x, y, 8); else { cx.beginPath(); cx.arc(x, y, 8, 0, Math.PI * 2); cx.fillStyle = C.panel; cx.fill(); cross(cx, x, y, 8, C.white, 1.6); }
      if (u >= 0.8) txt(ok ? "promoted" : "rolled back", c.x, c.y + (NAR ? 48 : 60) / 2 + 38, { size: fs, weight: 600, color: ok ? C.redHi : C.mute, align: "center" });
    }
    // the seat in the middle: its version, and a dashed candidate while a change is on trial
    const cs = NAR ? 48 : 60, promoted = running && u >= 0.8 && ITERS[k][1];
    chip(c.x, c.y + 6, cs, { busy: running ? 1 : 0, now, ring: promoted ? 1 - (u - 0.8) * 5 : 0 });
    txt(`${seatName()} seat`, c.x, c.y - cs / 2 - 8, { size: fs, color: C.mute, align: "center" });
    txt(`v${ver}`, c.x, c.y + cs / 2 + 18, { size: NAR ? 16 : 19, weight: 700, color: C.white, align: "center", font: CH });
    if (running && u >= 0.4 && u < 0.8) {
      cx.globalAlpha = clamp((u - 0.4) * 8); chip(c.x + cs * 0.95, c.y + 6, cs * 0.6, { dashed: true });
      txt(`v${ver + 1}?`, c.x + cs * 0.95, c.y + 6 + cs * 0.3 + 12, { size: fs, color: C.mute, align: "center" }); cx.globalAlpha = 1;
    }
    // the version and score line over iterations: steps up on wins, flat on roll-backs (no units: an illustration)
    const pax = clamp((t - 0.2) / 0.9); axes(A, pax);
    if (pax >= 1) {
      txt("held-out score", A.x + 8, A.y - 4, { size: fs - 1, color: C.mute });
      txt("iterations", A.x + A.w, A.y + A.h + 16, { size: fs - 1, color: C.mute, align: "right" });
    }
    const X = (i) => A.x + (i / N) * A.w, Y = (v) => A.y + A.h - v / 0.75 * A.h;
    cx.beginPath(); let lev = pts[0].y; cx.moveTo(X(0), Y(lev));
    pts.slice(1).forEach((p) => { if (p.ok && p.prom) { cx.lineTo(X(p.i), Y(p.y)); lev = p.y; } else cx.lineTo(X(p.i), Y(lev)); });
    if (pts.length > 1 || t > LS) { cx.strokeStyle = C.white; cx.lineWidth = 2; cx.lineJoin = "round"; cx.stroke(); }
    pts.forEach((p) => {
      if (p.i === 0) { cx.beginPath(); cx.arc(X(0), Y(p.y), 3.5, 0, Math.PI * 2); cx.fillStyle = C.white; cx.fill(); txt("v1", X(0) + 8, Y(p.y) + 12, { size: fs - 1, color: C.mute }); return; }
      if (p.ok) { cx.beginPath(); cx.arc(X(p.i), Y(p.y), 4, 0, Math.PI * 2); cx.fillStyle = p.prom ? C.red : C.white; cx.fill();
        if (p.prom) txt(`v${p.v}`, X(p.i) - 4, Y(p.y) - 13, { size: fs - 1, weight: 600, color: C.white, align: "center" }); }
      else { line(X(p.i), Y(p.base), X(p.i), Y(p.y), C.line2, 1, [2, 3]); cx.beginPath(); cx.arc(X(p.i), Y(p.y), 4, 0, Math.PI * 2); cx.fillStyle = C.bg; cx.fill(); cx.strokeStyle = C.metal; cx.lineWidth = 1.2; cx.stroke(); cross(cx, X(p.i), Y(p.y), 5, C.metal, 1); }
    });
    if (!NAR && pax >= 1) {
      const ky = A.y + A.h + 36;
      cx.beginPath(); cx.arc(A.x + 4, ky, 4, 0, Math.PI * 2); cx.fillStyle = C.red; cx.fill(); txt("won, new version", A.x + 14, ky, { size: fs - 1, color: C.mute });
      cx.beginPath(); cx.arc(A.x + 134, ky, 4, 0, Math.PI * 2); cx.strokeStyle = C.metal; cx.stroke(); txt("lost, rolled back", A.x + 144, ky, { size: fs - 1, color: C.mute });
    }
    if (done >= N) popText(NAR ? "Proven win → other companies" : "Proven win → offered to the same seat in other companies", NAR ? R.x + R.w / 2 : A.x + A.w / 2, NAR ? A.y - 26 : A.y - 34, pop(t, LS + N * IT + 0.2), { size: fs, weight: 600, color: C.white, align: "center" });
    foot(R, "Illustration · the loop is in development · no measured results yet");
  }

  // ---- 04 Many companies (illustration) ---------------------------------------------------------------------------
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) >>> 0; };
  function companies(R, t, now) {
    header(R, 3);
    const fs = NAR ? 10 : 11.5;
    if (!depts.length) { txt("Choose at least one department.", R.x + R.w / 2, R.y + R.h / 2, { size: 14, color: C.mute, align: "center" }); return; }
    const cols = NAR ? 2 : 4, rows = NAR ? 3 : 2, n = cols * rows, gap = NAR ? 10 : 14;
    const top = R.y + 48, bot = R.y + R.h - 34, cw = (R.w - 32 - (cols - 1) * gap) / cols, chh = (bot - top - (rows - 1) * gap) / rows;
    const rowH = NAR ? 24 : 28, maxRows = Math.max(1, Math.min(depts.length, Math.floor((chh - 34) / rowH))), more = depts.length - maxRows;
    const SRC = 0, DECLINE = 3, TP = 5.0, TS = 5.8, TT = 7.4, TR = 8.8;
    const cards = [];
    for (let i = 0; i < n; i++) {
      const x = R.x + 16 + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (chh + gap), a = ease(clamp((t - i * 0.12) / 0.5));
      cards.push({ x, y, a });
      if (a <= 0) continue;
      cx.globalAlpha = a;
      rrect(x, y, cw, chh, 4); cx.fillStyle = C.panel; cx.fill(); cx.strokeStyle = i === SRC && t >= TP ? C.white : C.line; cx.lineWidth = 1; cx.stroke();
      txt(`Company ${String.fromCharCode(65 + i)}`, x + 10, y + 15, { size: fs, weight: 600, color: C.white });
      for (let r = 0; r < maxRows; r++) {
        const d = depts[r], ry = y + 34 + r * rowH, h0 = hash(i + 1, r + 1);
        let v = 2 + (h0 % 3);
        const tUp = 1.3 + (h0 % 9) * 0.38; if (t >= tUp) v++;                 // each seat improves on its own clock
        const learning = t > 0.8 && t < TT;
        // the offered win: same seat (row 0) in the other companies
        let tagv = `v${v}`, mark = 0;
        if (r === 0) {
          const srcV = 3 + (hash(SRC + 1, 1) % 3) + 1;
          if (i === SRC && t >= TP) { v = srcV; tagv = `v${v}`; mark = 1; }
          else if (i !== SRC && t >= TR) { if (i === DECLINE) mark = -1; else { tagv = `v${srcV}`; mark = 1; } }
        }
        const label = NAR || cw < 270 ? d.name : `${d.name} · ${d.seats[0]}`;
        txt(label, x + 10, ry, { size: fs, color: C.text });
        // a little score line that grows while the seat learns
        const sx = x + cw - (NAR ? 80 : 104), sw = NAR ? 34 : 46, grow = clamp((t - 0.8) / 6);
        cx.beginPath();
        for (let k = 0; k <= 7 * grow; k++) { const yy = ry + 6 - (k / 7) * 10 - ((hash(i * 7 + k, r) % 5) - 2) * 0.8; const xx = sx + (k / 7) * sw; k ? cx.lineTo(xx, yy) : cx.moveTo(xx, yy); }
        cx.strokeStyle = C.metal; cx.lineWidth = 1.2; cx.stroke();
        if (learning && !(i !== SRC && r === 0 && t >= TS)) { const a0 = now * 4 + i + r; cx.beginPath(); cx.arc(sx - 9, ry, 4, a0, a0 + 2); cx.strokeStyle = C.white; cx.lineWidth = 1.2; cx.stroke(); }
        // the trial of the offered change in this company
        if (r === 0 && i !== SRC && t >= TT && t < TR) { const a0 = now * 6; cx.beginPath(); cx.arc(sx - 9, ry, 5, a0, a0 + 2.4); cx.strokeStyle = C.redHi; cx.lineWidth = 1.6; cx.stroke(); }
        txt(tagv, x + cw - 12, ry, { size: fs + 1, weight: 700, color: mark === 1 ? C.white : C.mute, align: "right", font: CH });
        if (mark === 1 && r === 0) verifiedBadge(cx, x + cw - (NAR ? 34 : 38), ry - 9, 5);
        if (mark === -1) { cross(cx, x + cw - (NAR ? 34 : 38), ry - 9, 7, C.metal, 1.3); }
      }
      // each company's own loop, turning while its seats learn
      { const lr = NAR ? 9 : 11, lx = x + cw - lr - 10, ly = y + chh - lr - 8, go = t > 0.8;
        cx.beginPath(); cx.arc(lx, ly, lr, 0, Math.PI * 2); cx.strokeStyle = C.line2; cx.lineWidth = 1; cx.stroke();
        if (go) { const a0 = now * (1.6 + (i % 3) * 0.35) + i; cx.beginPath(); cx.arc(lx + Math.cos(a0) * lr, ly + Math.sin(a0) * lr, 2.5, 0, Math.PI * 2); cx.fillStyle = C.redHi; cx.fill(); } }
      if (more > 0) txt(`+${more} more seat${more > 1 ? "s" : ""}`, x + 10, y + 34 + maxRows * rowH, { size: fs - 1, color: "#6f7278" });
      if (i !== SRC && t >= TR) txt(i === DECLINE ? "kept its version" : "adopted after its test", x + 10, y + chh - 10, { size: fs - 1, color: i === DECLINE ? C.mute : C.text });
      if (i === SRC && t >= TP) txt("win proven on held-out work", x + 10, y + chh - 10, { size: fs - 1, color: C.white });
      cx.globalAlpha = 1;
    }
    // offering the win: dashed pathways from the source seat to the same seat elsewhere, packets travelling
    if (t >= TS && t < TR + 0.6) {
      cx.globalAlpha = clamp((TR + 0.6 - t) / 0.6);
      const s = cards[SRC], sx = s.x + cw - 38, sy = s.y + 30;
      cards.forEach((c2, i) => {
        if (i === SRC) return;
        const ex = c2.x + cw - 38, ey = c2.y + 30, p = clamp((t - TS - i * 0.08) / 1.2);
        const mx = (sx + ex) / 2, my = Math.min(sy, ey) - 26;
        cx.beginPath(); cx.moveTo(sx, sy); cx.quadraticCurveTo(mx, my, ex, ey); cx.setLineDash([3, 6]); cx.lineDashOffset = -now * 30;
        cx.strokeStyle = "rgba(213,30,41,0.5)"; cx.lineWidth = 1; cx.stroke(); cx.setLineDash([]);
        if (p > 0 && p < 1) { const e = ease(p), v1 = 1 - e; const px = v1 * v1 * sx + 2 * v1 * e * mx + e * e * ex, py = v1 * v1 * sy + 2 * v1 * e * my + e * e * ey; cx.beginPath(); cx.arc(px, py, 3.5, 0, Math.PI * 2); cx.fillStyle = C.redHi; cx.fill(); }
      });
      cx.globalAlpha = 1;
    }
    foot(R, NAR ? "Illustration · made-up companies and versions" : "Illustration · made-up companies and versions · the loop is in development");
  }

  // ---- canvas, layout, still --------------------------------------------------------------------------------------
  let W = 1, H = 1;
  // fitCanvas sizes the canvas and calls back before it returns; the context it set up is the canvas's one 2D context.
  fitCanvas(cv, (sz) => { W = sz.w; H = sz.h; cx = cv.getContext("2d", { alpha: false }); if (still) paintStill(); });
  cx = cv.getContext("2d", { alpha: false });
  function clear() { cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H); }
  function paintStill() {
    if (!cx) return; clear();
    const two = W >= 760, want = two ? 1000 : 2280;   // 2 x 2 panels, or four stacked on narrow screens
    if (Math.abs(H - want) > 2) { cv.style.height = `${want}px`; return; }   // the resize observer paints again
    const pw = two ? W / 2 : W, ph = two ? H / 2 : H / 4;
    NAR = pw < 620;
    STAGES.forEach((S, i) => {
      const R = { x: two ? (i % 2) * pw : 0, y: two ? Math.floor(i / 2) * ph : i * ph, w: pw, h: ph };
      cx.save(); cx.beginPath(); cx.rect(R.x, R.y, R.w, R.h); cx.clip(); S.draw(R, S.dur, 2.3); cx.restore();
      if (i) { if (two && i % 2) line(R.x, R.y + 12, R.x, R.y + R.h - 12, C.line, 1); else line(R.x + 12, R.y, R.x + R.w - 12, R.y, C.line, 1); }
    });
    cap.set(STAGES.flatMap((S) => S.caps()).join(" "));
  }

  // ---- control ----------------------------------------------------------------------------------------------------
  let s = 0, t = 0, firstPass = true, userPaused = false, hover = false, tapUntil = 0, capOn = -1, capDwell = 0, sayAfter = 0;
  const paused = () => userPaused || hover || tapUntil > performance.now();
  function markStep() {
    stepBtns.forEach((b, i) => { if (i === s) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    cv.setAttribute("aria-label", ALT());
  }
  function go(i) { s = i; t = 0; capOn = -1; markStep(); }

  function setDepts(list, fromUser) {
    depts = list.map((d) => ({ name: d[0], seats: d[2] }));
    empty.hidden = depts.length > 0;
    if (fromUser) haptic(10);
    if (still) { paintStill(); return; }
    if (fromUser) {   // show the chosen seats at work in many companies at once
      go(3); sayAfter = 2.2;
      cap.say(depts.length ? `${names(depts.map((d) => d.name))} seats join every company workspace.` : "Choose at least one department.", { announce: true });
    }
  }
  chart.addEventListener("hq:depts", (e) => setDepts(e.detail, true));
  setDepts(chart.hqDepts || [], false);
  markStep();

  stepBtns.forEach((b, i) => b.addEventListener("click", () => { haptic(8); go(i); }));
  pauseBtn.addEventListener("click", () => {
    userPaused = !userPaused; haptic(8);
    pauseBtn.setAttribute("aria-pressed", String(userPaused)); pauseBtn.textContent = userPaused ? "Play" : "Pause";
  });
  cv.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
  cv.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hover = false; });
  cv.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { tapUntil = tapUntil > performance.now() ? 0 : performance.now() + 6000; haptic(8); } });
  hapticToggles();

  if (still) { pauseBtn.hidden = true; paintStill(); return; }
  let held = false;
  onScreenLoop(fig, (dt, now) => {
    const p = paused();
    if (p !== held) { held = p; fig.classList.toggle("held", p); }
    sayAfter -= dt; capDwell += dt;
    const S = STAGES[s], list = S.caps();
    if (!p) {                         // while held, the last frame stays on screen
      t += dt;
      if (t >= S.dur) { if (s === STAGES.length - 1) firstPass = false; go((s + 1) % STAGES.length); }
      const k = CAP_AT.reduce((a, at, i) => (t >= at * STAGES[s].dur ? i : a), 0);
      if (k !== capOn && sayAfter <= 0) { capOn = k; capDwell = 0; cap.say(STAGES[s].caps()[k], { announce: firstPass }); }
      fig.style.setProperty("--rsi-p", String(clamp(t / STAGES[s].dur)));
    } else if (sayAfter <= 0) {
      // The text never pauses: while the drawing holds, the caption keeps cycling through the stage's sentences
      // (typed, held, erased, next). Not announced again, so a screen reader hears each sentence once.
      const cur = list[capOn] || "";
      if (capOn < 0 || capDwell >= cur.length / 56 + cur.length / 160 + 2.6) { capOn = (capOn + 1) % list.length; capDwell = 0; cap.say(list[capOn], { announce: false }); }
    }
    cap.step(dt);
    if (!p) { clear(); NAR = W < 620; STAGES[s].draw({ x: 0, y: 0, w: W, h: H }, t, now); }
  });
}
