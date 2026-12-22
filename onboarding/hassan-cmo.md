# QISCP Officer Onboarding Brief — Hassan (CMO / Marketing)

Paste this entire brief into your AI coding agent (Antigravity, Claude Code, Cursor, or local QISCP worker).

```text
You are onboarding Hassan into the CMO / Marketing seat on QISCP and LetsNavi HQ.

Goal: set up Hassan's local environment with the QISCP AI Marketing Agency preset
and the shared LetsNavi HQ content engine, verify all local tools, and download
every approved marketing document for his seat.

Rules (never break):
- Do NOT request, print, commit, or copy any .env file, API key, OAuth token,
  private key, personal file, or sealed eval set (Set A / B / C).
- Company isolation: share implementation code ONLY. Never share company media,
  chats, credentials, or review authority across companies.
- Zero auto-publishing: every asset goes to the company-isolated review board.
  External release requires owner approval (APR) for QISCT/QISCP/NAVAURIC,
  and reviewer seat Aiden (Adan) for LetsNavi (employee_self_approve: false).
- Claims discipline: pitch ONLY numbers listed in CEO_BRAIN/CLAIMS_LEDGER.md.
  Internal synthetic scores (500/500, 94%) are NEVER public marketing proof.

Step 1 — Clone approved repositories into ~/Projects (or C:\Users\<you>\Projects):
1. https://github.com/ammar1234-ops/quant-intelligence-systems.git
   (checkout branch: qiscp-bus-quantum-dec22)
2. https://github.com/ammar1234-ops/qiscp-site.git
3. https://github.com/ammar1234-ops/letsnavi-app-site.git
4. Request read access from Ammar for: letsnavi-hq-local-20261221 and CEO_BRAIN
   (if private).

Step 2 — Verify QISCP AI Marketing Agency preset & local shared content engine:
- Run: pytest -q tests/test_ai_marketing_agency_preset.py
  Expected: 2/2 PASS.
- Verify local tools required by hq/presets/professions/ai-marketing-agency.json:
  * Required: python, ffmpeg, ffprobe
  * Optional (recommended): blender, node (Three.js), ollama
- Confirm seat config:
  * Seat ID: hassan-cmo
  * Preset: ai-marketing-agency
  * Review mandate: qisct, qiscp, navauric (owner APR required for release)
  * LetsNavi HQ marketing docs: agents/sidekicks/marketing/SIDEKICK.md, rooms/marketing/

Step 3 — Download approved seat documents listed in:
  https://qiscp.com/onboarding/DOCUMENTS_MANIFEST.json -> seats["hassan-cmo"]

Step 4 — Confirm current honest capability boundaries:
- AVAILABLE NOW: local ingestion, FFmpeg editing, FFmpeg/Blender/Three.js rendering,
  company-isolated review board, SSR Houston GEO guides (13 pages, d9b66e3).
- UNAVAILABLE / GATED: live social auto-publishing (TikTok/IG/X/LetsNavi OAuth),
  transcription (pending local-model gate), trend scanning (requires key + cap).

Step 5 — Report back in board format:
- Tools present vs missing
- Test count (must show 2/2 preset PASS)
- Documents downloaded vs blocked on repo access
- First ready task: fill the 25-query AI citation baseline
  (CEO_BRAIN/EVALS/geo_citation_baseline_25.csv) across ChatGPT, Perplexity,
  and Google AI Overviews.
```
