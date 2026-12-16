# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-16
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `d800aa160f` — dated report `docs/upstream-port-plan-2026-12-16.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `0beceefaaf` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-16.md`

## NuvioMobile — 2026-12-16

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `6ae08514ce` -> `d800aa160f` (1.1.0-beta.9). 139 non-merge commits, all in `composeApp/` (nothing under upstream `shared/`). **New baseline: `d800aa160f`.** Recommended small batch: resume kept when watched completion is behind it (`aaceeca8fe` + `37a10f4f53`, `SeriesContinuity.kt`, S), Trakt unknown-episode-number write guard (`87393ef828`, S), Trakt repeated-completion scrobble fix (`c47dbc5503`, S). Decision for Christian: the Trakt snapshot-engine rewrite (`242082bfa1` and 8 follow-ups, ~4.6k lines, XL) plus rewatch UI (M-L), defer until after the ownership batch; library statuses (L, needs a tvOS design pick) and MDBList provider reordering (S-M) only on request. Skips: skip-button restyle, libass ASS load, audio-sync rewrite, engine 0.1.9, splash, i18n. Details: `docs/upstream-port-plan-2026-12-16.md`.

## NuvioTV Android — 2026-12-16

Upstream `NuvioMedia/NuvioTV` (`dev`): `491acc5530` -> `0beceefaaf`. 37 non-merge commits. **New baseline: `0beceefaaf`.** Port candidates: MDBList no longer uses the show runtime as the episode duration (`6ab83f9437`, XS-S), plugin provider keeps its manifest logo (`fff4662fce`, XS-S), Latin Serbian subtitles as windows-1250 (`f89c0621c3`, XS); evaluate play-next preferring the previously used addon (`30679a2f27`, `10f645cc66`, `b8dee2d9cc`, M, hot file `StreamsRepository.kt`); library statuses (same feature as NuvioMobile, L). Trakt unknown-number fix is the same as the NuvioMobile one. Skips: Modern row fade, ExoPlayer 426/redirect, MediaTek frame rate (reverted), PGS, Usenet, launch animation. Earlier carry-forward items remain open. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-16.md`.
