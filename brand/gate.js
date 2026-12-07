// It asks before anything that matters (preview, 6 Dec 2026). Replaces the Blender approval-gate video with a live scene
// in qisct.com's language: an action from your workforce travels to a gate, stops and waits for your yes, passes once
// you approve, and a new block joins the record. The three cues under the scene light in step. Autoplay approves on
// your behalf after a pause, as an illustration; the Approve button lets the visitor do it. Pause, hover and a tap
// hold it; reduced motion shows one still of the action waiting at the gate.
import { C, FONT, clamp, lerp, ease, fitCanvas, onScreenLoop, check, verifiedBadge, mark, tag, reducedMotion } from "./kit.js";
import { typedCaption, haptic, hapticToggles } from "./motion.js";

const fig = document.getElementById("gate");
if (fig) start(fig);

function start(fig) {
  const cv = fig.querySelector("canvas"), cues = [...document.querySelectorAll("#gatecues div")];
  const approveBtn = fig.querySelector(".gt-approve"), pauseBtn = fig.querySelector(".gt-pause");
  const cap = typedCaption(fig.querySelector(".tcap"));
  const still = reducedMotion();
  // Sample actions, taken from the Command Center illustration above.
  const ACTIONS = ["Switch fuel supplier", "Launch the spring catalogue"];
  const T_ARRIVE = 2.0, WAIT = 3.2, T_PASS = 1.3, T_LOG = 1.2, HOLD = 2.0;

  let G = null;
  let ready = false;   // the still is painted only once the scene's state exists (and again on resize)
  const view = fitCanvas(cv, (s) => { G = geo(s.w, s.h); if (still && ready) paintStill(); });
  function geo(W, H) {
    const narrow = W < 560, ty = H * 0.6, gx = W * (narrow ? 0.52 : 0.42);
    return { W, H, narrow, ty, x0: narrow ? 26 : 64, gx, rx: W * (narrow ? 0.7 : 0.62), you: { x: gx, y: H * 0.2 },
      bw: narrow ? 20 : 40, aw: narrow ? 92 : 200, ah: narrow ? 36 : 46, fs: narrow ? 10.5 : 13 };
  }

  // State of one cycle: travel -> wait -> pass -> log -> hold.
  let k = 0, ph = "travel", t = 0, records = 2, approvedBy = "auto", capOn = "";
  const names = () => ACTIONS[k % ACTIONS.length];
  const CAPS = {
    travel: () => `Your workforce wants to ${names().toLowerCase()}.`,
    wait: () => "That matters, so it stops at the gate and waits for your yes.",
    pass: () => (approvedBy === "you" ? "You approved it. It goes on." : "You approve with one click. It goes on."),
    log: () => "The approval is logged in the record.",
  };
  const cueOf = { travel: -1, wait: 0, pass: 1, log: 2, hold: 2 };

  function go(next) {
    ph = next; t = 0;
    approveBtn.setAttribute("aria-disabled", String(next !== "wait"));
    cues.forEach((el, i) => el.classList.toggle("on", i === cueOf[next]));
    if (next === "travel") { approvedBy = "auto"; }
  }

  function draw(now) {
    if (!G) return;
    const { cx } = view, { W, H, narrow, ty, x0, gx, rx, you, bw, aw, ah, fs } = G;
    cx.fillStyle = C.bg; cx.fillRect(0, 0, W, H);

    // The track: from your workforce (left) through the gate to the record (right).
    cx.beginPath(); cx.moveTo(x0, ty); cx.lineTo(W - 16, ty); cx.strokeStyle = C.line2; cx.lineWidth = 1; cx.stroke();
    // Workforce: three agent nodes on the left.
    for (let i = 0; i < 3; i++) { const y = ty + (i - 1) * (narrow ? 20 : 24); cx.beginPath(); cx.arc(x0, y, narrow ? 4 : 5, 0, Math.PI * 2); cx.fillStyle = i === 1 ? C.white : C.bg; cx.fill(); cx.strokeStyle = C.white; cx.lineWidth = 1.2; cx.stroke(); }
    tag(cx, narrow ? "WORKFORCE" : "YOUR WORKFORCE", x0 - (narrow ? 6 : 10), narrow ? ty - 40 : ty + 52, C.mute, "left", narrow ? 9 : 10.5);

    // The gate: two posts and a bar. Closed it is red and waits; open it lifts and turns white.
    const openA = ph === "pass" ? ease(t / 0.5) : ph === "log" ? 1 : ph === "hold" ? 1 - ease(t / 0.5) : 0;
    const ph2 = narrow ? 30 : 40, waiting = ph === "wait";
    cx.strokeStyle = C.metal; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(gx - 16, ty - ph2); cx.lineTo(gx - 16, ty + ph2); cx.moveTo(gx + 16, ty - ph2); cx.lineTo(gx + 16, ty + ph2); cx.stroke();
    cx.save(); cx.translate(gx - 16, ty - 8); cx.rotate(-openA * Math.PI * 0.44);
    cx.fillStyle = openA > 0.05 ? C.white : C.red; cx.fillRect(0, -3, 34, 6);
    cx.restore();
    if (waiting) { // a red pulse around the gate: the work is stopped here
      const r = (now * 0.9) % 1; cx.beginPath(); cx.arc(gx, ty, 22 + r * 18, 0, Math.PI * 2); cx.strokeStyle = `rgba(213,30,41,${0.7 * (1 - r)})`; cx.lineWidth = 1.4; cx.stroke();
    }
    tag(cx, waiting ? "WAITING FOR YOUR YES" : openA > 0.05 ? "APPROVED" : "APPROVAL GATE", gx, ty + ph2 + 18, waiting ? C.redHi : openA > 0.05 ? C.white : C.mute, "center", narrow ? 9.5 : 10.5);

    // You, above the gate, joined to it by a dashed line that lights while it waits.
    cx.beginPath(); cx.setLineDash([3, 6]); cx.moveTo(you.x, you.y + 10); cx.lineTo(gx, ty - ph2 - 6);
    cx.strokeStyle = waiting ? "rgba(213,30,41,0.85)" : C.line2; cx.lineWidth = waiting ? 1.6 : 1; if (waiting) cx.lineDashOffset = now * 30; cx.stroke(); cx.setLineDash([]);
    cx.beginPath(); cx.arc(you.x, you.y, 7, 0, Math.PI * 2); cx.fillStyle = C.white; cx.fill();
    cx.font = `600 ${fs + 1}px ${FONT}`; cx.textAlign = "right"; cx.textBaseline = "middle"; cx.fillStyle = C.white; cx.fillText("You", you.x - 20, you.y);
    if (waiting) { // the yes about to be given: a ring closing around you
      const p = clamp(t / WAIT); cx.beginPath(); cx.arc(you.x, you.y, 13, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); cx.strokeStyle = C.white; cx.lineWidth = 1.5; cx.stroke();
      tag(cx, "APPROVE?", you.x + 20, you.y, C.white, "left", fs);
    } else if (ph === "pass" || ph === "log") { verifiedBadge(cx, you.x + 24, you.y, 8); tag(cx, "APPROVED", you.x + 38, you.y, C.white, "left", fs); }

    // The record: a chain of blocks on the right; the newest joins at the end.
    const gap = bw + (narrow ? 6 : 14), room = Math.max(2, Math.floor((W - rx - 18) / gap));
    const blocks = Math.min(records, room - 1);   // always room at the end for the next one
    const slide = ph === "log" && records >= room - 1 ? ease(t / 0.8) : 0;   // a full chain slides left as one joins
    for (let j = 0; j < blocks; j++) {
      const x = rx + (j - slide) * gap, y = ty - bw / 2;
      cx.globalAlpha = j === 0 ? 1 - slide : 1;
      cx.fillStyle = C.panel; cx.fillRect(x, y, bw, bw); cx.strokeStyle = C.metal; cx.lineWidth = 1.2; cx.strokeRect(x + 0.5, y + 0.5, bw - 1, bw - 1);
      check(cx, x + bw / 2, y + bw / 2, bw * 0.42, C.white, 1.6);
      if (j) { cx.beginPath(); cx.moveTo(x - gap + bw, ty); cx.lineTo(x, ty); cx.strokeStyle = C.metal; cx.stroke(); }
      cx.globalAlpha = 1;
    }
    tag(cx, "THE RECORD", rx, ty + bw / 2 + 18, C.mute, "left", narrow ? 9 : 10.5);

    // The action itself: a card that travels, stops at the gate, passes and becomes a record block.
    let ax, alpha = 1;
    const stop = gx - 26 - aw / 2, recX = rx + (blocks - slide) * gap + bw / 2;
    if (ph === "travel") ax = lerp(x0 + 30 + aw / 2, stop, ease(t / T_ARRIVE));
    else if (ph === "wait") ax = stop;
    else if (ph === "pass") ax = lerp(stop, recX, ease(clamp((t - 0.35) / (T_PASS - 0.35))));
    else ax = recX;
    const morph = ph === "log" ? ease(t / 0.6) : ph === "hold" ? 1 : 0;
    if (ph === "hold") alpha = 0;
    if (alpha > 0) {
      const w = lerp(aw, bw, morph), h = lerp(ah, bw, morph), y = ty - h / 2;
      cx.globalAlpha = alpha;
      cx.fillStyle = morph > 0.5 ? C.panel : C.white; cx.fillRect(ax - w / 2, y, w, h);
      if (ph === "wait" || ph === "travel") { cx.strokeStyle = waiting ? C.red : C.white; cx.lineWidth = 2; cx.strokeRect(ax - w / 2 - 1, y - 1, w + 2, h + 2); }
      if (morph < 0.5) {
        cx.font = `600 ${fs}px ${FONT}`; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillStyle = C.bg;
        const words = names(), max = w - 12;
        if (cx.measureText(words).width <= max) cx.fillText(words, ax, ty);
        else { const sp = words.split(" "), mid = Math.ceil(sp.length / 2); cx.fillText(sp.slice(0, mid).join(" "), ax, ty - fs * 0.6); cx.fillText(sp.slice(mid).join(" "), ax, ty + fs * 0.6); }
      } else { cx.strokeStyle = C.white; cx.lineWidth = 1.2; cx.strokeRect(ax - w / 2 + 0.5, y + 0.5, w - 1, h - 1); verifiedBadge(cx, ax, ty, bw * 0.3 * (0.6 + 0.4 * morph)); }
      cx.globalAlpha = 1;
    }
    mark(cx, W - 26, 26, 10, 0, 1.3);
  }

  // ---- control ------------------------------------------------------------------------------------------------------
  let userPaused = false, hover = false, tapUntil = 0;
  const paused = () => userPaused || hover || tapUntil > performance.now();
  function approve(byYou) {
    if (ph !== "wait") return;
    approvedBy = byYou ? "you" : "auto";
    if (byYou) haptic([10, 40, 14]);
    go("pass");
  }
  approveBtn.addEventListener("click", () => { if (approveBtn.getAttribute("aria-disabled") === "true") return; userPaused = false; syncPause(); approve(true); });
  const syncPause = () => { pauseBtn.setAttribute("aria-pressed", String(userPaused)); pauseBtn.textContent = userPaused ? "Play" : "Pause"; };
  pauseBtn.addEventListener("click", () => { userPaused = !userPaused; syncPause(); haptic(8); });
  cv.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
  cv.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hover = false; });
  cv.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { tapUntil = tapUntil > performance.now() ? 0 : performance.now() + 6000; haptic(8); } });
  hapticToggles();

  function paintStill() {
    if (!G) return;
    ph = "wait"; t = WAIT * 0.6; draw(1.1);
    cap.set(`${CAPS.travel()} ${CAPS.wait()} ${CAPS.pass()} ${CAPS.log()}`);
  }
  if (still) { approveBtn.hidden = true; pauseBtn.hidden = true; ready = true; paintStill(); return; }

  go("travel");
  let firstPass = true;
  onScreenLoop(fig, (dt, now) => {
    fig.classList.toggle("held", paused());
    if (paused() && ph !== "wait") return;      // while waiting, the gate keeps pulsing: it is waiting for you
    if (!paused()) t += dt;
    if (ph === "travel" && t >= T_ARRIVE) go("wait");
    else if (ph === "wait" && t >= WAIT && !paused()) approve(false);
    else if (ph === "pass" && t >= T_PASS) go("log");
    else if (ph === "log" && t >= T_LOG) { records++; go("hold"); }
    else if (ph === "hold" && t >= HOLD) { k++; firstPass = false; go("travel"); }
    const c = CAPS[ph === "hold" ? "log" : ph];
    if (c && c() !== capOn) { capOn = c(); cap.say(capOn, { announce: firstPass || approvedBy === "you" }); }
    cap.step(dt);
    draw(now);
  });
}
