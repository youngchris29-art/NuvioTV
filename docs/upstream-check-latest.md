# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-12
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `d0241f2b56` — dated report `docs/upstream-port-plan-2026-12-12.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `60b3bd00b` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-12.md`

## NuvioMobile — 2026-12-12

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: tip still `d0241f2b56`, no new commits. Fork tip checked: `aff95c7c3`. **Baseline unchanged: `d0241f2b56`.** All open items carry forward from 12-11 (`isEpisodicType` helper, outro timestamps, AutoSync unit-scale recovery, remember last profile when locked, library-badge fixes, library marker decision, and the older list). Details: `docs/upstream-port-plan-2026-12-12.md`.

## NuvioTV Android — 2026-12-12

Upstream `NuvioMedia/NuvioTV` (`dev`): `cc24c5604` -> `60b3bd00b`. 36 non-merge commits. **New baseline: `60b3bd00b`.** Worth noting: a profile-switch isolation sweep (server user-state projection, CW enrichment cache, watched series, tracking-source CW snapshot, episode shuffle, hero backdrop; `99244ae5a`, `3df7b1e17`, `8e4072d09`) is a checklist for the parked ownership batch (M audit); profile delete ordering fixes (`4b8e1af2f`, `765c954ca`, `079d87933`) are worth a read against the fork's delete + sync path (S). Skips: HLS auto-frame-rate probe (unless frame-rate matching is planned), Android Home cold-start pipeline, i18n, test consolidation. Open items carry forward from 12-11 (Trakt sync snapshot engine, percent-only resume, subtitle sync panel, search clear button, header sanitising, regex guard, thumbnail blur, next-add-on episodes, MDBList hero imdb_id, pause-screen cast dedupe). Details: `docs/nuviotv-android-upstream-port-plan-2026-12-12.md`.
