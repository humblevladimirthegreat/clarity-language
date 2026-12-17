# rulings-pages-and-data: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 5 done (C8 and C9; C1 and C10 in phase 1, C2 and C3 in phase 2, C4 and C5 in phase 3, C6 in phase 4); phase 6 starts at C7.

Story `rulings-pages-and-data.md`, of the audited epic `idea-rulings.md` (`idea-rulings.md#how-a-ruling-lands`, `idea-rulings.md#checks`). The newcomer section's items keep the story's numbers (N2 to N13), the *walk* section's are W1 and W2.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each ruling on its row, with page and engine; each ruling that is not autonomous a line of `src/grammar/agent-rulings.tsv` in its cluster's commit | every cluster | open (the lines of W1, W2, N13, N8, N3 and N2 are in; N5's is left) |
| D2a | N2, four doc examples leave a tone mark unread | C8 | holds |
| D2b | N3, `om` + `/b/` as a short reply | C6 | holds |
| D2c | N4, `say-reasons.md` shows `thunom` for a hypothetical feeling | C7 | open |
| D2d | N5, a feeling word and NOTIONAL in one clause | C7 | open |
| D2e | N6, a phrase hosted by a hook far from its phrase | C10 | holds, *no difference* |
| D2f | N7, two-vowel `-rn` on `/x/` | C3 | holds |
| D2g | N8, `fenceJoinLabel` and the `bl` `-rl` / `-rm` series outside a, e, o, u | C4 | holds |
| D2h | N9, a stray closer with no close-all before it | C5 | holds |
| D2i | N10, the `manyDigits` slot | C9 | holds, *no difference* |
| D2j | N11, `special-values.md#zero-exponent` gloss order | C9 | holds |
| D2k | N12, the F46 (2) link on `numeric-derivation.md` | C9 | holds, no link |
| D2l | N13, RN1's side findings (`vaon` inverse entry, `stacked` branch, `voern`, `vurn`) | C3 | holds |
| D3 | W1, the twelve `owurol` + hook rows respelled, `hook-compounds.md` agrees | C1 | holds |
| D4 | `cheat-sheets/joins-hooks.md` regenerated | C1 | holds |
| D5 | W2, `english.md` labels agree; `label-seams.md` states `thue` / `thuo` | C2 | holds |
| D6 | `npm run engine-diff -- --diff` shows only the named differences | C11 | open |
| D7 | `grammar-rows -- --check`, `unassigned-rows -- --check`, `grammar-rows -- --rulings` | C11 | open |
| D8 | `npm run round-trip -- --check` | C11 | open |
| D9 | `npm run build` clean, broken stamps confirmed | C11 | open |
| D10 | `npm run verify -- --changed` | C11 | open |

## Done items that hold

- **D3:** phase 1, C1. The twelve rows are respelled in `data/lexicon-compounds.csv` and `retie-docs` rewrote `hook-compounds.md` (the Citation column's 12 cells and the two blocks, now `zazozon dabowum vowuroluel.` and `zalazun dedudal vowurolol.`), so the line above the column reads right as it stands. Phase 1's full verify passed.
- **D4:** phase 1, C1. `retie-docs --write` rewrote the sheet's six rows and ran `npm run cheat-sheet-blocks -- --write`, which wrote nothing more; the build's cheat-sheet check passes.
- **D2e:** phase 1, C10, *no difference*. The page states the limit (*A is the phrase right before the hook, in the same role as B*, the agent summary of `in-clause-hooks.md`) and the engine holds it: `zazozon dedudal vayebel el dogudal.` fails with `hookSameRole`, and `zazozon dedudal el dogudal vayebel.` parses. The reader leaves no word of a hook-hosted phrase unread in any doc example (`tmp/scratch/rpd-unread.ts`). Nothing changed.
- **D5:** phase 2, C2. Each `english.md` label named by the story agrees with the parser's gloss of its example word and with its owner page; `label-seams.md#reach-stacks` already states both readings (`thue` a type except this pair, `thuo` as themselves, not in the role) and did not change.
- **D2f:** phase 2, C3. `xaorn` was already a reject witness of `reserved.standInRole.yx` (closed, D-82) and fails with `standInRole`; nothing changed, and the id stays (settling rule 4).
- **D2l:** phase 2, C3. The gloss index's `{ dependentVerb: true }` context is gone (each speech-act gloss now maps to its `-rn` verb alone; a test holds it); the `stacked` branch of `verbalDependentIn` is removed as unreachable; `oe` with `-rn` is reserved `open`; `zazozon vurn vehohel.` was first made a reject witness of `joinlessRun`; at the rebase onto `main` (2026-12-17) the user kept `main`'s speech-act-verb-rows rule instead, so it parses as a prohibition with a subjectless content sentence, and the witness, its cite and the page prose were withdrawn. Phase 2's full verify passed before that redo.
- **D2g:** phase 3, C4. A word in `-rl` or `-rm` on a join series of two vowels is reserved `open` (row `reserved.standInSeries`, new id `standInSeries`, on `/z/` `/d/` `/b/` `/ɡ/` `/h/` `/w/` `/th/` `/x/`, so `bl-` and `gl-` words too), with 15 reject witnesses; `fenceJoinLabel` writes `that-clause` for the vowel `a` alone and throws on any other series; `realizer.md`'s `blaerl` gap is gone. Phase 3's full verify passed.
- **D2b:** phase 4, C6. A reply of `om` + `bl-` alone takes the place of the one `om` + `bl-` the sentence before holds: it fills the blank of *whose?* or corrects the user, and reads as the one-sentence form (a `same` pair on `reading.shortReply`). With none, or two or more, it fails with `genitiveHost` (three reject witnesses on that row; two cases in `invalid-forms.test.ts`). `fill-ask-jobs.md#short-replies` teaches both. `zodozel veruvol. om bazozon.` (a plain `/b/`) reads as taught and did not change. Phase 4's full verify passed.
- **D2h:** phase 3, C5. A closing bracket that opens a word (`]`, `)`, `>`) fails with `closedSpanBracket`, with or without a close-all before it (`d[ azozon ] ]`); the row's message covers both and it cites the page's *A closing bracket normally ends one span* sentence. Two cases in `invalid-forms.test.ts` hold it.
- **D2a:** phase 5, C8. A tone mark on a word whose reading is a link (a polar word, a sentence linker, an opening hook) sits on that link (`Link.frames`); the realizer writes it in front of the word, and equal readings compare it. No doc example leaves a tone unread (`tmp/scratch/rpd-unread.ts`: only the nine `unit:writingSpan (quoteParse)`). `tone.scope.word` cites `polar-inventory.md#answer-command` with `yom vowurol zawan. !!yael.` and `!!yuel.` as teach witnesses. No page prose changed. Phase 5's full verify passed.
- **D2i:** phase 5, C9, *no difference*. The row `numeric.body.manyDigits` (status `unruled`) is gone: `src/grammar/numeric-prefixes.ts` now has `numeric.body.partsLong` (`ra`), `rankLong` (`ro`), `privativeLong` (`ru`) and `partsExponent`, each `allowed` with a cite, each slot `digits: { min: 2 }` under its own marker, and none names `re`, so no slot takes a label body; the label rows are the two with `markers: ["re"]`. `zrobadoxobewom vayebel.` and `zrebadoxurahal vayebel.` parse as taught. Nothing changed.
- **D2j:** phase 5, C9. The `#zero-exponent` tables no longer say *OoM −1*; the one sentence left with the bare term (*an ordinary bare OoM*, under `#zero-exponent-number-as-interjection`) now reads *the cheer for the ones decade band (1–9), an ordinary size*, as the same near miss does under the referential table.
- **D2k:** phase 5, C9. `npm run -s lint:forward-links -- --from numeric-derivation.md#numeric-derivation --to numeric-derivation.md#label-code-sense` reports a forward link, so no link was added.

## Closed files

- `data/lexicon-compounds.csv`
- `docs/grammar/cheat-sheets/joins-hooks.md`
- `docs/meta/syntax-test-corpus.md`
- `src/retie/rebuild.ts`
- `src/retie/verify.ts`
- `src/retie/retie-tokens.test.ts`
- `src/round-trip/round-trip-ratchet-ok.txt`
- `src/round-trip/variant-ratchet-ok.txt`
- `docs/grammar/english.md`
- `docs/grammar/advanced/stand-in-roles.md`
- `docs/grammar/advanced/hook-compounds.md`
- `src/grammar/joins/lists.ts`
- `src/parse/gloss-inverse.ts`
- `src/parse/gloss-inverse.test.ts`
- `src/parse/sentence-build.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/parse/enforce-word.ts`
- `src/parse/morph-gloss-labels.ts`
- `docs/grammar/intermediate/stand-in-vowels.md`
- `docs/meta/realizer.md`
- `src/grammar/spans/core.ts`
- `src/parse/enforce.ts`
- `docs/grammar/advanced/span-nesting.md`
- `src/interpret/read-reply.ts`
- `src/interpret/read-reply.test.ts`
- `src/parse/enforce-structure.ts`
- `src/grammar/fill-ask.ts`
- `src/grammar/relations/core.ts`
- `docs/grammar/beginner/fill-ask-jobs.md`
- `docs/grammar/beginner/social-ties.md`
- `docs/meta/interpreter.md`
- `src/interpret/tones.ts`
- `src/interpret/types.ts`
- `src/interpret/cli.ts`
- `src/interpret/equal.ts`
- `src/realize/claim.ts`
- `src/realize/meaning.ts`
- `src/grammar/questions/core.ts`
- `docs/grammar/beginner/questions.md`
- `docs/grammar/intermediate/polar-inventory.md`
- `docs/grammar/advanced/special-values.md`

## Clusters left

In order. Each cluster reads its files' bodies only when it starts; sizes are from `outline --cluster` (read × 2.5).

1. **C7, feelings and NOTIONAL (D2c, D2d).** `docs/grammar/say-reasons.md` (~31k; its `#emotion-feeling-time` rows), `docs/grammar/intermediate/as-of.md` (read only, `thunom`), `docs/grammar/intermediate/notional.md`, `docs/grammar/beginner/how-you-feel.md` or `feelings.md` (whichever owns the pair), `src/grammar/feelings/`, the reader's frame order under `src/interpret/`. Read `say-reasons.md` by section, never whole. Not sized by `outline --cluster` yet; phase 5 handed off before it with 30k left.
2. **C11, the story's checks (D1, D6, D7, D8, D9, D10).** D1 holds once C7 has landed with N5's ledger line. `npm run engine-diff -- --diff`, `grammar-rows`, `unassigned-rows`, `round-trip`, the build and the stamps. The story changed prose on grammar pages in C3, C4, C5, C6 and C9 (`stand-in-roles.md`, `stand-in-vowels.md`, `span-nesting.md`, `fill-ask-jobs.md#short-replies`, one sentence of `special-values.md#zero-exponent-number-as-interjection`), so C11 weighs a style tail (`style-editor`) over the changed sections once C7 has landed. C11 also sorts the variant ratchet (under **Facts**), which no check of the story runs.

## Open files

- `src/parse/invalid-forms.test.ts`: C5 added two `closedSpanBracket` cases (after line 488) and C6 two `genitiveHost` cases after them. A later cluster that adds a rejection adds its case there (`{ invalid, rejection, valid }`), then `npm run test-doc-reads -- --write src/parse/invalid-forms.test.ts`.
- `src/grammar/feelings/more.ts`: C8 changed only the note of the `edge:tone` form (near line 27); C7 may edit the rest.
- `src/interpret/read.test.ts`: C8 added one case to *reader: tone marks* (near line 795); a reader change of C7 adds its case in the describe that fits, then `npm run test-doc-reads -- --write src/interpret/read.test.ts`.
- `src/round-trip/round-trip.test.ts`: C8 added four rows after the tone-mark rows (near line 267), each `[text, [each sentence as realized]]`; a realizer change of C7 adds its row there.
- `src/grammar/render-reserved.ts`: a new reservation row cited to a section with no `PLACEMENT` key needs one (near line 77); `npm run unassigned-rows -- --write` names the key it lacks. C4's row needed none.

## Facts

- Each phase's start baseline ran with `--harness`, so `npm run engine-diff -- --diff` has its record (from the fork, f37fc834). **Phase 5 ran the diff after C8 and C9: 128 lines, all named.** W1's: the respelled `owurol` words and their sentences, removed under the old spelling and added under the new, in `parse`, `read`, `solve` and `realize`; each of the twelve words now reads as the other sense of its pair (`vowurolaol` is *wield* where it was *mount*). C4's: 2, `realize: removed | gap noRule overlay:evidential:th` (keys 75ba13fa1bd8 and bc2b33fa646b), the `blaerl` after a channel gap that `realizer.md` no longer lists (C11 confirms the second key is the same sentence). C5 changes no accepted form. C6's: the `sub` lines, where a doc example's hook is swapped for another (`yel zodozel am blar vowurol. om blazozon.`, `yel el blar zahelan vowurol. om blohahal.` and their like go from accept to `genitiveHost`, an `om` reply with no `om` + `bl-` before it; the lines *added* are the same swaps over the new example `zodozel om blalazun veruvol. om blazozon.`), and one `read: output changed`, `yel zazozon vowurol ul blar. ul blarl zalazun vezuvel.`, whose reply no longer keeps `ul` of the blank beside `ul` of the clause. C8's: every line whose text holds `!!yael`, `!!yuel`, `!!yaol` or `?!yaol` / `?!yael` (`grep -c` gives 19): `read` and `solve: output changed` on the three doc examples (the unread tone is placed; `left t:1.0 unplaced edge:tone` goes), and `realize: spelling and gloss changed` or `added` on them and their variants, since the realizer wrote `yael.` where the text had `!!yael.` and now keeps the mark. C9 changes no form. The full list is `tmp/logs/engine-diff.txt` after a run.
- **W1, as landed.** Each of the twelve words swapped the `e` and `o` of its hook, its sense kept: *mount* `owurolael`, *cover* `owurolaem`, *attend* `owurolel`, *adjoin* `owurolem`, *traverse* `owuroluel`, *relay* `owuroluem`, *serve* `owurolol`, *have in use* `owurolom`, *wield* `owurolaol`, *channel* `owurolaom`, *oppose* `owuroluol`, *defy* `owuroluom`. The other eight `owurol` rows did not move. The parser's hook glosses: `el` *at*, `em` *near*, `ol` *for*, `om` *used by*, `ael` *on*, `aem` *over*, `aol` *using*, `aom` *by*, `uel` *through*, `uem` *by way of*, `uol` *against*, `uom` *contrary to*.
- **`retie-docs` now moves a listed hook compound whose hook changes** (`rewriteHookCompound` in `src/retie/rebuild.ts`; `shapeOf` in `src/retie/verify.ts` compares the compound's stem as a root and drops its hook). The map entry is the stem without its last letter, under `compounds` (`owurolao` → `owurolae` covers `-l` and `-m`), and a map may hold a swap (a new spelling that is itself moving) in one pass. No convert-word step writes such a map; phase 1's was hand-written at `tmp/scratch/rpd-walk-map.json` and is stamped applied.
- `retie-docs --write` also rewrote six words in the story file, which describes the old spellings; the owner restored it with `git checkout`, since an owner edits no story.
- **N2, as landed.** `placeTones` (`src/interpret/tones.ts`) puts a word or span tone that no term, detail or frame took on each link whose `words` hold the toned word (`placeOnLink`), as a tone frame in the new optional `Link.frames`; only then does it file `unplaced`. `MeaningLink.frames` (`src/realize/meaning.ts`) carries it, `equal.ts` compares it as a multiset, `formatLink` (`cli.ts`) prints it after the link, and `writeLink` (`src/realize/claim.ts`) marks the one word a toned link's realizer writes (`marked`, `terms.ts`), a `noRule` gap when it writes none or several. A free-standing mark later in a sentence (`scope: rest`) is not put on links. The probe is `tmp/scratch/rpd-unread.ts` (untracked; `npx --no-install tsx tmp/scratch/rpd-unread.ts docs/grammar`).
- **The variant ratchet rises on the committed tree, before and after C8** (`npm run round-trip -- --variants --check`, which neither `verify` nor the story's Definition of Done runs; phase 5 checked it with C8's diff set aside): `edge:force` 53 → 70, `joinSeries:u:standalone` new (1, `yel thur zazozon vowurol.`, `gap:noParse`), `hookJob:span` 41 → 42, while `edge:polar` falls 22 → 2 and five other keys fall; ok 6855 → 6691, ok list about 420 new and 590 gone. The `edge:force` trips are mostly the act-word variants (`yal ? zazozon vowurol.`, *yel series e→a*; `zalazun veruvol. yal. uwen.`, *yaol series ao→a*), so the rise looks like trips filed under another key since the last `--variants --lower` (phase 1, before two rebases onto `main`), not new failures, but phase 5 did not prove it. `main` lowered its own variant ratchet after this branch's fork (`lone-vul-after-place-claim`), so the runner's next rebase may settle part of it. The log is `tmp/logs/round-trip-variants-check.log`.
- **N3, as landed.** Parser: `enforceVerbless` (`src/parse/enforce-structure.ts`) throws `genitiveHost` on a short reply that is `om` + `bl-` alone (`isUserReply`) unless the clause it reaches back to holds one `om` hook with the job `genitive` (`rebuiltUsers`, over the chain of replies, `replyChain`; a noun a later reply replaced takes its `om` with it, and an `om` reply in the chain leaves the count as it is). Reader: `rebuildReplies` (`src/interpret/read-reply.ts`) puts such a reply's detail in the place of the one `hookJob:genitive` detail of the sentence before (`placeUser`), drops the binder frame of the user it replaces, and leaves the earlier reading as said; `swap` now takes a map of parts to put, copies a part reached twice once, and keeps a copied reading's order pairs on its frames. A claim-level hook whose landmark is a filled blank (`el blar`) now goes with its blank (`merge`, `holderOf`). `zodozel veruvol. om bazozon.` and `zodozel veruvol. el blohahal.` read as before.
- **N8, as landed.** `reserved.standInSeries` sits after `standInClause` in `stand-in-vowels.ts`; its slot is `{ letters: [z, d, b, g, h, w, th, x], set: "parser.JOIN_SERIES", notSet: "parser.STAND_IN_CONSTRUCTIONS", endings: ["rl", "rm"] }` (`notSet` is a slot field the parser reads). `/v/` and `/y/` were already rejected on every series (`standInRole`). Two vowels with `-rth` (`daerth`, `blaerth`) fail in the word grammar with a raw error and no id; a follow-up names it.
- **N9, as landed.** `enforceSpanClosers` (`src/parse/enforce.ts`) throws `closedSpanBracket` on any word segment that opens with `]`, `)` or `>`, with no close-all tracking: a span's own closer ends its word and never opens one. A closer inside a cite stays quoted text (`d[ azozon ) ]` is `d-CITE["azozon )"]`).
- **A teach witness must be an example the cited section shows** (`grammar rows | findings … [teach]` in the scoped verify); C4 used `zazozon vezuyol balazun dorl vehohel.`.
- **N4:** `thawethumam thunom blarl zalazun vudurul.` parses (`overlay.unom.th`).
- **A new rejection, how C3 did it.** A word-shape reservation is a row with `shape: "word"`, `slots` (a slot's `root` names a join series, as `root: "oe"`), `slotsList: "rejected"`, `status: "open"`, a `note`, an `advice`, and a `cite`; a new rejection id needs the row's `message` and a cite (the registry drops a message with no anchor), then `npm run grammar-sets -- --write` (writes `src/grammar/ids.generated.ts`), `npm run unassigned-rows -- --write`, `npm run grammar-rows -- --render --write`, `npm run page-readers -- --write` when a read-by block goes stale, and `npm run grammar-rows -- --confirm PAGE#ID` for each stamp the build names. C3's new id is `standInNamedSeries` (row `reserved.standInNamed.oe`).
- **A page cannot show a sentence that does not parse** as a code span (`lint:ageben`; `<!-- lint: error -->` is for a checkpoint's Fix it only): state the rule in words and leave the form to the row's reject witness. A new prose sentence with *never*, *no* or *only* on a judged page needs a row cite that quotes it whole.
- The research files are in the git history: `git show 6896566ab^:docs/proposals/run-state/newcomer-rewrite-leftovers/r14.md` (N3 at its *Item 2*, N4 and N5 at its *Item 1*, routes and options), `r17.md`, `u3.md`, `u4.md`.
- The rulings ledger's rules are `RULING_RULES` and its marks `RULING_MARKS` in `src/grammar/rulings.ts`; a line's `plan` cell is `rulings-pages-and-data.md`, and a decision no row holds takes a `page.md#id` target.

## Decisions settled

- **W1** (review later, `page-wins` by settling rule 10, medium; ledger line `hook-compounds.md#hook-compounds`): the senses are kept and the twelve words respelled, the story's recommendation (a). The six pairs that swap spellings moved in one retie pass and not through an unused spelling, since the retie's map allows a new spelling that is itself moving and its check passed with no blocking line.
- **The retie tool is extended, and no word is rewritten by hand** (autonomous, code shape): `retie-docs` moved only a hook compound's left root, so the respelling had no tool; it now moves the whole stem when the map names it.
- **N6** (autonomous, pages and tools in line): *no difference*, as under **Done items that hold**.
- **W2** (review later, `meaning`, high, *flagged*; ledger line `scope.vowel.uo`): both `thue` and `thuo` are in use with different readings, as `label-seams.md#reach-stacks` and the parser already had them; `english.md` mislabelled `vezuyothuol`. Its other labels follow their owner pages (autonomous, stated by an owner): the hook prefixes and the hooked join take `hook-compounds.md#hook-prefixes`' vowels, off duty on `/h/` is `uo`, `guoxuvuvul` is *anti-fighting*, and `wubam` goes before the adjective list's join word (the parser rejects it on the subject list there) and before either list of verbs.
- **N7** (autonomous, pages and tools in line): already rejected, as under **Done items that hold**; no ledger line.
- **N13, `voern`** (review later, `no-reading`, medium, *flagged*; ledger line `reserved.standInNamed.oe`): `oe` with `-rn` is reserved `open` on every letter that read it (z, d, b, v, g, h, th), not `/v/` alone, under the new id `standInNamedSeries`, since `standInRole`'s message would mislead on `doern`. Flagged because the polar word `yoel` points at a reading (*decline to answer*) the story did not weigh.
- **N13, `vurn`** (user decision, 2026-12-17; ledger line `sentence.vpStandIn.V`, `page-wins`, high): `main`'s rule stands: a verb right after a speech-act verb starts its content sentence, which may leave out its subject (`stand-in-roles.md#speech-act-verbs`), so `zazozon vurn vehohel.` is accepted. This story's earlier `joinlessRun` ruling is withdrawn; its ledger line was removed in the redone C3 commit.
- **N13, the `vaon` entry and the `stacked` branch** (autonomous, code shape): the whole `dependentVerb` context left the index, since a `-rn` verb takes its speech-act gloss from its own reading; the branch is unreachable because a word is lexed as a join only under the `join` reading (`tokens.ts:521`), which `isFenceJoin` (`classify.ts`) refuses any word with a stand-in kind.
- **N8** (review later, `no-reading`, medium, *flagged*; ledger line `reserved.standInSeries`): reserved `open` on every letter that read the spelling, not `bl-` alone, under a new id, since `standInRole`'s message (*stand-ins fill /z/ /d/ /b/ only*) would mislead on `daerl`. Flagged because two vowels name a kind of content in `-rn` (`daorn`), so `daorl` could be the stand-in for content of that kind, a reading the story did not weigh. The page is silent and stays so; its stamp is confirmed.
- **N9** (autonomous, following the grammar; settling rule 4, no ledger line): the stray closer was already rejected, with a raw error; it now takes `closedSpanBracket`, the fence row that owns a closing bracket with no span to close, whose message was reworded to cover a closer with no close-all before it (a new id would say the same thing twice). `>` is covered with `]` and `)`.
- **N3** (review later; two ledger lines). `reading.shortReply`, `rule-covers`, medium: the reply of `om` + `bl-` alone takes the place of the one `om` + `bl-` before it, a blank (`fill-ask-jobs.md#whose` teaches that answer) or a user (the short-replies rule that a reply word replaces what the sentence holds once). `genitiveHost`, `page-wins`, medium: with none, or two or more, the reply is rejected, since `om` always needs a noun on its left (`social-ties.md#genitive`) and no rule picks one of two; the learner says the noun again (`zodozel veruvol. zodozel om blazozon.`). Not taken: attaching the reply to the one noun of the sentence before, a new rule with no answer when there are two nouns. No new rejection id and no `design-decisions.md` entry: the row is `allowed` and cites the page sentences that state the rule.
- **The hook blank that a reply fills goes with its hook** (autonomous, following the grammar; `fill-ask-jobs.md#where` and the short-replies rule that a word that fills a blank replaces the blank): `yel el blar zazozon vowurol. el blohahal.` read with both `el` of the house and `el` of the blank; the blank's detail now goes.
- **N2** (review later, `rule-covers` by settling rule 6, high; ledger line `tone.scope.word`): `polar-inventory.md#answer-command` teaches `!!yael` and `!!yuel` as the stronger answer, and `tone-marks.md#showing-your-tone` says a mark attached to a word colors that word, any word, so the mark is read on the polar word's link, and on a linker's or an opening hook's by the same rule (`!xahom`, `!el`), which no page shows by example. Not taken: a whole-clause frame on the reply's reading, which would read `!!yael zazozon vowurol.` as a tone on the whole sentence against reader rule 2. No page changed.
- **N10** (autonomous, pages and tools in line): *no difference*, as under **Done items that hold**; the tree had already settled it.
- **N11** (autonomous, writing): the tables had already lost *OoM −1*; the one bare *OoM* left in the section was reworded.
- **N12** (autonomous, by the lint the story names): no link.
- **A mark on a link word is compared by equal readings** (autonomous, following the grammar): `!!yael.` and `yael.` differ, as a toned noun and a bare one do.

Still open, each the phase owner's under the audited epic, with no blocking test met as written:

- **N5** (review later, `meaning`, *flagged*): what a feeling word and NOTIONAL mean in one clause, in each order.
