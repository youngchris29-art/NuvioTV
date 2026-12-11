# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-11
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `d0241f2b56` — dated report `docs/upstream-port-plan-2026-12-11.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `cc24c5604` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-11.md`

## NuvioMobile — 2026-12-11

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `f4ac9664db` -> `d0241f2b56`, 26 non-merge commits, nothing under `shared/`. Fork tip checked: `2a0c65020`. **New baseline: `d0241f2b56`.** Ports worth doing: `isEpisodicType` helper for blur, badge, watched marks and progress refresh (`f3d46f86fc`, S), outro timestamps past end of file (`1397a9e369`, XS), AutoSync unit-scale recovery (`d95758a9ab`, S, tests first), remember last profile when locked (`1749b49d52`, S, Swift side), and the library-badge fixes (`ef6ca0dfe1`, `937d760302`, `7d61ec99c0`, XS each, ride with the badge decision). Skips: libass bumps and styled-subtitle line height, Content & Discovery settings move, iOS release/store commits, i18n. Open items carry forward from 12-10: library marker on poster cards (M, product decision), debrid extensionless hint matching, series episodes fall back to next meta add-on, MDBList/Simkl movie resume, next-episode source preload, direct-URL trailers, Continue Watching blur rule, addon subtitles in `StreamParser.kt`, MX 0/0 sync (parked), `nuvio://` auto-play, episode calendar. Details: `docs/upstream-port-plan-2026-12-11.md`.

## NuvioTV Android — 2026-12-11

Upstream `NuvioMedia/NuvioTV` (`dev`): `c25a258ce` -> `cc24c5604`. 28 non-merge commits. **New baseline: `cc24c5604`.** Worth noting: Trakt perf trio (`2d1f2a135a`, `67e6f181f9`, `9f361215e5`: persisted addon episode mappings, playback stored apart from the snapshot, paused-only mapping at start) folds into the Trakt sync snapshot engine item; percent-only resume without first frame (`1f3291a2aa`, S) relates to the movie resume item; subtitle sync panel and CC toggle (`b30a033ba3`, M, product decision); search clear button (`9f0f65c1a8`, XS, check tvOS). Skips: Android Home perf and hero fixes, LightweightCard focus ring, settings hub split, RTL subtitle repair, i18n. Open items carry forward from 12-10: Trakt sync snapshot engine, non-ASCII header sanitising (`9a027ee3f`), regex-compile guard (`b7c9c8b84`), unwatched thumbnail blur (`8d9689be6`), next-add-on episodes, MDBList hero imdb_id, pause-screen cast dedupe. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-11.md`.
