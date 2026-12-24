// The QISCP machine: one live 3D scene used by qiscp.com and by the film engine (same code, so the site and the films
// match). Every shape is built here; no model files are downloaded. The scene is a pure function of a state object, so
// a page can drive it from scroll and a film can render any exact moment.
//
// Red is the logo dot, #D51E29, and it means one thing: something is waiting for the owner.
export const RED = 0xd51e29;
export const PARTS = ["record", "files", "models", "agents", "checks", "approval"];   // bottom to top
export const REST = { az: 0.62, el: 0.13, r: 6.4, ty: 1.16, sx: 0, sy: 0, explode: 0, sel: -1, selW: 0, desk: 0, cards: 0,
  draft: 0, wait: 0.9, power: 1, view: 0, mark: 0, machine: 1, spin: 0, scan: 0, dolly: 0, py: 0.2 };

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (x, a, b) => ease((x - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;

export async function createCore(THREE, canvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!opts.film });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.autoClear = false;
  renderer.setClearColor(0x000000, 1);
  try { await Promise.all(["600 40px 'Chakra Petch'", "700 40px 'Chakra Petch'", "600 40px Archivo"].map((f) => document.fonts.load(f))); } catch { /* fallback faces */ }

  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);

  // Studio: tall soft boxes in the dark, seen only as reflections in the metal.
  const env = new THREE.Scene();
  const box = (x, y, z, w, h, d, v) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v * 1.04) })); m.position.set(x, y, z); env.add(m); };
  box(-6, 2, 1, 0.3, 7, 2.2, 9); box(6, 3, -1, 0.3, 6, 1.2, 14); box(0, 7, 0, 5, 0.2, 1.4, 7); box(2.5, 1, 7, 1.0, 5, 0.2, 2.6); box(-3, 4, -7, 4, 0.4, 0.2, 8); box(0, -4, 0, 14, 0.2, 14, 0.2); box(9, 1, 3, 0.2, 7, 9, 0.75); box(-9, 1, 3, 0.2, 7, 9, 0.5); box(0, 9, 0, 14, 0.2, 14, 0.5);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;

  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(-4, 6, 5);
  const rim = new THREE.DirectionalLight(0xdfe6ff, 2.4); rim.position.set(5, 4, -5);
  scene.add(key, rim);

  const M = {
    dark: new THREE.MeshStandardMaterial({ color: 0x34363d, metalness: 0.88, roughness: 0.4 }),
    black: new THREE.MeshStandardMaterial({ color: 0x131418, metalness: 0.7, roughness: 0.5 }),
    silver: new THREE.MeshStandardMaterial({ color: 0xd3d6dc, metalness: 1, roughness: 0.2 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.13, depthWrite: false }),
  };
  const lineMat = new THREE.LineBasicMaterial({ color: 0xe8ebf0, transparent: true, opacity: 0 });

  // --- geometry helpers: small parts are merged per material, so a whole module is a handful of draws ---
  const rbox = (w, h, d, b = 0.008) => {
    const x = w / 2 - b, y = h / 2 - b, s = new THREE.Shape();
    s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1, steps: 1 });
    g.translate(0, 0, -(d - 2 * b) / 2); return g;
  };
  const cyl = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
  const tor = (r, t, n = 64) => new THREE.TorusGeometry(r, t, 10, n);
  const merge = (list) => {
    const parts = list.map((g) => (g.index ? g.toNonIndexed() : g)); let n = 0; parts.forEach((g) => (n += g.attributes.position.count));
    const p = new Float32Array(n * 3), q = new Float32Array(n * 3); let o = 0;
    for (const g of parts) { p.set(g.attributes.position.array, o); q.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }
    const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(p, 3)); out.setAttribute("normal", new THREE.BufferAttribute(q, 3)); return out;
  };
  const solids = [], lines = [];
  class Build {
    constructor() { this.b = {}; }
    add(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
      (this.b[mat] ??= []).push(g); return this;
    }
    group(led) {
      const G = new THREE.Group();
      for (const [k, list] of Object.entries(this.b)) {
        const g = merge(list), mat = (k === "led" ? led : M[k]).clone(), m = new THREE.Mesh(g, mat);
        m.userData.k = k; if (k === "glass") m.renderOrder = 2; G.add(m); solids.push(m);
        if (k !== "led") { const l = new THREE.LineSegments(new THREE.EdgesGeometry(g, 34), lineMat); l.visible = false; G.add(l); lines.push(l); }
      }
      return G;
    }
  }
  const led = () => new THREE.MeshBasicMaterial({ color: 0xffffff });
  const label = (text, w, h, px, { bg = null, fg = "#aeb3bb", font = "600 44px 'Chakra Petch'", align = "left" } = {}) => {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); const x = c.getContext("2d");
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
    x.fillStyle = fg; x.font = font; x.textBaseline = "middle"; x.textAlign = align; x.fillText(text, align === "center" ? c.width / 2 : 4, c.height / 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: !bg, toneMapped: false }));
  };

  // --- the machine ---
  const W = 1.12, H = 0.335, Z = W / 2, PITCH = 0.352, BASE = 0.15;
  const machine = new THREE.Group(); root.add(machine);
  const mods = {}, spinners = [];
  const chassis = (b) => {
    b.add("dark", rbox(W, 0.022, W - 0.05, 0.005), 0, -H / 2 + 0.011, -0.01);
    b.add("dark", rbox(0.02, H * 0.72, W - 0.08, 0.004), -W / 2 + 0.012, -0.03, -0.01).add("dark", rbox(0.02, H * 0.72, W - 0.08, 0.004), W / 2 - 0.012, -0.03, -0.01);
    b.add("black", rbox(W - 0.02, H * 0.72, 0.02, 0.004), 0, -0.03, -Z + 0.035);
    for (const s of [-1, 1]) { b.add("silver", rbox(0.034, H * 0.94, 0.05, 0.007), s * (W / 2 - 0.018), 0, Z - 0.01); b.add("silver", cyl(0.0085, 0.012, 12), s * (W / 2 - 0.018), H * 0.36, Z + 0.018, Math.PI / 2); b.add("silver", cyl(0.0085, 0.012, 12), s * (W / 2 - 0.018), -H * 0.36, Z + 0.018, Math.PI / 2); }
    b.add("silver", rbox(W - 0.08, 0.007, 0.03, 0.002), 0, H / 2 - 0.006, Z - 0.004).add("silver", rbox(W - 0.08, 0.007, 0.03, 0.002), 0, -H / 2 + 0.006, Z - 0.004);
    return b;
  };
  const face = Z - 0.012, IW = W - 0.1;

  { // files: sixteen drive sleds, and the drives behind them
    const b = chassis(new Build());
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) {
      const x = -IW / 2 + 0.066 + i * 0.1275, y = 0.066 - r * 0.142;
      b.add("dark", rbox(0.118, 0.128, 0.03, 0.006), x, y, face).add("silver", rbox(0.09, 0.012, 0.018, 0.003), x, y - 0.035, face + 0.018);
      for (let k = 0; k < 4; k++) b.add("black", rbox(0.078, 0.006, 0.006, 0.001), x, y + 0.04 - k * 0.014, face + 0.016);
      b.add("led", rbox(0.012, 0.012, 0.006, 0.001), x + 0.04, y - 0.054, face + 0.017);
      if (r === 0) b.add("dark", rbox(0.1, 0.2, 0.6, 0.006), x, -0.03, 0.16);
    }
    for (let i = 0; i < 7; i++) b.add("silver", rbox(0.004, 0.16, 0.5, 0.001), -IW / 2 + 0.13 + i * 0.1275, 0, 0.16);
    b.add("dark", rbox(IW * 0.9, 0.03, 0.26, 0.004), 0, -0.1, -0.33);
    for (let i = 0; i < 9; i++) b.add("silver", rbox(0.05, 0.03, 0.05, 0.004), -0.42 + i * 0.105, -0.075, -0.33);
    mods.files = b;
  }
  { // models: two turbine coolers over finned heat sinks
    const b = chassis(new Build());
    for (let i = 0; i < 30; i++) b.add(i % 5 ? "dark" : "silver", rbox(0.014, 0.23, 0.05, 0.003), -IW / 2 + 0.036 + i * 0.0327, 0, face - 0.006, 0, 0.5);
    b.add("led", rbox(IW * 0.96, 0.006, 0.006, 0.001), 0, -0.136, face + 0.022);
    b.add("black", rbox(IW, 0.016, 0.86, 0.003), 0, -0.13, -0.04);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 15; i++) b.add("silver", rbox(0.01, 0.13, 0.42, 0.002), s * 0.25 - 0.19 + i * 0.027, -0.055, 0.0);
      b.add("dark", tor(0.185, 0.018), s * 0.25, 0.035, 0, Math.PI / 2).add("silver", tor(0.198, 0.006), s * 0.25, 0.045, 0, Math.PI / 2);
    }
    for (let i = 0; i < 8; i++) b.add("dark", rbox(0.09, 0.05, 0.05, 0.004), -0.38 + i * 0.108, -0.1, -0.36).add("silver", rbox(0.06, 0.006, 0.03, 0.001), -0.38 + i * 0.108, -0.072, -0.36);
    mods.models = b;
  }
  { // agents: the mark's own lattice, working behind glass
    const b = chassis(new Build());
    b.add("glass", rbox(IW * 0.985, 0.25, 0.012, 0.003), 0, 0, face + 0.004);
    b.add("black", rbox(IW, 0.012, 0.9, 0.003), 0, -0.14, -0.02);
    const P = [[0, 0]]; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; P.push([Math.cos(a) * 0.4, Math.sin(a) * 0.34]); }
    const rod = (a, c, r) => { const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz), g = cyl(r, L, 10); g.rotateZ(Math.PI / 2); g.rotateY(-Math.atan2(dz, dx)); g.translate((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2); b.add("silver", g); };
    P.forEach((p, i) => {
      b.add("silver", new THREE.SphereGeometry(i ? 0.046 : 0.07, 24, 16), p[0], 0, p[1]);
      b.add("dark", cyl(0.05, 0.02, 24), p[0], -0.125, p[1]).add("dark", cyl(0.012, 0.12, 10), p[0], -0.07, p[1]);
      b.add("led", tor(i ? 0.056 : 0.085, 0.0035, 40), p[0], -0.112, p[1], Math.PI / 2);
      if (i) { rod(P[0], p, 0.007); rod(p, P[i % 6 + 1], 0.012); }
    });
    mods.agents = b;
  }
  { // checks: a slot every result has to pass through, with a scanning bar
    const b = chassis(new Build());
    b.add("dark", rbox(IW, 0.09, 0.05, 0.008), 0, 0.1, face - 0.004).add("dark", rbox(IW, 0.09, 0.05, 0.008), 0, -0.1, face - 0.004);
    b.add("silver", rbox(IW * 0.96, 0.012, 0.06, 0.003), 0, 0.053, face + 0.004).add("silver", rbox(IW * 0.96, 0.012, 0.06, 0.003), 0, -0.053, face + 0.004);
    for (let i = 0; i < 24; i++) b.add("silver", rbox(0.004, 0.026, 0.006, 0.001), -0.46 + i * 0.04, 0.1, face + 0.023);
    for (const z of [0.28, 0.0, -0.28]) { b.add("silver", rbox(IW * 0.94, 0.02, 0.03, 0.004), 0, 0.1, z); for (const s of [-1, 1]) b.add("dark", rbox(0.05, 0.24, 0.06, 0.005), s * 0.44, -0.01, z); }
    for (const s of [-1, 1]) b.add("silver", cyl(0.012, 0.88, 14), s * 0.36, -0.05, -0.02, Math.PI / 2);
    b.add("black", rbox(0.66, 0.02, 0.84, 0.003), 0, -0.09, -0.02);
    mods.checks = b;
  }
  { // approval: a bolted lens around one light
    const b = chassis(new Build());
    b.add("dark", rbox(IW, 0.28, 0.035, 0.008), 0, 0, face - 0.01);
    b.add("silver", tor(0.118, 0.012, 72), 0, 0, face + 0.014).add("dark", tor(0.095, 0.014, 72), 0, 0, face + 0.018).add("silver", tor(0.07, 0.005, 72), 0, 0, face + 0.026).add("black", cyl(0.08, 0.02, 48), 0, 0, face + 0.008, Math.PI / 2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.add("silver", cyl(0.006, 0.01, 6), Math.cos(a) * 0.106, Math.sin(a) * 0.106, face + 0.03, Math.PI / 2); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.add("black", rbox(0.2, 0.008, 0.008, 0.002), s * 0.33, 0.07 - i * 0.028, face + 0.01);
    b.add("silver", cyl(0.36, 0.05, 72), 0, -0.1, -0.03).add("dark", cyl(0.31, 0.06, 72), 0, -0.07, -0.03).add("silver", tor(0.2, 0.014, 64), 0, -0.035, -0.03, Math.PI / 2).add("dark", cyl(0.13, 0.09, 40), 0, -0.02, -0.03);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; b.add("silver", cyl(0.018, 0.04, 6), Math.cos(a) * 0.255, -0.03, -0.03 + Math.sin(a) * 0.255); b.add("silver", rbox(0.12, 0.03, 0.05, 0.005), Math.cos(a) * 0.41, -0.08, -0.03 + Math.sin(a) * 0.41, 0, -a); }
    mods.approval = b;
  }
  { // record: a stack of platters that only ever grows
    const b = chassis(new Build());
    for (let i = 0; i < 9; i++) b.add(i % 2 ? "dark" : "silver", rbox(IW * 0.98, 0.013, 0.03, 0.003), 0, 0.112 - i * 0.028, face - 0.002);
    for (let i = 0; i < 6; i++) b.add(i % 2 ? "dark" : "silver", cyl(0.38, 0.014, 96), 0, -0.1 + i * 0.036, -0.03);
    b.add("silver", cyl(0.07, 0.25, 40), 0, 0, -0.03).add("dark", cyl(0.03, 0.28, 24), 0.44, 0, -0.42).add("silver", rbox(0.42, 0.012, 0.03, 0.003), 0.27, 0.12, -0.25, 0, 0.75);
    b.add("led", rbox(0.05, 0.006, 0.006, 0.001), -0.46, -0.135, face + 0.02);
    mods.record = b;
  }
  const M3 = {};
  PARTS.forEach((k, i) => {
    const g = mods[k].group(led()); g.position.y = BASE + H / 2 + i * PITCH; g.userData.y = g.position.y; machine.add(g); M3[k] = g;
    const t = label("0" + (i + 1), 0.05, 0.024, 128, { font: "600 40px 'Chakra Petch'", fg: "#7d828b" }); t.position.set(-W / 2 + 0.018, 0, Z + 0.0165); t.rotation.z = Math.PI / 2; g.add(t);
  });
  // Moving parts.
  const fanB = new Build(); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; fanB.add("dark", rbox(0.115, 0.006, 0.05, 0.002), Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1, 0.5, -a); } fanB.add("silver", cyl(0.042, 0.03, 32), 0, 0, 0);
  const fan1 = fanB.group(led()), fan2 = fan1.clone(); fan1.position.set(-0.25, 0.035, 0); fan2.position.set(0.25, 0.035, 0); M3.models.add(fan1, fan2); spinners.push(fan1, fan2);
  fan2.traverse((o) => { if (o.isMesh) solids.push(o); else if (o.isLineSegments) lines.push(o); });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.008, 0.012), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); bar.position.set(0, 0.045, 0); M3.checks.add(bar);
  // The one light. toneMapped is off so the dome is the logo's red exactly.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.052, 40, 24), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false })); dome.material.transparent = true; dome.renderOrder = 6; dome.position.set(0, 0, face + 0.02); M3.approval.add(dome);
  const glowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.2, "rgba(255,255,255,.34)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: RED, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glow.renderOrder = 4; glow.position.copy(dome.position).z += 0.1; M3.approval.add(glow);
  const redLight = new THREE.PointLight(RED, 0, 1.6, 2); redLight.position.set(0, 0, face + 0.22); M3.approval.add(redLight);

  // Frame: four polished posts between two plates.
  const plate = (y) => { const b = new Build(); b.add("dark", rbox(W + 0.16, 0.04, W + 0.16, 0.01), 0, 0, 0).add("silver", rbox(W + 0.17, 0.012, W + 0.17, 0.004), 0, 0.0, 0); const g = b.group(led()); g.position.y = y; machine.add(g); return g; };
  const TOP = BASE + PARTS.length * PITCH + 0.03, bot = plate(BASE - 0.045), top = plate(TOP);
  { const b = new Build(); for (const x of [-1, 1]) for (const z of [-1, 1]) b.add("silver", cyl(0.04, 0.09, 24, 0.05), x * 0.5, -0.06, z * 0.5); bot.add(b.group(led())); }
  const topLogo = label("QISCP", 0.46, 0.12, 512, { font: "700 112px 'Chakra Petch'", fg: "#cfd3da", align: "center" }); topLogo.rotation.x = -Math.PI / 2; topLogo.position.y = 0.024; top.add(topLogo);
  const posts = []; for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(cyl(0.02, 1, 20), M.silver.clone()); m.userData.k = "silver"; m.position.set(x * (W / 2 + 0.045), 0, z * (W / 2 + 0.045)); machine.add(m); posts.push(m); solids.push(m); }

  // The desk it lives under.
  const desk = new THREE.Group(); root.add(desk);
  { const b = new Build(); b.add("dark", rbox(5.2, 0.07, 1.9, 0.012), 0, 2.86, -0.1).add("silver", rbox(5.21, 0.012, 1.91, 0.004), 0, 2.835, -0.1);
    for (const s of [-1, 1]) for (const z of [-0.85, 0.65]) b.add("silver", cyl(0.03, 2.82, 20), s * 2.45, 1.41, z);
    b.add("silver", cyl(0.035, 0.42, 20), 0, 3.1, -0.4).add("dark", rbox(0.7, 0.02, 0.4, 0.006), 0, 2.905, -0.35).add("dark", rbox(2.3, 1.25, 0.05, 0.012), 0, 3.9, -0.4); desk.add(b.group(led()));
    const scr = label("Private. Running on this computer.", 2.2, 1.15, 1024, { bg: "#050506", fg: "#e9ebee", font: "600 46px 'Chakra Petch'", align: "center" }); scr.position.set(0, 3.9, -0.37); desk.add(scr); }

  // Work: white cards, the only bright surfaces in the scene.
  const cardTex = (name) => { const c = document.createElement("canvas"); c.width = 768; c.height = 224; const x = c.getContext("2d"); x.beginPath(); x.roundRect(4, 4, 760, 216, 34); x.fillStyle = "#f4f5f6"; x.fill(); x.fillStyle = "#0b0b0d"; x.beginPath(); x.moveTo(52, 50); x.lineTo(118, 50); x.lineTo(146, 78); x.lineTo(146, 174); x.lineTo(52, 174); x.closePath(); x.fill(); x.fillStyle = "#f4f5f6"; for (let i = 0; i < 3; i++) x.fillRect(70, 104 + i * 20, 58, 8); x.fillStyle = "#17181b"; x.font = "600 54px Archivo"; x.textBaseline = "middle"; x.fillText(name, 186, 114); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const card = (name) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.28), new THREE.MeshBasicMaterial({ map: cardTex(name), transparent: true, side: THREE.DoubleSide, toneMapped: false })); root.add(m); return m; };
  const names = opts.cards || ["Client footage.mp4", "Brand brief.docx", "Photo set.zip", "Due dates.xlsx"], cards = names.map(card), draft = card(opts.draft || "Draft cut 01.mp4");

  // Dust in the light.
  const N = 260, dp = new Float32Array(N * 3); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { dp[i * 3] = (rnd() - 0.5) * 9; dp[i * 3 + 1] = rnd() * 4.6; dp[i * 3 + 2] = (rnd() - 0.5) * 7; }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ map: glowTex, color: 0xaeb6c4, size: 0.028, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); root.add(dust);

  // The mark in polished metal, from the logo's own coordinates.
  const mark = new THREE.Group(); root.add(mark);
  { const V = [[80, 10], [146, 43], [146, 113], [80, 146], [14, 113], [14, 43], [80, 76]], S = 0.0125, q = (p) => new THREE.Vector3((p[0] - 86) * S, (82 - p[1]) * S, 0), b = new Build();
    const tube = (a, c, r) => { const A = q(a), C = q(c), g = cyl(r, A.distanceTo(C), 24); g.rotateZ(Math.atan2(C.y - A.y, C.x - A.x) - Math.PI / 2); g.translate((A.x + C.x) / 2, (A.y + C.y) / 2, 0); b.add("silver", g); };
    for (let i = 0; i < 6; i++) { tube(V[i], V[(i + 1) % 6], 0.048); tube(V[6], V[i], 0.026); } tube(V[6], [158, 154], 0.07);
    V.forEach((v) => { const p = q(v); b.add("silver", new THREE.SphereGeometry(0.112, 40, 28), p.x, p.y, 0); }); mark.add(b.group(led()));
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 40, 28), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false })), p = q([158, 154]); d.material.transparent = true; d.renderOrder = 6; d.position.copy(p); mark.add(d); const s = glow.clone(); s.material = glow.material.clone(); s.renderOrder = 4; s.position.copy(p); s.scale.setScalar(0.75); s.material.opacity = 0.6; mark.add(s); }

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.86, depthWrite: false, toneMapped: false })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = -1;
  const floorScene = new THREE.Scene(); floorScene.add(floor);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x3a3f49, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pool.rotation.x = -Math.PI / 2; pool.position.y = 0.002; floorScene.add(pool);

  const slot = (k) => new THREE.Vector3(0, M3[k].position.y, Z);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), white = new THREE.Color(0xffffff), tmp = new THREE.Color();
  let w = 1, h = 1;

  function apply(s, t) {
    const e = s.explode, sel = s.sel, sw = s.selW;
    PARTS.forEach((k, i) => {
      const g = M3[k], on = i === sel ? sw : 0;
      g.position.y = g.userData.y + (i - 2.5) * 0.3 * e; g.position.z = on * 0.6; g.position.x = 0; g.rotation.y = on * 0.0;
      const act = k === "files" ? 0.35 + 0.65 * Math.abs(Math.sin(t * 2.1)) : 0.6 + 0.4 * Math.sin(t * 1.7 + i);
      g.traverse((o) => {
        if (!o.isMesh || !o.userData.k) return;
        if (o.userData.k === "led") { const v = s.power * act * (sel >= 0 ? mix(1, on ? 1.2 : 0.25, sw) : 1); o.material.color.setRGB(v, v, v); }
      });
    });
    const spread = 0.3 * e * 3.2; top.position.y = TOP + spread; bot.position.y = BASE - 0.045 - spread * 0.92;
    const lo = bot.position.y, hi = top.position.y; posts.forEach((p) => { p.position.y = (lo + hi) / 2; p.scale.y = hi - lo; });
    machine.position.y = e * 0.62; machine.visible = s.machine > 0.01; machine.scale.setScalar(Math.max(0.001, s.machine)); machine.rotation.y = s.spin;
    spinners.forEach((f, i) => (f.rotation.y = t * (i ? -7 : 7) * s.power));
    bar.position.z = Math.sin(t * 1.6 + s.scan * 6) * 0.4; bar.material.color.setScalar(s.power);
    // Views: 0 real, 1 x-ray, 2 blueprint.
    const xr = clamp(1 - Math.abs(s.view - 1)), bp = clamp(s.view - 1), ghost = Math.max(xr * 0.86, bp);
    solids.forEach((m) => { const b = m.userData.k === "glass" ? 0.13 : 1, o = b * (1 - ghost); m.material.transparent = m.userData.k === "glass" || o < 0.999; m.material.opacity = m.userData.k === "led" ? 1 - bp * 0.6 : o; m.material.depthWrite = m.userData.k !== "glass" && o > 0.5; m.visible = o > 0.01 || m.userData.k === "led"; if (m.material.transparent !== m.userData.tr) { m.userData.tr = m.material.transparent; m.material.needsUpdate = true; } });
    lineMat.opacity = Math.max(xr * 0.32, bp * 0.62); lines.forEach((l) => (l.visible = lineMat.opacity > 0.01));
    // The light: red while something waits for the owner, white when nothing does.
    const pulse = 0.82 + 0.18 * Math.sin(t * 2.4), wt = clamp(s.wait) * s.power;
    dome.material.color.copy(tmp.set(0x2a2c31)).lerp(new THREE.Color(RED), wt); glow.material.opacity = wt * pulse * 0.75; glow.scale.setScalar(0.5 + 0.08 * pulse); redLight.intensity = wt * 1.1 * pulse;
    const lit = mix(0.03, 1, s.power); scene.environmentIntensity = lit * 0.95; key.intensity = 1.5 * lit; rim.intensity = 2.4 * mix(0.25, 1, s.power);
    desk.visible = s.desk > 0.01; desk.position.y = (1 - ease(s.desk)) * 3.4;
    // Cards fly in from the front right and into the drives.
    const f = slot("files"); cards.forEach((c, i) => {
      const u = clamp(s.cards * 1.75 - i * 0.22), v = ease(u); c.visible = u > 0.002 && u < 0.998 && s.cards > 0 && s.machine > 0.5;
      if (!c.visible) return; A.set(2.3 - i * 0.34, 2.75 - i * 0.42, 2.3 + i * 0.12); B.set(0, f.y, Z + 0.02);
      c.position.lerpVectors(A, B, v); c.position.y += Math.sin(v * Math.PI) * 0.22; c.rotation.set(-0.1 * (1 - v), mix(0.5, 0, v), Math.sin(i * 3.1) * 0.16 * (1 - v)); const k = mix(1, 0.72, v) * (1 - seg(u, 0.86, 1) * 0.9); c.scale.set(k, k, k); c.material.opacity = seg(u, 0, 0.1) * (1 - seg(u, 0.93, 1));
    });
    // The draft: out for checking, sent back once, then through and up to the light, where it waits.
    const d = s.draft, c0 = slot("checks"), a0 = slot("approval"); draft.visible = d > 0.01 && s.machine > 0.5;
    if (draft.visible) { const out1 = seg(d, 0, 0.14), back = seg(d, 0.3, 0.42), out2 = seg(d, 0.5, 0.62), up = seg(d, 0.68, 0.88), z = Math.max(out1 - back, out2) * 0.72; draft.position.set(0.16 * clamp(z * 2), mix(c0.y, a0.y - 0.3, up), Z + z * 0.62 + up * 0.02); draft.rotation.set(0, 0, d > 0.16 && d < 0.34 ? Math.sin((d - 0.16) * 150) * 0.035 : 0); const k = mix(0.55, 0.74, Math.max(out1 - back, out2)); draft.scale.set(k, k, k); draft.material.opacity = clamp(z * 4); const bad = clamp(seg(d, 0.17, 0.2) - back); draft.material.color.setScalar(1 - bad * 0.62); }
    mark.visible = s.mark > 0.01; mark.position.set(0, 1.55, 0); mark.scale.setScalar(ease(s.mark)); mark.rotation.set(0, Math.sin(t * 0.5) * 0.32 + (1 - s.mark) * 2.2, 0);
    dust.rotation.y = t * 0.012; dust.position.y = Math.sin(t * 0.2) * 0.05; dust.material.opacity = 0.35 * s.power;
    pool.material.opacity = 0.5 * s.power * Math.max(s.machine, s.mark * 0.7);
    const portrait = w / h < 0.86, fit = portrait ? mix(1.5, 1.32, clamp(w / h)) : Math.max(1, 1.72 / (w / h));
    const r = s.r * fit; camera.position.set(Math.sin(s.az) * Math.cos(s.el) * r, s.ty + Math.sin(s.el) * r, Math.cos(s.az) * Math.cos(s.el) * r); if (camera.position.y < 0.12) camera.position.y = 0.12; camera.lookAt(0, s.ty, 0);
    const ox = portrait ? 0 : -s.sx * w, oy = portrait ? (opts.film ? s.sy : s.py ?? 0.2) * h : s.sy * h; camera.setViewOffset(w, h, ox, oy, w, h);
  }

  return {
    renderer, camera, machine, PARTS, M3,
    resize(cw, ch, dpr = 1) { w = cw; h = ch; renderer.setPixelRatio(dpr); renderer.setSize(cw, ch, false); camera.aspect = cw / ch; camera.updateProjectionMatrix(); },
    render(s, t, mirror = true) {
      apply(s, t); renderer.clear();
      if (mirror) { root.scale.y = -1; root.updateMatrixWorld(true); renderer.render(scene, camera); }      // the reflection
      renderer.clearDepth(); renderer.render(floorScene, camera);
      root.scale.y = 1; root.updateMatrixWorld(true); renderer.clearDepth(); renderer.render(scene, camera);
    },
    // Where a module is on screen, for labels.
    at(k, x = W / 2, y = 0, z = Z) { const g = M3[k]; B.set(x, y, z).applyMatrix4(g.matrixWorld).project(camera); return { x: (B.x + 1) / 2 * w, y: (1 - B.y) / 2 * h }; },
    dispose() { renderer.dispose(); },
  };
}
export { clamp, ease, seg, mix };
