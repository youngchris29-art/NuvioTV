# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-25
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `d1f88ea796` — dated report `docs/upstream-port-plan-2026-12-25.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `29184842c6` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-24.md`

## NuvioMobile — 2026-12-25

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `333093ab11` -> `d1f88ea796`, 33 non-merge commits (1.1.0-beta.11). **New baseline: `d1f88ea796`.** Ports recommended: QuickJS stack limit on iOS so plugin recursion cannot crash (`603585e0ff`, S); Debrid keys wiped at sign-out (`2856c7870c`, S); send only missing episodes to Trakt/Simkl (`c20eed59b1`, M); Trakt changed-lists download (`dc8cac12a2`, M); next-episode card after a short credits tail (`b6bd7bf021`) and current-episode addon supplies next (`021fd7aa24`); MDBList whole-show re-add fix (`42624073e5`, fold into the MDBList batch); addon trailer descriptions and localized trailer labels (`e1596b01ed`, `28ea94fb5b`, `dd4408888f`); seek/progress correctness (`f7116671b0`, `2644df4b61`, `16cb17fc0f`, M, player batch). Profile-scoped refresh guards for plugins, debrid, profiles (`33d31a6424`, `ef77d99433`, `07a36fc322`, `cc172652a0`, `af92c7717d`) and the credits-marker fix (`2e5edd6e24`) belong with the ownership batch. Skipped: MetalLayer vo-thread, playlist-served file (Android engine), cloud library, translations, bumps. Several earlier Android items (missing episodes, changed lists, next-episode card, trailer descriptions) are now covered by these Mobile commits. Still open from earlier: chapter-skip numbered chapters (`2d2099de4a`), Simkl anime fallback (`c9105d6ea3`), optional User-Agent (`e290eabb68`), MDBList scrobble set (`01da40bbf7`, `14260a7620`, `4a58183e3e`, `f3a07b8cfd`, `0fccf44ca3`), Home showInHome extras, plugin logo, calendar dropped/paused series.

## NuvioTV Android — 2026-12-24

Upstream `NuvioMedia/NuvioTV` (`dev`): `d96970ca74` -> `29184842c6`. 1 non-merge commit, a version bump (`app/build.gradle.kts`). **New baseline: `29184842c6`.** No new items. Still open from 2026-12-23: keep the chosen subtitle when the player is rebuilt (`e0d811f731`, S), rebuild on a stall with a full buffer (`de22ff8309`, S-M), addon trailer descriptions (`6f3fdde9d9`, S); from 2026-12-22: send only missing episodes when marking a show watched (`a8ee766aba`, M), next-episode card after a short credits tail (`71d9ab83cd`, S), Next Up ordering and airtimes (`eb3a0901b4`, `9093a06130`), chapter matching (`a71cf5c9ca`), Trakt changed-lists download (`401ed015fa`).
