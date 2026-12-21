# Upstream check — latest (rolling)

Overwritten by the `nuvio-upstream-check` scheduled task on every run. The dated reports it also writes (`docs/upstream-port-plan-YYYY-MM-DD.md`, `docs/nuviotv-android-upstream-port-plan-YYYY-MM-DD.md`) stay local and are gitignored; this file is the only tracked record and carries the baselines the next run starts from.

- **Run:** 2026-12-21
- **NuvioMobile baseline** (`NuvioMedia/NuvioMobile` `cmp-rewrite`): `94be015af2` — dated report `docs/upstream-port-plan-2026-12-21.md`
- **NuvioTV Android baseline** (`NuvioMedia/NuvioTV` `dev`): `b16ebfb9d9` — dated report `docs/nuviotv-android-upstream-port-plan-2026-12-21.md`

## NuvioMobile — 2026-12-21

Upstream `NuvioMedia/NuvioMobile` (`cmp-rewrite`): `451f164b35` -> `94be015af2`. **New baseline: `94be015af2`.** New commits: Home hero "view details" button removed (`c4c2b2475e`, composeApp only, skip), a pt-BR string tweak and an iOS version bump (skip). Still open from 2026-12-19: the MDBList scrobble set (`01da40bbf7`, `14260a7620`, `4a58183e3e`, `f3a07b8cfd`, `0fccf44ca3`; port as one batch, M), Home showInHome/catalog extras, plugin logo, calendar dropped/paused series.

## NuvioTV Android — 2026-12-21

Upstream `NuvioMedia/NuvioTV` (`dev`): `310eb342db` -> `b16ebfb9d9`. 5 non-merge commits. **New baseline: `b16ebfb9d9`.** Check: Trakt honors `Retry-After` on activity checks (`c7d91b39d`, S, compare with the fork's Trakt rate-limit handling); addon trailer streams in Modern Home collection folders (`96a535725`, S). Skip: Slovenian translations, version bump.
