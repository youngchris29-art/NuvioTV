# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2027-01-01
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `09bc398ad0` — dated report `docs/upstream-port-plan-2027-01-01.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `268a3bcf4b` — dated report `docs/nuviotv-android-upstream-port-plan-2027-01-01.md`

## NuvioMobile — 2027-01-01

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `a559bb3197` -> `09bc398ad0`, 3 non-merge commits, all issue #3091 (external players): percent-only (Trakt) progress becomes a start time via new pure helpers `externalPlayerResumePositionMs` and `playbackRuntimeMs` (`5932806091`), a single-launch guard and resume from the details page (`e9467b16a0`), and a separate "Start from beginning" action (`e38542c6f1`). **New baseline: `09bc398ad0`.** No ports: the tvOS Swift app has no external-player launch path. One Swift compare (S): the episode "start from beginning" action must pass position 0 and no progress fraction. The 2026-12-31 and earlier open items stand (audio pick while loading, position kept when a side-loaded ASS subtitle rebuilds the player; skip-time retry, nullable `behaviorHints`, folder paging on failed loads, add-on edit merge, Trakt Retry-After, QuickJS stack limit, Debrid keys at sign-out, missing-episodes-only to Trakt/Simkl, changed-lists download, next-episode card, MDBList re-add fix); several landed in the fork, check the batch doc before re-planning.

## NuvioTV Android — 2027-01-01

Upstream `NuvioMedia/NuvioTV` (`dev`): `b1033f1ab6` -> `268a3bcf4b`, 12 non-merge commits: focus-GIF cover fade (`d5f32e50fe`, Compose-only, S Swift compare), watch-party audio delay (`98df51ed44`, no party in the fork), date-only episode release parsing perf (`00100e7bc3`, S compare), localized content-type labels (`a49b7ee246`, `6374bbfda1`), flaky-test fixes and Hungarian/Spanish/Vietnamese/Hebrew strings. **New baseline: `268a3bcf4b`.** No must-do ports. Open items from 2026-12-27 to 12-29 still stand: Trakt profile loading serialized with state published before return (`88a9b5cf76`, S to compare in Swift), stored MDBList ratings on first Details frame `a17aa85da5`, Home preview age rating `aef36f3ada`, tracking source switch `834f81e94c`/`9139fb4939`, plugins kept across profile switch `d2f9fc5344`, Back from playback error `b2ba4790a5`, Next Up ordering `eb3a0901b4`, Details-from-trailer idea `97cba4c5f0`.
