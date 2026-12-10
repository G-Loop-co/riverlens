# Changelog

## Unreleased

## v0.7.2 — 2026-12-10 — Manual cash rewards

- Keep the original hand-history result as the primary overview metric.
- Add manual rakeback, Jackpot and promotion rewards with date and note, and calculate actual cash result as hand net plus rewards.
- Migrate reward entries created by the withdrawn v0.7.1 accounting UI, categorising Jackpot and Rank notes without deleting the legacy source rows.
- Do not add the withdrawn rake or Jackpot cost estimates.

## v0.7.1 — 2026-12-09 — Complete review samples and accounting

- Include every 2–6 player cash hand in review cohorts, regardless of table layout. Persist table size for new hands and backfill it from existing stored hand payloads without reimporting.
- Support Natural8 Rush Cash Drop records without charging a player or creating a false pot mismatch.
- Report rake, jackpot and realized rakeback with post-rakeback personal results.

## v0.7.0

- Offline six-handed cash review ranges, sample-aware priorities, positional drilldowns and decision replay.
- First-import and recent-session flows, inline profile creation and source-specific hand lists.
- Signed desktop updates for macOS and Windows. [Release notes](docs/release-v0.7.0.md).

## 0.6.3 — 2026-11-23 — Personal bluff analysis

- Add a local Hero bluff report for no-limit Hold'em cash hands with flop and turn air, strong draws, river air, pair-plus-draw and manually marked lower-pair bluffs.
- Review single-street bets, raises and check-raises, double and triple barrels, delayed river barrels and check-raise leads with legal next-action denominators.
- Compare immediate folds, segment cashflow and final whole-hand net, then break results down by sizing, response, position, opponent, pot type, player count, stack depth and board texture.
- Open the exact aggressive decision in replay and persist manual marks through incremental indexing and database rebuilds.
- Cover heads-up and multiway postflop decisions while preserving existing heads-up-only study comparisons.
- Add 12 bluff integration tests, frontend report coverage and additive SQLite tables; no hand-history reimport is required for an incremental backfill.

## 0.6.2 — 2026-11-13 — Settings, BB review and safer desktop delivery

- Move theme and language preferences into a dedicated Settings workspace; Data Center now contains import and source-data management only, with legacy links redirecting automatically.
- Add a persisted Show BB switch to Hand review so profit can replace currency values with net BB without changing exported data.
- Start replay after opening SB, BB, ante, straddle and dead-blind posts; explicit deep-link steps remain respected.
- Show the actual Tauri bundle version in the shell and complete the English Study workspace translation.
- Reduce startup payload with lazy-loaded Learn, Research and AI Coach workspaces and Latin-only bundled Geist fonts.
- Retain the stable CGU1 release profile after CGU16 reproduced a desktop-window disappearance regression.
- No SQLite/DuckDB migration: existing hand histories, notes, filters, study data and datasets remain compatible.

## 0.6.1 — 2026-11-12 — Structured six-workspace UX

- Reorganise nine flat pages into Today, Hands, Learn, Research, AI Coach and Data workspaces with persistent child tabs.
- Add hash-based desktop routing, deep links, refresh/back-forward restore and URL-backed filters, workspace tabs and replay steps.
- Add shared shell, tabs, scope, status and empty-state components; contextual import/AI actions; WAI-ARIA tabs, localized live status and route error boundaries.
- Refresh visual tokens while retaining Forest, Midnight and Paper themes; preserve Rust engine, RPC, SQLite, DuckDB and import/backup behavior.

## 0.6.0 — 2026-11-01 — Leak trend snapshots, study CSV export, full MDA localisation

- Leak trend snapshots: record per-benchmark snapshots recomputed by the engine from the indexed ledger (the client never supplies numbers); review actual-frequency trends against target-range guides in Leak Finder, and export snapshots / practice / range-drill history as brand-new CSV files. Snapshots are append-only with a 1,000-per-target cap and refuse silent file overwrites on export.
- MDA workspace and research wizard labels fully localised to English, Traditional Chinese and Simplified Chinese.
- No database migration: the new `study_leak_trend` table is created additively on first open of an existing store.

## 0.5.0 — 2026-10-31 — Study loop, range drill, research wizard, progress dashboard

- Connect AI practice drafts to the Trainer: enqueue a draft's decision references as self-review training cards with stale-index accounting; add an "Add to Trainer" action in the AI learning library.
- Add a Range drill study tab: quiz action frequencies per starting-hand combo from a strategy pack node, scored by total variation distance (similarity = 100 − TVD); records persist as `range_quiz` study items. Similarity is not EV or a GTO score.
- Add an MDA research wizard: guided hypothesis → filters → Wilson-interval stats → anonymous hand verification → AI exploitation analysis, with a sub-200-opportunity caution; it only orchestrates existing scoped queries.
- Add a one-page learning progress dashboard: trainer totals/due/completed, recent practice with replay links, leak-target status counts and top-priority details, and range drill history.

## 0.4.1 — 2026-10-12 — Multi-room Cash / MTT hand histories

- Support seven English NLHE tournament grammars (GG, PokerStars, modern WPN, Winamax, 888, iPoker XML and archived Full Tilt); use CHIPS, indexed tournament-ID filters and optional source metadata. Cash and chips cannot be summed. All-in chip EV does not represent ROI, prize money, ICM or bounty EV.

- Expand to 15 fixture-tested English NLHE cash hand-history families, including text and iPoker / Merge / MPN XML; retain source text and existing reconciliation, quarantine, duplicate and rebuild paths.
- Add a source-linked catalog of 94 room, network, archive and standard entries, with separate native, converted-only and unimplemented statuses.
- Support XML files inside ZIPs; retain per-hand session metadata and reject DTDs or unknown actions.
- Keep USD, EUR, GBP, CAD and USDT separate in reports and matrices; label replay/results and CSV exports with the actual currency.
- Respect explicit source timezone tags and use requested timezone boundaries for date filters.
- See [format/export research and limits](docs/hand-history-formats.md). Release packaging is validated separately; this does not establish current room-client certification.

## 0.4.0 — 2026-10-11 — MDA population analysis

- Add independent local DuckDB datasets for GG Regular USD NLH 6-max, with streaming TXT/ZIP/folder imports, atomic checkpoints, resume, deduplication, conflict quarantine and independent backup/restore.
- Count legal all-player decision opportunities using the shared exact-money GG parser. Unknown cards stay unknown; anonymous replay supports hands without a Hero.
- Add population context filters, opportunity-weighted rates, descriptive Wilson intervals, period comparisons, shown-card coverage and bounded hand evidence.
- Share five version-pinned MDA tools between the in-app Coach and MCP. Cloud and MCP access require separate per-dataset opt-in; reports use existing evidence-linked learning drafts.
- Keep missing baselines as research hypotheses, limit pure-bluff arithmetic to its stated HU river assumptions, and document GG SEP restrictions and pending HHDealer/live-provider/client compatibility.
- Add a reproducible 10-million-hand synthetic acceptance runner; measured results and platform packaging gates are recorded separately in the validation documents.

## 0.3.2 — 2026-09-17

- AI learning reports: content-based categories, tags, lossless topic sections and reclassification of existing reports.
- Fix saved hand evidence crashing the UI; retain original tool/version/arguments and replay links.
- Seal macOS bundles and verify signatures after ZIP extraction; add tag-driven release drafts, source manifests and checksums.
- macOS downloads remain ad-hoc signed unless Developer ID/notarization secrets are configured.

## v0.3.1

- Add DeepSeek and OpenCode Go providers, with model-specific API routing and correct tool continuation.
- List all five AI providers, external MCP access and Go model IDs in the English and Traditional Chinese READMEs.
- See [release notes](docs/release-v0.3.1.md) for setup and validation limits.

## v0.2.0

- Default new installations and invalid preferences to Paper (white); retain saved theme selections and use a light startup background.
- Correct study-model trust, propagate ancestor weight issues on import and reload, and keep unverified historical comparisons reference-only.
- Correct IP/OOP C-bet and open-versus-3-bet presets; show observation-only leak data without invented targets.
- Add paginated strategy decision tracing and training from marked-hand replay; preserve annotations and restart progress.
- Add offline Spot Explorer, custom-target Leak Finder, source-backed preflop comparison and spaced-repetition Trainer.
- Add Forest, Midnight and Paper themes with persistent selection across the full workspace.
- Upgrade local storage to schema 3 with a safety backup before migration. Strategy packs are user-supplied; no decision EV or live assistance.

## Documentation updates

- Add Japanese, Korean, French, German, Spanish, Brazilian Portuguese, Italian, Dutch, Polish and Turkish READMEs (13 documentation languages total; app UI remains three languages).
- Integrate the existing Forest / Midnight / Paper theme selector with persisted local preferences.
- Replace narrow dark screenshots with complete Paper-theme overviews and the full starting-hand matrix, plus a 1920 × 1080 desktop capture. All images use synthetic hands.
- Keep the original v0.1.0 tag unchanged.

## v0.1.0 — Public preview

Initial public source release: offline TXT/ZIP imports, local SQLite storage, result dashboards, 13 core statistics, observed starting-hand matrix, hand replay, review annotations, export/backup/restore and three interface languages.

Includes English, Traditional Chinese and Simplified Chinese READMEs and fresh synthetic-data screenshots. Local validation: 18 frontend tests, 34 Rust tests and a successful frontend production build. See docs/validation.md for coverage boundaries.

Source-only preview; no signed/notarized installers. Native Windows and Intel runtime acceptance remain pending. No live HUD/RTA, GTO action scoring or cloud synchronization.
