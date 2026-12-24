---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ]
}
---
Written at the user's request of 2026-12-24, from the holes `holes-5a563df2`, `holes-3925e3dc` and `holes-b664de02` of the design search audit run that day. User decision, 2026-12-24: all three of the hooks below point back, so that every extra-noun hook does.

**Design authority:** the grammar pages: [point back](../../grammar/intermediate/in-clause-hooks.md#hook-resume) for what a hook with `-r` means after the verb, [ranges](../../grammar/intermediate/ranges.md#ranges) for the same words between two phrases, and [point back in a hooked join](../../grammar/advanced/hooked-joins.md#hooked-joins-point-back) for `r` before the seam. How a row holds a rule is [grammar-tables.md](../../meta/grammar-tables.md#changing)'s.

Effort is `xhigh` because one spelling keeps a reading in one position and gains another in a second, and a mistake in where the first ends could pass every check.

## Problem

An extra-noun hook on `-r` after the verb points back to a landmark already named: `uel` *through* gives `uer` *through there*. Seven of the ten hook vowels do this. The other three have no reading there, so a learner who knows the rule guesses a form the parser refuses:

| Hook | Free `-r`, after the verb | Between two phrases (taught, unchanged) |
|------|---------------------------|------------------------------------------|
| `oel` *toward* | `oer` *toward it*, *there* with a verb of going | `oer` one member, A through B |
| `ual` *out of* | `uar` *out of it*, *out of there* | `uar` one member outside A to B |
| `uol` *against* | `uor` *against it* | `uor` one member strictly between A and B |

- `node scripts/parse.mjs 'zazozon vowurol oel blohahal. zalazun vowurol oer.'` → `ERROR vowurol oer: stacked range hook -r (oer / uar / uor) needs same-role words on both sides`. Today the landmark has to be said again: `zalazun vowurol oel blohahar.`
- `zoerxual vezuvel.` after a landmark → `hookedJoinPointBack`, since [hooked joins](../../grammar/advanced/hooked-joins.md#hooked-joins-point-back) takes `r` only on the hooks that point back on their own.

The spellings after the verb are open: `stackedHookResume` (`src/grammar/hooks/in-clause.ts`) notes only that they *have no point-back reading*, and `design-decisions.md` holds no decision against one. The two readings don't meet: `uer` and `aor` are range words between two phrases and point-back words elsewhere already, and position tells them apart.

## Goals

- Every extra-noun hook points back on `-r`, by the one rule of [point back](../../grammar/intermediate/in-clause-hooks.md#hook-resume), with no list of exceptions to learn.
- Every sentence read today keeps its reading.

## Design

- **The three behave as `uer` does**, in every position: after the verb, after the predicate of a sentence with no verb, and before the verb with no phrase to pair with on the right (`zazozon uer vezuvel.`). They look first for the latest landmark a hook with their own vowels named, then for the latest landmark of any hook, and with none mean the place you both know.
- **The range reading stays first between two phrases with the same role letter** (`zazozon oer zalazun vezuvel.`).
- **Hooked joins follow.** The three take `r` before the seam too (`zoerxual` *everyone headed there*, `zuarxual` *everyone out of there*, `zuorxual` *everyone against it*), since that rule is *the hooks that point back on their own*. The `/h/` hooked join keeps its own list of time point-backs (`ar`, `er`, `ur`), so `hoerxual` stays without a reading, as `huerxual` is today.
- **One owner for each spelling.** `towardThere`, `outOfThere` and `againstThere` have their parts in `src/grammar/forms/range-member-constructions.ts` today. They move to `src/grammar/forms/hook-extra-noun.ts`, and the range set names them with `same`, as it does `throughThere` and `withIt`. `parser.POINT_BACK_HOOKS` then takes them in by its own rule (every member on `-r`).
- **Rows that lose their case.** With the three pointing back, `stackedHookResume` and `hookedJoinPointBack` have no spelling left to refuse; each goes, with its rejection id, once its rejected witnesses are read or refused by another row as those of `uer` are.

**Out of scope:** the three at the front of a sentence, as sentence glue (`oer zazozon vowurol.`), stay open with no reading, as `aer` and `aor` do; and a hook prefix still takes no `r` (`reserved.hookPrefix.resume`).

**Where to start.** `npm run grammar-rows -- --impact stackedHookResume hookedJoinPointBack hookJob.resume`; the impact of `stackedHookResume` alone lists no doc example that breaks. By hand, beside what it lists:

- **Tables by job:** `src/flashcards-letters.ts` (each `-r` hook with its `-l` partner) and `src/parse/morph-gloss-tables.ts` (the glosses).
- **Data:** a `point-back-hook` row for each in `data/closed-words.csv`.
- **Pages:** the stacked point-back table on `in-clause-hooks.md`, the paragraph on `hooked-joins.md` that says `oe`, `ua` and `uo` take no `r`, the empty `-r` cells of `cheat-sheets/joins-hooks.md`, and *there* in the recipe track (`english.md`).
- **Decisions:** *Point-back by the hook's own -r* in `design-decisions.md`, which lists the seven hooks.

## Definition of Done

- `oer`, `uar` and `uor` after the verb, and in the other positions `uer` takes, parse and read as point-backs to the landmark in play, and `node scripts/parse.mjs 'zazozon vowurol oel blohahal. zalazun vowurol oer.'` glosses `oer` as `toward.there`.
- Tests show for each of the three: the landmark a hook with its own vowels named is chosen over a later one, the latest landmark is chosen when there is none, and a goodbye takes the landmark out of play.
- Between two phrases with the same role letter each of the three keeps its range reading, with a test that sets the two readings side by side.
- `zoerxual`, `zuarxual` and `zuorxual` read as point-backs where a landmark is in play and are refused where none is, as `zuerxual` is, and `hoerxual`, `huarxual` and `huorxual` have no reading.
- `stackedHookResume` and `hookedJoinPointBack` are gone, and each spelling they refused is now read, or is refused by the row that refuses the same sentence with `uer`.
- The three at the front of a sentence are still refused, and `unassigned-reserved.md` lists them as open and no longer lists the spellings that gained a reading.
- [Point back](../../grammar/intermediate/in-clause-hooks.md#hook-resume) teaches the three in its table, with a worked example for `oer`, and says that every hook points back; [hooked joins](../../grammar/advanced/hooked-joins.md#hooked-joins-point-back) no longer sets `oe`, `ua` and `uo` apart; [ranges](../../grammar/intermediate/ranges.md#ranges) still tells the two readings apart by position.
- The cheat sheets, the flashcards, the closed words and the recipe track hold the three wherever they hold `uer`.
- *Point-back by the hook's own -r* in `design-decisions.md` states the rule for every hook rather than a list of seven.
- `npm run engine-diff -- --diff` changes only texts that hold one of the three spellings, and no text that was read before reads differently.
- `npm run round-trip -- --check` and `npm run build` pass.
- `npm run verify -- --since origin/main` passes.
