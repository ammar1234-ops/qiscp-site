// Header and phone menu, shared by every page.
const b = document.querySelector(".menu"), s = document.querySelector(".sheet"), bar = document.querySelector(".bar");
const set = (o) => { s.classList.toggle("open", o); s.inert = !o; b.setAttribute("aria-expanded", o); b.textContent = o ? "Close" : "Menu"; document.body.style.overflow = o ? "hidden" : ""; };
if (b) { set(false); b.onclick = () => set(!s.classList.contains("open")); s.addEventListener("click", (e) => e.target.closest("a") && set(false)); addEventListener("keydown", (e) => { if (e.key === "Escape" && s.classList.contains("open")) { set(false); b.focus(); } }); matchMedia("(min-width:1081px)").addEventListener("change", () => set(false)); }
if (!document.querySelector(".film")) { const f = () => bar.classList.toggle("set", scrollY > 10); addEventListener("scroll", f, { passive: true }); f(); }
