# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-15
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `6ae08514ce` — dated report `docs/upstream-port-plan-2026-12-15.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `491acc5530` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-15.md`

## NuvioMobile — 2026-12-15

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: baseline stays `6ae08514ce`. No new ports. Open items from 2026-12-13/14 carry forward (primary-profile overwrite guard, setting-change push ordering, SeriesGraph ratings, iOS system-regex badge filters, deferred stream badges spec). Details: `docs/upstream-port-plan-2026-12-15.md`.

## NuvioTV Android — 2026-12-15

Upstream `NuvioMedia/NuvioTV` (`dev`): `9c7a9f2db6` -> `491acc5530`. 11 non-merge commits. **New baseline: `491acc5530`.** Only conditional items: content-derived imported subtitle font ids (`123a1f77a8`, cross-app id format `custom-<uuid v8>`; port only if the fork imports custom fonts, XS-S) and the hero-actions fade no longer clipping the focused Play button (`91b058e6cd`; verify `DetailCinematicHero.swift` on device). Skips: Modern row first-card focus, sidebar slide-out, Slovak/French strings. Earlier carry-forward items remain open (watched-series badge isolation, hero slide-down on trailer start, Simkl fixes). Details: `docs/nuviotv-android-upstream-port-plan-2026-12-15.md`.
