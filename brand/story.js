// qiscp.com home: scroll drives the machine. Each section names the state it wants; the scene glides to it, so a flick of
// the wheel never jumps. Nothing here is needed to read the page.
import { createCore, REST, PARTS, seg, mix, clamp } from "/brand/core.js?v=20261224";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, film = $(".film");

// Reading features that work without the scene.
const steps = $$(".step"), ticks = $$(".ticks a");
const words = $(".big"); if (words) { words.innerHTML = words.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" "); }
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { count(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
$$("[data-n]").forEach((n) => io.observe(n));
function count(el) { const to = +el.dataset.n, d = +(el.dataset.d || 0), f = (v) => (el.textContent = v.toFixed(d)); if (calm) return f(to); const t0 = performance.now(); (function go(t) { const u = clamp((t - t0) / 1300); f(to * (1 - Math.pow(1 - u, 4))); if (u < 1) requestAnimationFrame(go); })(t0); }

let sel = -1, view = 0, answered = false, turn = 0, tilt = 0;
const lis = $$(".plist li");
function pick(i) { sel = i; lis.forEach((li, j) => { const on = j === i; li.classList.toggle("open", on); $("button", li).setAttribute("aria-expanded", on); $(".pbody", li).inert = !on; }); }
lis.forEach((li, i) => $("button", li).addEventListener("click", () => { pick(sel === i ? -1 : i); turn = tilt = 0; })); pick(-1);
$$(".views button").forEach((b, i) => b.addEventListener("click", () => { view = i; $$(".views button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
ticks.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); const h = $("#how"); scrollTo({ top: h.offsetTop + (h.offsetHeight - innerHeight) * ((i + 0.5) / 4), behavior: calm ? "auto" : "smooth" }); }));
const ask = $(".ask"), out = $("output", ask);
$$("button", ask).forEach((b) => b.addEventListener("click", () => {
  answered = true; ask.classList.add("done");
  out.textContent = b.dataset.a === "keep" ? "Kept. The file never left this computer, and the refusal is on the record." : "Allowed once, for this file only. Your name and the time are on the record.";
  $(".two", ask).hidden = true; const r = document.createElement("button"); r.className = "btn line"; r.textContent = "Ask me again"; out.after(r); r.focus({ preventScroll: true });
  r.onclick = () => { answered = false; ask.classList.remove("done"); out.textContent = "Try it. This is a demonstration; nothing is sent."; $(".two", ask).hidden = false; r.remove(); $(".two button", ask).focus({ preventScroll: true }); };
}));

const secs = $$(".scene");
const prog = (el) => { const r = el.getBoundingClientRect(), vh = innerHeight; return { p: clamp(-r.top / Math.max(1, r.height - vh)), seen: r.top < vh * 0.5 && r.bottom > vh * 0.5 }; };
const PSEL = (i) => PARTS.length - 1 - i;   // the list reads top to bottom, as the machine does

const want = {
  top: (p) => ({ az: 0.66 + p * 0.5, el: 0.1 + p * 0.05, r: 5.9 - p * 0.5, ty: 1.2, sx: 0.23, wait: 0.9 }),
  how: (p) => {
    const a = seg(p, 0.2, 0.28), b = seg(p, 0.45, 0.53), c = seg(p, 0.71, 0.79);
    return { sx: 0.24, desk: 1 - a, cards: clamp((p - 0.02) / 0.19), draft: p < 0.5 ? 0 : p < 0.75 ? (p - 0.5) / 0.25 * 0.66 : 0.66 + clamp((p - 0.75) / 0.12) * 0.34,
      az: mix(mix(mix(0.5, 0.95, a), 0.42, b), 0.3, c) + p * 0.1, el: mix(mix(mix(0.07, 0.3, a), 0.12, b), 0.08, c), r: mix(mix(mix(10.2, 4.3, a), 3.7, b), 3.3, c), ty: mix(mix(mix(1.9, 1.05, a), 1.72, b), 2.05, c),
      explode: a * (1 - b) * 0.34, wait: c };
  },
  gate: (p) => ({ sx: 0.27, az: 0.2 + p * 0.22, el: 0.04, r: 3.2, ty: 1.98, wait: answered ? 0 : 1, draft: answered ? 0 : 1 }),
  parts: (p) => { const e = seg(p, 0.02, 0.3), s = sel >= 0 ? PSEL(sel) : -1;
    return { sx: s >= 0 ? 0.25 : 0.19, explode: e, az: 0.72 + turn, el: 0.2 + tilt, r: s >= 0 ? 5.6 : 9.8, ty: s >= 0 ? 0.62 + 0.321 + s * 0.352 + (s - 2.5) * 0.3 : 1.9, sel: s, selW: s >= 0 ? 1 : 0, view, wait: 0.8 }; },
  end: (p) => { const m = seg(p, 0.08, 0.6); return { sx: 0, sy: 0.15, az: 0, el: 0.02, r: mix(8, 8.6, m), ty: 1.42, machine: 1 - m, mark: m, wait: 0.9, power: 1 }; },
};

let core, cur, tag, last = 0, raf = 0, power = 0, W = 0, H = 0, w = 0, dragX = null, t0 = 0, q = innerWidth < 800 ? 1.5 : 1.6, slow = 16, nf = 0, prev = performance.now(), mirror = true, tried = 0, was = null;
function read() {
  let id = "top", p = 0; const y = {};
  for (const s of secs) { const g = prog(s); y[s.dataset.s] = g; if (g.seen) { id = s.dataset.s; p = g.p; } }
  const hp = y.how.p, k = Math.min(3, Math.floor(hp * 4));
  steps.forEach((s, i) => { s.classList.toggle("on", i === k); s.classList.toggle("past", i < k); });
  ticks.forEach((t, i) => { t.style.setProperty("--p", clamp(hp * 4 - i)); t.classList.toggle("on", i === k); });
  if (words) { const r = words.getBoundingClientRect(), n = clamp((innerHeight * 0.86 - r.top) / (innerHeight * 0.5)) * words.children.length; [...words.children].forEach((x, i) => x.classList.toggle("lit", calm || i < n)); }
  $(".bar").classList.toggle("set", scrollY > innerHeight * 0.4 || !film);
  return { id, p };
}
function covered() { return !secs.some((s) => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }); }
function frame(now) {
  raf = 0; if (document.hidden) return;
  const dt = Math.min(0.12, (now - last) / 1000 || 0.016); last = now;
  const { id, p } = read();
  if (core && !covered()) {
    if (innerWidth !== W || innerHeight !== H) { W = innerWidth; H = innerHeight; q = Math.min(q, devicePixelRatio || 1); core.resize(W, H, q); }
    slow = slow * 0.95 + (now - prev) * 0.05; prev = now; // Fewer pixels, then no reflection, on a slow computer. If that doesn't help, the picture goes back to full quality.
    if (++nf > 60 && slow > 26 && tried < 4 && !calm) { nf = 0; tried++; if (was && slow > was[1] * 0.85) { [q] = was; mirror = true, tried = 0, was = null; tried = 9; } else { was = was || [q, slow]; if (tried < 3) q = Math.max(0.8, q - 0.35); else mirror = false; } core.resize(W, H, q); }
    const goal = { ...REST, ...want[id](p) }; t0 ||= now; power = calm ? 1 : clamp((now - t0) / 1700); goal.power = Math.min(goal.power, power * power);
    // A new part is chosen before it slides out, never while another is still moving.
    if (cur.sel !== goal.sel && cur.selW > 0.04) { goal.sel = cur.sel; goal.selW = 0; } else cur.sel = goal.sel;
    if (W / H < 0.86) { goal.r *= id === "how" ? 1.28 : id === "gate" ? 1.22 : id === "top" ? 1.5 : 1.06; goal.py = id === "parts" ? (sel >= 0 ? 0.32 : 0.25) : id === "end" ? 0.16 : id === "top" ? 0.255 : 0.24; }
    if (id !== "how" && !goal.draft) cur.draft = 0;
    const k = calm ? 1 : 1 - Math.exp(-dt * 5.2);
    for (const n in goal) if (n !== "sel") cur[n] += (goal[n] - cur[n]) * (n === "cards" || n === "draft" ? Math.min(1, k * 1.6) : n === "power" ? 1 : k);
    const t = calm ? 1 : now / 1000; if (!calm) cur.az += 0; core.render({ ...cur, az: cur.az + (calm ? 0 : Math.sin(t * 0.28) * 0.035) }, t, mirror);
    const show = id === "parts" && cur.explode > 0.6; tag.forEach((g, i) => { const on = show && cur.selW < 0.3; g.style.opacity = on ? 1 : 0; if (on) { const pt = core.at(PARTS[PSEL(i)], 0.62, 0, -0.62); g.style.transform = `translate(${pt.x + 14}px, ${pt.y}px) translateY(-50%)`; } });
  }
  if (!calm) raf = requestAnimationFrame(frame);
}
const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

async function start() {
  try {
    const THREE = await import("https://cdnjs.cloudflare.com/ajax/libs/three.js/0.170.0/three.module.min.js");
    core = await createCore(THREE, $("#stage")); cur = { ...REST, ...want.top(0), az: 1.35, power: 0 };
    core.renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); core = null; document.documentElement.classList.add("still"); });
  } catch { document.documentElement.classList.add("still"); }
  tag = ["Approval", "Checks", "Agents", "Models", "Files", "Record"].map((n) => { const s = document.createElement("span"); s.className = "tag"; s.setAttribute("aria-hidden", "true"); s.textContent = n; document.body.append(s); return s; });
  kick(); document.documentElement.classList.add("ready");
}
const pad = $(".drag");
pad.addEventListener("pointerdown", (e) => { dragX = [e.clientX, e.clientY, turn, tilt]; pad.setPointerCapture(e.pointerId); });
pad.addEventListener("pointermove", (e) => { if (!dragX) return; turn = dragX[2] - (e.clientX - dragX[0]) * 0.008; if (e.pointerType === "mouse") tilt = clamp(dragX[3] + (e.clientY - dragX[1]) * 0.004, -0.15, 0.7); kick(); });
["pointerup", "pointercancel"].forEach((n) => pad.addEventListener(n, () => (dragX = null)));
if (calm) { addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick); document.addEventListener("click", () => setTimeout(kick)); }
document.addEventListener("visibilitychange", kick);
start();
