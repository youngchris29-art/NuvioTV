# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-18
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `d800aa160f` — dated report `docs/upstream-port-plan-2026-12-18.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `8b0c9a1397` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-18.md`

## NuvioMobile — 2026-12-18

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: still `d800aa160f` (1.1.0-beta.9), no new commits. **Baseline unchanged: `d800aa160f`.** The 2026-12-16 recommendations stand; see the 2026-12-16 report held locally.

## NuvioTV Android — 2026-12-18

Upstream `NuvioMedia/NuvioTV` (`dev`): `e52632387e` -> `8b0c9a1397`. 26 non-merge commits. **New baseline: `8b0c9a1397`.** Port candidates: MDBList drops paused playback when marking watched (`5dc6a279fb`, S, check against the fork's MDBList stop logic), home hides catalogs with unsatisfied required extras (`432f9ff006`, `4376416fb5`, `fe69ed1652`, S-M), watched-series badges preserved across poster actions and profile switches (`5d3e4802ae`, check tvOS for the same bug). Skip: libass AutoSync and subtitle fixes (Android-only), Android focus/RTL/launch-fade fixes, localization-only commits.
