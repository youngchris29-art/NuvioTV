# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-29
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `ca6a1f1c10` — dated report `docs/upstream-port-plan-2026-12-29.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `3fddb1848e` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-29.md`

## NuvioMobile — 2026-12-29

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `c607973635` -> `ca6a1f1c10`, 15 non-merge commits. **New baseline: `ca6a1f1c10`.** No new ports: five Android Media3 player fixes (#3195 to #3199: position kept on ASS rebuild, same-name audio track, add-on ASS selection, audio pick while loading, subtitle kept on decoder switch; `PlayerEngine.android.kt`, not `shared/`), detail action icons (Compose), Spanish/French/pt-BR/Vietnamese strings, version bump and store-beta 1.1.0-beta.13. To compare in Swift only (S each): audio pick while loading and position kept when a side-loaded ASS subtitle rebuilds the player. The 2026-12-28 recommendations and earlier open items (see below) stand: skip times retried after a failed request (`bf961dceec`), nullable `behaviorHints` (`286427288b`), folder paging on failed/cancelled loads (`1d774a1cc1`, `6c92637de6`, `f1923f1492`), add-on edits merged with the latest server list (`bb40999228`), Trakt Retry-After (`6c3f08969a`), QuickJS stack limit (`603585e0ff`), Debrid keys wiped at sign-out (`2856c7870c`), missing-episodes-only to Trakt/Simkl (`c20eed59b1`), changed-lists download (`dc8cac12a2`), next-episode card (`b6bd7bf021`, `021fd7aa24`), MDBList re-add fix (`42624073e5`). Several of these landed in the fork on 12-27/28 (seven upstream ports, skip-time retry); check the batch doc before re-planning.

## NuvioTV Android — 2026-12-29

Upstream `NuvioMedia/NuvioTV` (`dev`): `d766042833` -> `3fddb1848e`, 24 commits (21 non-merge). **New baseline: `3fddb1848e`.** Mostly CI, flaky-test and Play Store build work: skipped. To compare in Swift (S): Trakt profile loading serialized with state published before return (`88a9b5cf76`); Details perf (fewer rebuilds on season change `5ddc188314`, smoother scrolling `a261daf1d6`, Compose-specific). Skipped: modern sidebar dark/light glass (`611e638c18`). Earlier open items from 2026-12-27/28 still stand (stored MDBList ratings on first Details frame `a17aa85da5`, Home preview age rating `aef36f3ada`, tracking source switch `834f81e94c`/`9139fb4939`, plugins kept across profile switch `d2f9fc5344`, Back from playback error `b2ba4790a5`, Next Up ordering `eb3a0901b4`, Details-from-trailer idea `97cba4c5f0`).
