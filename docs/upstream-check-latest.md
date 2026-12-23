# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-23
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `333093ab11` — dated report `docs/upstream-port-plan-2026-12-23.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `d96970ca74` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-23.md`

## NuvioMobile — 2026-12-23

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: `333093ab11`. **Baseline unchanged: `333093ab11`.** No new items. Still open from 2026-12-22: chapter-skip matching for numbered chapters (`2d2099de4a`, S), Simkl anime watched fallback (`c9105d6ea3`, S), optional "NuvioMobile" User-Agent (`e290eabb68`, S), and from 2026-12-19 the MDBList scrobble set (`01da40bbf7`, `14260a7620`, `4a58183e3e`, `f3a07b8cfd`, `0fccf44ca3`; one batch, M), Home showInHome/catalog extras, plugin logo, calendar dropped/paused series.

## NuvioTV Android — 2026-12-23

Upstream `NuvioMedia/NuvioTV` (`dev`): `20b9e75443` -> `d96970ca74`. 6 non-merge commits. **New baseline: `d96970ca74`.** Check: keep the chosen subtitle when the player is rebuilt (`e0d811f731`, S, compare with the fork's background-return and engine-fallback rebuilds); rebuild on a stall with a full buffer (`de22ff8309`, `PlayerStallWatchdogPolicy`, S-M, relate to the native end stall); addon trailer descriptions on trailer cards (`6f3fdde9d9`, S). Skip: Dolby OMX priming on DV8.03 MKV seeks, QR sign-in button layout, supporters/contribution page. Still open from 2026-12-22: send only missing episodes when marking a show watched (`a8ee766aba`, M), next-episode card after a short credits tail (`71d9ab83cd`, S), Next Up ordering and airtimes (`eb3a0901b4`, `9093a06130`), chapter matching (`a71cf5c9ca`), Trakt changed-lists download (`401ed015fa`).
