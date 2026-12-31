# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-31
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `a559bb3197` — dated report `docs/upstream-port-plan-2026-12-31.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `b1033f1ab6` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-31.md`

## NuvioMobile — 2026-12-31

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `ca6a1f1c10` -> `a559bb3197`, 3 non-merge commits: a Compose-only contributors page update with its test (`34f7c782b5`), the upstream iOS version bump to 1.1.0 (`e21694a9e3`) and store metadata (`a559bb3197`). **New baseline: `a559bb3197`.** No ports. The 2026-12-29 and earlier open items stand (Swift-only comparisons: audio pick while loading, position kept when a side-loaded ASS subtitle rebuilds the player; skip-time retry, nullable `behaviorHints`, folder paging on failed loads, add-on edit merge, Trakt Retry-After, QuickJS stack limit, Debrid keys at sign-out, missing-episodes-only to Trakt/Simkl, changed-lists download, next-episode card, MDBList re-add fix). Several landed in the fork on 12-27/28; check the batch doc before re-planning.

## NuvioTV Android — 2026-12-31

Upstream `NuvioMedia/NuvioTV` (`dev`): `3fddb1848e` -> `b1033f1ab6`, 1 commit (`bump version`, `app/build.gradle.kts` only). **New baseline: `b1033f1ab6`.** No ports. Open items from 2026-12-27 to 12-29 still stand: Trakt profile loading serialized with state published before return (`88a9b5cf76`, S to compare in Swift), stored MDBList ratings on first Details frame `a17aa85da5`, Home preview age rating `aef36f3ada`, tracking source switch `834f81e94c`/`9139fb4939`, plugins kept across profile switch `d2f9fc5344`, Back from playback error `b2ba4790a5`, Next Up ordering `eb3a0901b4`, Details-from-trailer idea `97cba4c5f0`.
