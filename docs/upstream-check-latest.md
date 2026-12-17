# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-17
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `d800aa160f` — dated report `docs/upstream-port-plan-2026-12-17.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `e52632387e` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-17.md`

## NuvioMobile — 2026-12-17

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: still `d800aa160f` (1.1.0-beta.9), no new commits. **Baseline unchanged: `d800aa160f`.** The 2026-12-16 recommendations (resume kept when watched completion is behind it, Trakt unknown-episode-number write guard, etc.) stand; see the 2026-12-16 report held locally.

## NuvioTV Android — 2026-12-17

Upstream `NuvioMedia/NuvioTV` (`dev`): `0beceefaaf` -> `e52632387e`. 12 non-merge commits. **New baseline: `e52632387e`.** Port candidates: MDBList scrobble fixes (completion threshold sent with scrobbles `f343c42b38`, paused playback stays in progress at any percentage `da8dc1bc60`, resumed playback below the threshold accepted and server answer followed `28513839e8`; S, review with the fork's MDBList start/stop logic), calendar leaves out dropped and paused library series (`748c5aca46`, XS-S). Localization-only (Hungarian, Greek, French, Simkl rewatch wording) and Android launch-animation fixes are skip/low priority.
