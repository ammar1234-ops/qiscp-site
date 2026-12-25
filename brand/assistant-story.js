// qiscp.com home: The assistant stands beside the real QISCP app and shows the work. Scrolling picks the scene; each scene names the
// camera, the pose, the screen and the line the assistant says, and everything glides there. Nothing here is needed to read the page.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, seg = (x, a, b) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ---------- reading features that work without the scene ---------- */
const steps = $$(".step"), ticks = $$(".ticks a"), words = $(".big"), lis = $$(".plist li"), ask = $(".ask"), out = $("output", ask);
words.innerHTML = words.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" ");
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { count(e.target); io.unobserve(e.target); } }), { threshold: .6 }); $$("[data-n]").forEach((n) => io.observe(n));
function count(el) { const to = +el.dataset.n, d = +(el.dataset.d || 0), f = (v) => (el.textContent = v.toFixed(d)); if (calm) return f(to); const t0 = performance.now(); (function go(t) { const u = clamp((t - t0) / 1300); f(to * (1 - Math.pow(1 - u, 4))); if (u < 1) requestAnimationFrame(go); })(t0); }
let sel = -1, view = 0, answer = "", turn = 0, tilt = 0;
function pick(i) { sel = i; lis.forEach((li, j) => { const on = j === i; li.classList.toggle("open", on); $("button", li).setAttribute("aria-expanded", on); $(".pbody", li).inert = !on; }); }
lis.forEach((li, i) => $("button", li).addEventListener("click", () => { pick(sel === i ? -1 : i); turn = tilt = 0; })); pick(-1);
$$(".views button").forEach((b, i) => b.addEventListener("click", () => { view = i; $$(".views button").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
ticks.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); const h = $("#how"); scrollTo({ top: h.offsetTop + (h.offsetHeight - innerHeight) * ((i + .5) / 4), behavior: calm ? "auto" : "smooth" }); }));
$$("button", ask).forEach((b) => b.addEventListener("click", () => {
  answer = b.dataset.a; ask.classList.add("done");
  out.textContent = answer === "keep" ? "Kept. The file never left this computer, and the refusal is on the record." : "Allowed once, for this file only. Your name and the time are on the record.";
  $(".two", ask).hidden = true; const r = document.createElement("button"); r.className = "btn line"; r.textContent = "Ask me again"; out.after(r); r.focus({ preventScroll: true });
  r.onclick = () => { answer = ""; ask.classList.remove("done"); out.textContent = "Try it. This is a demonstration; nothing is sent."; $(".two", ask).hidden = false; r.remove(); $(".two button", ask).focus({ preventScroll: true }); };
}));
const tabs = $$(".app [role=tab]"), shot = $(".app img"), cap = $(".app figcaption");
function tab(i, focus) { tabs.forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; }); shot.src = `/media/assistant/${tabs[i].dataset.s}.webp`; shot.alt = tabs[i].dataset.alt; cap.textContent = tabs[i].dataset.c; $(".app figure").setAttribute("aria-labelledby", tabs[i].id); if (focus) tabs[i].focus(); }
tabs.forEach((t, i) => { t.addEventListener("click", () => tab(i)); t.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); tab((i + d + tabs.length) % tabs.length, true); } }); });

const secs = $$(".scene");
const prog = (el) => { const r = el.getBoundingClientRect(), vh = innerHeight; return { p: clamp(-r.top / Math.max(1, r.height - vh)), seen: r.top < vh * .5 && r.bottom > vh * .5 }; };
function read() {
  let id = "", p = 0; const y = {}; for (const s of secs) { const g = prog(s); y[s.dataset.s] = g; if (g.seen) { id = s.dataset.s; p = g.p; } }
  const hp = y.how.p, k = Math.min(3, Math.floor(hp * 4)); steps.forEach((s, i) => { s.classList.toggle("on", i === k); s.classList.toggle("past", i < k); });
  ticks.forEach((t, i) => { t.style.setProperty("--p", clamp(hp * 4 - i)); t.classList.toggle("on", i === k); });
  const r = words.getBoundingClientRect(), n = clamp((innerHeight * .86 - r.top) / (innerHeight * .5)) * words.children.length; [...words.children].forEach((x, i) => x.classList.toggle("lit", calm || i < n));
  $(".bar").classList.toggle("set", scrollY > innerHeight * .4); return { id: id || (y.end.p > 0 ? "end" : "gone"), p, k };
}

/* ---------- the scenes ---------- */
const SCREENS = ["goals", "projects", "tasks", "approvals"];
// Six parts of the product, on six parts of the body: [camera height, camera turn, distance, height it moves to when apart]
const PART = { heart: [-2.75, .22, 8.5], eye: [2.15, .30, 7.2], hands: [-5.6, .55, 13.5], head: [2.0, .30, 10], chest: [-3.4, -.35, 11], spine: [-6.6, .35, 11] }, ORDER = ["heart", "eye", "hands", "head", "chest", "spine"];
const tall = () => innerWidth / innerHeight < .86;
/* az el r: camera. y: what it looks at. sx sy: where that sits on the page, from the middle. ex: apart. scr: the app. R L: arms. */
const base = { az: 0, el: 0, r: 14, y: -1.6, sx: .22, sy: 0, ex: 0, scr: 0, px: -5.6, py: -3.2, pz: 2.4, ry: .42, k: 1, wait: 0 };
function want({ id, p, k }) {
  const T = tall();
  if (id === "top") return { ...base, az: -.22 + p * .3, r: T ? 29 : 15.2 + p * 1.5, y: T ? .5 : -1.75, sx: T ? 0 : .23, sy: T ? .27 : -.01, wait: 0, R: p > .35 ? "offer" : "ready", L: "rest", say: "Hello. I'm your agent. I show you the work before anything leaves." };
  if (id === "how") { const S = [{ az: .20, R: "offer", L: "rest", look: [-.7, -.35], say: "Give me the files. They stay on this computer." }, { az: .05, R: "ready", L: "point", look: [-.8, -.25], say: "Each agent has one job, and only the access it needs." }, { az: .30, R: "chin", L: "rest", look: [-.75, -.3], say: "This one is missing its source. I'm sending it back." }, { az: -.02, R: "stop", L: "rest", look: [0, 0], say: "It passed the checks. The rest is your call." }][k];
    return { ...base, ...S, el: .02, r: T ? 23 : 24.5, y: T ? -.2 : -3.3, sx: T ? .16 : .345, sy: T ? .19 : .0, scr: 1, idx: k, wait: k === 3 ? 1 : 0, px: T ? -.9 : -4.6, py: T ? -2.5 : -3.2, pz: T ? 3.6 : 2.2, ry: T ? .12 : .22, k: T ? .48 : .74 }; }
  if (id === "gate") return { ...base, az: .06 + p * .12, r: T ? 29 : 13.4, y: T ? -.25 : -1.6, sx: T ? 0 : .22, sy: T ? .22 : 0, wait: answer ? 0 : 1, R: answer === "keep" ? "heart" : answer ? "offer" : "stop", L: "rest", look: answer ? [0, .1] : null, say: answer === "keep" ? "Kept. Nothing left this computer." : answer ? "Allowed, once. It's on the record." : "Should this file leave? I won't send it without you." };
  if (id === "parts") { const s = sel >= 0 ? PART[ORDER[sel]] : null, e = seg(p, .02, .30); return { ...base, az: (s ? s[1] : -.28) + turn, el: .05 + tilt, r: (s ? s[2] : 41) * (T ? s ? 1.35 : 1.7 : 1), y: s ? s[0] : T ? -.2 : -3.5, sx: T ? 0 : s ? .22 : .20, sy: T ? (s ? .28 : .24) : 0, ex: e, wait: sel === 0 || sel < 0 ? 1 : 0, sel, R: "rest", L: "rest", look: [0, 0], say: "Go ahead. Take me apart." }; }
  if (id === "end") return { ...base, az: 0, r: mix(T ? 21 : 18.5, T ? 19 : 16.5, p), y: T ? -.75 : -2.3, sx: 0, sy: T ? .10 : .02, R: "offer", L: "offer", say: "Bring me one messy week." };
  return null;
}

let G, last = 0, raf = 0, cur, key = "", spoken = "", spokenAt = -9, lit = 0, t0 = 0, W = 0, H = 0, q = 1.6, slow = 16, nf = 0, prev = 0, aim = [0, 0], tried = 0;
const line = $("#line"), tags = {};
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") aim = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true });

function look3d(THREE, N) {      // Real, X-ray, Blueprint: one switch inside every material; and a dimmer for the parts not chosen.
  const mode = { value: 0 }, mats = [], group = new Map([["heart", 0], ["heartRing", 0], ["head", 3], ["neck", 3], ["armL", 2], ["armR", 2], ["torsoTop", 4], ["torsoLow", 5], ["spine", 5]]), seen = new Map();
  N.root.traverse((o) => { if (!o.isMesh || !o.material.isMeshStandardMaterial) return; let g = 5; for (let a = o; a; a = a.parent) if (group.has(a.name)) { g = group.get(a.name); break; } if (/^(ringR|lensR|eyeR|dotR)/.test(o.name) || /^(ringR|lensR)/.test(o.parent?.name || "")) g = 1;
    const id = o.material.uuid + g; let m = seen.get(id); if (!m) { m = o.material.clone(); m.userData = { ...o.material.userData, g, dim: { value: 1 } }; seen.set(id, m); mats.push(m);
      m.onBeforeCompile = (s) => { s.uniforms.uMode = mode; s.uniforms.uDim = m.userData.dim; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vH;").replace("#include <project_vertex>", "#include <project_vertex>\nvH = (modelMatrix * vec4(transformed, 1.)).y;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH; uniform float uMode, uDim;").replace("#include <dithering_fragment>", `#include <dithering_fragment>
        float rim = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.); 
        if (uMode > 1.5) { float c = vH * 10., w = fwidth(c), l = 1. - smoothstep(.6, 1.6, abs(fract(c) - .5) / max(w, 1e-4)); gl_FragColor = vec4(vec3(.018) + vec3(.92) * max(l * .55 * smoothstep(.9, .3, w), smoothstep(.45, .8, rim)), 1.); }
        else if (uMode > .5) gl_FragColor = vec4(vec3(.86, .89, .94), .035 + rim * .75);
        gl_FragColor.rgb *= uDim;`); }; m.customProgramCacheKey = () => "assistant-look"; }
    o.material = m; });
  return { mats, set(v) { if (mode.value === v) return; mode.value = v; for (const m of mats) { m.transparent = v === 1; m.depthWrite = v !== 1; m.needsUpdate = true; } }, dim(sel, k) { for (const m of mats) { const d = m.userData.dim, to = sel < 0 || m.userData.g === sel ? 1 : .22; d.value += (to - d.value) * k; } } };
}

async function start() {
  try {
    const { THREE, studio, loadFigure, estimate, speech } = await import("/brand/figure.js?v=20261224a");
    const cv = $("#stage"), ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" }); ren.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene(); scene.environment = studio(ren); const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-4, 5, 7); scene.add(sun);
    const N = await loadFigure("/media/assistant/figure.bin?v=20261224a", ren); N.calm = calm; scene.add(N.root); const cam = new THREE.PerspectiveCamera(24, 1, .3, 120), looks = look3d(THREE, N);
    // The app: real screens on thin slabs. The one being used stands in front; the others wait behind it.
    const app = new THREE.Group(), w = 8.6, h = w * 1012 / 1440, R = .2, sh = new THREE.Shape(); sh.moveTo(-w / 2 + R, -h / 2); for (const [x, y, a] of [[w / 2 - R, -h / 2 + R, -Math.PI / 2], [w / 2 - R, h / 2 - R, 0], [-w / 2 + R, h / 2 - R, Math.PI / 2], [-w / 2 + R, -h / 2 + R, Math.PI]]) sh.absarc(x, y, R, a, a + Math.PI / 2);
    const slab = new THREE.ExtrudeGeometry(sh, { depth: .10, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 10 }), face = new THREE.ShapeGeometry(sh, 10), uv = face.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, face.attributes.position.getX(i) / w + .5, face.attributes.position.getY(i) / h + .5);
    const metal = new THREE.MeshStandardMaterial({ color: 0x8d929a, metalness: 1, roughness: .26 }), TL = new THREE.TextureLoader();
    const cards = SCREENS.map((n) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ toneMapped: false }); const f = new THREE.Mesh(face, m), s = new THREE.Mesh(slab, metal); f.position.z = .142; g.add(s, f); app.add(g); TL.load(`/media/assistant/${n}.webp`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ren.capabilities.getMaxAnisotropy(); m.map = t; m.needsUpdate = true; kick(); }); return { g, m, at: 0 }; }); scene.add(app);
    const home = new Map(); N.root.traverse((o) => home.set(o, o.position.clone())); const apart = { head: [0, 1.5, .1], neck: [0, .55, 0], heart: [0, 0, 2.1], heartRing: [0, 0, 1.2], armL: [-1.7, 0, 0], armR: [1.7, 0, 0], foreL: [0, -.8, .1], foreR: [0, -.8, .1], handL: [0, -.6, .1], handR: [0, -.6, .1], torsoLow: [0, -1.5, 0], lensR: [0, 0, .42], ringR: [0, 0, .26] };
    G = { THREE, ren, scene, cam, N, sun, cards, app, home, apart, looks, estimate, speech, v: new THREE.Vector3() };
    for (const [i, n] of ["Approval", "Checks", "Agents", "Models", "Files", "Record"].entries()) { const s = document.createElement("span"); s.className = "tag"; s.setAttribute("aria-hidden", "true"); s.textContent = n; document.body.append(s); tags[ORDER[i]] = s; }
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); G = null; root.classList.add("still"); }); window.assistant = G;
  } catch (e) { console.info("3D is off:", e.message); root.classList.add("still"); }
  root.classList.add("ready"); kick();
}
const TAG = { heart: ["heart", .2, 2.1, 1.2], eye: ["lensR", .3, 0, 0], hands: ["handR", .25, .1, 0], head: ["head", 1.1, 1.0, 0], chest: ["torsoTop", 1.5, 1.6, .9], spine: ["torsoLow", 1.2, .3, .6] };

function frame(now) {
  raf = 0; if (document.hidden) return; const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; const st = read(), w = want(st), pin = secs.some((s) => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
  if (G && w && pin) {
    const { ren, cam, N, cards, app, looks, v } = G, t = calm ? 2.2 : now / 1000, k = calm ? 1 : 1 - Math.exp(-dt * 4.2);
    if (innerWidth !== W || innerHeight !== H) { W = innerWidth; H = innerHeight; q = Math.min(q, devicePixelRatio || 1); ren.setPixelRatio(q); ren.setSize(W, H, false); }
    slow = slow * .95 + (prev ? now - prev : 16) * .05; prev = now; if (++nf > 70 && slow > 27 && tried < 3 && !calm) { nf = 0; tried++; q = Math.max(.75, q - .3); ren.setPixelRatio(q); ren.setSize(W, H, false); }
    if (!cur) { cur = { ...w, az: w.az + .5 }; t0 = now; }
    for (const n of ["az", "el", "r", "y", "sx", "sy", "ex", "scr", "px", "py", "pz", "ry", "k", "wait"]) cur[n] += (w[n] - cur[n]) * (n === "scr" ? Math.min(1, k * 1.2) : k);
    // arms and speech change only when the scene does
    if (root.dataset.scene !== st.id) root.dataset.scene = st.id; const kk = w.R + w.L; if (kk !== key) { key = kk; N.moves.push({ at: calm ? -9 : t + .05, R: w.R, L: w.L, take: 1.05 }); if (N.moves.length > 6 && t - N.moves.at(-4).at > 3) N.moves = N.moves.slice(-4); }
    if (w.say !== spoken && (calm || now - t0 > 900)) { spoken = w.say; const tr = G.speech(G.estimate(w.say)); spokenAt = t + .25; N.say = calm ? null : { at: spokenAt, track: tr }; line.textContent = w.say; line.classList.add("on"); }
    const lk = w.look || (calm ? [0, 0] : [clamp(aim[0] - w.sx * 1.6, -1, 1), clamp(aim[1] - .2, -1, 1) * .7]); N.look = N.look.map((x, i) => x + (lk[i] - x) * k * .8); N.wait = cur.wait;
    lit = calm ? 1 : clamp((now - t0) / 1900); const l = lit * lit * (3 - 2 * lit); G.scene.environmentIntensity = .55 * l; G.sun.intensity = 1.6 * l;
    N.pose(t); for (const n in G.apart) { const o = N.n[n]; if (!o) continue; const a = G.apart[n], b = G.home.get(o); if (n === "lensR") o.position.z = b.z + a[2] * cur.ex; else o.position.set(b.x + a[0] * cur.ex, b.y + a[1] * cur.ex, b.z + a[2] * cur.ex); }
    looks.set(st.id === "parts" ? view : 0); looks.dim(st.id === "parts" ? sel : -1, k);
    app.visible = cur.scr > .02; if (app.visible) { app.position.set(cur.px - (1 - cur.scr) * 3, cur.py + (calm ? 0 : Math.sin(t * .7) * .05), cur.pz); app.rotation.y = cur.ry + (1 - cur.scr) * .7; app.scale.setScalar(cur.k); const ix = w.idx ?? 3; cards.forEach((c, i) => { let d = i - ix; c.at += (d - c.at) * k; d = c.at; const back = Math.max(0, d), gone = Math.max(0, -d); c.g.visible = gone < .97 && back < 2.6; c.g.position.set(back * .5 - gone * 7.5, back * .42, -back * 1.15 + gone * 1.2); c.g.rotation.y = gone * .9; const b = cur.scr * (1 - .62 * Math.min(1, back)) * (1 - gone) * l; c.m.color.setScalar(b); }); }
    const az = cur.az + (calm ? 0 : Math.sin(t * .23) * .025), el = cur.el; cam.aspect = W / H; cam.position.set(Math.sin(az) * Math.cos(el) * cur.r, cur.y + Math.sin(el) * cur.r, Math.cos(az) * Math.cos(el) * cur.r); cam.lookAt(0, cur.y, 0); cam.setViewOffset(W, H, -cur.sx * W, cur.sy * H, W, H); cam.updateProjectionMatrix(); ren.render(G.scene, cam);
    const show = st.id === "parts" && cur.ex > .7 && sel < 0 && !tall(); for (const n of ORDER) { const e = tags[n]; e.style.opacity = show ? 1 : 0; if (show) { const [o, x, y, z] = TAG[n]; N.n[o].updateWorldMatrix(true, false); v.set(x, y, z).applyMatrix4(N.n[o].matrixWorld).project(cam); e.style.transform = `translate(${(v.x + 1) / 2 * W + 10}px, ${(1 - v.y) / 2 * H}px) translateY(${n === "head" ? -130 : n === "eye" ? 40 : -50}%)`; } }
  } else if (!w || !pin) { for (const n in tags) tags[n].style.opacity = 0; prev = 0; }
  line.classList.toggle("on", !!(G && w && pin && spoken === w.say && (calm || now / 1000 < spokenAt + 6)));
  if (!calm) raf = requestAnimationFrame(frame);
}
function kick() { if (!raf) raf = requestAnimationFrame(frame); }
let drag = null; const pad = $(".drag");
pad.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, turn, tilt]; pad.setPointerCapture(e.pointerId); });
pad.addEventListener("pointermove", (e) => { if (!drag) return; turn = drag[2] - (e.clientX - drag[0]) * .008; if (e.pointerType === "mouse") tilt = clamp(drag[3] + (e.clientY - drag[1]) * .004, -.3, .6); kick(); });
["pointerup", "pointercancel"].forEach((n) => pad.addEventListener(n, () => (drag = null)));
if (calm) { addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick); document.addEventListener("click", () => setTimeout(kick)); }
document.addEventListener("visibilitychange", kick); start();
