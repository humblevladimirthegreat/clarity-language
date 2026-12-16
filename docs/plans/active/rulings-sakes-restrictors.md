# Handoff: rulings-sakes-restrictors

**Status:** IN PROGRESS, 2026-12-16, phase 1 done: the preflight only (the repro, the map, the decisions); no cluster started, and no file but this one changed.

Story `rulings-sakes-restrictors.md`, items of `grammar-rulings.md#sakes-restrictors`, worked as `grammar-rulings.md#how` says. The engine-diff start record is the phase 1 baseline's (`verify --baseline --harness`, head `8c9a35d52`).

## Work map

| Id | Definition of Done item | Cluster | State |
|----|-------------------------|---------|-------|
| D1 | every repro line ran first; settled items recorded | preflight | holds |
| D2 | item 1, `-rn` (and `-rl` / `-rm`) on a sake word rejected by `sakeEnding` | C1 | open |
| D3 | item 2, `sakes.md#word-shape` states no stacked stance vowel, cited by `sakeStackedVowel` | C1 | open |
| D4 | item 3, `sakeSlot` anchored where its rule is stated | C1 | open |
| D5 | item 4, the `barKind` entry lists the unmet, prescription and motive stances | C1 | open |
| D6 | item 5, `theyomalazun` before `thagom` reads as Alazun's plan | C1 | settled in the reader already (Facts); C1 adds the `differ` witness |
| D7 | item 6, `har`, `her`, `hur` each trace their own job | C2 | open |
| D8 | item 7, each bare `/w/` restrictor beyond the eight `allowed` or `closed` and rejected | C4 | open |
| D9 | item 8, a sentence after a restrictor a reject witness of the hosted stand-in row | C3 | open |
| D10 | item 9, `hel hael huel`, `hul` / `hum` trace the jobs of `more-occasions.md#more-occasions` | C2 | open |
| D11 | item 10, the `hem` example matches the parser | preflight | holds, already settled (Facts) |
| D12 | item 11, each bare `hel` … `haom` word `allowed` or `closed` and rejected | C4 | open |
| D13 | item 12, a two-vowel restrictor takes no `-r`, stated and cited | C3 | open |
| D14 | `grammar-rows --check` for both families; `unassigned-rows --write` leaves no diff | each cluster | open |
| D15 | each changed section's stamp confirmed | each cluster | open |
| D16 | `find.mjs --from REV` lists no broken doc example | C1, C4 | open |
| D17 | `engine-diff --diff` shows only the settled items' changes | C5 | open |
| D18 | the phase report names each item's rule | C5 | open |
| D19 | `npm run verify -- --changed` passes | each cluster | open |
| D20 | `npm run build` is clean | C5 | open |

## Done items that hold

- D1: phase 1 preflight ran every repro in one `rejection-of` call, one `parse.mjs` call and one `reading.mjs` call; the outputs that matter are under Facts.
- D11: phase 1 repro, `node scripts/parse.mjs 'zazozon vowurol herulal hanurul hem.'` gives `z-Azozon | v-walk | h-rain | h-night | h-when-one.open`, and `more-occasions.md#more-occasions` now shows that gloss with *Azozon walks either when it rains or at night, or never.* Nothing changes for it.

## Closed files

None yet.

## Clusters left

In order. Sizes from `outline --cluster`; line numbers as of `8c9a35d52`. Phase 1 read every slice named here to build the map and edited none.

1. **C1, the sakes** (D2, D3, D4, D5, D6; about 15k; D14, D15, D16, D19 for its files). Files: `src/grammar/sakes/core.ts`, `src/grammar/sakes/bars.ts`, `docs/grammar/beginner/sakes.md`, `docs/grammar/intermediate/bars.md`, `docs/meta/unassigned-reserved.md` (generated entries only).
   - `src/grammar/sakes/core.ts:42-57`, `sakeSlot`: `messageAt` from `sakes.md#sake-inventory` to `sakes.md#word-shape`, its first cite; `:313-325`, `reserved.sakeSlot`: `site` the same way, so its block leaves `#sake-inventory` (`docs/grammar/beginner/sakes.md:46-55`). The comment at `:40-41` goes. No test names the anchor (`grep -rl 'sakes.md#sake-inventory' src` finds no test file); the engine-diff shows the anchor on each `sakeSlot` rejection.
   - `:59-72`, `sakeStackedVowel`: its cite becomes a new sentence of `sakes.md#word-shape`, added after the paragraph at `docs/grammar/beginner/sakes.md:315` (the stance is one vowel; two in a row after `th` make no sake word; no forward reference to feelings), and the agent summary at `:256` gains it. The row stays `open`.
   - `:73-86`, `sakeEnding`: `slots: [{ endings: ["n", "rl", "rm", "rn"] }]`, the three spellings as rejects, the comment at `:73-74` rewritten; `enforceWordRow("sakeEnding", …)` at `src/parse/enforce-word.ts:379` reads the row, so no code change is expected (probe first: a word's `ending` is `rl`, as `find.mjs`'s `ending` key lists). After `reserved.sakeEnding` (`:326-338`, `closed`, D-36, `-n` only) a new `open` reservation row for the three, with a `note`, so `unassigned-rows --write` lists them.
   - `src/grammar/sakes/bars.ts:114-139`, `barKind`: reject witnesses for prescription and motive (`thobathem`, `thobathom` before `zol`; probe them first) beside the unmet one at `:137`, and a cite for the new page sentence; `:140-160`, `reserved.barKind`: the `note` names an unmet, prescription or motive sake word, with the same rejects. `docs/grammar/intermediate/bars.md:121` gains the sentence (only a met sake word sets a level), and the agent summary at `:40` the three stances; check the links with `lint:forward-links` if the sentence links to `ought-for-a-sake.md` or `for-a-sake.md`.
   - `src/grammar/sakes/bars.ts:166-183`, `barCount`: `differ: [["zazozon theyomalazun thagom zol bral vavurol.", "zazozon thagom zol bral vavurol."]]`.
   - Then `grammar-rows --check` on the two files, `--render --write`, `unassigned-rows --write`, and `--confirm` for `sakes.md#word-shape`, `sakes.md#sake-inventory`, `bars.md#bars`.
2. **C2, the restrictor trace** (D7, D10; D14, D15, D19 for its files). Files: `src/parse/construction-sets.ts`, `src/parse/construction-trace.ts`, `src/parse/construction-sets.test.ts`, `src/parse/construction-registry.test.ts`, `src/grammar/sets.generated.ts` and `src/grammar/ids.generated.ts` (through `npm run grammar-sets`), `src/grammar/restrictors/core.ts`, `src/grammar/restrictors/occasions.ts`, and the generated blocks of `docs/grammar/beginner/restrictors.md` and `docs/grammar/intermediate/more-occasions.md`.
   - `src/parse/construction-sets.ts:89-101`, `RESTRICTOR_GROUP` (series to group): `u` moves to `set`, and an `-r` table beside it gives `a`, `e`, `u` `sometimes` and `o` `ranked`; `src/parse/construction-trace.ts:132` reads the `-r` table for a word ending `r`; `src/parse/construction-sets.test.ts:43` holds the strays test.
   - `src/grammar/restrictors/core.ts:91-121`, `restrictor.onlyWhen`: the accept `zalazun veruvol har.` goes to `restrictor.sometimes`. `:145-161`, `restrictor.sometimes`: gains `zalazun veruvol har.`, `zahelan vowurol her.`, `zalazun wer guzemel.`, the `her` cite and the `differ` of `her` and `hual` from `restrictor.set`, and a cite for `har`; loses the `hul` / `hum` accepts, the `more-occasions.md` cite and the `differ` of `hul` and `hual`, which go to `restrictor.set`. `:162-196`, `restrictor.set`: moves to `src/grammar/restrictors/occasions.ts`, its first cite on `more-occasions.md#more-occasions`. The comments at `:87-90`, `:146`, `:163` and `occasions.ts:8-10` follow.
   - Then `npm run grammar-sets`, `grammar-rows --check`, `--render --write`, and `--confirm` for `restrictors.md#only-when-never-hal`, `restrictors.md#sometimes-anytime-some-other-time`, `more-occasions.md#more-occasions`.
3. **C3, the witnesses and cites** (D9, D13; D14, D15, D19 for its files). Files: `src/grammar/dependents/stand-ins.ts`, `src/grammar/joins/verbs.ts`, `src/grammar/restrictors/occasions.ts`, `docs/grammar/intermediate/more-occasions.md`.
   - `src/grammar/dependents/stand-ins.ts:144`, `standInHost`: the reject witness `zazozon vowurol hal blarl zalazun veruvol.` and a further cite, `more-occasions.md#occasions-vs-a-dependent-when`, *A restrictor closes a list of occasion words and isn't a hinge, so no sentence can follow it as its occasion.* (`docs/grammar/intermediate/more-occasions.md:63`); the `pending` entry for that sentence at `src/grammar/restrictors/occasions.ts:69` goes.
   - `src/grammar/restrictors/occasions.ts:44-55`, `reserved.stackedJoinResume`: a cite for a new sentence in the paragraph at `docs/grammar/intermediate/more-occasions.md:259` (only the four single vowels take `-r`; a restrictor of two vowels with `-r`, `haer` or `huar`, is no word), its `site` to `more-occasions.md#unspecified-member-r`, and the agent summary at `:257` gains it; `src/grammar/joins/verbs.ts:201`, `stackedJoinResume`: an `/h/` reject witness if it has none.
   - Then `--check`, `--render --write`, `unassigned-rows --write`, and `--confirm` for `more-occasions.md#occasions-vs-a-dependent-when`, `more-occasions.md#unspecified-member-r`, `more-occasions.md#defined-core-full`, and the stand-in row's section.
4. **C4, the bare restrictors** (D8, D12; D14, D15, D16, D19 for its files). The review-later decision below first, in its own commit with its ledger line (`docs/backlog/agent-decisions.tsv`). Files: `src/grammar/restrictors/core.ts`, `src/grammar/restrictors/occasions.ts`, the engine site (`src/parse/enforce-structure.ts`; `src/interpret/predicate-fns.ts` if the rule stays code), `docs/grammar/beginner/restrictors.md`, `docs/grammar/intermediate/more-occasions.md`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `src/find/query.test.ts`, `src/round-trip/variant-ratchet-ok.txt`.
   - The engine: a new rejection id for a restrictor (`reading === "restrictor"`, on `/h/` or `/w/`) whose series + ending is outside `TIME_JOINS` (`src/parse/series.ts:42`, the eight taught bare forms) and that has no occasion before it. On `/h/` the occasion run is `restrictorOccasions(units)` (`src/parse/scope.ts:499`); on `/w/` it is the `/w/` word right before the restrictor in its run. `REV` for `find.mjs --from` is the commit before this change.
   - The rows: a `closed` reservation row with the new D entry of `docs/meta/design-decisions.md` (take the next free D-id), reject witnesses from Facts, on `restrictors.md#on-the-following-adjective-w` and `more-occasions.md#ranked-with-listed-occasions` or `#more-occasions`. The hand entries at `docs/meta/unassigned-reserved.md:107-108` go, replaced by the generated ones.
   - The pages: `docs/grammar/beginner/restrictors.md:277` (*The bare restrictors mean what they mean on `h`*) stays true of the eight; `docs/grammar/intermediate/more-occasions.md:172-174` and `:254` gain that the rows new on that page need an occasion before them, cited by the new row.
   - `src/find/query.test.ts` and `src/round-trip/variant-ratchet-ok.txt` hold a bare form each (`grep -rlE '(vowurol|veruvol|vozuyel|guzemel) (h|w)(el|em|ael|aem|ul|um|uel|uem|ol|om|aol|aom|oel|oem|uol|uom)\.' src`); the realizer may write a bare form too (`src/realize/frames-occasion.ts`), which `npm run round-trip -- --check` shows.
5. **C5, the close** (D14, D15, D16, D17, D18, D19, D20): `engine-diff --diff`, `find.mjs --from REV`, `npm run build`, the style tail on the changed prose, the full verify, the landing.

## Open files

None.

## Facts

- **Repro, 2026-12-16** (`npm run -s rejection-of`):
  - item 1: `zazozon vezuyol thuwatharl.` / `…tharm.` / `…tharn.` each `accept z-Azozon | v-tell | th-competence-th-met`; `…thuwathan.` `reject sakeEnding`. `find.mjs --word xFamily=sake,ending=rl|rm|rn --count`: 0.
  - item 2: `zazozon guwathaol.` `reject sakeStackedVowel`; no sentence of `sakes.md#word-shape` states it.
  - item 3: `sakeSlot` has `messageAt: "sakes.md#sake-inventory"`, and `reserved.sakeSlot` has that `site`; the rule is stated in `#word-shape` (*The same word goes in two places.*) and `#personal-possession`.
  - item 4: `zazozon thobathum zol bral vavurol.` `reject barKind`; the note of `reserved.barKind` and the paragraph *A stance that sets no value can't be a bar.* of `bars.md#bars` name no sake stance.
  - item 5: `node scripts/parse.mjs 'zazozon theyomalazun thagom zol bral vavurol.'` gives `[z-Azozon | th-CLUES-Alazun | th-plan-itinerary | z-rank/more | b-later] | v-arrival`, the gloss `holder.md#holder-plans-and-motives` shows for the same two words on a clause. `node scripts/reading.mjs log` reads the bar as `thagom (bar slot:bar "thagom" inner (holder xFamily:holder "theyomalazun" party theyomalazun (named) inner (stance overlay:evidential:th "theyomalazun" member channel holderHost)))`: the holder frame with Alazun as its party, inside the bar. So the reader already reads it as Alazun's plan; the solver leaves every bar (`left noRow slot:bar`, with or without a holder). No row holds a witness of the reading.
  - item 6 and 9 (`parse.mjs --constructions`): `har` traces `restrictor.onlyWhen`, `her` `restrictor.set`, `hur` `restrictor.sometimes`, `hor` `restrictor.ranked`; `hel`, `hem`, `hael`, `huel` trace `restrictor.set`, `hul` and `hum` `restrictor.sometimes`.
  - item 7: every bare `/w/` restrictor is accepted: `wel wem wael waem wul wum wuel wuem wol wom waol waom woel woem wuol wuom` before `guzemel`.
  - item 8: `zazozon vowurol hal blarl zalazun veruvol.` `reject standInHost`.
  - item 10: see D11.
  - item 11: every bare `/h/` restrictor is accepted: `hel hem hael haem hul hum huel huem hol hom haol haom hoel hoem huol huom` after `zazozon vowurol`.
  - item 12: `zazozon vowurol haer.` (and `huar`, `haor`, `huer`) `reject stackedJoinResume`.
- **Measured breakage, 2026-12-16**: `find.mjs --seq 'role!=h|b' 'reading=restrictor,role=h,series=e|ae|u|ue|o|ao|oe|uo,ending=l|m' --count` 0, and the same on `/w/` 0 (103 and 7 such restrictors in all, each with an occasion before it). A sentence-first bare one is not in that count; `find.mjs --from REV` after the parser change is the check.
- `RESTRICTOR_CORE` (`src/parse/classify.ts`) is the series + ending list `isRestrictor` reads; `RESTRICTOR_GROUP` (`src/parse/construction-sets.ts`) maps a series to one of `RESTRICTOR_CONSTRUCTIONS` (`onlyWhen`, `always`, `sometimes`, `set`, `ranked`), read by `joinMarkerFeatures` (`src/parse/construction-trace.ts`). `restrictorOccasions(units)` (`src/parse/scope.ts`) gives each `/h/` restrictor its occasion run; `TIME_JOINS` (`src/parse/series.ts`) is the eight bare forms a hooked join bounds.
- The story's Definition of Done names `restrictors.md#unspecified-member-r`; the id is on `more-occasions.md`.

## Decisions settled

- **Items 6 and 9, the trace groups** (autonomous, *Pages and tools in line*): the five ids stay, and a word's group comes from its series and its ending. `har`, `her` and `hur` trace `restrictor.sometimes`, the row of `restrictors.md#sometimes-anytime-some-other-time`, whose summary already names the three; `hel` / `hem`, `hael` / `haem`, `hul` / `hum` and `huel` / `huem` trace `restrictor.set`, whose summary names *set / invert / inclusive*, and the row moves to `more-occasions.md#more-occasions` (its first cite, in `restrictors/occasions.ts`). `hor` stays on `restrictor.ranked`, which cites `more-occasions.md#unspecified-member-r`. No new id: no page teaches a job the five do not name.
- **Item 1, `-rl` and `-rm`** (autonomous, *Following the grammar*): rejected with `-rn` under `sakeEnding`, since the page's list is `-l`, `-m` or `-r` and the parser gives the two no reading (the gloss drops the ending).
- **Item 5** (autonomous, *Following the grammar*): the reader's reading stands; the row gains a `differ` pair with the bar with no holder, so the build holds the reading.

To settle in C4, each in its own commit with a ledger line:

- **Items 7 and 11, the bare restrictors** (review later, *Meanings*, rule 3). Recommendation (medium to high): `closed` and rejected, every bare restrictor outside `hal ham hual huam har her hur hor` and the same eight on `/w/`, `hoel hoem huol huom` and their `/w/` forms included, which the hand entry left out. `more-occasions.md` leaves the bare column of each such row empty, the hand entries of `unassigned-reserved.md` already reserve them because the empty list and the matching standalone join compete, each sense a learner would want has its word (`hal`, `hual`, `her`), and no doc example holds one. `allowed` would mean inventing a reading for 32 spellings that no page states.
