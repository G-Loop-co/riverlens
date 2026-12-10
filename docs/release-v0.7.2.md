# RiverLens v0.7.2 — Manual cash rewards

RiverLens keeps the original hand-history result and adds a separate manual cash-reward ledger for rakeback, Jackpot and promotion rewards. The actual cash result is the hand result plus those recorded rewards, without reintroducing rake or Jackpot cost estimates.

## Personal overview

The overview still shows the exact hand-history net result and its normalized win rate. A new cash-rewards section accepts separate rakeback, Jackpot and promotion amounts with a reward date and note. Recorded values can be reviewed and deleted.

Existing reward rows created by the withdrawn v0.7.1 accounting interface migrate automatically. Rows whose notes identify Jackpot or Rank activity are categorised accordingly. Legacy source rows remain intact.

No personal rake or Jackpot cost estimate is calculated in this release. Table fees remain reflected in the recorded hand payouts.

## Retained fixes

Natural8 Rush Cash Drop imports and 2–6 player cash review cohorts from v0.7.1 remain included.

## Validation

- Rust workspace tests pass, including reward categorisation, one-time legacy migration, restore and the 100k-hand indexing audit.
- Frontend tests and the production frontend build pass.
- The tag workflow validates Apple Silicon macOS, Intel macOS and Windows x64 bundles before drafting the release.

macOS packages are ad-hoc signed and are not Developer ID notarized unless release secrets configure Apple signing.
