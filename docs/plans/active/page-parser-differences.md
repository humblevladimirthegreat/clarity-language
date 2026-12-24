# Page and parser differences: handoff

**Status:** IN PROGRESS (2026-12-24), phase 4 done: C1, C2, C3, C4 and C6 finished; C5 and C7 are left.
**Landable cut:** C6: D1a and D1c hold through it, and D4 held at its end; D1b has only `zeyen gradol` settled.

Every form of the story's tables was run again on 2026-12-24 at `70ec18ebf`, and each gave the result the story states.

## Work map

- D1: every line of `#refused`, `#accepted` and `#pages` settled, or in `docs/backlog/ideas/page-parser-rulings.md`. Open: D1b is left.
  - D1a: the lines of `#refused`: C1, C2, C3 and C4, all done.
  - D1b: the lines of `#accepted`: `zeyen gradol` done in C4, the rest C5.
  - D1c: the lines of `#pages`: C1, C4 and C6, all done.
- D2: the ignored letters refused with advice, and listed as open: C7. Open.
- D3: `docs/meta/design-decisions.md` entries for the refusals with a reason: C4 wrote D-104; C5 writes its own from D-105. Open.
- D4: `npm run engine-diff -- --diff` changes only texts of the tables or of the search: every cluster, checked at each phase's end. Open.
- D5: no doc example breaks: every cluster. Open.
- D6: `npm run round-trip -- --check` and `npm run build`: the last cluster. Open.
- D7: `npm run verify -- --since origin/main`: the last cluster. Open.

- C1 (D1a, D1c): landable. Claims with no verb. Done in phase 1.
- C2 (D1a): landable. Short replies, pointers, tags and topics. Done in phase 2.
- C3 (D1a): landable. Lists and hooks between phrases. Done in phase 3.
- C4 (D1a, D1b, D1c, D3): landable. Reach and number on pronouns. Done in phase 4.
- C5 (D1b, D3): landable. The other forms accepted against a page.
- C6 (D1c): landable. Page and row wording, no engine change. Done in phase 4.
- C7 (D2, D3): landable. Endings whose letters the parser drops.

## Done items that hold

None whole. D1a and D1c hold (phases 1 to 4). D4 held at the end of phase 4: `engine-diff -- --diff` showed added texts only.

What C4 and C6 settled, each with its witnesses on the row:

- `zuwethun` and `zwuzuwen` stay refused, and `zeyethun` and `zwuzeyen` are refused with them (`labelReachStem`, `roleCompoundStem`). `zwuzuwer` and `zuwethur` stay accepted: they resume `zwuzuwel` and `zuwethul`, which the pages teach.
- `zeyen gradol vowurol` is refused (`genericNumber`, D-104). A kin number (`zeyen growubal`) and a number that is the claim (`zeyen grodol.`) stay.
- A role pointer *always uses `u`* is cut from `pronouns.md`.
- A command with no `/z/` word is for the listener, and a `/z/` word names who is to act (`yol vowurol zazozon.`): `speech-moves.md`, row `force.rankMore`.
- `xugohul` blocks the claim just made, or the one just denied; the note of `reserved.joinNameInstance` says a named join names the whole list.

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

## Clusters left

1. C5 (D1, D3, D4, D5), the other accepted forms. Files: `src/parse/sentence-build.ts` (`buildBodyClause`), `src/parse/types.ts` (`BodyClause`), `src/parse/enforce.ts`, `src/parse/parse-core.ts`, `src/forms/number-body.ts`, `src/grammar/dependents/linkers.ts`, `src/grammar/clause/core.ts`, `src/grammar/clause/modifiers.ts`, `src/grammar/knowing/core.ts`, `src/grammar/numbers/roles.ts`, `src/grammar/spans/core.ts`, `docs/grammar/beginner/clause.md`, `docs/grammar/beginner/spans.md`, `docs/grammar/intermediate/resume-sense.md`, `docs/grammar/intermediate/number-roles.md`, `docs/meta/design-decisions.md` and `docs/backlog/ideas/page-parser-rulings.md`. Nothing of it is edited yet; the **Facts** give each line's edit.
2. C7 (D2, D3, D4, D5, D6, D7), dropped letters. Files: the ending rows of `src/grammar/endings.ts`, `src/parse/enforce-word.ts`, `docs/meta/unassigned-reserved.md`. First the search: each ending of the inventory on one word of each kind, a word that glosses the same as the word without the letter.

## Open files

- `src/grammar/endings.ts`: C6 changed the note of `reserved.joinNameInstance`; C7 adds its rows.
- `src/parse/enforce-structure.ts`: C4 added `enforceGenericNumber`; C5 needs nothing in it unless the user rules on the tie.
- `src/grammar/joins/universals.ts`, `src/grammar/joins/clauses.ts`, `docs/grammar/beginner/joins.md`, `docs/grammar/intermediate/universals-domains.md` and `docs/grammar/intermediate/topic.md`: nothing of the story is left in them.

## Facts

C5, line by line. Each form was probed on 2026-12-24, and nothing is edited:

- `xahom xen`: `buildBodyClause` (`src/parse/sentence-build.ts`) takes `Linker ?? crossJoin`, so a clause join after a linker or a topic word is left out of the tree and no rule sees it. Keep it in a new field of `BodyClause`, and in `enforceResult` (`src/parse/enforce.ts`) run on it the two checks `body.linker` gets: `enforceAt("sentenceStart", …)`, which raises `choiceJoinOpens` (D-90), and `enforceWordRow("clauseJoinSeries", …)`. `xahom xan`, `xahom xun` and `xahom xam` stay accepted. The reject witness goes on `choiceJoinOpens` (`src/grammar/dependents/linkers.ts`). `sentence-linkers.md` needs no edit, since it says an `e` join can't start a sentence.
- `zalazun hadurom blazozon varal.` and `zodozel gonumul blazozon vowurol.`: accept witnesses on `word.bl` (`src/grammar/clause/core.ts`), with a sentence after the paragraph of `clause.md#role-letters` that starts *A word hosts a `bl-` word when it names a relation*: nothing in a root's spelling says whether it names a relation, so the form is a sentence, but it ties Azozon to the haste and leaves out who was paid. Its summary text is `hosting-rule-word` in the same row file. Item 2 under *Pick one* on `clause.md` stays as it is.
- `hewer blodozel`: refuse it as `hostedJob` (D-103), which already refuses `thoher blerulal`. The jobs of a plain `/h/` word are the `hosted` list of `sentence.hUnitRule.H` (`src/grammar/clause/modifiers.ts`), where the first `when` that matches wins: put `{ when: { roles: ["adverb"], endings: ["resume"], roots: ["ewe"] }, jobs: [] }` before the `adverb` entry, with the witness and a cite on `hostedJob` (`src/grammar/knowing/core.ts`). The teaching sentence belongs beside the `/h/` row of the first table of `resume-sense.md`: `hewer` already holds the noun of `hewem blazozon`. `haner blazozon`, `haber blerulal`, `gulayer blazozon` and `gewer blodozel` parse the same way and are in no table, so they stay, with one line in the rulings idea.
- `th+e2`, `th+e3`: a bare exponent is `{ groups: [], digitlessExp: "e2" }`, and `likelihoodOutOfRange` (`src/forms/number-body.ts`) returns false on any `digitlessExp`. Refuse `e` with a figure of 2 or more. `e` (*certain*), `1e`, `0e`, `e1` and `e-2` stay. The row is `number.reserved.stanceLikelihoodRange` (`src/grammar/numbers/roles.ts`), whose slot asks for a digit and gains one for the bare exponent.
- `th(tree)`: `enforceSpanInside` (`src/parse/enforce.ts`) refuses a foreign word in a cite (`citeNotAgeben`) and returns early for an aside. Let an aside run the same test, under a new id whose advice is `th(<tree>)`, which parses. A bare root (`th(odoze)`) passes that test, as in a cite, so its witnesses stay.
- `th(yul)`: the callback that `src/parse/parse-core.ts` hands `enforceAsideTopics` swallows a rejection of the aside's own words. Let it through (`actNoBody` for `yul`), except for a bare root and for an aside closed with `#`, then check that every aside on the pages still parses: fragments such as `th(zemem gelazem)`, `th(gelazem)` and `g(gerulol)` must.
- To the rulings idea, since no page sentence decides them: `thazozon` (the table of `proper-names.md#proper-name--n` has no `/th/` row, and its text says a name goes on any role letter), `zodozel hwuvul.` (`predication.md` doesn't mention say words) and `hwudam` with no `/d/` (`permission-consent.md` gives only the reading *they agreed*).
- The tie, also to the idea: `say-amounts.md` says a tie with a shared scale needs two or more names, while `rank-joins.md#rank-single-standalone` reads a tie of one as *X tied for*, with no scale. `zazozon zoel gamahum.` and `zoel gamahum.` parse. A group (`zodozelx zoel gamahum.`) and a bar (`zazozon hwuvol zoel gohedam.`) must stay whatever the ruling. Recommendation (medium): refuse one singular name or none with a shared scale and no bar.

For C7:

- `thomarn` glosses as *thought*, and `gelazern` as *elephant*: `-rn` also drops the word's overlay and its abstract sense.
- `thomarl`, `thomarm`, `thahurl` and `thagorl` drop the last letter, while `xahorl`, `zodozerl` and `vowurorl` gloss as a pinned resume; `harl` and `harm` are refused (`standInRole`), and `xahomx` too (`pluralOnPos`), but `xahorx` is not. `zuwethurl` and `zuwethurm` gloss as `zuwethur` does.

For both:

- A new row that names a `predicate` needs an entry in `src/interpret/predicate-fns.ts` (its test is `predicate-fns`), and the function exported. New ids come from `npm run grammar-sets -- --write`, and the golden from `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`.
- `src/grammar/claims-solved.test.ts` takes 49 s alone and passes the 60 s limit when probes run beside a scoped verify: rerun it alone before you look for a cause.
- A page example uses only forms taught by that point (`lint:ageben` prints *learning-order*): numbers come after `pronouns.md`.
- A new parser label needs a row: `sentence.<rule>.<label>` (`src/parse/construction-registry.test.ts`), with `idKey` when another row states its class.
- `npm run -s unassigned-rows -- --write` goes with every new reject witness; a claim's quote must be whole sentences, so a new sentence goes in a paragraph of its own.
- Parser heap: putting an island among every list's items cost 128 MB over the doc corpus. Measure a grammar-rule change with `process.memoryUsage()` over the page examples before its scoped verify.
- The next free decision id is D-105.
- After C4 and C6, `engine-diff -- --diff` shows only added texts, built on new page examples. The start record is saved (`verify -- --baseline --harness`).
- The forecast: C5 takes phase 5, and C7 with the landing takes phase 6. The first estimate was 3.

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
