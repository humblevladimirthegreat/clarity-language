# Page and parser differences: handoff

**Status:** IN PROGRESS (2026-12-24), phase 5 done: C1 to C6 finished; C7 is left, with the landing.
**Landable cut:** C5: D1 (D1a, D1b, D1c) holds through it, D4 and D5 held at its end, and D3 holds for every form refused so far.

Every form of the story's tables was run again on 2026-12-24 at `70ec18ebf`, and each gave the result the story states.

## Work map

- D1: every line of `#refused`, `#accepted` and `#pages` settled, or in `docs/backlog/ideas/page-parser-rulings.md`. Holds.
  - D1a: the lines of `#refused`: C1, C2, C3 and C4, all done.
  - D1b: the lines of `#accepted`: C4 (`zeyen gradol`) and C5, all done.
  - D1c: the lines of `#pages`: C1, C4 and C6, all done.
- D2: the ignored letters refused with advice, and listed as open: C7. Open.
- D3: `docs/meta/design-decisions.md` entries for the refusals with a reason: C4 wrote D-104, and C5 widened D-103 (`hewer blodozel`) and `#cite-wording` (`th(tree)`). C7 needs none, since its forms are open. Holds.
- D4: `npm run engine-diff -- --diff` changes only texts of the tables or of the search: every cluster, checked at each phase's end. Open.
- D5: no doc example breaks: every cluster. Open.
- D6: `npm run round-trip -- --check` and `npm run build`: the last cluster. Open.
- D7: `npm run verify -- --since origin/main`: the last cluster. Open.

- C1 (D1a, D1c): landable. Claims with no verb. Done in phase 1.
- C2 (D1a): landable. Short replies, pointers, tags and topics. Done in phase 2.
- C3 (D1a): landable. Lists and hooks between phrases. Done in phase 3.
- C4 (D1a, D1b, D1c, D3): landable. Reach and number on pronouns. Done in phase 4.
- C5 (D1b, D3): landable. The other forms accepted against a page. Done in phase 5.
- C6 (D1c): landable. Page and row wording, no engine change. Done in phase 4.
- C7 (D2, D3): landable. Endings whose letters the parser drops.

## Done items that hold

- D1 (D1a, D1b, D1c): phases 1 to 5; every line has its witness on its row, or its number in the rulings idea.
- D3: phase 5, by the entries D-103, D-104 and `#cite-wording`.

D4 and D5 held at the end of phase 5 (`engine-diff -- --diff` showed added texts only, and the full `verify` passed), and C7 can break both, so they are checked again at its end.

## Closed files

- `src/parse/verbless.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/more-turn-words.md`
- `src/parse/resolve.ts`
- `src/parse/resolve-pointers.ts`
- `src/parse/linkers.ts`
- `src/parse/grammar/clause-rules.ts`
- `src/interpret/reply-clause.ts`
- `src/grammar/fill-ask.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/topic.ts`
- `src/grammar/dependents/stand-ins.ts`
- `docs/grammar/beginner/dependents.md`
- `src/parse/hook-jobs.ts`
- `src/parse/grammar/np-rules.ts`
- `src/parse/grammar/unit-rules.ts`
- `src/parse/construction-trace.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/joins/lists.ts`
- `docs/grammar/beginner/hooks.md`
- `docs/grammar/intermediate/scope-islands.md`
- `src/grammar/predication/reach.ts`
- `src/grammar/roles/core.ts`
- `src/grammar/pronouns/resume.ts`
- `src/grammar/speech/turns.ts`
- `src/interpret/predicate-fns.ts` (a row's new `predicate` still gets its entry here)
- `docs/grammar/beginner/pronouns.md`
- `docs/grammar/beginner/label-seams.md`
- `docs/grammar/beginner/roles.md`
- `docs/grammar/beginner/speech-moves.md`
- `docs/grammar/beginner/fill-ask-jobs.md`
- `docs/grammar/intermediate/sentence-linkers.md`
- `docs/grammar/intermediate/proper-names.md`
- `src/parse/sentence-build.ts`
- `src/parse/types.ts`
- `src/parse/parse-core.ts`
- `src/parse/enforce-rows.ts`
- `src/forms/number-body.ts`
- `src/grammar/dependents/linkers.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/knowing/core.ts`
- `src/grammar/numbers/roles.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/spans/core.ts`
- `src/grammar/spans/words.ts`
- `docs/grammar/beginner/clause.md`
- `docs/grammar/beginner/spans.md`
- `docs/grammar/intermediate/resume-sense.md`
- `docs/grammar/intermediate/number-roles.md`
- `docs/meta/design-decisions.md`
- `docs/backlog/ideas/page-parser-rulings.md`

## Clusters left

1. C7 (D2, D4, D5, D6, D7), dropped letters, then the landing. Files: `src/grammar/endings.ts` (new reservation rows beside `reserved.joinNameInstance`), `src/parse/enforce-word.ts` (`enforceWord`, line 362 on), `src/grammar/render-reserved.ts` (a `PLACEMENT` key when a row's section has none), `docs/meta/unassigned-reserved.md` (written by `npm run -s unassigned-rows -- --write`), and the page sections the rows cite. The search is done (**Facts**), and nothing is edited. The landing takes the style tail of the grammar prose of phases 1 to 5 when `land-story` asks for one, then `round-trip -- --check`, `npm run build` and `verify -- --since origin/main`.

## Open files

- `src/grammar/endings.ts`: C6 changed the note of `reserved.joinNameInstance`; C7 adds its rows after it.
- `src/parse/enforce.ts`: C5 wrote `enforceAsides` and the check on `joinAfterLinker`; C7 needs nothing in it.

## Facts

The search for dropped letters (`tmp/scratch/endings-search.ts`, untracked: `npx --no-install tsx tmp/scratch/endings-search.ts 2`, about 2 minutes) puts every ending, with and without `-x`, on two words of each kind the page examples hold, keeps the words the parser accepts, and groups those with one gloss. What it found:

- **`-rn` is read as `-l`** on every content word, plain or an overlay (`zodozern`; `thenarn`, `haharn` and `hewern`, which also lose the overlay's sense: *ledger*, *country*, *mirror*), on a holder (`theyomalazurn`), on a number (`zrowubarn`) and on every `x` family. The only word that uses it is the named stand-in: a join series on `/z/`, `/d/`, `/b/` or `/v/` (the row `word.reading.standInNamed`, `src/grammar/dependents/stand-in-vowels.ts`); the other stand-ins have their own rejections there.
- **`-rl` and `-rm` are read as `-r`** on an overlay word (`thomarl`, `thagorl`, `thahurl`, `thuborm`, `haverl`, `howarl`) and on a holder, and **as `-l`** on a number (`blrarl`), an ability word (`vozuyexarl`), a greeting (`alazuxerl`), a hook-prefix word (`guoxuvuvurl`), a lateral (`hewuhothazozorl`), a role compound (`gwuzadamurl`) and a reach-seam word (`gonumuthurl`, `zuwethurl`).
- **`-rl` and `-rm` are used** by a stand-in, and by a resume of a content word or a compound: `resume-sense.md#resume-sense` says *only a content word or a compound takes `-rl` / `-rm`*, and the row `resumeSenseName` already refuses them after a name. A name with no earlier word (`azozorl`) stays. A compound (`dodozexohaharl`) glosses the same with every ending, since the gloss shows no arrow on a compound (a follow-up of the user's), so it must stay accepted.
- **A number with a mark ignores an ending letter** (`g@#2e-1l`, `…m`, `…r` and the rest), since `word.peggy` takes the mark's ending first. A number with no mark reads `-l` as no letter (`bl_#22,7l`): that is its ending, not a dropped one.
- **`-x`** is dropped only on a linker's resume (`xahorx`): `enforceWord` counts any `/x/` content word but a published linker as a topic word, and `xahor` is a resume, so nothing shows it is a linker until it is bound (`linkerReturns`, `src/parse/resolve.ts`; `ResolveInfo`).
- **Not this story's:** kinds whose gloss is the same for two single letters (ability `-l` / `-m`, role compound `-l` / `-n`, reach seam `-l` / `-r`, a numeric prefix `-l` / `-r`, a lateral with an anchor root): no letter is added there, and the gloss leaves the ending out.
- So the rules are three, not one per kind: `-rn` off a named stand-in; `-rl` / `-rm` off a stand-in, a content word with no overlay, and a compound; and an ending letter after a number's mark. `xahorx` is a fourth, which needs the binding. `harl`, `harm` (`standInRole`) and `xahomx` (`pluralOnPos`) are refused already.
- D2 wants the advice to name the word without the letter, and a row's `advice` is one fixed text, so the word goes in the rejection's detail, built where the row is enforced: `ConstructionError(rejection, detail, anchor)`.
- `morphGlossLine` runs no grammar rows, so a probe parses the text first.

For every row:

- A new row that names a `predicate` needs an entry in `src/interpret/predicate-fns.ts` (its test is `predicate-fns`), and the function exported. New ids come from `npm run grammar-sets -- --write`, and the golden from `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`.
- `npm run -s unassigned-rows -- --write` goes with every new reject witness and stops with no write when a row has no `PLACEMENT`; then `grammar-rows -- --render --write` and `page-readers -- --write`. A claim's quote must be whole sentences, so a new sentence goes in a paragraph of its own.
- A slot has `endings`, `notEndings`, `family`, `reading`, `overlayKind`, `set` and `notSet`; `slotsList: "rejected"` renders the refused words.
- `src/grammar/claims-solved.test.ts` takes 49 s alone and passes the 60 s limit when probes run beside a scoped verify: rerun it alone before you look for a cause.
- A page example uses only forms taught by that point (`lint:ageben` prints *learning-order*).
- The next free decision id is D-106. `replyHookMismatch` was a second D-103 and is now D-105.
- C5's engine changes: `BodyClause.joinAfterLinker`; `enforceAsides` (once `enforceAsideTopics`) refuses an aside whose words are refused alone, except a bare root (`th(odoze)`), a foreign word on its own (`th(<tree>)`) and wording closed with `#`; `asideNotAgeben` is new; `HostedWhen` takes an `anchor`.
- After C5, `engine-diff -- --diff` shows only added texts, built on new page examples. The start record is saved (`verify -- --baseline --harness`).
- The forecast: C7 with the landing takes phase 6. The first estimate was 3, and `resize-candidates` says the story did not run far from it.

## Decisions settled

All autonomous (*pages and tools in line*, or *following the grammar*), by `grammar-tables.md#settling`, and each open to change when its cluster reads the code:

- Settled in C1: `havem hodaxol` and its neighbours are allowed: `can-and-cant.md#ability-fallback` says `/h/` says the same as `/v/`.
- Settled in C1 (the first two) and C2: `yohumal ol blazozon.` and two joined verbless claims, `xezem wamezem.`, `hewem bladozal.`, `zar … zwuzer`, `zur zwal … zwar` and the topic `xewuhothazozon` are allowed: a page's own rule covers each, and only the engine leaves it out.
- Settled in C3: a hook takes the whole phrase before it, on any role, and a range hook does too (`zodozel gelazem oel zogozel vowurol.`): `hooks.md#closed-open` calls A *the phrase right before the hook*. A list takes an island after two nouns or more: `scope-islands.md#scope-islands` says a join outside looks back past the island.
- Settled in C1: `zazozon ewem zahelan guzemel.` stays refused: a `/ɡ/` word describes the noun right before it, so the clause has no claim.
- Settled in C2: `thahum blarl.` followed by a lone `/h/` or `/th/` word is refused with the period as it is without one, for every stand-in (`darl` too). `yal thevemem.` after it is a turn of its own.
- `hadurom blazozon` and `gonumul blazozon` stay accepted (settling rule 2): plain roots such as `garolem` host a `bl-` word on the pages, and no word class tells the roots apart.
- Settled in C4: `zuwethun` and `zwuzuwen` stay refused, and `zeyethun` and `zwuzeyen` are refused with them, since the generic pronoun is no label and no event either. Phase 1 meant to refuse `zwuzuwer`; it stays, as the resume of `zwuzuwel`.
- Settled in C4: `zeyen gradol` is refused (D-104): `pronouns.md#generic-pronoun` says it takes no number.
- Settled in C6: a command may name its doer, as `firm-soft.md` and `stand-in-vowels.md` already do; with none it is for the listener.
- Settled in C5: an `e` join after a linker is refused as one that opens the sentence, and `xar` there too (`clauseJoinSeries`), since both rules speak of a join to the sentence before.
- Settled in C5: a likelihood with a size for its figure is refused from `e2` up. `e1` is ten and stays, and so do the special values.
- Settled in C5: an aside is refused for whatever its words are refused for alone, not only for `yul`, since `spans.md#asides-th` calls its inside ordinary Ageben. `th(<tree>)` stays, as `spans.md#loans` writes a foreign word on its own with no letter.
- Settled in C5: `hewer blodozel` is refused by the jobs of `hostedJob` (D-103). The other resumed relation words, `thazozon`, `zodozel hwuvul.`, `hwudam` with no `/d/` and the tie of one are lines 2 to 6 of the rulings idea.
