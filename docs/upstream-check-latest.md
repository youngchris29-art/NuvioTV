# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-13
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `7607ac0b0a` — dated report `docs/upstream-port-plan-2026-12-13.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `8cee08ad9` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-13.md`

## NuvioMobile — 2026-12-13

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `d0241f2b56` -> `7607ac0b0a`. 31 non-merge commits, none touching `shared/` directly by path but several editing fork-consumed files. **New baseline: `7607ac0b0a`.** Ports: primary-profile overwrite guard after failed reads (#2815) with the capacity vs sign-in failure split (`8799c78abc`, `c81c276b5d`; M, fits the parked ownership batch); push setting changes that land after their state (`0db3aa2c5a`; S, rerun the ProfileSettingsSync tests); episode ratings straight from SeriesGraph (`9490c37aa5`; S); iOS system-regex badge filters (`27d4b1a390`; S). Read first: deferred stream badges (`eff8ea289b`; L, touches hot `StreamsRepository.kt` and the badge pipeline, needs a spec and design review). Skips: animated splash, torrent downloads and engine 0.1.8, RTL subtitle fixes, MPVKit DASH bump, i18n. Older open items carry forward. Details: `docs/upstream-port-plan-2026-12-13.md`.

## NuvioTV Android — 2026-12-13

Upstream `NuvioMedia/NuvioTV` (`dev`): `60b3bd00b` -> `8cee08ad9`. 5 non-merge commits. **New baseline: `8cee08ad9`.** Three focus fixes worth checking against the fork's tvOS screens: search keeps its query on refocus (`b99497371d`), Next Up episode focus on Details open (`df4f3317a4`), cast portrait focus on return from filmography (`0c0f0a296e`) (S each). Skips: animated splash, engine 0.1.8. The 12-12 items (profile-switch isolation checklist, profile-delete ordering) carry forward. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-13.md`.
