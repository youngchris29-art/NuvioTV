# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-14
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `6ae08514ce` — dated report `docs/upstream-port-plan-2026-12-14.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `9c7a9f2db6` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-14.md`

## NuvioMobile — 2026-12-14

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `7607ac0b0a` -> `6ae08514ce`. 3 non-merge commits, none in `shared/`. **New baseline: `6ae08514ce`.** No ports: opt-in remember-brightness setting (`e10c7efed6`, no tvOS brightness), per-density rating logos (`fe8a16033f`, Compose resources), issue triage CI (`95733ceef2`). Open items from 2026-12-13 carry forward (primary-profile overwrite guard, setting-change push ordering, SeriesGraph ratings, iOS system-regex badge filters, deferred stream badges spec). Details: `docs/upstream-port-plan-2026-12-14.md`.

## NuvioTV Android — 2026-12-14

Upstream `NuvioMedia/NuvioTV` (`dev`): `8cee08ad9` -> `9c7a9f2db6`. 40 non-merge commits. **New baseline: `9c7a9f2db6`.** Worth reading: the watched-series badge profile-isolation rewrite (`WatchedSeriesStateHolder`, `SeriesWatchedBadgeSync`, `MetaDetailsViewModel`; M, checklist for the parked ownership batch, one structural decision) and the hero slide-down on trailer start (`64d9a12b02`; S). Simkl first-sync/retry/debounce fixes apply only if the Simkl port lands. Skips: auto subtitle/audio sync, i18n. Earlier carry-forward items remain open. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-14.md`.
