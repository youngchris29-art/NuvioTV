# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-20
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `451f164b35` — dated report `docs/upstream-port-plan-2026-12-20.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `310eb342db` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-20.md`

## NuvioMobile — 2026-12-20

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: baseline stays `451f164b35`. No new commits. The 2026-12-19 candidates remain open (MDBList paused-playback and runtime fixes, Home showInHome/catalog extras, plugin logo, calendar dropped/paused series).

## NuvioTV Android — 2026-12-20

Upstream `NuvioMedia/NuvioTV` (`dev`): `5192f2433e` -> `310eb342db`. 2 non-merge commits. **New baseline: `310eb342db`.** Check: Details opens the episode row directly on return from the player (`b4995a0fc`, S, compare with the tvOS Detail return focus). Skip: AutoSync false-match rejection across cuts (`92384065a`, Android AutoSync only).
