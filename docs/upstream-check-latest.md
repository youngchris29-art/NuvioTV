# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-07
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `4d1dbf79c` — dated report `docs/upstream-port-plan-2026-12-07.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `100632ba5` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-07.md`

## NuvioMobile — 2026-12-07

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `c03674b00` -> `4d1dbf79c`. 27 non-merge commits, none in `shared/`: calendar landscape/tablet layouts and iOS nav-bar work (skip, no fork calendar), direct-URL add-on trailers, premieres toggle, translations. Fork tip checked: `2a0c65020`. **New baseline: `4d1dbf79c`.** One port: next-episode source preload before the post-credits skip button (`1f94fa45a0`, S; fork preload in `NextEpisodeAutoPlay.swift` only follows the card threshold). Direct-URL trailers (M) held for a product decision. Still open: Continue Watching artwork blur rule (S), addon subtitles in `StreamParser.kt` (S), MX 0/0 sync (S, parked), `nuvio://` auto-play (XS), episode calendar (product decision). Details: `docs/upstream-port-plan-2026-12-07.md`.

## NuvioTV Android — 2026-12-07

Upstream `NuvioMedia/NuvioTV` (`dev`): `689610dc4` -> `100632ba5`. 15 non-merge commits: Hebrew/Hungarian strings, direct-URL trailers and premieres (same as NuvioMobile), two Torbox debrid hint-miss fixes (`ce698fc638`, `8c5d303cb1`). **New baseline: `100632ba5`.** Check the fork's `DebridFileSelectors.kt` for the false "link expired" on a hint miss and for extensionless release-name hints (S, tests first). Details: `docs/nuviotv-android-upstream-port-plan-2026-12-07.md`.
