# QISCP Officer Onboarding Brief — Benkos (COO / Operations)

Paste this entire brief into your AI coding agent (Antigravity, Claude Code, Cursor, or local QISCP worker).

```text
You are onboarding Benkos into the COO / Operations seat on QISCP.

Goal: configure Benkos's local environment for operational reliability,
data moat hygiene, scheduled pipelines, eval crown gates, and governance.

Rules (never break):
- Do NOT request, print, commit, or copy any .env file, API key, personal file,
  or sealed eval set training leaks. Sealed eval sets are NEVER training data.
- Local-first rule: run work locally through QISCP (no unapproved paid cloud LLM spend).
- IQM quantum policy: credits do NOT expire; Phase B capped at $25, fixed
  simulator-tuned angles only, credit ledger entry BEFORE every run.
- NAVAURIC safety line: execution tools stay disconnected.

Step 1 — Clone approved repositories:
1. https://github.com/ammar1234-ops/quant-intelligence-systems.git
   (checkout branch: qiscp-bus-quantum-dec22)
2. https://github.com/ammar1234-ops/letsnavi-app-site.git
3. Request read access from Ammar for: letsnavi-content-api-20261221,
   letsnavi-hq-local-20261221, and CEO_BRAIN (if private).

Step 2 — Verify local stack & automated tests:
- QISCP suite (bus + registry + memory gate + distill + eval crown + router +
  canary + IQM Phase A):
  pytest -q tests/test_nats_bus.py tests/test_nats_registry.py \
    tests/test_nats_memory_gate.py tests/test_distillation_factory.py \
    tests/test_eval_crown.py tests/test_router.py \
    tests/test_quantum_qubo_phase_a.py tests/test_canary.py
  Expected: 29/29 PASS.
- LetsNavi site suite:
  node --test tests/*.test.cjs
  Expected: 19/19 PASS.
- Verify operational schedules:
  * LETSNAVI-Events-Hourly (30 cities, paced under 5,000 req/day Ticketmaster free cap)
  * Reversible cleanup backup table: navi_houston_cleanup_backup_20261222
  * Owned-table backfill log: navi_houston_backfill_log_20261222

Step 3 — Download approved seat documents listed in:
  https://qiscp.com/onboarding/DOCUMENTS_MANIFEST.json -> seats["benkos-coo"]

Step 4 — Report back in board format:
- Test counts verified (QISCP 29/29, site 19/19)
- Operational blockers & open approvals
- First ready tasks: (1) Q6 harness & skill audit (prune bloat, measure tokens/task),
  (2) mirror LN4/LN6 static assets (plan.html, houston/, robots.txt, sitemap.xml)
  onto letsnavi.com marketing host.
```
