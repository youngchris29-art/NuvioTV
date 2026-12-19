# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-19
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `451f164b35` — dated report `docs/upstream-port-plan-2026-12-19.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `5192f2433e` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-19.md`

## NuvioMobile — 2026-12-19

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `d800aa160f` -> `451f164b35`. 19 non-merge commits. **New baseline: `451f164b35`.** Port candidates: MDBList drops paused playback when marking watched (`6df175f805`, S, check against O1b/O1c), MDBList show runtime no longer used as episode duration (`7c51b57de4`, S), Home honors showInHome and required catalog extras plus boolean-default fix (`2c05b9471c`, `53a700b399`, M, graphify consumers first), plugin provider keeps manifest logo (`aa50b6e401`, S), calendar skips dropped/paused library series (`64be783b60`, S, find the tvOS equivalent). Skip: libass AutoSync/external ASS (Android-only), i18n commits.

## NuvioTV Android — 2026-12-19

Upstream `NuvioMedia/NuvioTV` (`dev`): `8b0c9a1397` -> `5192f2433e`. 33 non-merge commits. **New baseline: `5192f2433e`.** Check: MDBList repeated-stop and paused-on-background (`9706bbc253`), MDBList v2 scrobble endpoints plus app name (`5192f2433e`), plugin scraper pruning (`3b52ba683d`). Idea only: Details episode caching. Skip: Android perf, RTL, baseline profile, libass, i18n.
