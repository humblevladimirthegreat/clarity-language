# Tips from the simplify-clause-words-grammar run

**Status:** IDEA, 2026-12-11. Written by the retro after `npm run run-queue` ran `simplify-clause-words-grammar.md`: one phase, owner session `29b035b6`, 21 min, $4.18, about 1.56M weighted tokens, no subagents.
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [grammar-docs.md, read-by blocks](../../../meta/grammar-docs.md#read-by-blocks)

## Problem

**Time: scoped verifies that failed on things sub-second page checks would have caught (6.4 min on the critical path).** C1 edited `docs/grammar/intermediate/label-reach.md`, `src/grammar/predication/core.ts` and the parser. The owner ran `npm run -s verify -- --changed` three times before it passed, and the whole run sat idle waiting on each one:

- call 59 (227 s, the gap of 4.0 min): FAIL on `lint cheat sheets` (`danal gorem` missing from `word-shape-clause.md`), `page readers` (read-by block stale) and `lint ageben` (`identity.looseHostless` used on no page, not taught, not practiced)
- call 75 (156 s, the gap of 2.7 min): FAIL again on the same `lint cheat sheets` and `page readers` keys, which calls 60 to 74 had not touched, plus `grammar rows` (render blocks stale after the edits that followed call 56's `--render --write`) and `lint ageben` `practice-item` (7 items, 3 to 6 allowed)
- call 82 (71 s): PASS

Every key in the two failures comes from a check that runs on one page in about a second: `npm run -s lint:ageben -- <page>` took 0.6 s on `label-reach.md`. Two generators write the stale blocks: `npm run -s page-readers -- --write` and `npm run -s grammar-rows -- --render --write`. The cheat-sheet lint is `npx tsx scripts/lint-cheat-sheets.ts`. With those run after the last page edit, one scoped verify (about 1.2 min) would have done. The owner's report names the cause itself: *the first two failed on things I could have found beforehand*. Calls 60 to 62, which grepped `verify-last.log` for the fix lines, add about 45k weighted tokens. That is below the bar alone, so it is counted here.

The edit-time hook already does this for prose verdicts and forward links: `grammar-markdown` says to run `grammar-rows -- --prose` before the scoped verify, and `forward-links` says to run `lint:forward-links`. The owner followed `grammar-markdown` (call 56). Nothing named the page lint, the two generators or the cheat-sheet lint.

## Sketch

**Fix 1: a stage-page pre-verify advisory.** In `scripts/hooks/procedure-at-edit.mjs`, add an entry beside `forward-links` (or fold it into `forward-links`'s text) that applies to the same stage-page paths. Draft text: *stage-page checks: after your last edit to a stage page and before the scoped verify, which runs the whole corpus for 1 to 4 minutes, run `npm run -s lint:ageben -- <pages>` (under a second: practice counts, rows used, taught and practiced), `npm run -s page-readers -- --write` and `npm run -s grammar-rows -- --render --write`, and `npx tsx scripts/lint-cheat-sheets.ts` when a form went into a table under a cheat-sheet marker.* Add a case to `scripts/hooks/procedure-at-edit.test.ts` with the edit path from call 52. The hook already shows each entry once per session. Confidence **medium**: the owner acted on the sibling `grammar-markdown` advisory in this run. It is not certain that the page-scoped `lint:ageben` reports a row used on no page as the whole-corpus run does, so the applier should check that against `identity.looseHostless` on a scratch revert before it writes that clause.
**Tier:** unattended
**Probe:** `phase-owner: edit docs/grammar/*/*.md`

## Open questions

- **Where the generators run.** The fix could be the advisory above, or `verify --changed` could run `page-readers --write` and `grammar-rows --render --write` first itself, as it already runs `cheat-sheet-blocks --write`. The second needs no agent to remember anything, but it changes what verify writes and touches a check, so it would be `needs-user`. **Recommendation:** the advisory now, and the verify change only if a later retro finds a failed scoped verify on a stale generated block after the advisory fired (**medium**).

## Ledger watch

OPT-026: not exercised, a queue run has no runner session
OPT-076: not exercised, one phase that landed with no HANDOFF gate
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-067: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
