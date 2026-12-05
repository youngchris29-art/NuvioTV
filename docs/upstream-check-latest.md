# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-05
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `c03674b00` — dated report `docs/upstream-port-plan-2026-12-05.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `68ef2905c` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-05.md`

## NuvioMobile — 2026-12-05

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `c03674b00`. Upstream force-pushed the branch; the old baseline `81938a3b6` is no longer an ancestor, so the diff ran from the merge-base `cbd701514`. 17 non-merge commits, all one feature (episode calendar: agenda/month screens, premiere badges, library premieres on Home, notifications rebuilt on it) plus version bumps and Polish strings. Nothing in `shared/` changed. Fork tip checked: `cd3c791dd`. **New baseline: `c03674b00`.** No ports ready: the calendar is a product decision (new tvOS screen vs the existing `shared/.../upcoming/` feature); its pure data layer (`CalendarTargets/Policy/Snapshot/Days/Premieres`) is liftable to `shared/` if wanted. Check: Continue Watching artwork blur rule (S). Still open from 12-04: addon subtitles in `StreamParser.kt` (S), addon cast TMDB IDs (XS), MX 0/0 sync (S, parked), `nuvio://` auto-play (XS). Details: `docs/upstream-port-plan-2026-12-05.md`.

## NuvioTV Android — 2026-12-05

Upstream `NuvioMedia/NuvioTV` (`dev`): `9ba270d60` -> `68ef2905c`. 17 non-merge commits, mostly translations. Relevant: percentage-only resume now seeks on the stream's own duration for Trakt/MDBList/Simkl rows (`PlayerPercentResume.kt`). **New baseline: `68ef2905c`.** No ports ready; check the fork's resume math for the same runtime-scaling bug (S). Details: `docs/nuviotv-android-upstream-port-plan-2026-12-05.md`.
