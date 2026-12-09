# RiverLens v0.7.1 — Complete review samples and accounting

RiverLens v0.7.1 completes review samples for every 2–6 player cash hand, imports Natural8 Rush Cash Drops correctly and adds rake, jackpot and realized rakeback accounting.

## Review samples

The review cohort now includes every valid cash hand with two to six players, regardless of table layout. This keeps each stake count aligned with the hands RiverLens actually stores, including heads-up and other short-handed play. Existing databases receive the table-size field automatically from their stored hand payloads; no reimport is required. The teaching ranges remain a 6-max baseline, and the interface notes that short-handed results may diverge from that baseline.

## Natural8 Rush Cash Drop

Natural8 Rush records can contain `Cash Drop to Pot` entries before the deal. These entries now fund the table pot without being charged to a player, so otherwise valid hands no longer fail with an unknown actor or a pot mismatch.

## Personal accounting

Overview reporting now separates rake, jackpot and realized rakeback. Personal results can show both pre-rakeback and post-rakeback values while retaining the exact recorded ledger.

## Validation

- Frontend suite: 87 tests passed across 17 files; production frontend build passed.
- Rust core suite: 18 tests passed, including Cash Drop and rake/rakeback accounting regressions.
- Review suite: 2 tests passed, including 2–6 player cohorts, heads-up inclusion, 7-player exclusion, range drills and table-size backfill.
- Local Apple Silicon packaging produced a valid ad-hoc-signed `RiverLens.app` with version `0.7.1`.
- Exact tag CI must pass macOS Apple Silicon, macOS Intel and Windows x64 packaging before publication.

## Downloads and updates

Apple Silicon and Intel macOS archives, updater payloads, the Windows x64 installer, `latest.json`, `build-manifest.json` and `SHA256SUMS.txt` accompany the release. Existing app-data directories are retained.

macOS packages are ad-hoc signed and not Developer ID notarized unless release secrets configure Apple signing. Intel cross-compilation proves packaging, not Intel native runtime acceptance.

[Architecture](architecture.md) · [User guide](user-guide.md) · [Changelog](../CHANGELOG.md)
