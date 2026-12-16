# Handoff: rulings-sakes-restrictors

**Status:** IN PROGRESS, 2026-12-16, phase 2 done: C1 (the sakes), C2 (the restrictor trace) and C3 (the witnesses and cites) are committed and green; C4 (the bare restrictors) and C5 (the close) are left.

Story `rulings-sakes-restrictors.md`, items of `grammar-rulings.md#sakes-restrictors`, worked as `grammar-rulings.md#how` says. The engine-diff start record is the start baseline's (`verify --baseline --harness`); `npm run engine-diff -- --diff` after C3 showed 0 differences.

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
| D8 | item 7, each bare `/w/` restrictor beyond the eight `allowed` or `closed` and rejected | C4 | open |
| D9 | item 8, a sentence after a restrictor a reject witness of the hosted stand-in row | C3 | holds |
| D10 | item 9, `hel hael huel`, `hul` / `hum` trace the jobs of `more-occasions.md#more-occasions` | C2 | holds |
| D11 | item 10, the `hem` example matches the parser | preflight | holds |
| D12 | item 11, each bare `hel` … `haom` word `allowed` or `closed` and rejected | C4 | open |
| D13 | item 12, a two-vowel restrictor takes no `-r`, stated and cited | C3 | holds |
| D14 | `grammar-rows --check` for both families; `unassigned-rows --write` leaves no diff | C4, C5 | holds after C3; open for C4 |
| D15 | each changed section's stamp confirmed | C4, C5 | holds after C3; open for C4 |
| D16 | `find.mjs --from REV` lists no broken doc example | C4, C5 | holds after C1 (count 0); open for C4 |
| D17 | `engine-diff --diff` shows only the settled items' changes | C5 | open (0 differences after C3) |
| D18 | the phase report names each item's rule | C5 | open (Facts hold the rules of items 1 to 6, 8 to 10, 12) |
| D19 | `npm run verify -- --changed` passes | C4, C5 | holds after C3; open for C4 |
| D20 | `npm run build` is clean | C5 | open (the phase 2 full verify passed) |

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

## Clusters left

In order. Line numbers as of the phase 2 handoff commit.

1. **C4, the bare restrictors** (D8, D12; D14, D15, D16, D19 for its files). The review-later decision below first, in its own commit with its ledger line (`docs/backlog/agent-decisions.tsv`). Files: `src/grammar/restrictors/core.ts`, `src/grammar/restrictors/occasions.ts`, the engine site (`src/parse/enforce-structure.ts`; `src/interpret/predicate-fns.ts` if the rule stays code), `src/grammar/render-reserved.ts` (a `PLACEMENT` key for each new site), `docs/grammar/beginner/restrictors.md`, `docs/grammar/intermediate/more-occasions.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `src/find/query.test.ts`, `src/round-trip/variant-ratchet-ok.txt`.
   - The engine: a new rejection id for a restrictor (`reading === "restrictor"`, on `/h/` or `/w/`) whose series + ending is outside `TIME_JOINS` (`src/parse/series.ts:42`, the eight taught bare forms) and that has no occasion before it. On `/h/` the occasion run is `restrictorOccasions(units)` (`src/parse/scope.ts:499`); on `/w/` it is the `/w/` word right before the restrictor in its run. `REV` for `find.mjs --from` is the commit before this change (`find.mjs --from HEAD --count` before the commit works, as C1 ran it).
   - The rows: a `closed` reservation row with the new D entry of `docs/meta/design-decisions.md` (take the next free D-id), reject witnesses from Facts, on `restrictors.md#on-the-following-adjective-w` and `more-occasions.md#ranked-with-listed-occasions` or `#more-occasions`; the reservations of `src/grammar/restrictors/core.ts` start at `:175`, those of `occasions.ts` at `:80`. The hand entries at `docs/meta/unassigned-reserved.md:107-108` go, replaced by the generated ones.
   - The pages: `docs/grammar/beginner/restrictors.md:273` (*The bare restrictors mean what they mean on `h`*) stays true of the eight; `docs/grammar/intermediate/more-occasions.md:174-176` and `:256` gain that the rows new on that page need an occasion before them, cited by the new row. The agent summaries at `:91` and `:193` follow.
   - `src/find/query.test.ts` and `src/round-trip/variant-ratchet-ok.txt` hold a bare form each (`grep -rlE '(vowurol|veruvol|vozuyel|guzemel) (h|w)(el|em|ael|aem|ul|um|uel|uem|ol|om|aol|aom|oel|oem|uol|uom)\.' src`); the realizer may write a bare form too (`src/realize/frames-occasion.ts`), which `npm run round-trip -- --check` shows.
   - Then `grammar-rows --check`, `--render --write`, `unassigned-rows --write`, `page-readers -- --write`, and `--confirm` for each section whose stamp fails.
2. **C5, the close** (D14, D15, D16, D17, D18, D19, D20): `engine-diff --diff`, `find.mjs --from REV`, `npm run build`, the style tail on the changed prose (`sakes.md#word-shape`, `bars.md#sake-bars`, `more-occasions.md#unspecified-member-r` and C4's sentences), the full verify, the landing.

## Open files

- `src/grammar/restrictors/core.ts`: C4 adds its reservation row after `:175`; the construction rows are done.
- `src/grammar/restrictors/occasions.ts`: C4 adds its reservation row after `:80`; the construction rows and `prose` are done.
- `docs/grammar/beginner/restrictors.md`: C4's sentence in `#on-the-following-adjective-w` (`:265-335`) if the row cites one there; the generated blocks are current.
- `docs/grammar/intermediate/more-occasions.md`: C4's sentences at `:174-176` and `:256` and their summaries; C3's sentence at `:277` is done.
- `docs/meta/unassigned-reserved.md`: the hand entries at `:107-108` go in C4; the generated entries are current.
- `src/grammar/render-reserved.ts`: `PLACEMENT` (`:38`) needs a key `restrictors|<site>` for each new reservation site (`:137-138` hold the two there now); `unassigned-rows --write` names a missing one.

## Facts

- **Each item's rule, for D18.** Item 1: rule 1 for `-rn`, the page's list of endings for `-rl` / `-rm`. Item 2: Page. Item 3: Text. Item 4: Page. Item 5: rule 6, already read by the reader; the row gained the witness. Item 6: Text. Item 8: rule 4. Item 9: Text. Item 10: already settled. Item 12: rule 4 and Page. Items 7 and 11: rule 3, C4.
- **C1.** `reserved.sakeEndingAfterR` (`open`, `sakeEnding`, `endings: ["rl", "rm", "rn"]`, site `sakes.md#word-shape`) is the new reservation row. The sentence on which sake words are bars is in `bars.md#sake-bars`, not `#bars`, since `#bars` comes before sake bars are taught: *Of the sake words, only a met one stands for what the sake needs. An unmet word (`thu`), a word of advice (`the`) and a motive word (`tho`) set no level, so none of them can be a bar.*
- **C2.** `RESTRICTOR_GROUP` (`src/parse/construction-sets.ts`) maps a series to its group for a restrictor on `-l` / `-m` (`a` onlyWhen, `ua` always, `e` `ae` `u` `ue` set, `o` `ao` `oe` `uo` ranked); `RESTRICTOR_BLANK_GROUP` maps the four `-r` series (`a` `e` `u` sometimes, `o` ranked), and `joinMarkerFeatures` (`src/parse/construction-trace.ts`) reads it for a word whose `ending` is `r`. `restrictor.set` is in `src/grammar/restrictors/occasions.ts`, its first cite on `more-occasions.md#more-occasions`; `restrictor.onlyWhen`, `restrictor.always` and `restrictor.sometimes` stay in `core.ts`.
- **C3.** `more-occasions.md` has two blocks under the `#more-occasions` heading no longer: `reserved.stackedJoinResume` cites `more-occasions.md#unspecified-member-r` and has no `site`. `src/grammar/restrictors/occasions.ts` has `pending: []`.
- **Repro for C4, 2026-12-16** (`npm run -s rejection-of`):
  - item 7: every bare `/w/` restrictor is accepted: `wel wem wael waem wul wum wuel wuem wol wom waol waom woel woem wuol wuom` before `guzemel` (`zazozon wel guzemel.`).
  - item 11: every bare `/h/` restrictor is accepted: `hel hem hael haem hul hum huel huem hol hom haol haom hoel hoem huol huom` after `zazozon vowurol` (`zazozon vowurol hol.`).
  - A two-vowel `-r` restrictor on `/h/` is `reject stackedJoinResume` (`haer huar haor huer hoer huor`); on `/w/` (`zazozon waer guzemel.`) it is a `SentenceParseError` with no id, since the joins row's slots list `z d b v x g h` only.
- **Measured breakage, 2026-12-16**: `find.mjs --seq 'role!=h|b' 'reading=restrictor,role=h,series=e|ae|u|ue|o|ao|oe|uo,ending=l|m' --count` 0, and the same on `/w/` 0 (103 and 7 such restrictors in all, each with an occasion before it). A sentence-first bare one is not in that count; `find.mjs --from REV` after the parser change is the check.
- `RESTRICTOR_CORE` (`src/parse/classify.ts`) is the series + ending list `isRestrictor` reads. `restrictorOccasions(units)` (`src/parse/scope.ts`) gives each `/h/` restrictor its occasion run; `TIME_JOINS` (`src/parse/series.ts`) is the eight bare forms a hooked join bounds.
- A reservation row's group in `unassigned-reserved.md` is keyed `family|site` in `PLACEMENT` (`src/grammar/render-reserved.ts`); a row with a cite takes its first cite as its site.
- A page edit makes its read-by block stale: `npm run page-readers -- --write` before the scoped verify. A new sentence with an absolute needs its verdict (`npm run -s grammar-rows -- --prose PAGE`); one cite's quote may span two sentences.
- The story's Definition of Done names `restrictors.md#unspecified-member-r`; the id is on `more-occasions.md`.

## Decisions settled

- **Items 6 and 9, the trace groups** (autonomous, *Pages and tools in line*): the five ids stay, and a word's group comes from its series and its ending. Built in C2 as Facts state.
- **Item 1, `-rl` and `-rm`** (autonomous, *Following the grammar*): rejected with `-rn` under `sakeEnding`, since the page's list is `-l`, `-m` or `-r` and the parser gave the two no reading. The three are an `open` reservation row, not `closed`: D-36 rules out `-n` only.
- **Item 4, where the sentence goes** (autonomous, *Writing*): `bars.md#sake-bars`, a further cite of `barKind`, since `#bars` teaches no sake bar yet; the summary of `#bars` points to it.
- **Item 5** (autonomous, *Following the grammar*): the reader's reading stands; `barCount` gained the `differ` pair with the bar with no holder.
- **Item 12, the wording** (autonomous, *Writing*): the sentence names two-vowel restrictors by taught words (`hael`, `hual`), as `joins.md#unspecified-member-r-phrase` names `ua`, and shows no rejected spelling.

To settle in C4, in its own commit with a ledger line:

- **Items 7 and 11, the bare restrictors** (review later, *Meanings*, rule 3). Recommendation (medium to high): `closed` and rejected, every bare restrictor outside `hal ham hual huam har her hur hor` and the same eight on `/w/`, `hoel hoem huol huom` and their `/w/` forms included, which the hand entry left out. `more-occasions.md` leaves the bare column of each such row empty, the hand entries of `unassigned-reserved.md` already reserve them because the empty list and the matching standalone join compete, each sense a learner would want has its word (`hal`, `hual`, `her`), and no doc example holds one. `allowed` would mean inventing a reading for 32 spellings that no page states.
