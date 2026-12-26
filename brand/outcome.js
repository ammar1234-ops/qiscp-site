// The two outcome pages: "How we know" links open their row.
const open = () => { const d = location.hash.startsWith("#k") && document.querySelector(`details${location.hash}`); if (d) { d.open = true; d.scrollIntoView({ block: "center" }); d.querySelector("summary").focus({ preventScroll: true }); } };
addEventListener("hashchange", open); open();
document.addEventListener("click", (e) => { const a = e.target.closest("a.know"); if (a && a.hash === location.hash) { e.preventDefault(); open(); } });
