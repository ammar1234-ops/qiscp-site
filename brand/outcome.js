// The two outcome pages: "How we know" links open their row, and the demo button says it goes nowhere yet.
const open = () => { const d = location.hash.startsWith("#k") && document.querySelector(`details${location.hash}`); if (d) { d.open = true; d.scrollIntoView({ block: "center" }); d.querySelector("summary").focus({ preventScroll: true }); } };
addEventListener("hashchange", open); open();
document.addEventListener("click", (e) => { const a = e.target.closest("a.know"); if (a && a.hash === location.hash) { e.preventDefault(); open(); } });
const toast = document.querySelector(".toast"); let t;
document.querySelectorAll("[data-demo]").forEach((b) => b.addEventListener("click", () => { toast.textContent = "This is a preview, so the button doesn't book anything yet."; toast.classList.add("on"); clearTimeout(t); t = setTimeout(() => { toast.classList.remove("on"); toast.textContent = ""; }, 7000); }));
