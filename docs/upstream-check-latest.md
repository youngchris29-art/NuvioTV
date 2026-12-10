# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-09
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `f4ac9664db` — dated report `docs/upstream-port-plan-2026-12-09.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `04a28c491` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-09.md`

## NuvioMobile — 2026-12-09

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `a0b9ed9e1` -> `f4ac9664db`. 13 non-merge commits. Fork tip checked: `2a0c65020`. **New baseline: `f4ac9664db`.** No new ports: Usenet on iOS Full (no fork feature), media-server original-file downloads (no fork `servers` feature), iOS toolbar button and tests are skips. One product decision: a library marker on poster cards (`28dbfa411f`, M, SwiftUI badge only). Still open from 12-08: debrid extensionless hint matching (S, tests first), series episodes fall back to the next meta add-on (S-M, Codex design round first), MDBList/Simkl movie resume on stream duration (S), next-episode source preload (S), direct-URL trailers (M), Continue Watching blur rule (S), addon subtitles in `StreamParser.kt` (S), MX 0/0 sync (S, parked), `nuvio://` auto-play (XS), episode calendar. Details: `docs/upstream-port-plan-2026-12-09.md`.

## NuvioTV Android — 2026-12-09

Upstream `NuvioMedia/NuvioTV` (`dev`): `bb9c24efd` -> `04a28c491`. 63 non-merge commits, mostly i18n and Android-only perf/player fixes. **New baseline: `04a28c491`.** Worth a look: Trakt sync snapshot engine plus per-profile disk snapshot (M-L, after the parked ownership batch), library badge with setting (M, product decision), outro timestamps past end of file (`7154bd05f`, XS-S), regex-compile guard in `StreamAutoPlaySelector` (`b7c9c8b84`, XS), non-ASCII header sanitising (`9a027ee3f`, XS), unwatched thumbnail blur (`8d9689be6`, S). Carried from 12-08: next-add-on episodes, MDBList hero imdb_id, pause-screen cast dedupe, autosync unit recovery. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-09.md`.
