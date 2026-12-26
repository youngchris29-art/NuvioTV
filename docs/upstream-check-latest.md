# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-26
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `b44e8039a8` — dated report `docs/upstream-port-plan-2026-12-26.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `6e98d46d8e` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-26.md`

## NuvioMobile — 2026-12-26

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `d1f88ea796` -> `b44e8039a8`, 8 non-merge commits. **New baseline: `b44e8039a8`.** Ports recommended: add-on edits merged with the latest server list (`bb40999228`, M-L, `AddonRepository` is in the fork's `shared/`; land with the ownership batch); Trakt activity checks honor Retry-After (`6c3f08969a`, S-M, with the Trakt refresh work). Skipped: audio-sync/autosync commits (`4f5d472e24`, `895b28838d`, Android engine path) and the built-in Usenet series (`1b5f7e992d`, `599a1e8ac3`, `c2d8e75228`, `6808b3781f`; the fork has no built-in Usenet). Earlier open items from 2026-12-25 still stand: QuickJS stack limit (`603585e0ff`), Debrid keys wiped at sign-out (`2856c7870c`), missing-episodes-only to Trakt/Simkl (`c20eed59b1`), changed-lists download (`dc8cac12a2`), next-episode card (`b6bd7bf021`, `021fd7aa24`), MDBList re-add fix (`42624073e5`), trailer descriptions/labels, seek/progress fixes, and the profile-scoped refresh guards.

## NuvioTV Android — 2026-12-26

Upstream `NuvioMedia/NuvioTV` (`dev`): `29184842c6` -> `6e98d46d8e`, 4 non-merge commits. **New baseline: `6e98d46d8e`.** Ports: Back from a playback error opens the current episode's streams and keeps the content language (`b2ba4790a5`, `67d932c185`, S); read back the saved completion bar with a progress row (`c2ce0a6dc5`, S, ownership batch); translated trailer type label (`40c50a1f3e`, S, with the Mobile trailer-label items). Still open from earlier: keep the chosen subtitle when the player is rebuilt (`e0d811f731`), rebuild on a stall with a full buffer (`de22ff8309`), addon trailer descriptions (`6f3fdde9d9`), missing-episodes-only on mark watched (`a8ee766aba`), next-episode card (`71d9ab83cd`), Next Up ordering (`eb3a0901b4`, `9093a06130`), chapter matching (`a71cf5c9ca`), changed-lists download (`401ed015fa`).
