# rulings-realizer-gaps: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 3 done (C4, C3 and C2); C1 and C5 are left.

Story `rulings-realizer-gaps.md`, of `idea-rulings.md` (**Decisions:** audited). Six entries were open under `docs/meta/realizer.md#gaps` at the story's start; the seventh the story names (`blaerl` after a channel) was already gone. They are E1 to E6 below, in the order of that section at the start.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1a | E1, reach on a role pointer on `-l` (`dwodel`, `zwozel`), ruled on its row | C1 | open |
| D1b | E2, a role pointer that names the event's unsaid part (`zwuzur` with no filler), ruled on its row | C1 | open |
| D1c | E3, a calendar date with a digitless exponent (`groewal`, `g_#e`), ruled on its row | C3 | holds |
| D1d | E4, a rank amount in a channel's offset measure (`thebam blugorum grogel`), ruled on its row | C2 | holds |
| D1e | E5, the hostless ability word on `-r` (`hodaxor`), ruled on its row | C4 | holds |
| D1f | E6, a date on PLAN, LIVE or a holder seam's channel (`thagom bl_#22,7`, `thugem bl_#22,7`), ruled on its row | C2 | holds |
| D2 | each ruling that is not autonomous is a line of `src/grammar/agent-rulings.tsv` in its cluster's commit | C1 | open (C4's, C3's and C2's lines are in) |
| D3 | each new reader field has its `interpreter.md` sentence, each new `equal.ts` rule its cited grammar sentence | C1 | open (C4, C3 and C2 added neither) |
| D4 | each move of the round-trip ratchets is one the rulings name, listed in this handoff | C1 | open (C4's moves are under Facts; C3 and C2 moved none) |
| D5 | `npm run engine-diff -- --diff` shows only the differences the rulings name | C5 | open |
| D6 | `grammar-rows -- --check`, `unassigned-rows -- --check` pass; `grammar-rows -- --rulings` reads the ledger lines | C5 | open |
| D7 | `npm run round-trip -- --check` passes | C5 | open |
| D8 | `npm run build` clean, each broken stamp confirmed | C5 | open |
| D9 | `npm run verify -- --changed` passes | C5 | open |

## Done items that hold

- D1e: phase 1, C4 (`rulings-realizer-gaps C4: …`); `src/parse/morph-gloss.test.ts` holds the two glosses, the rows `overlay.odam.h` and `overlay.odam.v` hold the witnesses, and the phase's full `verify` passed.
- D1c: phase 2, C3 (`rulings-realizer-gaps C3: …`); the row `number.reserved.dateSpecial` holds twelve reject witnesses, `src/parse/invalid-forms.test.ts` two of them, and the phase's full `verify` passed.
- D1d: phase 3, C2 (`rulings-realizer-gaps C2: …`); the row `channelRankOffset` holds `zazozon thebam blugorum grogel vowurol.` as an accept witness, `src/interpret/read-values.test.ts` its reading as a source, and the phase's full `verify` passed.
- D1f: phase 3, C2; the rows `channelOffsetSign`, `channelOffsetSign.live` and `channelOffsetSign.plan` hold the witnesses, `src/interpret/read-values.test.ts` and `src/realize/grounds-offset.test.ts` the readings and spellings, and the phase's full `verify` passed.

## Closed files

- `src/parse/morph-gloss-labels.ts`
- `src/parse/morph-gloss.test.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `src/grammar/numbers/special-values.ts`
- `docs/grammar/advanced/special-values.md`
- `src/parse/number-body.ts`
- `src/parse/number-body.test.ts`
- `src/parse/enforce-word.ts`
- `src/grammar/knowing/core.ts`
- `docs/grammar/intermediate/dated-channel.md`
- `src/interpret/read.ts`
- `src/interpret/read-values.test.ts`
- `src/realize/grounds-offset.ts`
- `src/realize/grounds-offset.test.ts`

## Clusters left

C1 appends its own lines to `src/grammar/agent-rulings.tsv`, removes its two entries from `docs/meta/realizer.md` (*Gaps*), lowers the ratchet files under `src/round-trip/` with `npm run round-trip -- --lower`, and regenerates the views (`npm run grammar-rows -- --render --write`, `npm run unassigned-rows -- --write`, `npm run page-readers -- --write`); those files are shared by tools and by appending, so no leaf takes a cluster. C4 cost about 60k of context with its checks, C3 about 75k and C2 about 160k, much of it hook text: the first Read in the worktree brings in `AGENTS.md` again (about 20k), and each first use of a tool brings a procedure section (the read-by blocks, agent summaries, fail loudly). Take one cluster a phase, and print a view's JSON through a filter, never whole.

1. **C1, role pointers** (D1a, D1b, D2, D3, D4). `src/grammar/roles/parts.ts:108-232`, the role pointer rows of `src/grammar/pronouns/` (find by `pronouns.md#role-pointers`), `docs/grammar/intermediate/role-parts.md:34-62`, `docs/grammar/beginner/pronouns.md` (*role pointers*, *a new one*), `src/interpret/read-terms.ts:30-50`, `src/interpret/equal.ts:520-560`, `src/realize/terms-pronoun.ts:40-125`, `docs/meta/interpreter.md`, their tests.
2. **C5, the story's checks** (D5, D6, D7, D8, D9). What is left of *Gaps* in `docs/meta/realizer.md`, the generated views, the ratchet files; the engine diff, the build with its stamps, the full verify; the style tail on the grammar prose the story added (`can-and-cant.md#ability-fallback`, `special-values.md#special-values`, `dated-channel.md#counting-from-now`, and C1's sections).

## Open files

- `docs/meta/realizer.md`: two entries are left under *Gaps* (E1, E2); C1 deletes them.
- `src/grammar/agent-rulings.tsv`: each cluster appends one line per ruling (cells: date, plan, target, rule, confidence, marks, reviewed, note; C2's three lines are the last ones, a model).
- `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet-ok.txt`: each cluster lowers them (see Facts for the variant list).
- `src/parse/invalid-forms.test.ts`: a cluster whose ruling rejects a form adds its rows (`{ invalid, rejection, valid }`) beside the rejection's others; C3's two are after `g_-5e3`; C2 rejected nothing.
- `docs/meta/unassigned-reserved.md`, `scripts/lib/test-doc-reads.json`: tool-written; each cluster runs `npm run unassigned-rows -- --write` after a reservation row changes and `npm run test-doc-reads -- --write FILE…` for each test it edits.

## Facts

- The start baseline ran with `--harness`, so the engine-diff record is of the branch's fork from `main` (`809a4e07`). After C4, C3 and C2 the diff holds only `added` entries (324), none changed or removed: C4's new example `zazozon vodaxol. zalazun vodaxor.` (parse, read, solve, 7 realize) and 314 `sub` entries, the substitutions of C2's four new inline forms on dated-channel.md (`zuwen thagom bl_#22,7 vudurul.`, `zazozon thugem bl_#22,7 vowurol.`, `zazozon thebam vowurol herom blolerom grobal.`, `thebam blugorum grogel`). C3 moved nothing, since no doc example or corpus text held a date with a digitless exponent, and C2's reader change moved no corpus text, since none held a date after PLAN or a seam word.
- **C4's ruling (E5).** `-r` on the hostless ability word is the resume it is on a verb. The parser already bound `hodaxor` to an earlier `oda` word; only the gloss changed (`abilityReadingPieces`, `src/parse/morph-gloss-labels.ts`): `hodaxor` is `h-←ABIL-unable-temporary` with or without an earlier one, `vodaxor` `v-←ABIL-…`, `wodaxar` `w-←ABIL-able`. The page teaches it on `/v/` (`zazozon vodaxol. zalazun vodaxor.`), since a verbless second sentence (`zalazun hodaxor.`) trips the learning-order lint as `reading.shortReply`.
- **C3's ruling (E3).** A date, `roe`, takes no digitless exponent, with digits before it or not: the reservation row `number.reserved.dateSpecial` (`src/grammar/numbers/special-values.ts`, open) raises `specialValueMarker` from the free-number site (`enforce-word.ts`), and special-values.md#special-values says *A date, `roe`, takes no digitless exponent, so `groewal` is not a word either.* A date's parsed stem holds the marker `_` with `calendarOrdinal: true`, so a slot's `body.markers` matched it only as `re`; `bodyMatches` (`src/parse/number-body.ts`) now also takes `roe` for a date alone, and `re` still picks a date out with every label. A date with an exponent of digits (`g_#5e3`, `h_#22,7e3`) stays accepted and does not spell (`follow-ups.md`).
- **C2's rulings (E4, E6).** Nothing is rejected, so no doc example broke. E6: a date right after PLAN dates the planned act, and a date on a holder's seam word dates the event: `channelDate` (`src/interpret/read.ts`) now gives the claim its date detail (`kind: adverb`, `key: lexReading:number`) on PLAN (`overlay:plan:th`) and from a seam's host channel, and `channelDateDetails` (`src/realize/grounds-offset.ts`) leaves one such detail to each word that hosts a label, so two dated words (`thebam bl_#22,7 thagom bl_#23,7`) spell. After LIVE the date stays a sentence and names today, against the entry's recommendation (see Decisions settled). No `same` pair with `h_#22,7` and no `equal.ts` rule: a hosted date carries to later sentences with its channel and an adverb does not. E4: a noun with a rank after it in a channel's `/b/` is the source (*the third hour*), no offset, as the reader already held it; a weekday or a month goes after a time hinge (`herom blolerom grobal`). No reader field and no `equal.ts` rule was added.
- **Ratchet moves so far (D4).** C3 and C2 moved none (`round-trip -- --check`: 2434 → 2434; C2's new page examples are inline, outside the doc corpus, and `--variants --lower` showed 0 new). Doc ok list: +1, `can-and-cant.md` `zazozon vodaxol. zalazun vodaxor.` (2433 → 2434). Variant ok list: +6, that example's variants (`vodaxul`, `vodaxal`, `vodaxel` before `vodaxor`; `vodaxer`, `vodaxar`, `vodaxur` after `vodaxol`). No key count moved.
- **The variant ratchet is behind on `main`.** `npm run round-trip -- --variants --lower` also drops 12 `numeric-derivation.md` lines as gone from the corpus (`druewaxazulam` and the like) and reports `joinSeries:u:standalone` as new (1); neither is this story's (`follow-ups.md`, 2026-12-17). Phase 1 put the 12 lines back and kept only its own six, so the diff of `variant-ratchet-ok.txt` holds this story's moves alone; do the same after each `--variants --lower` (take `git show HEAD:` of the file and insert the new lines where the tool placed them). `npm run round-trip -- --check` covers the doc ratchet only.
- **Checks a page edit needs**, beyond the scoped verify: `npm run -s lint:ageben -- PAGE`, `npm run -s grammar-rows -- --prose PAGE`, `npm run -s lint:agent-summaries`, `npm run grammar-rows -- --confirm PAGE#ID` for the stamp, and `npm run page-readers -- --write` when verify says a read-by block is stale.
- Probes at the start (`npm run realize -- view`), for the entries still open:
  - E1: `zazozon dugedel vayebel. zahelan dwodel vayebel.` and the same with `dwudel` both realize as `zahelan dugedel vayebel.` (trip `ok`): the view holds `reach` `o` or `u` on the `-l` pointer, and the realizer writes the copied noun. After a name (`zazozon vowurol. zwuzel veruvol.`) the trip is `gap:noRule slot:newMember: a new one after a name` (`pronounLeaf`, `terms-pronoun.ts:113`). The glosses are `d-←episode-patient.same.new` and `d-←role-patient.same.new`.
  - E2: `dugedel vayebel. zwuzur veruvol.` reads the pointer with the verb (`eye`) as its antecedent, `values` `{ending: r, part: z, pointer: u, reach: u}`; `zwudur` there does not read (the `/d/` part is filled); `zayeber` has `bind: content` and the same antecedent. `equal.ts:553` keeps a pointer's reach only when it is not `u`.

## Decisions settled

- **E5, the hostless ability word on `-r`** (phase 1, C4): `rule-covers`, medium, flagged; ledger line `overlay.odam.h`. can-and-cant.md#ability-fallback says to write `oda` *with the same `x`, vowel, and ending as a verb*, and a verb with the ability vowel takes `-r` as a resume, which the parser already resolved. Not taken: no reading for `-r`.
- **E3, a calendar date with a digitless exponent** (phase 2, C3): `no-reading`, low, flagged; ledger line `number.reserved.dateSpecial`. The page names three markers for the six special values and no page reads `roe` with a digitless exponent; no doc example held one (`find.mjs --count`: 0 of 102 date words), so nothing was rewritten. Low with nothing in the repo to settle it, so no researcher ran and the reservation, open, is the option cheapest to reverse. Not taken: a reading (the last day, a far date), which no taught rule gives.
- **E4, a rank amount in a channel's offset measure** (phase 3, C2): `rule-covers`, low, flagged; ledger line `channelRankOffset`. The page says only a time measure is an offset and any other noun in that `/b/` is the source, and a rank is no amount, so the ranked noun is the source, as the reader already held it. Low with the options close, so the one that allows, adds no sense and keeps the page's wording was taken; the evidence was two lookups (the weekday and month rows of digit-strings.md#time, and `offsetSign`, which knows no set of time units), so no researcher ran. Not taken: no reading (it would also reject a ranked source, *according to the third calendar*), and a reading that dates the event at the third hour (a new sense, and a split of nouns into time nouns and sources).
- **E6, a date on PLAN and on a holder seam's channel** (phase 3, C2): `rule-covers`, medium; ledger line `channelOffsetSign.plan`. The recommendation, adopted: PLAN dates the planned act as a channel dates the event, and a seam word is a channel word.
- **E6, a date on LIVE** (phase 3, C2): `rule-covers`, medium, flagged; ledger line `channelOffsetSign.live`. A departure from the recommendation (reject the date, or have the page say LIVE takes none), whose premise a probe showed false: LIVE takes the zero offset (`zazozon thugem blugorum gramol vowurol.`, taught), the page says the sign rules do not apply to a date, the closed row already held `zazozon thugem bl_#22,7 vowurol.` as an accept witness (a rejection would turn it into a reject witness, a weaker check), and `zazozon thugem h_#22,7 vowurol.` reads the same and would stay. The page now says the date after LIVE is today's.

The two rulings left are the owner's under the audited-runs rules, each a line of `src/grammar/agent-rulings.tsv`; none meets a blocking test as written. The classes expected, to confirm when each cluster reads its row and page:

- E1 (low): `rule-covers` (role-parts.md#reach says role pointers take reach, so `zwozel` keeps it) or a `same` pair with `zwuzel`; flagged.
- E2 (medium): `rule-covers`, a reader view value; no page change expected.
