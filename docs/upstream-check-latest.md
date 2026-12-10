# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-10
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `f4ac9664db` — dated report `docs/upstream-port-plan-2026-12-10.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `c25a258ce` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-10.md`

## NuvioMobile — 2026-12-10

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: tip `f4ac9664db`. Fork tip checked: `2a0c65020`. **Baseline unchanged: `f4ac9664db`.** No new ports. Open items carry forward from 12-09: library marker on poster cards (`28dbfa411f`, M, product decision), debrid extensionless hint matching (S, tests first), series episodes fall back to the next meta add-on (S-M, Codex design round first), MDBList/Simkl movie resume on stream duration (S), next-episode source preload (S), direct-URL trailers (M), Continue Watching blur rule (S), addon subtitles in `StreamParser.kt` (S), MX 0/0 sync (S, parked), `nuvio://` auto-play (XS), episode calendar. Details: `docs/upstream-port-plan-2026-12-09.md`, `docs/upstream-port-plan-2026-12-10.md`.

## NuvioTV Android — 2026-12-10

Upstream `NuvioMedia/NuvioTV` (`dev`): `04a28c491` -> `c25a258ce`. 11 non-merge commits (Usenet indexer settings, i18n, Android Home scroll perf, subtitle D-pad throttle): all skips. **New baseline: `c25a258ce`.** Only note: `c7052924f` (leave Simkl dropped titles out of the library badge) rides along if the library badge is built (XS on top of the M product decision). Open items carry forward from 12-09: Trakt sync snapshot engine (M-L, after the ownership batch), outro timestamps past end of file (`7154bd05f`, XS-S), regex-compile guard in `StreamAutoPlaySelector` (`b7c9c8b84`, XS), non-ASCII header sanitising (`9a027ee3f`, XS), unwatched thumbnail blur (`8d9689be6`, S), next-add-on episodes, MDBList hero imdb_id, pause-screen cast dedupe, autosync unit recovery. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-10.md`.
