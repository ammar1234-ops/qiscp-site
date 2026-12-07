// QISCP Command Center: a fast, live playthrough of the QISCP desktop app's own screens (Ammar, 7 Dec 2026: "A live
// interactive fast play through of our system"). One loop of about 40 s walks the real flow: create a workspace, set an
// objective, agent seats claim the tasks, a multi-agent project runs and the verifier checks each task, one approval
// arrives and is approved, the result is accepted and health stays green.
//
// Every screen, label and state here mirrors a real screen of apps/desktop in the QIS repository (onboarding.ts,
// intent.ts, workspace.ts, tasks.ts, agentprojects.ts, approvals.ts, health.ts, optimize.ts, latency.ts). The
// workspace is invented (Harbor & Pine, the demo company of scripts/demo_workspace.py) and every number is a sample,
// labelled so on the page. Nothing here is measured.
//
// Plays by itself; hovering, tapping or focusing holds it, and it carries on from where you left it after a few idle
// seconds. A visitor can switch screens, open an agent, expand a project task, choose a compute mode and approve the
// sample request. Under reduced motion every screen shows its finished state and nothing plays on its own.
import { onScreenLoop, reducedMotion } from "./kit.js";
import { typedCaption, hapticToggles, tick, doubleTick } from "./motion.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const IDLE = 5;          // seconds without a touch before the playthrough carries on
const OBJECTIVE = "Launch the winter gift boxes by 12 December";

// Timeline attributes, read every frame for the screen on show (see step()):
//   data-at="t"                       shown from t
//   data-seq="t|text|tone;t|text|tone" the text (and tone) that holds from each t
//   data-type="t|text"                typed in from t
//   data-count="t0|t1|from|to|pad"    a counter running from t0 to t1
//   data-bar="t0|t1|from|to"          a bar's width in % from t0 to t1
//   data-press="t"                    a button pressed at t (as the owner would)
const pill = (tone, text) => `<span class="pill ${tone}">${esc(text)}</span>`;
const SAMPLE = `<span class="smp">Sample</span>`;

const SEATS = [
  ["Design Lead", "Design", "Owns the brand, packaging and shop window.", "#1 Two sleeve designs", 0.6],
  ["Operations Lead", "Operations", "Runs bakes, orders and deliveries.", "#2 Allergen label check", 1.4],
  ["Marketing Lead", "Marketing", "Plans campaigns and the newsletter.", "#3 Newsletter draft", 2.1],
  ["Finance Lead", "Finance", "Keeps the books and the budget.", "#4 Order printed sleeves", 2.9],
];
// Multi-agent project nodes: id, title, author seat, reviewer seat, depends on, [working, review, provisional, accepted]
const NODES = [
  ["1", "Two sleeve designs", "Design Lead", "Marketing Lead", [], [0.3, 1.2, 1.8, 2.3]],
  ["2", "Allergen label check", "Operations Lead", "Finance Lead", ["1"], [2.5, 3.4, 4.0, 4.6]],
  ["3", "Newsletter draft", "Marketing Lead", "Design Lead", ["1"], [2.7, 3.7, 4.3, 4.9]],
  ["4", "Order printed sleeves", "Finance Lead", "Operations Lead", ["2", "3"], [5.2, 6.0, 6.5, 7.0]],
];
const nodeSeq = (w) => `0|Waiting|dim;${w[0]}|Author working|blue;${w[1]}|Under review|blue;${w[2]}|Approved, waiting for verification|blue;${w[3]}|Accepted|good`;
const MODES = [
  ["Auto", "QISC selects the appropriate backend."],
  ["Local only", "No external computation."],
  ["Classical", "Approved CPU, GPU and classical services."],
  ["Hybrid", "Classical and eligible quantum workloads: quantum needs owner approval per run."],
];

const SCENES = [
  { tab: "Workspace", dur: 5.6, say: "Your own workspace: one folder on your PC, a local model and your first agent, tested with one real call.",
    html: () => `<p class="k">QISCP · Your workspace</p><h3>Set up your own workspace.</h3>
      <ol class="cw-steps">
        <li class="cw-step"><b><i>1</i>Name your workspace</b>
          <div class="cw-f"><label>Workspace name</label><span class="cw-in" data-type="0.2|Harbor &amp; Pine"></span></div>
          <div class="cw-f"><label>Local model for your agents</label><span class="cw-in sel">qwen3.5:2b · 1.9B</span></div>
          <div class="cw-act"><span class="cw-btn" data-press="1.3">Create workspace</span><span data-seq="0||dim;1.4|Workspace created|good"></span></div></li>
        <li class="cw-step" data-at="1.6"><b><i>2</i>Create your first agent</b>
          <div class="cw-kv"><span>Name</span><b data-type="1.8|Operations Lead"></b><span>Model</span><b>qwen3.5:2b</b><span>Permissions</span><b>Read + draft</b></div>
          <div class="cw-act"><span class="cw-btn" data-press="2.6">Test it</span><span data-seq="2.7|Testing: one real call to the local model…|blue;3.7|Test passed · 1.4 s|good;4.3|Active|good"></span></div></li>
        <li class="cw-step" data-at="4.4"><b><i>3</i>Say what you want to accomplish</b><span class="note">On the Overview: it becomes an objective with a first task for your agent.</span></li>
      </ol>` },
  { tab: "Overview", dur: 5.8, say: "Say what you want done. It becomes an objective your agents work toward, set to ask you before any action.",
    html: () => `<p class="k">Overview</p><h3>What would you like to accomplish?</h3>
      <div class="cw-ask"><span class="cw-in" data-type="0.2|${esc(OBJECTIVE)}"></span><span class="cw-btn red" data-press="2.4">Start objective</span></div>
      <p class="note">Creates an objective set to “Ask me before any action”. Spending and deploys wait for your yes.</p>
      <div class="tiles">
        <div><b data-count="2.5|3.6|0|4|2">00</b><span>Agent seats</span></div>
        <div><b data-count="2.5|2.6|0|1|2">00</b><span>Objectives</span></div>
        <div><b data-count="2.6|4|0|4|2">00</b><span>Tasks</span></div>
        <div><b>00</b><span>Waiting for you</span></div></div>
      <div class="cw-two">
        <div class="cw-p"><b>Needs your attention</b><span class="note">Nothing is waiting for your approval.</span></div>
        <div class="cw-p" data-at="2.6"><b>Work underway</b><span>${esc(OBJECTIVE)}</span>
          <span class="note" data-seq="2.6|accepted 0 of 4 · marked done 0 of 4|dim;4.2|accepted 0 of 4 · 4 tasks assigned|blue"></span><i class="cw-bar"><i data-bar="2.6|5|0|8"></i></i></div></div>` },
  { tab: "HQ", dur: 6.4, say: "Agent seats claim the tasks. Each works in its own department, on its own model, with its own permissions.",
    html: () => `<p class="k">HQ</p><h3>One person with a goal. A whole team behind it.</h3>
      <div class="cw-seats" role="list">${SEATS.map(([n, d, what, task, at], i) => `
        <div class="cw-seat" role="listitem"><button type="button" class="cw-row" aria-expanded="false" aria-controls="cw-seat-${i}">
          <b>${esc(n)}</b><span data-seq="0|not active|dim;${at}|working|blue;${at + 2.4}|executed|good"></span>
          <span class="cw-task" data-seq="0|No task yet|dim;${at}|Claimed ${esc(task)}|"></span><i class="cw-chev" aria-hidden="true"></i></button>
          <div class="cw-more" id="cw-seat-${i}" hidden><span>${esc(what)}</span><span>Department <b>${esc(d)}</b> · model <b>qwen3.5:2b</b> · permissions <b>read + draft</b></span>
            <span>Context re-read each turn <b data-count="${at}|${at + 3}|0|${2400 + i * 900}|0">0</b> tokens ${SAMPLE} · session <b>Efficient</b></span></div></div>`).join("")}</div>
      <div class="cw-log" aria-hidden="true">${SEATS.map(([n, , , task, at]) => `<span data-at="${at}">${esc(n)} claimed ${esc(task)} · assigned</span>`).join("")}
        <span data-at="${SEATS[0][4] + 2.4}">Design Lead finished #1 · executed, waiting for review</span></div>` },
  { tab: "Projects", dur: 7.8, say: "A multi-agent project. One seat writes each task, a machine checks it, another seat on another model reviews it, then the verifier accepts it.",
    html: () => `<p class="k">Tasks · agent project</p><h3 class="cw-h">Gift box launch <span data-seq="0|Running|blue;7.1|Every task accepted, waiting for your yes|good"></span></h3>
      <div class="cw-dag"><svg class="cw-edges" aria-hidden="true"></svg>${NODES.map(([id, t, a, r, deps, w]) => `
        <div class="cw-node c${id === "1" ? 1 : id === "4" ? 3 : 2}" data-node="${id}" data-done="${w[3]}"><button type="button" class="cw-nb" aria-expanded="false" aria-controls="cw-node-${id}">
          <b>#${id} ${esc(t)}</b><span data-seq="${nodeSeq(w)}"></span><span class="cw-tick" data-at="${w[3]}" aria-hidden="true"></span></button>
          <small>${deps.length ? `after #${deps.join(", #")}` : "starts first"} · author <b>${esc(a)}</b></small>
          <div class="cw-more" id="cw-node-${id}" hidden><span>Reviewer <b>${esc(r)}</b> on <b>gemma4:e4b</b> · up to 3 rounds</span>
            <span>Round 1: check passed on qwen3.5:2b · review: <b>approve</b></span>
            <span>Verification: <b>passed</b>, 48 generated inputs, 0 disagreements with the independent oracle ${SAMPLE}</span></div></div>`).join("")}</div>
      <p class="cw-ver"><span class="cw-vt" aria-hidden="true"></span><span>Verifier: <b data-count="2.3|7|0|4|0">0</b> of 4 tasks accepted · reviews by local models are opinions, not your review</span></p>` },
  { tab: "Approvals", dur: 6.2, say: "Every task is accepted, so the project files one request. Nothing goes out until you say yes. Try it.",
    html: () => `<p class="k">Approvals inbox</p><h3>Waiting for your approval.</h3>
      <div class="cw-req" data-at="0.3"><div class="cw-rh"><b>Operations Lead</b><span class="note">just now · REQ sample</span></div>
        <p>Agent project “Gift box launch”: every task accepted, 4 of 4. It asks to send the sleeve order to the printer.</p>
        <div class="cw-act"><button type="button" class="btn cw-ok" data-press="3.2">Approve</button><button type="button" class="btn ghost cw-no" disabled>Decline with a reason</button>
          <span class="cw-done" data-seq="0||;3.2|Approved by you · recorded in the approvals ledger|good"></span></div></div>
      <div class="cw-p" data-at="3.6"><b>${esc(OBJECTIVE)}</b><span class="note" data-seq="3.6|accepted 3 of 4|blue;4.4|accepted 4 of 4 · result accepted|good"></span><i class="cw-bar"><i data-bar="3.6|4.4|75|100"></i></i></div>` },
  { tab: "Optimize", dur: 7, say: "QISC picks the machine: local first, classical when it wins, quantum only with your approval, within your monthly allowance.",
    html: () => `<p class="k">QISC Optimize · Datacenter</p><h3>The right machine for each job.</h3>
      <div class="cw-modes" role="radiogroup" aria-label="Computational mode">${MODES.map(([m], i) => `<button type="button" role="radio" aria-checked="${i === 0}" data-mode="${i}">${m}</button>`).join("")}</div>
      <p class="note cw-mnote">${MODES[0][1]}</p>
      <div class="cw-two">
        <div class="cw-p"><b>Where the time goes ${SAMPLE}</b><span class="note">qwen3.5:2b · local · warm</span>
          <i class="cw-lat" aria-hidden="true"><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i></i>
          <dl class="cw-nums"><div><dt>First token</dt><dd><span class="cw-ft">180</span> ms</dd></div><div><dt>Tok/s</dt><dd class="cw-tps">41</dd></div><div><dt>Total</dt><dd><span class="cw-tot">1.38</span> s</dd></div></dl>
          <svg class="cw-spark" viewBox="0 0 120 30" preserveAspectRatio="none" role="img" aria-label="Sample: total time of recent local model calls"><polyline points=""/></svg></div>
        <div class="cw-p"><b>Quantum allowance this month ${SAMPLE}</b><span class="note">Sizes are not published yet.</span>
          <i class="cw-bar q"><i data-bar="0.4|2.4|0|18"></i></i><span><b data-count="0.4|2.4|0|18|0">0</b>% used · per run, your approval first</span>
          <span class="note" data-seq="0|Last decision: an exact classical answer within budget, so no quantum run|"></span></div></div>
      <div class="cw-p cw-hl" data-at="3.4"><b>Health</b><span>Running · worker heartbeat steady · nothing waiting for your approval</span></div>` },
];

const root = document.getElementById("cc");
if (root) start(root);

function start(root) {
  const still = reducedMotion();
  const nav = root.querySelector(".cc-nav"), main = root.querySelector(".cc-main"), strip = root.querySelector(".cc-strip");
  const prog = root.querySelector(".cc-prog i"), pauseBtn = document.querySelector(".cc-pause");
  const ty = typedCaption(document.querySelector(".cc-ty"), { cps: 64, erase: 170 });
  hapticToggles();

  nav.innerHTML = SCENES.map((s, i) => `<button type="button" role="tab" id="cc-tab-${i}" aria-controls="cc-main" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${s.tab}</button>`).join("");
  const tabs = [...nav.querySelectorAll("button")];
  let cur = -1, t = 0, userPaused = false, hover = false, focusIn = false, lastTouch = -1e9, clock = 0, seen = 0;
  let els = null, sparkT = 0, spark = [];

  // ---- one screen -------------------------------------------------------------------------------------------------
  function go(k, { from = 0 } = {}) {
    cur = (k + SCENES.length) % SCENES.length; t = from;
    tabs.forEach((b, i) => { b.setAttribute("aria-selected", String(i === cur)); b.tabIndex = i === cur ? 0 : -1; });
    main.setAttribute("aria-labelledby", `cc-tab-${cur}`);
    main.innerHTML = SCENES[cur].html();
    main.querySelectorAll("[data-seq]").forEach((e) => { e._base = e.className; e._seq =e.dataset.seq.split(";").map((p) => { const [at, text = "", tone = ""] = p.split("|"); return [+at, text, tone]; }); });
    els = {
      at: [...main.querySelectorAll("[data-at]")].map((e) => [e, +e.dataset.at]),
      seq: [...main.querySelectorAll("[data-seq]")],
      type: [...main.querySelectorAll("[data-type]")].map((e) => { const i = e.dataset.type.indexOf("|"); return [e, +e.dataset.type.slice(0, i), e.dataset.type.slice(i + 1)]; }),
      count: [...main.querySelectorAll("[data-count]")].map((e) => [e, ...e.dataset.count.split("|").map(Number)]),
      bar: [...main.querySelectorAll("[data-bar]")].map((e) => [e, ...e.dataset.bar.split("|").map(Number)]),
      press: [...main.querySelectorAll("[data-press]")].map((e) => [e, +e.dataset.press]),
      nodes: [...main.querySelectorAll(".cw-node")],
    };
    if (SCENES[cur].tab === "Projects") requestAnimationFrame(edges);
    if (SCENES[cur].tab === "Optimize") { spark = []; for (let i = 0; i < 24; i++) spark.push(sample(i)); sparkT = 0; drawSpark(); }
    ty.say(SCENES[cur].say, { announce: seen < SCENES.length || interacted() });
    seen++;
    step(0, true);
  }
  const at = (e, on) => { if (e._on !== on) { e._on = on; e.classList.toggle("on", on); } };
  const set = (e, key, v, fn) => { if (e[key] !== v) { e[key] = v; fn(v); } };

  // Paints the screen on show at its time t. Writes only what changed.
  function step(dt, force = false) {
    const T = still ? 1e9 : t;
    for (const [e, a] of els.at) at(e, T >= a);
    for (const e of els.seq) {
      let k = -1; e._seq.forEach(([a], i) => { if (T >= a) k = i; });
      set(e, "_k", k, () => { const [, text, tone] = k >= 0 ? e._seq[k] : [0, "", ""]; e.textContent = text; e.className = [e._base, text && tone ? `pill ${tone}` : ""].filter(Boolean).join(" "); });
    }
    for (const [e, a, text] of els.type) {
      const n = Math.max(0, Math.min(text.length, Math.floor((T - a) * 24)));
      set(e, "_n", n, () => { e.textContent = text.slice(0, n); e.classList.toggle("typing", n > 0 && n < text.length); });
    }
    for (const [e, a, b, from, to, pad] of els.count) {
      const q = Math.max(0, Math.min(1, (T - a) / Math.max(0.01, b - a))), v = Math.round(from + (to - from) * q);
      set(e, "_v", v, () => { e.textContent = pad ? String(v).padStart(pad, "0") : v.toLocaleString("en-GB"); });
    }
    for (const [e, a, b, from, to] of els.bar) {
      const q = Math.max(0, Math.min(1, (T - a) / Math.max(0.01, b - a))), v = Math.round((from + (to - from) * q) * 10) / 10;
      set(e, "_v", v, () => { e.style.transform = `scaleX(${v / 100})`; });
    }
    for (const [e, a] of els.press) {
      const p = !still && T >= a && T < a + 0.35, done = T >= a;
      set(e, "_p", `${p}${done}`, () => { e.classList.toggle("press", p); e.classList.toggle("done", done); if (p && !force) tick(); });
    }
    for (const n of els.nodes) at(n, T >= +n.dataset.done);
    if (els.nodes.length) main.querySelectorAll(".cw-edges path").forEach((p) => at(p, T >= +p.dataset.done));
    if (SCENES[cur].tab === "Approvals") {
      const ok = main.querySelector(".cw-ok"), done = T >= 3.2;
      set(ok, "_d", done, () => { ok.textContent = done ? "Approved" : "Approve"; ok.setAttribute("aria-disabled", String(done)); if (done && !force) doubleTick(); });
    }
    if (SCENES[cur].tab === "Optimize" && !still) {
      sparkT += dt;
      if (sparkT > 0.6) { sparkT = 0; spark.shift(); spark.push(sample(Math.floor(clock * 10))); drawSpark(); }
    }
    paintStrip(T);
  }

  // The health strip, as the app draws it (health.ts healthStrip), from where the playthrough is.
  function paintStrip(T) {
    const s = SCENES[cur].tab, beat = still ? 2 : Math.floor(clock % 5);
    const waiting = s === "Approvals" && T >= 0.3 && T < 3.2 ? 1 : 0;
    const running = s === "HQ" ? Math.min(4, 1 + Math.floor(T / 1.2)) : s === "Projects" ? (T < 7 ? 2 : 0) : s === "Workspace" ? 0 : 1;
    const queued = s === "Workspace" ? 0 : s === "Projects" ? Math.max(0, 3 - Math.floor(T / 2.4)) : 1;
    const txt = `Running · Worker running · heartbeat ${beat ? `${beat} s ago` : "just now"} · ${running} running · ${queued} queued · 0 held · ${waiting ? "1 waiting for your approval" : "Nothing is waiting for your approval"}`;
    set(strip, "_t", txt, () => {
      strip.innerHTML = `<b>Running</b><span><i class="hb"></i>Worker running · heartbeat ${beat ? `${beat} s ago` : "just now"}</span><span>${running} running · ${queued} queued · 0 held</span><span class="${waiting ? "ask" : ""}">${waiting ? "1 waiting for your approval" : "Nothing is waiting for your approval"}</span><span class="smp">Sample</span>`;
      if (!beat) strip.querySelector(".hb").classList.add("beat");
    });
  }

  // Sample latency of a local model call (seconds), varied a little per call. Not a measurement.
  function sample(i) { return 1.2 + 0.22 * Math.sin(i * 1.7) + 0.12 * Math.sin(i * 0.53 + 1) + (i % 7 === 3 ? 0.35 : 0); }
  function drawSpark() {
    const pl = main.querySelector(".cw-spark polyline"); if (!pl) return;
    const lo = 0.8, hi = 2.0;
    pl.setAttribute("points", spark.map((v, i) => `${(i / (spark.length - 1) * 120).toFixed(1)},${(30 - (v - lo) / (hi - lo) * 28 - 1).toFixed(1)}`).join(" "));
    const last = spark[spark.length - 1];
    const tot = main.querySelector(".cw-tot"), ft = main.querySelector(".cw-ft"), tps = main.querySelector(".cw-tps");
    if (tot) { tot.textContent = last.toFixed(2); ft.textContent = String(Math.round(150 + (last - 1.2) * 90)); tps.textContent = String(Math.round(44 - (last - 1.2) * 12)); }
  }

  // The project graph's edges, measured from the laid-out nodes (hidden on narrow screens, where the graph stacks).
  function edges() {
    const svg = main.querySelector(".cw-edges"); if (!svg) return;
    const box = svg.parentElement.getBoundingClientRect();
    svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
    const pos = Object.fromEntries(els.nodes.map((n) => { const r = n.getBoundingClientRect(); return [n.dataset.node, { l: r.left - box.left, r: r.right - box.left, y: r.top - box.top + 22 }]; }));
    svg.innerHTML = NODES.flatMap(([id, , , , deps]) => deps.map((d) => {
      const a = pos[d], b = pos[id], mx = (a.r + b.l) / 2;
      return `<path data-done="${NODES.find((n) => n[0] === d)[5][3]}" d="M${a.r},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.l},${b.y}"/>`;
    })).join("");
    main.querySelectorAll(".cw-edges path").forEach((p) => { p._on = undefined; });
    step(0, true);
  }
  new ResizeObserver(() => { if (cur >= 0 && SCENES[cur].tab === "Projects") edges(); }).observe(main);

  // ---- the visitor ------------------------------------------------------------------------------------------------
  const touch = () => { lastTouch = clock; };
  const interacted = () => clock - lastTouch < IDLE;
  nav.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; touch(); tick(); go(tabs.indexOf(b)); });
  nav.addEventListener("keydown", (e) => {
    const k = tabs.indexOf(document.activeElement); if (k < 0) return;
    const to = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to == null) return;
    e.preventDefault(); touch(); tick(); go(to); tabs[cur].focus();
  });
  main.addEventListener("click", (e) => {
    touch();
    const ex = e.target.closest(".cw-row, .cw-nb");
    if (ex) {
      const open = ex.getAttribute("aria-expanded") !== "true";
      ex.setAttribute("aria-expanded", String(open));
      document.getElementById(ex.getAttribute("aria-controls")).hidden = !open;
      open ? doubleTick() : tick();
      if (SCENES[cur].tab === "Projects") edges();
      return;
    }
    const ok = e.target.closest(".cw-ok");
    if (ok && t < 3.2) { t = 3.2; step(0); return; }   // the owner's own yes: the playthrough carries on from here
    const m = e.target.closest("[data-mode]");
    if (m) {
      main.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-checked", String(b === m)));
      main.querySelector(".cw-mnote").textContent = MODES[+m.dataset.mode][1]; tick();
    }
  });
  root.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
  root.addEventListener("pointerleave", () => { hover = false; touch(); });
  root.addEventListener("pointerdown", touch);
  // Keyboard focus holds it; the focus a mouse click leaves behind does not (the idle timer covers clicks).
  root.addEventListener("focusin", (e) => { focusIn = e.target.matches(":focus-visible"); });
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { focusIn = false; touch(); } });
  pauseBtn?.addEventListener("click", () => {
    userPaused = !userPaused; pauseBtn.setAttribute("aria-pressed", String(userPaused)); pauseBtn.textContent = userPaused ? "Play" : "Pause"; tick();
  });

  go(0);
  if (still) { root.classList.add("still"); if (pauseBtn) pauseBtn.hidden = true; return; }
  const held = () => userPaused || hover || focusIn || interacted();
  onScreenLoop(root, (dt) => {
    clock += dt;
    const h = held();
    root.classList.toggle("held", h);
    if (!h) {
      t += dt;
      if (t >= SCENES[cur].dur + 0.6) go(cur + 1);   // a short beat on each finished screen, then the next
    }
    ty.step(dt);
    step(dt);
    prog.style.transform = `scaleX(${Math.min(1, t / SCENES[cur].dur).toFixed(4)})`;
  });
}
