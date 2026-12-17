# Handoff: rulings-compounds-pronouns

**Status:** IN PROGRESS, 2026-12-17, after phase 4 (C3 done: items 10, 12, 13; item 1 and C6 left).

Story `rulings-compounds-pronouns.md`, epic `grammar-rulings.md#compounds-pronouns`, decision 10 of `grammar-rulings.md#open-decisions`. Each phase's start baseline runs with `--harness`, so the `engine-diff` start record is of the branch's fork from `main`.

## Work map

Items are the epic section's numbers; `D` ids follow the story's Definition of Done bullets.

| Id | Item | Cluster | State |
|----|------|---------|-------|
| D1 | every repro ran first; items already settled recorded | preflight | holds (see *Facts*, the repro output) |
| D2 | item 1 (Text): `word.family.x` homed on `compounds.md#two-roots-one-word` | C5 | open: see decision 6 |
| D3 | item 2 (rule 4): `conversation-length.md#conversation-length` a further cite of the `abilitySlot` row | C5 | holds |
| D4 | item 3 (Page): `compounds.bidInClause` cited and no longer `open` | C5 | holds |
| D5 | item 4 (Text): the row's reject witness is `zalazun dazozoxon vayebel.` | C5 | holds |
| D6 | item 7 (rule 1): `zazozorl`, `zazozorm` reject witnesses | C4 | holds |
| D7 | item 8 (rule 2): `zodozel zwan vowurol.` an accept witness, the page says why it is odd | C4 | holds |
| D8 | item 9 (rule 6): `word.plural.x`, `word.plural.th` rows with keys | C2 | holds |
| D9 | item 10 (rule 6): `zogozelx` reads as the indefinite group | C3 | holds |
| D10 | item 11 (Text): `shared:collective` anchored on `collectives.md#adjectives-g` first | C2 | holds |
| D11 | item 12 (rule 6): a collective act's unnamed co-agents in its reading | C3 | holds |
| D12 | item 13 (rule 6): `yawanx. zawanx vehohel.` reads as the page teaches | C3 | holds |
| D13 | item 14 (Page): the table of `#where-x-sits` lists the holder and the topic word | C2 | holds |
| D14 | decision 10: a share binds the part, never the person | C1 | holds |
| D15 | `grammar-rows --check` on the three row paths, `unassigned-rows --write` no diff | each cluster, C6 | open (0 findings and no diff after C3) |
| D16 | each changed section's stamp confirmed | each cluster, C6 | open (confirmed so far: see *Facts*) |
| D17 | `find.mjs --from REV` lists no broken doc example | C4, C6 | open (0 after C4; C3 rejected no form; C6 runs it once more) |
| D18 | `engine-diff --diff` shows only the items' changes | each cluster, C6 | open (after C3: 85 differences, all `read: output changed`; see *Facts*) |
| D19 | the phase report names each item's rule; item 5 confirmed unchanged | C6 | open (item 5 confirmed at preflight) |
| D20 | `npm run verify -- --changed` passes | C6 | open |
| D21 | `npm run build` is clean | C6 | open |

## Done items that hold

- D1: phase 1 preflight ran every repro in one `parse.mjs`, one `reading.mjs` and one `rejection-of` call; every item still showed its difference, and none was found already settled. Item 5 matches `interpreter.md` and changes nothing.
- D3, D4, D5: phase 1, commit *C5: the bid in a clause body settled on its rows*; `grammar-rows --check` on `src/grammar/compounds.ts` and `src/grammar/intention/ability.ts` gave 0 findings.
- D14: phase 2, commit *C1: decide the share's part term (agent, high)*; `src/interpret/read.test.ts`, `src/interpret/match.test.ts` and `src/interpret/translate.test.ts` each hold a `pronouns.md#share` test.
- D8, D10, D13: phase 3, commit *C2: rows for -x on a topic word and a holder; shared:collective sits on #adjectives-g*; `grammar-rows --check src/grammar/plurality.ts` gave 0 findings, `npm run -s class-row -- shared:collective` prints the anchor `collectives.md#adjectives-g`, and `src/parse/construction-sets.test.ts` holds both new ids to the registry.
- D6, D7: phase 3, commit *C4: a pin never resumes a name; a pseudonym on a thing is odd, not ruled out*; `grammar-rows --check src/grammar/pronouns/resume.ts src/grammar/pronouns/tags.ts` gave 0 findings, `src/parse/resolve.test.ts` and `src/parse/enforce-bind-rows.test.ts` hold the pinned-name tests, and `node scripts/find.mjs --from` the C2 commit `--count` gave 0.
- D9, D11, D12: phase 4, commit *C3: the reader names the indefinite group, a collective act's unnamed co-agents, and the yawanx call's party*; `grammar-rows --check src/grammar/plurality.ts` gave 0 findings, and `src/interpret/read.test.ts` (*what `-x` names*, and the `collectives.md#vocatives-y` test), `src/interpret/log.test.ts`, `src/interpret/solve.test.ts` and `src/realize/realize-turn.test.ts` hold the readings. `docs/meta/interpreter.md#the-log` states the `yawanx` call.

## Closed files

- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/conversation-length.md`
- `src/grammar/pronouns/pointers.ts`
- `docs/grammar/beginner/pronouns.md`
- `src/interpret/cli.ts`
- `src/interpret/equal.ts`
- `src/interpret/match.ts`
- `src/interpret/match.test.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-helpers.ts`
- `src/realize/meaning.ts`
- `src/realize/terms-pronoun.ts`
- `src/round-trip/fields.ts`
- `src/parse/construction-sets.ts`
- `src/grammar/sets.generated.ts`
- `src/grammar/pronouns/resume.ts`
- `src/grammar/pronouns/tags.ts`
- `src/grammar/types.ts`
- `src/grammar/check.ts`
- `src/parse/types.ts`
- `src/parse/enforce-bind-rows.ts`
- `src/parse/enforce-bind-rows.test.ts`
- `src/parse/enforce-binding.ts`
- `src/parse/resolve-anaphor.ts`
- `src/parse/resolve.test.ts`
- `docs/grammar/intermediate/resume-sense.md`
- `docs/grammar/intermediate/tag-pronouns.md`
- `docs/grammar/intermediate/holder.md`
- `docs/grammar/intermediate/topic.md`
- `src/grammar/plurality.ts`
- `src/interpret/read-context.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/read.ts`
- `src/interpret/read.test.ts`
- `src/interpret/types.ts`
- `src/interpret/log.ts`
- `src/interpret/log.test.ts`
- `src/interpret/solve.test.ts`
- `src/interpret/solve-fns.test.ts`
- `src/interpret/translate.test.ts`
- `src/realize/acts.ts`
- `src/realize/realize-turn.test.ts`
- `docs/meta/interpreter.md`
- `docs/grammar/beginner/plurality.md`

## Clusters left

In order. C3, sized about 30k, filled phase 4 from 60k to 200k (its reads of the two pages and the reader slices), so size the close with room.

1. **C5, the rest: item 1, ~5k.** `src/grammar/compounds.ts` (`taughtAt` of `word.family.x`), and whatever decision 6 below names. Settle decision 6 first: it may be the user's. Settles D2.
2. **C6, the close.** `npm run grammar-rows -- --check` on `src/grammar/compounds.ts`, each file of `src/grammar/pronouns/` (the tool takes files, not the folder), `src/grammar/plurality.ts`; `npm run unassigned-rows -- --write`; `--confirm` for each section whose stamp fails; `node scripts/find.mjs --from REV --count`; `npm run engine-diff -- --diff`; `npm run round-trip -- --check`; the style tail over the grammar prose the story changed (`collectives.md#where-x-sits`, `resume-sense.md#resume-sense`, `tag-pronouns.md#naming-with-a-tag`; C3 changed no prose); `npm run build`; the full `verify`. Settles D15, D16, D17, D18, D19, D20, D21.

## Open files

- `src/grammar/compounds.ts`: item 1 only, the `taughtAt: "sakes.md#met"` line of `word.family.x` (line 36). Its other edits are done.
- `docs/grammar/intermediate/collectives.md`: every edit is done; only C6's style tail may reword `#where-x-sits` (keep the sentence the two rows quote, under *Facts*).
- `docs/meta/unassigned-reserved.md`: generated; `npm run unassigned-rows -- --write` rewrites it if a reservation row changes.
- `src/grammar/ids.generated.ts`: generated; `npm run grammar-sets -- --write` rewrites it if a rejection id is added.
- `scripts/lib/test-doc-reads.json`: generated; `npm run test-doc-reads -- --write FILE…` records each test a cluster adds or edits.
- `docs/backlog/agent-decisions.tsv`: a later review-later decision appends its line.

## Facts

**Repro output, 2026-12-17, on the fork from `main`, for the items still open:**

- Item 1: `word.family.x` has `taughtAt: "sakes.md#met"` and its one cite on `compounds.md#two-roots-one-word`.
- Item 5: `yalazuxon.` reads `frame call edge:vocative "yalazuxon" party yalazuxon (named)`, and `alazuxen.` reads `frame force reading:greeting "alazuxen" hosted alazuxen (named)`. Unchanged; confirmed.

**From phase 4's C3 (items 10, 12, 13):**

- Item 10: a term on `-lx` / `-mx` that is no verb, adjective or number word keeps `values.group: "indefinite"` beside `plural: "x"` (`termValues`, `src/interpret/read-context.ts`); the print is `z zogozelx (indefinite group)`.
- Item 12: a verb term with `plural: "x"` whose `z` role names one (a name, the speaker, one listener, a plain resume of one) keeps `values.coAgents: "unnamed"` (`coAgents`, `src/interpret/read.ts`); the print is `verb vozuyelx (with unnamed others)`. A set subject and a kind word (`zuvayal vowurolx.`) get none.
- Item 13: a call on the listener root has a listener term for its party and a link of its own (`callTerm`, `copyScope`); `yazozon. yawanx. zawanx vehohel.` prints `frame call edge:vocative "yawanx" party listener yawanx` and both `addressees` links `-> t:0.0`. `callsOf` (`src/interpret/log.ts`) skips such a call, and `callGloss` (`src/realize/acts.ts`) writes it `y-listener-x`.
- The rows: the key `word:plural` has one note, on `word.plural.z`, naming both values; `word.plural.z` and `word.plural.v` cite the two sentences that were `pending`; `link.addressees` cites the `yawanx` sentence of `collectives.md#vocatives-y`. `prose.pending` of `plurality.ts` is `[]`.
- `npm run engine-diff -- --diff` after C3: 85 differences, all `read: output changed`, none in parse, solve or realize. They are C1's five share sentences, and sentences that hold an `-lx` / `-mx` noun or a resume of one, a collective verb whose subject names one, or `yawanx`.
- `npm run round-trip -- --check` after C3: *ok 2410 → 2410*, the ratchet holds and nothing is to lower.
- Stamps confirmed in phase 4: `plurality.md#associative`, `collectives.md#addressing-several-people`. `unassigned-rows --write` left no diff.
- The solver reads neither value: after `zazozon vozuyel.` it still answers `? zazozon vozuyelx.` *yes*, and after `zogozel vehohel.` it answers `? zogozelx vehohel.` *yes*. The story asks for the reading only; how the solver encodes a group is a design question, so the owner that lands the story writes it up as an idea (`ideas.md`) or names it in its report.
- Phase 4's full `verify` passed after C3.

**From phase 1's C5:**

- `compounds.bidInClause` is a `wordRules` row with no status, citing the page's two sentences. Its rejects are `zalazun dazozoxon vayebel.` and `dazozoxan`. `abilitySlot` (`intention/ability.ts`) cites `conversation-length.md#conversation-length` third.
- A new cite on a page makes its read-by block stale: run `npm run page-readers -- --write` after `grammar-rows --render --write`.
- Item 1's finding: with `taughtAt` removed, `npm run verify -- --changed` printed about 125 new `lint ageben` learning-order hits, the first on `docs/grammar/beginner/ought-for-a-sake.md:58`: every sake word with a mid-word `th` traces `word.family.x`, and those pages come before `compounds.md` in the reading order. The line is back, and the tree is green.

**From phase 2's C1 (decision 10):**

- A pronoun term (`src/interpret/types.ts`) has `share?: { of: Term; event?: Reading }`, set by the reader on a role pointer on `-m` in place of `antecedent`. The print is `d pronoun dwuzem part of zazozon (named) in t:0.0`.
- The solver writes a share `part("t:0.0",z)` (`part` is in `RESERVED`). `pointer.share` carries translation table row 66, the last; the next free row is 67, and `TABLE_ROWS` in `src/interpret/solve-fns.test.ts` is 66.
- `npm run engine-diff -- --diff` gives 5 differences from C1, all `read: output changed`: `zazozon dalazun vabuvul. zahelan dwudem vayebel.`, `zazozon zwal dalazun vabuvul. zahelan vowurol. zalazun dwuzem vayebel.`, `zazozon veduyol. zahelan dwuzem vayebel.`, `zazozon dalazun vabuvul. zahelan dwuzem vayebel.`, `zazozon veduyol. zahelan dwozem vayebel.`. C2 and C4 added none; a later phase's diff shows these five too.
- The ledger line is `rulings-compounds-pronouns-1`; the phase report that lands the story names it.

**From phase 3's C2 (items 9, 11, 14):**

- `word.plural.x` (`taughtAt: "topic.md#topic-groups"`) and `word.plural.th` (`taughtAt: "holder.md#naming-a-holder"`) are rows of `src/grammar/plurality.ts` with `reads: { class: "label", classKey: "word:plural" }`; each cites `plurality.md#associative` first, so both sit in that section's block. `WORD_PLURAL_CONSTRUCTIONS` is `["z", "d", "b", "y", "v", "g", "x", "th"]`.
- `holder.md` comes after `collectives.md` in the reading order, so `collectives.md` holds no holder form and no link to `holder.md`: the table row names the holder in words, and `lint:forward-links` and the learning-order lint fail on either.
- Both rows quote this sentence of `collectives.md#where-x-sits`, so keep it whole: *A topic word and a holder take `-x` as a noun does: `xazozonx` makes Azozon and associates the topic, and a holder with `-x` gives the view of a person and their associates.*
- `shared.collective` cites `collectives.md#adjectives-g` first, so its block moved from `#verbs-v` to `#adjectives-g`; `docs/meta/interpreter.md` names no anchor for it.
- A paragraph that grows past the prose-style limit fails `verify --changed` (`long-paragraph`): split it, then confirm the stamp again.

**From phase 3's C4 (items 7, 8):**

- `resumeSenseName` is a new rejection id and a row of `src/grammar/pronouns/resume.ts`, `bind: { kind: "content", state: "pinnedName" }`, status `allowed`, message *a name has no sense to pin: -rl / -rm resumes a content word or a compound, and plain -r resumes a name*. `BIND_STATES` gained `pinnedName`, and `AnaphorBind` gained `pinnedName?: true`.
- The rule: `bindContent` (`src/parse/resolve-anaphor.ts`) marks a `-rl` / `-rm` resume that finds no word of its sense while a word on `-n` with its stem is in reach; `enforceBindings` runs the row on it. So `zazozon vowurol. zazozorl vayebel.` and `zodozen vowurol. zodozerl vayebel.` are rejected, `zazozon dodozel vayebel. zodozen vowurol. zodozerl vehohel.` binds the dog, and `zodozerm vayebel.` alone is still the one you both know.
- `REV` for `find.mjs --from` is the commit before the first parser change: the commit *C2: rows for -x on a topic word and a holder; shared:collective sits on #adjectives-g (items 9, 11, 14)* (find it by subject, since the runner rebases the branch). Before the change 10 doc examples held a pinned resume, none on a name.
- `sentence.npPackage.tag` (`pronouns/tags.ts`) has `zodozel zwan vowurol.` as an accept witness and cites the page's new sentence *On a company, a town, or a dog, `zwan` is odd: `zodozel zwan` treats the dog as someone with a name to keep back.* The `pending` list of `tags.ts` is empty (`pending: []`, which the type requires).
- Stamps confirmed in phase 3: `plurality.md#associative`, `collectives.md#where-x-sits`, `resume-sense.md#resume-sense`, `tag-pronouns.md#naming-with-a-tag`; `collectives.md#adjectives-g` got its first stamp from the render. Earlier: `pronouns.md#share`, `can-and-cant.md#can-xa`.
- Phase 3's full `verify` failed once on `scripts/verify.test.ts` (*runs jobs side by side but logs them in job order*), a file the story does not touch; its rerun passed with no edit, and the item is in `follow-ups.md`.

## Decisions settled

- **The status of `compounds.bidInClause` (item 3).** Autonomous, *Pages and tools in line*: no status and two cites, since the page states the rule and a word rule's type has no `allowed`.
- **The share's part term (decision 10's build).** Review later (a name added to `RESERVED`, `solver.md#adding-a-row`), high: the solver holds a part term, `part(E, P)`; the page stands unchanged. Ledger line `rulings-compounds-pronouns-1`.
- **The rejection id of a pinned name (item 7, decision 2).** Autonomous, *Following the grammar*: a new id, `resumeSenseName`, since the parser accepted the form and so no existing rejection could keep its id (rule 4 has no candidate). The parser tells a name by its `-n` ending, not by the lexicon, so the rule is a binding rule: the pin is no sentence only when no earlier word has its sense and a name of its stem is in reach, which keeps the page's *the one you both know* reading wherever no name is in play.
- **What a pseudonym on a thing means (item 8, decision 3).** Autonomous, *Pages and tools in line*: the page says why the form is odd (it treats the thing as someone with a name to keep back) and gives it no new reading; `zwal` stays the form to use.
- **Where the holder goes in the table (item 14).** Autonomous, *Writing*: the holder is a row in words, with no form and no link, since `holder.md` is taught after `collectives.md`.

- **The reader fields of items 10, 12 and 13 (decision 5).** Autonomous, *Following the grammar*: each is a value on the term the word already has, so equal readings and the realizer's view carry it with no new field. The indefinite group is `group: "indefinite"`, set by the word's ending and letter as the page states it. The co-agents are `coAgents: "unnamed"` on the verb, only where the subject names one: the page's own row is *named person*, a set shares the act among its own, and no lexical class tells a group kind (*the family walks as one unit*) from any other kind word, so a kind subject states nothing (reader rule 4). The `yawanx` call's party is the listener term, resolved by the link the word has in a role, since the page says it calls the people already addressed.
- **Closed files reopened in phase 4.** `src/interpret/cli.ts`, so the print shows the two values and `engine-diff` sees them; `src/interpret/translate.ts`, one line, so the solver reads the `yawanx` call's link with its call and leaves nothing unused.

The decision the story leaves open:

6. **Where `word.family.x` is homed (item 1).** The home is what the learning-order lint reads as the section where a learner first meets the id, and a sake word's mid-word `th` traces `word.family.x` before `compounds.md`. Options seen: (a) home it on `compounds.md#two-roots-one-word` and have the lint order a word by its `word.xFamily.*` id where it has one; (b) keep `sakes.md#met`, with a comment on why, and the Done item as written does not hold; (c) stop the trace giving `word.family.x` to a value compound. Not yet classed: the next owner reads how the lint picks an id's home (`scripts/lint-ageben-docs.ts`, `src/lint/`) and which ids a sake word traces. A lint change is blocking by *Weaker checks* unless it only makes the lint more exact; (b) is blocking by *Scope*; (c) changes the trace of every sake word and shows in `engine-diff`. Park on it unless the recommendation is high.
