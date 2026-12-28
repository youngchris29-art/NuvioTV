# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-28
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `c607973635` — dated report `docs/upstream-port-plan-2026-12-28.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `d766042833` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-28.md`

## NuvioMobile — 2026-12-28

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: tip `c607973635` equals the baseline, no new commits. **Baseline stays `c607973635`.** The 2026-12-27 recommendations stand unchanged:

Ports recommended (one small `shared/` batch): skip times looked up again after a failed request (`bf961dceec`, S-M, `SkipIntroRepository`/`SkipIntroApi`/`SimklIdResolver`); add-on manifests accept null or list `behaviorHints` (`286427288b`, S, `AddonManifestParser`); folder paging stops on a failed page and ignores cancelled/overlapping loads (`1d774a1cc1`, `6c92637de6`, `f1923f1492`, S-M, `FolderDetailRepository`). To compare in Swift, not port as code: one resume-position rule for the next source (`7ac58904ee`, `35056b174c`, `65f2f5748e`). Skipped: Android engine/HLS/rotation fixes (`be27596670`, `a5aa5877ab`, `d7e66068bd`), autosync cue alignment (`d78165baec`, `3e0e30186a`), PIN-check message (`52a5d84c84`, optional copy), store-beta 1.1.0-beta.12 and version bump. Earlier open items from 2026-12-25/26 still stand: add-on edits merged with the latest server list (`bb40999228`), Trakt Retry-After (`6c3f08969a`), QuickJS stack limit (`603585e0ff`), Debrid keys wiped at sign-out (`2856c7870c`), missing-episodes-only to Trakt/Simkl (`c20eed59b1`), changed-lists download (`dc8cac12a2`), next-episode card (`b6bd7bf021`, `021fd7aa24`), MDBList re-add fix (`42624073e5`), trailer descriptions/labels, seek/progress fixes, and the profile-scoped refresh guards.

## NuvioTV Android — 2026-12-28

Upstream `NuvioMedia/NuvioTV` (`dev`): `8435881d58` -> `d766042833`, 23 commits (15 non-merge). **New baseline: `d766042833`.** Nearly all Android TV Compose UI (Modern/Classic hero backgrounds, Details blurred artwork, resolution scaling): skipped. To compare in Swift (S each): stored MDBList ratings shown with the first Details frame (`a17aa85da5`), age rating and language kept when ratings arrive on the Home preview (`aef36f3ada`), long-series Details main-thread work (`4c8afa5225`). Feature idea needing a design call: open Details from the playing trailer (`97cba4c5f0`, `c00bb6fabc`). Earlier open items from 2026-12-27 still stand (tracking source switch `834f81e94c`/`9139fb4939`, plugins kept across profile switch `d2f9fc5344`, Back from playback error `b2ba4790a5`, Next Up ordering `eb3a0901b4`, and the rest of that list).
