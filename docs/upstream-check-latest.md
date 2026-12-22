# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-22
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `333093ab11` — dated report `docs/upstream-port-plan-2026-12-22.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `20b9e75443` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-22.md`

## NuvioMobile — 2026-12-22

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `94be015af2` -> `333093ab11`. **New baseline: `333093ab11`.** 13 non-merge commits. Port: chapter-skip matching for numbered opening/ending chapters with song titles and longer end credits (`2d2099de4a`, `shared/` `ChapterSkipIntervals.kt` + test, S; also in Android TV `a71cf5c9ca`); Simkl anime watched fallback only while Simkl is the watch source (`c9105d6ea3`, `SimklAnimeWatchedFallback.kt`, `WatchedRepository.kt`, S, check the fork consumes it via graphify); "NuvioMobile" User-Agent (`e290eabb68`, `AppUserAgent.kt`, Supabase/MDBList/Usenet/FetchBridge, S, optional). Skip: media-server long-press stream actions (`86ed714cbc`, composeApp `StreamsScreen`), Slovenian/French/Hungarian/pt-BR strings, store publish. Still open from 2026-12-19: the MDBList scrobble set (`01da40bbf7`, `14260a7620`, `4a58183e3e`, `f3a07b8cfd`, `0fccf44ca3`; port as one batch, M), Home showInHome/catalog extras, plugin logo, calendar dropped/paused series.

## NuvioTV Android — 2026-12-22

Upstream `NuvioMedia/NuvioTV` (`dev`): `b16ebfb9d9` -> `20b9e75443`. 25 non-merge commits. **New baseline: `20b9e75443`.** Check: send only missing episodes when marking a whole show watched across Trakt/MDBList/Simkl (`a8ee766aba`, M, compare with the fork's tracker history writers); next-episode card after a short credits tail (`71d9ab83cd`, `PlayerNextEpisodeRules`, S); newer Next Up beats an older in-progress episode on Details (`eb3a0901b4`, S, M with `9093a06130` exact Next Up airtimes with unaired hidden); chapter matching (`a71cf5c9ca`, same as the NuvioMobile item, S); Trakt downloads only changed lists (`401ed015fa`, S); "NuvioTV" User-Agent (`05c239e4d8`, S, optional). Skip: Android-only (MKV frame rate to MediaCodec, Amlogic VC-1, frame-rate matching, launch splash, list-picker/Details/collections focus and flicker fixes, plugin pruning, audiosync, Modern Home labels), translations.
