# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-08
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `a0b9ed9e1` — dated report `docs/upstream-port-plan-2026-12-08.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `bb9c24efd` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-08.md`

## NuvioMobile — 2026-12-08

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `4d1dbf79c` -> `a0b9ed9e1`. 17 non-merge commits. Fork tip checked: `2a0c65020`. **New baseline: `a0b9ed9e1`.** Three ports in `shared/`: debrid extensionless hint matching after strict rules, a hint miss stays Stale (`dd1453e067` + `35cf0a2821`, S, tests first; fork `DebridFileSelectors.kt` still has the pre-fix selector); series episodes fall back to the next meta add-on (`3f4a46702f`, S-M, Codex design round first, details loader); MDBList/Simkl movie resume on the stream duration (`c32aa611f6`, S, verify the fork has the bug). Skipped: Usenet (no fork feature), iOS/Android UI, PiP, strings. Still open: next-episode source preload (`1f94fa45a0`, S), direct-URL trailers (M, product decision), Continue Watching artwork blur rule (S), addon subtitles in `StreamParser.kt` (S), MX 0/0 sync (S, parked), `nuvio://` auto-play (XS), episode calendar (product decision). Details: `docs/upstream-port-plan-2026-12-08.md`.

## NuvioTV Android — 2026-12-08

Upstream `NuvioMedia/NuvioTV` (`dev`): `100632ba5` -> `bb9c24efd`. 45 non-merge commits, mostly Usenet (skip) and Android-only UI. **New baseline: `bb9c24efd`.** Small checks: series episodes from the next add-on (`e55557a60`, same port as NuvioMobile), ignore outro timestamps past end of file (`7154bd05f`, XS-S), MDBList hero lookup imdb_id (`f30c8ceab`, XS), pause-screen cast dedupe (`7fa7fbfd5`, XS), autosync unit-scale recovery (`e13ef981f`, check fork has autosync). Details: `docs/nuviotv-android-upstream-port-plan-2026-12-08.md`.
