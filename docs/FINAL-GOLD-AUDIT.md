# FINAL GOLD AUDIT — RC16
Status: NOT GOLD. Version remains 0.9.0. Baseline candidate c63c0e2 (RC15); last integrated commit 0b10d69 (RC13). No 9.5/10 score assigned.
## Verified automation
RC13 PR24 CI 48842845235: 108/108, validation, build, 12 region scene loads, Chromium, offline PWA and portable. RC14 initial CI 48844480118: 109/110, config default mismatch; corrected 0235912, revalidation 48845092396 pending at audit start. RC15 CI 48845306051 pending at audit start.
## Acceptance matrix
| Gate | Evidence | Status |
|---|---|---|
| Content | validate.mjs exact 12 regions, 40 species, 12+8 bosses, 195 items, 25 quests, 100 caches, 5 endings, 12 rites and chambers; skills/vestiges tests | automated baseline passed |
| Campaign | existing bot route and boss phase tests, not human playthrough | partial |
| Saves | v1/v2, checksum, backup, export/import, size guards; new quota regression | new test pending |
| Endings | existing conditions; new test for all five boundary conditions and dead/invalid selection rejection | pending |
| NG+ and chronicle | unit gates/scaling, 47 achievements, ten counters; new browser confirmation/cancel/autosave and journal tests using synthetic boss completion | pending |
| Visual direction | relief, silhouette motifs, annexes; actual captures exist, not reviewed for this candidate | open |
| Inventory | filter/compare tests; bespoke illustrated icons and full visual polish not implemented | open |
| Combat and RPG | contact and mastery tests; full balance and distinct animation/AI per creature not certified | open |
| Audio | 24 procedural motifs and Web Audio scheduling; not orchestral tracks, listening acceptance open | open |
| Controls | remap and synthetic input; physical devices, arbitrary binding and accessibility open | open |
| Performance | previous software-rendered measurements, no physical GPU benchmark; RC15 telemetry pending | open |
| Security and licensing | local client and CI read-only build; comprehensive dependency/license audit not completed | open |
| Deployment | Pages previously successful through RC12; verify latest main SHA and actual PWA | partial |
## Corrections
Reject ending selection from dead characters or noninteger IDs. Add quota and all-ending regression tests and exercise NG+ and chronicle through actual browser panels. Replace obsolete README publication steps. Retain material and chronicle screenshots in CI if available. These are release hardening steps, not artistic acceptance.
## Required before GOLD
Pass candidate CI, confirm deployment, inspect current real screenshots and play all routes; complete human playthrough, boss and NG+ balancing, physical Windows/Linux/Deck/iOS and controller tests, repeated FPS and long-session memory measurements, review accessibility, dependency and licence audit. Fix high-severity issues. Do not equate phase count or number of tests with 9.5/10.
