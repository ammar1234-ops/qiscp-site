// Typed captions and light haptics for the live scenes on qiscp.com (preview, 6 Dec 2026).
//
// Typed captions: a sentence types in, holds, and is erased before the next one types. The typing is visual only
// (aria-hidden); the whole sentence is written at once into a real text node that screen readers can read, announced
// through aria-live while the visitor is driving the scene (and for the first pass of an autoplaying scene).
// Under reduced motion the sentence simply appears, whole.
//
// Haptics: a short navigator.vibrate tick on taps of interactive controls only. Feature-detected, touch screens only
// (Android Chrome; iPhone Safari has no vibrate), off under reduced motion, and an on/off switch (.hap-toggle) that is
// only shown where it can do something. The choice is kept in this browser.
import { reducedMotion } from "./kit.js?v=20261207b";

const KEY = "qiscp.haptics";
const coarse = () => matchMedia("(pointer: coarse)").matches;
export const canVibrate = () => typeof navigator !== "undefined" && "vibrate" in navigator && coarse() && !reducedMotion();
const hapticsOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };

export function haptic(pattern = 8) {
  if (!canVibrate() || !hapticsOn()) return;
  try { navigator.vibrate(pattern); } catch { /* no-op: some browsers refuse without a gesture */ }
}
export const tick = () => haptic(8);                 // a tap, a select, a step
export const doubleTick = () => haptic([8, 60, 8]);  // "opened" and "verified"

// Wire every .hap-toggle on the page: hidden where vibration is unavailable, all switches kept in step.
export function hapticToggles() {
  const all = [...document.querySelectorAll(".hap-toggle")];
  const paint = () => all.forEach((b) => {
    const on = hapticsOn();
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "Vibration on" : "Vibration off";
  });
  all.forEach((b) => {
    if (b.dataset.wired) return; b.dataset.wired = "1";
    b.hidden = !canVibrate();
    b.addEventListener("click", () => {
      try { localStorage.setItem(KEY, hapticsOn() ? "off" : "on"); } catch { /* storage blocked: stays on */ }
      paint(); haptic(12);
    });
  });
  paint();
}

// A typed caption bound to an element shaped like:
//   <p class="tcap"><span class="tc-vis" aria-hidden="true"></span><span class="sr" aria-live="polite"></span></p>
// Driven from the scene's own frame loop: call step(dt) each frame, say(text) when the scene moves on.
export function typedCaption(el, { cps = 56, erase = 160 } = {}) {
  const vis = el.querySelector(".tc-vis"), sr = el.querySelector(".sr");
  const still = reducedMotion();
  let shown = "", target = "", n = 0, mode = "idle"; // idle | erase | type | hold
  const paint = () => { vis.textContent = shown; el.classList.toggle("typing", mode === "type" || mode === "erase"); };
  return {
    say(text, { announce = true } = {}) {
      if (text === target) return;
      target = text;
      sr.setAttribute("aria-live", announce ? "polite" : "off");
      sr.textContent = text;
      if (still) { shown = text; mode = "hold"; paint(); return; }
      mode = shown ? "erase" : "type"; n = shown.length;
    },
    step(dt) {
      if (mode === "erase") { n -= erase * dt; if (n <= 0) { n = 0; mode = "type"; } shown = shown.slice(0, Math.ceil(n)); paint(); }
      else if (mode === "type") { n += cps * dt; if (n >= target.length) { n = target.length; mode = "hold"; } shown = target.slice(0, Math.floor(n)); paint(); }
    },
    // Show a sentence whole, at once (for stills and for jumps).
    set(text) { target = text; shown = text; n = text.length; mode = "hold"; sr.textContent = text; paint(); },
    get text() { return target; },
  };
}
