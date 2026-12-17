# Handoff: rulings-sakes-restrictors

**Status:** IN PROGRESS, 2026-12-16, phase 3 done: C4 (the bare restrictors) is committed and green, with its ratchets lowered, and the phase's full verify passed; C5 (the close) is left.

Story `rulings-sakes-restrictors.md`, items of `grammar-rulings.md#sakes-restrictors`, worked as `grammar-rulings.md#how` says. The engine-diff start record is the start baseline's (`verify --baseline --harness`, of the branch's fork from `main`).

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every repro line ran first; settled items recorded | preflight | holds |
| D2 | item 1, `-rn` (and `-rl` / `-rm`) on a sake word rejected by `sakeEnding` | C1 | holds |
| D3 | item 2, `sakes.md#word-shape` states no stacked stance vowel, cited by `sakeStackedVowel` | C1 | holds |
| D4 | item 3, `sakeSlot` anchored where its rule is stated | C1 | holds |
| D5 | item 4, the `barKind` entry lists the unmet, prescription and motive stances | C1 | holds |
| D6 | item 5, `theyomalazun` before `thagom` reads as Alazun's plan | C1 | holds |
| D7 | item 6, `har`, `her`, `hur` each trace their own job | C2 | holds |
| D8 | item 7, each bare `/w/` restrictor beyond the eight `allowed` or `closed` and rejected | C4 | holds |
| D9 | item 8, a sentence after a restrictor a reject witness of the hosted stand-in row | C3 | holds |
| D10 | item 9, `hel hael huel`, `hul` / `hum` trace the jobs of `more-occasions.md#more-occasions` | C2 | holds |
| D11 | item 10, the `hem` example matches the parser | preflight | holds |
| D12 | item 11, each bare `hel` … `haom` word `allowed` or `closed` and rejected | C4 | holds |
| D13 | item 12, a two-vowel restrictor takes no `-r`, stated and cited | C3 | holds |
| D14 | `grammar-rows --check` for both families; `unassigned-rows --write` leaves no diff | C4, C5 | holds after C4; C5 checks it again after the style tail |
| D15 | each changed section's stamp confirmed | C4, C5 | holds after C4; C5 confirms again where the style tail rewords |
| D16 | `find.mjs --from REV` lists no broken doc example | C4, C5 | holds after C4 (count 0) |
| D17 | `engine-diff --diff` shows only the settled items' changes | C5 | open (625 differences after C4, each one meant: Facts) |
| D18 | the phase report names each item's rule | C5 | open (Facts hold every item's rule) |
| D19 | `npm run verify -- --changed` passes | C4, C5 | holds after C4 |
| D20 | `npm run build` is clean | C5 | open (the phase 3 full verify passed) |

## Done items that hold

- D1: phase 1 preflight ran every repro in one `rejection-of` call, one `parse.mjs` call and one `reading.mjs` call.
- D2: phase 2, C1. `sakeEnding` has `slots: [{ endings: ["n", "rl", "rm", "rn"] }]`; `rejection-of` gives `reject sakeEnding` for `zazozon vezuyol thuwatharl.`, `…tharm.`, `…tharn.`, and for `…thuwatherl.` and `…thuwathorl.`; `grammar-rows --check` holds the reject witnesses.
- D3: phase 2, C1. `sakes.md#word-shape` holds *The stance is one vowel, so two vowels in a row after `th` make no sake word.*, the first cite of `sakeStackedVowel`.
- D4: phase 2, C1. `sakeSlot` has no `messageAt` (its first cite, `sakes.md#word-shape`, is the anchor), and `reserved.sakeSlot` has `site: "sakes.md#word-shape"`.
- D5: phase 2, C1. The note of `reserved.barKind` names *an unmet, prescription or motive sake word*; `bars.md#sake-bars` holds the two sentences `barKind` cites; `thobathem` and `thobathom` before `zol` are reject witnesses of both rows.
- D6: phase 2, C1. `barCount` holds `differ: [["zazozon theyomalazun thagom zol bral vavurol.", "zazozon thagom zol bral vavurol."]]`, which `grammar-rows --check` reads differently.
- D7, D10: phase 2, C2. `parse.mjs --constructions`: `har`, `her`, `hur`, `war`, `wer` trace `restrictor.sometimes`; `hel`, `hael`, `hul`, `hum`, `huel` trace `restrictor.set`; `hor` `restrictor.ranked`. `src/parse/construction-registry.test.ts` holds `har` and `hul`.
- D9: phase 2, C3. `zazozon vowurol hal blarl zalazun veruvol.` is a reject witness of `standInHost`, which cites the sentence of `more-occasions.md#occasions-vs-a-dependent-when`; the `pending` entry is gone.
- D11: phase 1 repro; nothing changed for it.
- D13: phase 2, C3. `more-occasions.md#unspecified-member-r` holds *`-r` goes only on a restrictor with one vowel, so a two-vowel restrictor such as `hael` or `hual` can't take it.*, cited by `reserved.stackedJoinResume` (which sits there now) and by the joins row `stackedJoinResume`.
- D8, D12: phase 3, C4. `npm run -s rejection-of` gives `reject bareRestrictor` for each of `hel hem hael haem hul hum huel huem hol hom haol haom hoel hoem huol huom` after `zazozon vowurol` and for each of the same sixteen on `/w/` before `guzemel`; all 32 are reject witnesses of the row `bareRestrictor` (`closed`, D-98), which `grammar-rows --check` holds. The eight bare ones on each letter still parse.
- D14, D15, D16, D19: phase 3, after C4. `grammar-rows --check` on the two restrictor files: 0 findings; `unassigned-rows` current; `more-occasions.md#more-occasions` and `#ranked-with-listed-occasions` confirmed; `find.mjs --from HEAD --count` before the commit: 0; `verify --changed` and the phase's full verify passed.

## Closed files

- `src/grammar/sakes/core.ts`
- `src/grammar/sakes/bars.ts`
- `docs/grammar/beginner/sakes.md`
- `docs/grammar/intermediate/bars.md`
- `src/parse/construction-sets.ts`
- `src/parse/construction-trace.ts`
- `src/parse/construction-sets.test.ts`
- `src/parse/construction-registry.test.ts`
- `src/grammar/dependents/stand-ins.ts`
- `src/grammar/joins/verbs.ts`
- `docs/grammar/beginner/dependents.md` (a stamp only)
- `docs/grammar/beginner/joins.md` (a generated block only)
- `src/grammar/restrictors/core.ts`
- `src/grammar/restrictors/occasions.ts`
- `src/grammar/ids.generated.ts` (generated)
- `src/grammar/render-reserved.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/enforce.ts`
- `src/interpret/predicate-fns.ts`
- `src/parse/invalid-forms.test.ts`
- `src/find/query.test.ts`
- `scripts/lib/test-doc-reads.json` (recorded)
- `src/round-trip/round-trip-ratchet-ok.txt`, `src/round-trip/variant-ratchet.json`, `src/round-trip/variant-ratchet-ok.txt`, `src/round-trip/variant-ratchet-notes.tsv` (tool output)
- `docs/meta/design-decisions.md`
- `docs/meta/unassigned-reserved.md`
- `docs/backlog/agent-decisions.tsv`
- `docs/grammar/beginner/restrictors.md` (C4 needed no edit there: Beginner teaches only bare forms that stay words)

## Clusters left

1. **C5, the close** (D14, D15, D16, D17, D18, D19, D20). Files: `docs/grammar/intermediate/more-occasions.md`, and the wording of `docs/grammar/beginner/sakes.md` and `docs/grammar/intermediate/bars.md` in the style tail only.
   - The style tail (`style-editor`) on the prose the story wrote: `sakes.md#word-shape`, `bars.md#sake-bars`, `more-occasions.md#unspecified-member-r`, `more-occasions.md#more-occasions` and `more-occasions.md#ranked-with-listed-occasions` (the sentences under Facts). A reworded sentence that a row cites needs its quote changed with it in the row's file (`src/grammar/sakes/core.ts`, `src/grammar/sakes/bars.ts`, `src/grammar/restrictors/occasions.ts`, `src/grammar/joins/verbs.ts`), then `npm run -s grammar-rows -- --prose PAGE`, `grammar-rows --render --write`, `--confirm` for each section reworded, `unassigned-rows --write` and `page-readers -- --write`.
   - `npm run engine-diff -- --diff`: after C4 it showed 625 differences, all meant (Facts); the style tail changes none.
   - `node scripts/find.mjs --from REV --count`, `REV` the commit before `rulings-sakes-restrictors C1: the sakes settled on their rows (items 1 to 5)` (the first parser change); 0 after C1 and 0 after C4.
   - The full verify (it runs `npm run build`), the phase report with each item's rule (Facts), the landing.

## Open files

- `docs/grammar/intermediate/more-occasions.md`: the style tail only; its sentences, summaries, blocks and stamps are current.

## Facts

- **Each item's rule, for D18.** Item 1: rule 1 for `-rn`, the page's list of endings for `-rl` / `-rm`. Item 2: Page. Item 3: Text. Item 4: Page. Item 5: rule 6, already read by the reader; the row gained the witness. Item 6: Text. Item 7: rule 3, `closed` under D-98. Item 8: rule 4. Item 9: Text. Item 10: already settled. Item 11: rule 3, `closed` under D-98. Item 12: rule 4 and Page.
- **C1.** `reserved.sakeEndingAfterR` (`open`, `sakeEnding`, `endings: ["rl", "rm", "rn"]`, site `sakes.md#word-shape`) is the new reservation row. The sentence on which sake words are bars is in `bars.md#sake-bars`, not `#bars`: *Of the sake words, only a met one stands for what the sake needs. An unmet word (`thu`), a word of advice (`the`) and a motive word (`tho`) set no level, so none of them can be a bar.* `sakes.md#word-shape` holds *The stance is one vowel, so two vowels in a row after `th` make no sake word.*
- **C2.** `RESTRICTOR_GROUP` and `RESTRICTOR_BLANK_GROUP` (`src/parse/construction-sets.ts`) map a restrictor's series to its trace group by its ending; `restrictor.set` is in `src/grammar/restrictors/occasions.ts`.
- **C3.** `more-occasions.md#unspecified-member-r` holds *`-r` goes only on a restrictor with one vowel, so a two-vowel restrictor such as `hael` or `hual` can't take it.*, cited by `reserved.stackedJoinResume` and the joins row `stackedJoinResume`.
- **C4, the row.** `bareRestrictor` (`src/grammar/restrictors/occasions.ts`): shape `predicate`, `predicate: "enforceRestrictorOccasion"`, `status: "closed"`, `decision: "D-98"`, eight slots (`letters: ["h", "w"]`, `set: "parser.JOIN_SERIES"`, one root each of `e ae u ue o ao oe uo`, `endings: ["l", "m"]`), 38 reject and 10 accept witnesses. Its four cites, which the style tail must keep in step: on `more-occasions.md#more-occasions`, *Each of them needs at least one occasion before it, and with none it isn't a word.*, *With no occasion to list, use `hal`, `hual` or one of the `-r` words.* and *A word that needs an occasion on `/h/` needs one on `/w/` too.*; on `more-occasions.md#ranked-with-listed-occasions`, *Each of the eight ranks the occasions before it, so it needs at least one, on `/h/` and on `/w/`. With no occasion before it, none of them is a word.* Its group in `unassigned-reserved.md` is the `PLACEMENT` key `restrictors|more-occasions.md#more-occasions`; the two hand entries there are gone.
- **C4, the engine.** `restrictorVisitor(citation)` (`src/parse/enforce-structure.ts`) is the last walk of `enforceResult` (`src/parse/enforce.ts`), after every other rule, so no sentence already rejected changed its id. `enforceRestrictorOccasion(word, listed)` throws `bareRestrictor` for a restrictor that is not listed, is no hooked join, and whose series + ending is outside `TIME_JOINS`. Listed means: on `/h/`, in `restrictorOccasions(units)` of its clause, island or verb-list unit list, or right after the `/h/` word a list's join shares (`zazozon vowurol veruvol val herulal hol.`: `herulal` is in `shared`, `hol` in `sharedUnits`); on `/w/`, the word before it in its run of modifiers is no restrictor. A frame word or an earlier restrictor before it lists nothing (`zazozon vowurol helam hol.`, `zazozon vowurol herulal hezem hel.`, `zazozon vowurol hal hol.` are rejected). `citesOneWord(result)` exempts a phrase of the one `/h/` word with no end mark (`hol`), which still glosses `h-when-ranked`; `hol.` keeps `shortReplyNoSentence`.
- **C4, the harness.** `npm run engine-diff -- --diff` after C4: 625 differences, namely 425 `sub: accept to reject`, each `reject bareRestrictor` and each a restrictor right after a frame word (`huvur huvum huvul howar howam howal hodam hezem helam hawur hawum hawul haver havem havel haram hahom`, 25 each); 169 `realize: removed`, the variants that held a bare restrictor; 31 `realize: added`, the variants sampled in their place. No `rejection changed` line. The variant ratchet took three rises by one as coverage (`hookJob:extraNoun`, `hookJob:span`, `slot:newMember`): gap kinds it already held, on newly sampled variants.
- A page edit makes its read-by block stale: `npm run page-readers -- --write` before the scoped verify. A new sentence with an absolute needs its verdict (`npm run -s grammar-rows -- --prose PAGE`); one cite's quote may span two sentences. An agent summary may hold a rejection id only when its own section's row block shows it (`npm run -s lint:agent-summaries`).
- The story's Definition of Done names `restrictors.md#unspecified-member-r`; the id is on `more-occasions.md`.

## Decisions settled

- **Items 6 and 9, the trace groups** (autonomous, *Pages and tools in line*): the five ids stay, and a word's group comes from its series and its ending. Built in C2 as Facts state.
- **Item 1, `-rl` and `-rm`** (autonomous, *Following the grammar*): rejected with `-rn` under `sakeEnding`, since the page's list is `-l`, `-m` or `-r` and the parser gave the two no reading. The three are an `open` reservation row, not `closed`: D-36 rules out `-n` only.
- **Item 4, where the sentence goes** (autonomous, *Writing*): `bars.md#sake-bars`, a further cite of `barKind`, since `#bars` teaches no sake bar yet; the summary of `#bars` points to it.
- **Item 5** (autonomous, *Following the grammar*): the reader's reading stands; `barCount` gained the `differ` pair with the bar with no holder.
- **Item 12, the wording** (autonomous, *Writing*): the sentence names two-vowel restrictors by taught words (`hael`, `hual`), as `joins.md#unspecified-member-r-phrase` names `ua`, and shows no rejected spelling.
- **Items 7 and 11, the bare restrictors** (review later, *Meanings*, rule 3; ledger line `rulings-sakes-restrictors-1`, medium): `closed` under D-98 and rejected, all sixteen words on each letter, `hoel` … `huom` included. The page leaves their bare column empty, the hand entries already reserved them because the empty list and the matching standalone join compete, and each sense has its word. Only bare `huel` had a natural reading (*anytime*, which `her` says); the ledger line names it for the review.
- **What counts as an occasion** (autonomous, *Following the grammar*): the reader's own list on `/h/`, so a frame word or an earlier restrictor before the word lists nothing; the `/h/` word a join shares counts, though the reader's list does not hold it, so no sentence that names an occasion is refused (a follow-up names the reader's side).
- **A cited word** (autonomous, *Pages and tools in line*): a phrase of the one word with no end mark still parses, as a lone join word does, so the tools that gloss a cited form are unchanged.
- **The check runs last** (autonomous, *Code shape*): a walk of its own after every other rule, so a sentence already rejected keeps its id and the harness diff holds only new rejections.
