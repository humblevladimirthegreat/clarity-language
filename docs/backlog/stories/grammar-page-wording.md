---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [
    "simplify-speech-spans-fold-manner",
    "simplify-speech-spans-turn-words"
  ],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Reword six grammar-page sentences and labels that read as shorthand or hint at a rule the pages do not have, changing each `src/grammar/` noise quote with the sentence it quotes.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`simplify-page-fixes.md` P1): "`docs/grammar/advanced/join-limits.md` line 247 still says "The first two rows are the joins with no minimum.", which hints that other joins have a minimum, against `joins.md#standalone-phrase`; the sentence is quoted word for word as a noise entry in `src/grammar/joins/universals.ts` 324, so reword the page and that quote together."
- 2026-12-07 (`simplify-page-fixes.md` P1): "`docs/grammar/intermediate/place-name-roots.md` (summary and line 22) gives *Japanese* as `azabanam`, while `proper-names.md` gives `gazabanam`; bring the two pages to one presentation (the role letter shown or not)."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/tone-marks.md` lines 276 (**Compare with:**, quoted as a noise verdict in `src/grammar/speech/tone.ts` line 251) and 377 (a Practice answer) say "`?` only sounds unsure", while the summary and the talking sheet now say `?` only raises the voice; both are about a claim, so they hold, but could match the new wording."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/proper-names.md` line 311 says "through [`gl-`](/left-bound-adjectives)", unglossed shorthand; suggested "as a `gl-` adjective before the given name". The sentence is quoted as a noise entry in `src/grammar/endings.ts`, which must change with it."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/phonotactics.md`'s table of word edges has a row whose Use cell says "stance seam" but covers three seam families, and labels with no gloss ("hook prefix's `-m` zone", "approximate numeric prefix", "hooked join", "point-back", "resume pinned to one sense", "facing person"); `phonology.md#word-edges` says "ordinary word" with no gloss."
- 2026-12-07 (`simplify-page-fixes.md` P2): "`docs/grammar/intermediate/polar-inventory.md` line 40 says "A claim takes `o`, not `a`" without saying why a learner would expect `a` (the near miss is unstated)."

**State at the refill (2026-12-08):** every item still holds. The page lines have moved since the items were written: join-limits line 238 (quoted in `src/grammar/joins/universals.ts` line 325); place-name-roots summary line 16 and line 22 (`azabanam`, `azabanal`), against proper-names line 188 (`gazabanam`, `dazabanal`); tone-marks lines 279 and 380 (quoted in `src/grammar/speech/tone.ts` lines 251 and 255); proper-names line 311 (quoted in `src/grammar/endings.ts` line 347); phonotactics lines 29, 58 and 60 to 62, and phonology `### Word edges` lines 102 to 108; polar-inventory line 40 (not quoted in `src/grammar/`).

**The change.**

1. `docs/grammar/advanced/join-limits.md` line 238 (`#rare-arities-and-edge-readings`): reword "The first two rows are the joins with no minimum." so it no longer suggests other joins have a minimum (every join stands with any count of items, per `joins.md#standalone-phrase`): say instead what sets those two rows apart (a `u`-only join denies; an `-r` join stands for an unnamed member). Change the noise entry's `quote` in `src/grammar/joins/universals.ts` line 325 to the new sentence word for word.
2. `docs/grammar/intermediate/place-name-roots.md` summary (line 16) and line 22: give the endings in the form `proper-names.md#countries-traditions` uses, since that section owns them and line 22 links there: `azabanan` *Japan*, `gazabanam` *Japanese*, `dazabanal` *a Japanese flag*, each with the role letter the example sentences use. The summary's `gavranzam` already shows the letter. Leave proper-names as it is. Check that the new forms parse.
3. `docs/grammar/intermediate/tone-marks.md` line 279 (**Compare with:**) and line 380 (Practice answer): replace "`?` only sounds unsure" with the summary's wording, "`?` only raises the voice", keeping the rest of each sentence; since both are about a claim, keep "in an unsure voice" where the sentence goes on to describe the claim. Change the two noise quotes in `src/grammar/speech/tone.ts` lines 251 and 255 with them. Also bring `docs/grammar/cheat-sheets/talking.md` line 231 (link text *only sounds unsure*) to the same wording, since line 100 of that sheet already says *only raises your voice*.
4. `docs/grammar/intermediate/proper-names.md` line 311: replace "through [`gl-`](/left-bound-adjectives)" with the suggested "as a [`gl-` adjective](/left-bound-adjectives) before the given name", keeping the link, and change the noise quote in `src/grammar/endings.ts` line 347 with it.
5. `docs/grammar/intermediate/phonotactics.md` table of word edges: the line 29 row's Use cell "stance seam" names one of three `th` families (stance vowel after a sake, reach vowel after another root, facing person after a direction root; line 49 lists them); name the row for all three (for example *`th` seam*) and gloss *facing person* (the person a viewpoint lateral faces). Gloss the bare labels in rows 58 and 60 to 62 the way line 29's cell does, each in a short clause or a link to its owning section: *resume pinned to one sense* (`/pronouns`), *hook prefix's `-m` zone* (`/hook-compounds`), *approximate numeric prefix* (`/numeric-derivation`), *hooked join* and *point-back* (`/joins`). Check each target with `npm run -s lint:forward-links -- --from phonotactics.md --to PAGE#ID` before writing it. In `docs/grammar/beginner/phonology.md` `### Word edges` (lines 102 to 108), gloss *ordinary word* at its first use (a content word with no seam, prefix or kept cluster inside it), summary included.
6. `docs/grammar/intermediate/polar-inventory.md` line 40: state the near miss before the rule: a learner who wants *yes* reads the family vowel `a` (*add*) and may double it as `yaal`, which is not a word (`node scripts/parse.mjs --check-lexicon 'yaal.'` gives an error); `yaol` takes `o` for the claim.

Run `npm run -s grammar-rows -- --prose` on each edited grammar page and fix any noise entry it reports as no longer matching.

**Files:** `docs/grammar/advanced/join-limits.md`, `docs/grammar/intermediate/place-name-roots.md`, `docs/grammar/intermediate/tone-marks.md`, `docs/grammar/cheat-sheets/talking.md`, `docs/grammar/intermediate/proper-names.md`, `docs/grammar/intermediate/phonotactics.md`, `docs/grammar/beginner/phonology.md`, `docs/grammar/intermediate/polar-inventory.md`, `src/grammar/joins/universals.ts`, `src/grammar/speech/tone.ts`, `src/grammar/endings.ts`.

**Definition of Done:** `npm run -s grammar-rows -- --prose join-limits.md place-name-roots.md tone-marks.md proper-names.md phonotactics.md phonology.md polar-inventory.md` reports `0 with no verdict` on each page and no stale noise entry; `node scripts/parse.mjs --check-lexicon 'zazozon gazabanam.' 'zazozon dazabanal vayebel.' 'yaal.'` glosses the first two and rejects `yaal`; `grep -rn "only sounds unsure\|joins with no minimum" docs/grammar src/grammar` prints nothing; `npm run -s lint:forward-links` passes; `npm run verify -- --changed` passes; `npm run build` passes.
