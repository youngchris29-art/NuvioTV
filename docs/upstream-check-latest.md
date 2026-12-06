# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-06
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `c03674b00` — dated report `docs/upstream-port-plan-2026-12-06.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `689610dc4` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-06.md`

## NuvioMobile — 2026-12-06

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`) has not moved: still `c03674b00`. Fork tip checked: `2a0c65020`. **Baseline unchanged: `c03674b00`.** No new ports. Still open: Continue Watching artwork blur rule (S), addon subtitles in `StreamParser.kt` (S), MX 0/0 sync (S, parked), `nuvio://` auto-play (XS), episode calendar (product decision). Details: `docs/upstream-port-plan-2026-12-06.md`.

## NuvioTV Android — 2026-12-06

Upstream `NuvioMedia/NuvioTV` (`dev`): `68ef2905c` -> `689610dc4`. 11 non-merge commits: translations (sv, fr, sl, it, hu), Android-only player fixes (BDAV/DTS-HD extractor, media3 aar, search cursor). Relevant: next-episode source preload now also starts before the post-credits skip button (`15b444e4d`). **New baseline: `689610dc4`.** No ports ready; check the fork's preload trigger for the same gap (S). Details: `docs/nuviotv-android-upstream-port-plan-2026-12-06.md`.
