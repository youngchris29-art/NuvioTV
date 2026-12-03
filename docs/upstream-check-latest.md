# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-03
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `228e1fab9` — dated report `docs/upstream-port-plan-2026-12-03.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `feb23fefc` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-03.md`

## NuvioMobile — 2026-12-03

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `81e9cc60d` -> `228e1fab9`. 25 non-merge commits plus translations. Fork tip checked: `cd3c791dd`. **New baseline: `228e1fab9`.** Ports: (1) "show only preferred languages" no longer hides every subtitle (`shared/.../PlayerTrackSelection.kt`, S); (2) language-normalisation perf (`shared/.../PlayerLanguagePreferences.kt`, XS); (3) addon subtitle ordering (`SubtitleRepository.kt`, check consumers first). Deferred: ClearKey DRM (no tvOS playback path), still-watching prompt (new UI and setting), Home rows follow add-ons order (per-profile state, after the ownership batch). Rest is Compose-only or translations.

## NuvioTV Android — 2026-12-03

Upstream `NuvioMedia/NuvioTV` (`dev`): `08e810df4` -> `feb23fefc`. 33 commits, 20 non-merge: 403/428 User-Agent fallback, subtitle ZIP archives and season-pack pick, Usenet episode matching, Continue Watching stale-resume fixes, MPV/ExoPlayer startup fixes, translations. **New baseline: `feb23fefc`.** No ports ready; small checks: User-Agent fallback on header-gated add-ons, subtitle ZIP, CW stale resumes. Details: `docs/nuviotv-android-upstream-port-plan-2026-12-03.md`.
