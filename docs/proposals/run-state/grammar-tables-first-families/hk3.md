# HK3: in-clause hooks, ranges, abstract landmarks (run state)

Rows in `src/grammar/hooks/in-clause.ts`. Differences between a page and an engine are logged here; none is acted on.

## Differences

### Point back (`er` / `ar` / `ur` / `or`) {in-clause-hooks.md#hook-resume}

1. Page: "A hook with `-r` has no noun on its right". Right after a clause join the job tree skips `resume` (`hook-jobs.ts`, `!afterJoin`), so the hook is an extra noun and the noun is its landmark. Kept in `hookResumeNoun` (accept witness). Known bug (proposal).
   - `node scripts/parse.mjs --check-lexicon 'ur bazozon zalazun vezuvel.' 'zazozon vowurol xam ur bazozon zalazun vezuvel.'`
   - prints `ERROR ur: a resume hook (-r) points back and takes no noun on its right` / `[z-Azozon | v-walk | x-and.open | [from.there | b-Azozon] | z-Alazun | v-sleep]`.

### Ranges (`oel` / `uel` / `ual` / `uol` / `aol`) {ranges.md#ranges}

2. Page: "With `oel`, `uol` and `ual` the two ends are treated alike, so either order names the same members." The reader reads the two orders differently (the row check's `same` pair failed), so the row does not quote the sentence.
   - `npm run grammar-rows -- --check hooks/in-clause.ts` with `same: [["zazozon oel zahelan vowurol.", "zahelan oel zazozon vowurol."]]` on `hookJob.span`
   - printed `hookJob.span [same] ... read differently`.

## Fields

- **Vowel part by set**: `Slot.vowels` lists strings; it cannot name `parser.SPAN_VOWELS` or `parser.STACKED_R_EXEMPT_VOWELS`, and there is no `notVowels`. `hookJob.span` lists the five range vowels; `stackedHookResume` lists the complement of the exempt set among two-vowel hooks (`oe ua uo`); `stackedPointBackBeforeVerb` lists the two-vowel hooks that are not range vowels (`ae`).
- **Right after a phrase** (`stackedPointBackBeforeVerb`): the previous unit is not a hook or a linker; no partner or position field holds it. `beforeVerb` (no verb before, a verb after) is named but has no site.
- **Resume solver rule**: `resumedDetails` (`translate-links.ts`) copies the resumed extra-noun detail with the hook's own vowels and that hook's ending; no `solve` field holds it (`hookJob.resume`).
- **Per-job reading of `ar er or ur`**: their `hook.*` ids are HK1's discourse rows; the resume reading is stated by the class row `hookJob.resume` over `parser.POINT_BACK_HOOKS`, not per form. A `hook.*` row with `reads.classKey` changes the id's table key (`classes.ts` `HOOK_ROWS`), so `hook.aor` / `hook.aer` / `hook.uer` carry no `reads`.
- **Job selection order** (`hookJob`, first match wins): which job wins where two match (`-r` + `/b/` after a join; a hook + `/b/` after a landmark is an extra noun, never a range, ranges.md line 169) has no field.
- **No row kind for an open entry with no rejection**: the hand entry *a range of named landmarks* (`al bX oel bY`) is accepted with another reading; a status row needs a rejection id or `noWord`.
- **Point-back reach** (prose pending on in-clause-hooks.md#hook-resume): a goodbye and a quote bound how far back a hook on `-r` looks; the reader holds it (`read.test.ts`, interpreter.md#discourse-slots) and no row field states a reach rule.
- **Range member order** (prose pending on ranges.md#ranges): that `oel`, `uol` and `ual` read alike in either order needs a `same` pair, which the reader fails today (difference 2).

## Prose verdicts (HK3b)

All three pages judged: in-clause-hooks.md 4 backed, 2 noise, 3 pending; ranges.md 7 backed, 7 noise, 2 pending plus the "either order" sentence (pending, no absolute); abstract-landmarks.md 3 noise. No new difference: the four pending sentences that are not difference 2 match the engines and wait on a field (job selection order, point-back reach).
