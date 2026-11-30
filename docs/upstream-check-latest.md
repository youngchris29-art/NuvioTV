# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-11-30
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `322f59447` — dated report `docs/upstream-port-plan-2026-11-30.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `21c0e2475` — dated report `docs/nuviotv-android-upstream-port-plan-2026-11-30.md`

## NuvioMobile — 2026-11-30

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: tip still `322f59447`, 0 new commits. Fork tip checked: `989f4343e`. **Baseline unchanged: `322f59447`.** No ports.

## NuvioTV Android — 2026-11-30

Upstream `NuvioMedia/NuvioTV` (`dev`): `452d8997d` -> `21c0e2475`. 3 non-merge commits: Hungarian translation update, French wording fixes, and `a0887f347` (Usenet: mix equal-priority indexers, sort sizes as shown; Android-only built-in Usenet engine, the fork has none). **New baseline: `21c0e2475`.** No ports; earlier checks (hero focus after player return, hero auto-advance, Classic hero meta row, MDBList first-frame ratings, chapters on Play Next Episode) still stand; see `docs/nuviotv-android-upstream-port-plan-2026-11-28.md`.
