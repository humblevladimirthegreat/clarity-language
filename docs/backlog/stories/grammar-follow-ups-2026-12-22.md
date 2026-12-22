---
{
  "epic": "follow-ups.md",
  "after": [
    "forms-job-role-letters-words"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes five follow-ups where a page and the parser disagree: three recipe-track spans, the offset-from-now wording, a stray `#` in a span, and two hook endings the parser still accepts.

Parts, in order: Part 1, Recipe-track and dated-channel wording; Part 2, Parser rejections.

Effort `xhigh`: Part 2 changes what the parser refuses, with its page and `unassigned-reserved.md` entry in the same change.

## Part 1: Recipe-track and dated-channel wording

**Group:** **Kind:** `grammar`. **Tier:** `review` (`docs/grammar/` is on the always-review list). **Cloud:** safe (Markdown and the build). **After:** none; no open story edits `english.md`, `say-people-places.md`, `dated-channel.md`, `measures-and-percent.md` or `stance-bars.md` (`forms-trade-retie-gaps` and `forms-tree-trade-trial` retie tags across pages but rewrite no prose: if one is under way when this story starts, rebase after it).

**Items:**

- 2026-12-20 (`forms-fragment-hand-tags`, phase 2): three recipe-track spans look wrong, tagged as written since that story changes no rendered text: `english.md:207` gives *falls short* (*not as sleepy as*) as reverse rank `ue`, where rank less is `uo` (`comparative-arity.md#full-comparative-arity`); `english.md:306` writes a landmark direction as `th` + `o`, where its own example `gazuhothel` and `viewpoint.md#landmark-facing` have `th` + `e` (the summary at `english.md:292` says the same); `say-people-places.md:430` names the extra `/b/` party of a role compound `o`, where the part consonant is `b` (`roles.md#role-compounds`). Fix each span and its tag together.
- 2026-12-21 (`rulings-time-on-stance-words`, phase 1): `dated-channel.md#counting-from-now` says an offset from now goes *only* on a channel word, PLAN, a stance as-of or a time hinge, while `stance-bars.md` (WANT's bar) and `measures-and-percent.md` (a price after `heham`) keep a time measure in `/b/`; only the section's agent summary names them. A later page that keeps one could say it is the other job of that `/b/`, so the intermediate *only* does not read as broken.
- 2026-12-21 (`rulings-placement-and-cites`, phase 1): `say-people-places.md#literal-content` says "`#` is an editorial closer only when it sits immediately before `]` / `)` / `>` / `|`", but a `#` elsewhere among a span's words is now refused (`closeMarkStray`); the recipe could say so.

**State at the refill:**

- Item 14 holds at all three spans. `docs/grammar/english.md:207` gives *falls short* as reverse rank **`ue`{data-form=none}**, while `comparative-arity.md` (summary at line 43, table at lines 64 to 66) teaches reverse rank / rank less as `uo`{data-form=parser.RANK_SERIES.rankLess}. `english.md:306` writes the landmark direction as `th`{data-form=form.wordMark.reachSeam} + `o`{data-form=form.forceVowel.rankMore}, while its own example `gazuhothel blohahal` and `viewpoint.md:292` and `:299` have `th`{data-form=form.roleLetter.stance} + `e`{data-form=form.forceVowel.orExactlyOne}; the place summary at `english.md:292` says the same as line 306. `docs/grammar/say-people-places.md:430` (the **Needs:** line of the giving recipe) names the extra `/b/` party `o`{data-form=none} with a link to `/roles#role-compounds`, where `roles.md:231` teaches it as part consonant `b`{data-form=form.roleLetter.extraNoun} under its own heading `{#the-extra-b-party-b}`.
- Item 35 holds: `dated-channel.md:228` (*Compare with:*) says "An offset from now goes only on a channel word, PLAN, a stance as-of, or a time hinge"; `measures-and-percent.md:100` (a price after `heham` in a `bl-` word) and `stance-bars.md:125` onward (WANT's bar) keep a time or amount measure in `/b/` with no word that it is not an offset from now. Only the agent summary of `#counting-from-now` (line 35) names them.
- Item 37 holds: `say-people-places.md:1301` says "Inside a span, `#` is an editorial closer only when it sits immediately before `]` / `)` / `>` / `|`", and `src/parse/enforce.ts:148` throws `closeMarkStray` for a `#` or `|` elsewhere among a span's words; the page does not say a stray one is refused.

**The change.**

1. `docs/grammar/english.md:207`: write the *falls short* job as reverse rank **`uo`** and retag the span (`npm run forms -- --tag-fragments --write`, or its `--apply FILE` with the candidate `parser.RANK_SERIES.rankLess`), never a tag by hand.
2. `docs/grammar/english.md:306`: write the direction as `th` + `e` (+ `/b/` landmark), matching its example and `viewpoint.md:299`, and retag both letters the same way (`form.roleLetter.stance`, `form.forceVowel.orExactlyOne`); then fix the agent summary at `english.md:292` to the same `th` + `e`.
3. `docs/grammar/say-people-places.md:430`: name the party `b` and link `/roles#the-extra-b-party-b` (the section that teaches it; check its id with `npm run page-refs -- roles.md --id the-extra-b-party-b`), retagged as `form.roleLetter.extraNoun`.
4. `docs/grammar/intermediate/measures-and-percent.md:100` and `docs/grammar/advanced/stance-bars.md` (the WANT bar paragraph at line 125): add one clause each saying this `/b/` is the exchange's (the bar's) own `/b/`, not an offset from now, linking `/dated-channel#counting-from-now`. Leave the intermediate *only* at `dated-channel.md:228` as it is: the later pages say how theirs differs, so the earlier rule stays short. Read each page's read-by block first ([read-by blocks](../../meta/grammar-docs.md#read-by-blocks)).
5. `docs/grammar/say-people-places.md:1301`: add that a `#` or `|` anywhere else among a span's words is not a sentence.
6. Run `npm run grammar-rows -- --render` on the edited pages and settle any stamp it names (`--confirm PAGE#ID` once the prose is right), then `npm run build`.

**Files:** `docs/grammar/english.md`, `docs/grammar/say-people-places.md`, `docs/grammar/intermediate/measures-and-percent.md`, `docs/grammar/advanced/stance-bars.md`

## Part 2: Parser rejections

**Group:** Kind `other`, tier `review` (a change to output: parser rejections), cloud `true`, after `forms-job-role-letters-words` (it edits `src/parse/resolve.ts`).

**Items:**

- 2026-12-20 (`rulings-replies-ability-restrictors`, phase 1): a short reply whose own hook word is malformed after a hooked `bl-` blank (`yel el blar zahelan vowurol. uer blohahal.`, `yel zazozon vowurol ul blar. ur blarl zalazun vezuvel.`) is now refused under `replyHookMismatch` before `hookResumeNoun` / `hookStandIn` (43 such cases in the engine diff), since `fillAnswers` (`src/parse/resolve.ts`) runs first; the reply's own fault would tell a learner more. Let the hook word's own rejection win.
- 2026-12-20 (`rulings-replies-ability-restrictors`, phase 1): `zazozon hodaxarn.` parses and glosses `h-ABIL-able`, so `-rn` (and likely `-rl`, `-rm`) on the hostless `oda` is unmarked, as `-n` was before `odaEnding` (`src/grammar/intention/ability.ts`).

**State at the refill:**

- Item 21: `node scripts/parse.mjs --rejections` gives `ERROR [replyHookMismatch]` for both texts. The throw is in `fillAnswers` (`src/parse/resolve.ts:1141`), at line 1195, in the resolve stage, which runs before the rows that would refuse the reply's hook word itself: `hookResumeNoun` (`UNIT_LIST_HOOK_ROWS`, `src/parse/enforce-rows.ts:694`) and `hookStandIn` (`src/parse/enforce-structure.ts:581`).
- Item 22: `zazozon hodaxarn.`, `zazozon hodaxarl.` and `zazozon hodaxarm.` parse and gloss `z-Azozon | h-ABIL-able`; `zazozon hodaxan.` is refused under `odaEnding`. The row `odaEnding` (`src/grammar/intention/ability.ts:238`) refuses only `slots: [{ endings: ["named"] }]` (`slotsList: "rejected"`), run by `enforceWord` at `src/parse/enforce-word.ts:485`. `parse.mjs --json` gives `hodaxarn` the ending `standInNamed`; the endings that are no `-l`, `-m` or `-r` are `nameInstance` (`ln`), `standInLocked` (`rl`), `standInOpen` (`rm`), `standInNamed` (`rn`) and `standInBack` (`rth`) (`src/grammar/forms/word-ending-constructions.ts:10` to 15). The page sentence the row cites: *Its ending is `-l`, `-m` or `-r`* (`can-and-cant.md#ability-fallback`).

**The change.**

1. (Item 21) Let the reply's own fault win: in `fillAnswers`, keep the mismatch for a short reply as a pending rejection instead of throwing at line 1195, and throw it only once the structure checks of that reply's sentence have passed (find where the resolve stage hands on to `enforce-structure.ts` with `grep -n "fillAnswers(" src/parse/*.ts`). A hook word that fails `hookResumeNoun` or `hookStandIn` then throws that row's rejection first. Add both item texts to a parser test, each expecting its hook row's id.
2. (Item 22) Add `nameInstance`, `standInLocked`, `standInOpen`, `standInNamed` and `standInBack` to the endings of the row `odaEnding`'s rejected slot (line 241), keeping its message, and add `zazozon hodaxarn.`, `zazozon hodaxarl.` and `zazozon hodaxarm.` to its `reject` list. Check that the complement row `reserved.odaEnding` (line 312) still covers what is left.
3. (Item 22) A newly rejected spelling lands with its record (the parser-with-grammar rule): add the five endings on `oda` to the `odaEnding` entry of `docs/meta/unassigned-reserved.md`, and have `can-and-cant.md#ability-fallback`, which already says *Its ending is `-l`, `-m` or `-r`*, name a stand-in ending as refused only if its sentence would otherwise read as allowing it (a page edit makes the story touch `docs/grammar/`).

**Files:** `src/parse/resolve.ts` (and the stage file step 1 finds), a parser test file, `src/grammar/intention/ability.ts`, `docs/meta/unassigned-reserved.md`, perhaps `docs/grammar/beginner/can-and-cant.md`.

## Definition of Done

- Part 1: `grep -n 'reverse rank' docs/grammar/english.md` shows `uo`, and `grep -c 'data-form=none' docs/grammar/english.md` is lower than before
- Part 1: `npm run build`
- Part 2: `node scripts/parse.mjs --rejections 'zazozon hodaxarn.' 'zazozon hodaxarl.' 'zazozon hodaxarm.' 'yel el blar zahelan vowurol. uer blohahal.' 'yel zazozon vowurol ul blar. ur blarl zalazun vezuvel.'` (the first three refused under `odaEnding`, the last two under the hook word's own row)
- Part 2: `npm run engine-diff -- --diff` (the 43 cases item 21 names move to the hook rows; no other change)
- `npm run verify -- --changed`
