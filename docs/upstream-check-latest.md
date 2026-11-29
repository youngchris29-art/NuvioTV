# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-11-29
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `322f59447` — dated report `docs/upstream-port-plan-2026-11-29.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `452d8997d` — dated report `docs/nuviotv-android-upstream-port-plan-2026-11-29.md`

## NuvioMobile — 2026-11-29

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `de46440d0` -> `322f59447`. 53 non-merge commits, 197 files, nothing under `shared/`. Mostly the Android-only built-in Usenet engine (~25 commits, native Go engine, iOS gets a stub), Android audio night mode, a memory-only torrent cache (the fork has no P2P), compact release dates in Compose, libass AAR bumps and translations. Upstream's iOS libmpv option fix (`0f24e17f9`) is already in the fork (dropped 2026-09-07). Fork tip checked: `989f4343e`. **New baseline: `322f59447`.** No ports. One check: `406d96e06` retried the Matroska chapter read after a transient failure; confirm the fork's chapter source does not keep an empty result after one 429/5xx (S). Open from earlier runs: debrid ampersand variants (`6f5a492df`, S, PORT), separate ASS/SSA style (M, design call, Codex design round), add-on subtitle auto-select check (S), guest add-on push guard (`c72103eca`, S), subtitle format badge (`6c7386681`, M), series type check (S), Trakt library refresh queue fix (`103c5e07a`, M), audio subtitle sync (XL, only if a tester asks), profile-switch preload (`de46440d0`, M, CHECK behind the scope-identity batch).

## NuvioTV Android — 2026-11-29
Upstream `NuvioMedia/NuvioTV` (`dev`): `b3f8f6d03` -> `452d8997d`. 2 commits, 1 non-merge (French string for modern poster labels). **New baseline: `452d8997d`.** No ports; earlier checks (hero focus after player return, hero auto-advance, Classic hero meta row, MDBList first-frame ratings, chapters on Play Next Episode) still stand; see `docs/nuviotv-android-upstream-port-plan-2026-11-28.md`.
