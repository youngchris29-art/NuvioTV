# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-02
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `81e9cc60d` — dated report `docs/upstream-port-plan-2026-12-02.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `08e810df4` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-02.md`

## NuvioMobile — 2026-12-02

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `322f59447` -> `81e9cc60d`. 31 non-merge commits, all Compose string resources (Usenet, night mode, memory-only cache, autosync, ratings, party, servers; fr, he/iw, hu, it, pt, vi). No Kotlin or Swift changes. Fork tip checked: `cd3c791dd`. **New baseline: `81e9cc60d`.** No ports.

## NuvioTV Android — 2026-12-02

Upstream `NuvioMedia/NuvioTV` (`dev`): `7f7af4cce` -> `08e810df4`. 37 commits, 20 non-merge: MKV Cues single-read, opt-in optimized update installs, pause-during-buffering and MPV startup fixes, preferred-subtitle-language filter fix, Discover catalog cursor, shared Trakt episode request completion, light Classic/Grid cards, startup perf, translations. **New baseline: `08e810df4`.** No ports ready; small checks: Trakt episode request completion, preferred-only subtitle fallback, Discover paging key, pause during mpv startup. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-02.md`.
