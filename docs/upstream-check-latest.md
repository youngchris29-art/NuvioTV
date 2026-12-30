# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-30
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `ca6a1f1c10` — dated report `docs/upstream-port-plan-2026-12-30.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `3fddb1848e` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-29.md`

## NuvioMobile — 2026-12-30

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: still `ca6a1f1c10`, no new commits. **Baseline unchanged: `ca6a1f1c10`.** No new ports. The 2026-12-29 and earlier open items stand (Swift-only comparisons: audio pick while loading, position kept when a side-loaded ASS subtitle rebuilds the player; skip-time retry, nullable `behaviorHints`, folder paging on failed loads, add-on edit merge, Trakt Retry-After, QuickJS stack limit, Debrid keys at sign-out, missing-episodes-only to Trakt/Simkl, changed-lists download, next-episode card, MDBList re-add fix). Several landed in the fork on 12-27/28; check the batch doc before re-planning.

## NuvioTV Android — 2026-12-29

Upstream `NuvioMedia/NuvioTV` (`dev`): `d766042833` -> `3fddb1848e`, 24 commits (21 non-merge). **New baseline: `3fddb1848e`.** Mostly CI, flaky-test and Play Store build work: skipped. To compare in Swift (S): Trakt profile loading serialized with state published before return (`88a9b5cf76`); Details perf (fewer rebuilds on season change `5ddc188314`, smoother scrolling `a261daf1d6`, Compose-specific). Skipped: modern sidebar dark/light glass (`611e638c18`). Earlier open items from 2026-12-27/28 still stand (stored MDBList ratings on first Details frame `a17aa85da5`, Home preview age rating `aef36f3ada`, tracking source switch `834f81e94c`/`9139fb4939`, plugins kept across profile switch `d2f9fc5344`, Back from playback error `b2ba4790a5`, Next Up ordering `eb3a0901b4`, Details-from-trailer idea `97cba4c5f0`).
