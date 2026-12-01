# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-01
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `322f59447` — dated report `docs/upstream-port-plan-2026-12-01.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `7f7af4cce` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-01.md`

## NuvioMobile — 2026-12-01

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: tip still `322f59447`, 0 new commits. Fork tip checked: `cd3c791dd`. **Baseline unchanged: `322f59447`.** No ports.

## NuvioTV Android — 2026-12-01

Upstream `NuvioMedia/NuvioTV` (`dev`): `21c0e2475` -> `7f7af4cce`. 65 commits, 29 non-merge: about 10 RTL layout fixes, plugin/DEX startup refresh and a Nuvio User-Agent (Android runtime), foreground panel sync pull (throttled 15 min), `nuvio://` stream auto-play, next-season advance past the episode row edge, auto-scrolling Classic card descriptions, unicode-aware title normalization, grapheme avatar initials, localized runtime units, Romanian/French strings. **New baseline: `7f7af4cce`.** No ports ready; worthwhile checks are `nuvio://` auto-play, next-season advance and unicode title normalization. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-01.md`; earlier checks still stand (`docs/nuviotv-android-upstream-port-plan-2026-11-28.md`).
