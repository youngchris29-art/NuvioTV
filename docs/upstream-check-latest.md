# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-04
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `81938a3b6` — dated report `docs/upstream-port-plan-2026-12-04.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `9ba270d60` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-04.md`

## NuvioMobile — 2026-12-04

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `228e1fab9` -> `81938a3b6`. 26 non-merge commits (about 8 translations/CI/version). Fork tip checked: `cd3c791dd`. **New baseline: `81938a3b6`.** Ports: (1) keep subtitles from addon stream responses (`shared/.../streams/StreamParser.kt`, S); (2) preserve addon cast TMDB IDs (`MetaDetailsParser.kt`, XS). Checks: no 0/0 progress sync for MX completions (`WatchProgressRepository.kt`, S, watch-progress is parked), late-arriving addon subtitle pick (map to native tvOS selection, M), `nuvio://` auto-play (XS, needs a tvOS handler). Deferred: add-on refresh cancel on profile change (identity root, needs a design round). Rest is Android-only, Compose-only or translations.

## NuvioTV Android — 2026-12-04

Upstream `NuvioMedia/NuvioTV` (`dev`): `feb23fefc` -> `9ba270d60`. 31 non-merge commits: episode calendar (agenda, month view, premiere badges, Simkl/MDBList following), slim episode schedules from addons, template formatting for usenet and media-server results, bingeGroup stream-badge matching, translations. **New baseline: `9ba270d60`.** No ports ready; small check: bingeGroup badge matching. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-04.md`.
