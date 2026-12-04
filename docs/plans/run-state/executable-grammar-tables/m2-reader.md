# M2: reader and scope survey

What the scope stage and the reader decide by table today, the fields a family row needs to hold it, which closed sets the reader gives a job and which only a spelling, and the worklist for the three pilot pages (`join-relations.md`, `discourse-hooks.md`, `holder.md`). Surveyed at commit `bb72fba1`. Every code entry is `file:line` at that commit. The plan is `executable-grammar-tables.md`; the pilot evidence is `pilot-join-relations.md`, `pilot-discourse-hooks.md` and `pilot-holder.md` in `docs/proposals/run-state/checkable-section-rules/`.

## 1. The tables

| Table | Where | Row today | Read by |
|---|---|---|---|
| Classification, non-frame rows | [`classes.ts:22-162`](../../../../src/interpret/classes.ts) `OTHER_ROWS` | key → `{ cls, anchor }`; `cls` is `frame:<family>`, `detail:<kind>`, `label`, `link` or `structure` | `classOf` (`classes.ts:164`), every reader `link()` (`src/interpret/read-context.ts:408`) |
| Classification, frame rows | [`scope.ts:50-120`](../../../../src/parse/scope.ts) `FRAME_KEYS` | key → `{ family, reach, anchor }`; `reach` ∈ `clause adjective list noun word nested`; only `clause` pairs (`scope.ts:239-243`) | `classes.ts:156-161` spreads them into `CLASSES` |
| Construction id → class key | `classes.ts:179-306` (`SENTENCE` regexes, `TOKEN` map, `constructionKey` switch) | code: a regex list and a switch | `classes.test.ts` (every id maps to a row) |
| Family profiles | [`scope-profiles.ts:121-232`](../../../../src/parse/scope-profiles.ts) `PROFILES` | one per family that pairs: `seat`, `order`, `orderAnchor`, `remark`, `escapes`, `underForce`, `holderSeam`, `seamHost`, `text`, `members`, `self` | `derivePairRows` (`scope-profiles.ts:405`), `carry.ts` (`membersWhere`, `holderOwned`) |
| Pair exceptions | `scope-profiles.ts:240-275` `EXCEPTIONS` | `{ id, pair, kind, cases, reason }`: 4 rows | `derive` (`scope-profiles.ts:350`) |
| Pair table | `scope.ts:171` `PAIR_ROWS` | derived, never hand-written: rule order exception, call, edge, escape-each-other, escape, covers, seam word, member case, text (`scope-profiles.ts:349-395`) | `orderPair` (`scope.ts:198-226`) |
| Pair code outside the table | `scope.ts:198-203` (holder over its own seam host, `wordShape`); `scope.ts:205-206` (two tone marks commute); `scope.ts:187` `DEFAULT_ROW` (text order for a pair with no row, e.g. two holders); `scope.ts:189-192` `mayRightBefore` (drops `MAY_BEFORE` unless adjacent); `scope.ts:174` `NEVER_PAIRS` (`bar quote unknown`) | code | |
| Boundaries | [`boundaries.ts:62-161`](../../../../src/parse/boundaries.ts) `BOUNDARIES` | `NestedKind` (7) × `BoundaryColumn` (8) = 56 cells; cell `passes(via) | blocks | unstated(today)` with anchor | `crosses` (`boundaries.ts:175`), `clauseScopes` |
| Discourse slots | [`discourse-slots.ts:97-190`](../../../../src/parse/discourse-slots.ts) `DISCOURSE_SLOTS` | 7 slots × (5 end events + kept + quote + aside), plus `setBy`, `readBy.links`, `anchors` | `carriedFrames` (`carry.ts`), `pointBackLinks` (`read.ts`), `slotOfLink` |
| Reader rules | [`interpreter.md#reader-rules`](../../../meta/interpreter.md#reader-rules) (lines 708-719) | prose, 9 rules; rules 2, 3, 8 are table-driven already (tree nesting, pair table, unknown row); rules 1 and 9 are code (`read-clauses.ts`, `read-reply.ts`) | |
| Valued links | `read-context.ts:406` `VALUED_LINKS` (`linker discourse hookResume polar standIn standInBack`) | a link of one word carries `values.gloss` from the morph gloss tables (`read-context.ts:417-440`) | the solver |

The scope statements (`interpreter.md` lines 389-587) are quoted page sentences per family; the family profiles cite their anchors. No code reads the statements; a test checks the derived pair rows against the old hand table (`interpreter.md` line 936).

## 2. Draft types

A family row, one per `FrameFamily` (`scope.ts:21-42`, 21 families; `bar quote unknown` never pair). Every field below holds something a table or a code path above decides today.

```ts
type Cite = { anchor: string; quote?: string };          // quote: the page sentence (scope statements)

type FamilyRow = {
  family: FrameFamily;
  anchor: string;                                         // interpreter.md#frame-families, e.g. holder.md#naming-a-holder
  // what the scope stage reads (PROFILES)
  seat: "edge" | "body";
  order: "text" | "covers" | "commutes"; orderCite?: Cite;
  remark?: Cite;                                          // escapes force; two remarks commute
  escapes?: { holder?: Cite };                            // stays the speaker's under a holder
  underForce?: Cite;                                      // anchor of the act-word-over-it row
  holderSeam?: Cite;                                      // the holder over it is fixed by word shape
  seamHost?: true;                                        // its word may carry the seam
  self?: true;                                            // two frames of it have a row
  textCites?: { cites: Cite[]; with?: FrameFamily[]; except?: FrameFamily[] }[];
  members?: MemberRow[];
  never?: true;                                           // NEVER_PAIRS: bar, quote, unknown
  // the forms that are this family (FRAME_KEYS rows)
  forms: { key: ClassKey; reach: FrameReach; anchor: string }[];
  // what crosses a period or a boundary (today: boundaries.ts columns and discourse slots, code in carry.ts)
  boundaryColumn: "outerFrames" | "holder" | "binder" | "tone";   // holder → holder, binder → binder, tone-mark attitude → tone
  carries?: { slot: "carriedFrame" | "supposition"; members?: string[]; cite: Cite };  // channel, holder, NOTIONAL
  // reader rule 9 (a short reply rebuilds the clause before)
  inShortReply: "carried" | "dropped";                    // edge families and /th/ words drop; a graded /th/ host carries
  claims?: false;                                         // whole family; today only per member (aim, greeting)
  // M3's fields (wraps, asks) go here; not surveyed in M2
};

type MemberRow = {
  id: string;                                             // "channel", "may", "former", "aim", "feeling", "repeat", ...
  member?: FrameMember;                                   // resolve-stage tag a pair case matches on
  keys?: ClassKey[];                                      // class keys that are this member
  feeling?: true;
  escapes?: ("holder" | "carried")[];
  claims?: false;
  cases?: { with: FrameFamily; order: "commutes" | "over"; cites: Cite[] }[];
  anchor: string;
};

type ClassRow = { key: ClassKey; cls: ClassName; anchor: string; reach?: FrameReach; constructions: string[] };
```

Three things stay clause-level lists, not family fields: the pair `EXCEPTIONS` (4), the boundary table (7 × 8 cells: its rows are nested kinds, not families), and the discourse-slot table (7 slots; only `carriedFrame` and `supposition` are set by a family).

Rules no field holds today (code that would stay a named function or need a field):

- the holder over its own host word, `wordShape` (`scope.ts:199-203`): could be `holderSeam` read for the host frame itself;
- two tone marks commute (`scope.ts:205-206`): an `attitude` member `tone` with `cases: [{ with: "attitude", order: "commutes" }]` and a same-member condition, which `MemberCase` cannot state (it matches one side only);
- `mayRightBefore` (`scope.ts:189-192`): an adjacency condition on a text cite, which `textCites` cannot state;
- `overlayFrame` member tags (`scope.ts:245-249`) map overlay kinds to members by code; a `MemberRow.keys` list would hold it;
- the seam host is any `/th/` overlay row under the holder word (`scope.ts:252-262`), while the parser admits only `HOLDER_HOST_KINDS` `evidential may notional` (`src/parse/classify.ts:561`); a `seamHost` field on the family plus the overlay kinds on the member would hold both;
- the construction-id → class-key map (`classes.ts:179-306`) becomes a `classKey` field on each construction row (M1's table).

## 3. Closed sets: job or spelling

Probe: `tmp/scratch/m2-probe.txt` (69 cases, one `reading.mjs probe` run; output `tmp/scratch/m2-probe.out`) and one `reading.mjs --json` call on 12 sentences. A *job* here is a meaning value the reader writes (`values.gloss`, `ask`) that the solver acts on; a *spelling* is only the form's own parts (`series`, `ending`, the word text).

| Set | Reader writes | Job or spelling | Probe (verdict of the question) |
|---|---|---|---|
| `closed:linker` (`xahom`, `xezem`, `xavedam`) | `unit:linker`, `values.gloss` (`therefore`) | job (gloss from `LINKER_ENGLISH`) | all three: `? zalazun vezuvel.` yes |
| `closed:polar` (`yaol`, `yuol`) | `edge:polar`, `series`, `ending`, `gloss` (`no`) | job | `yaol.` yes, `yuol.` no |
| `closed:turn` (`yal`, `yel`, `yol`) | `edge:force`, `series`, `ending`; `yel` adds `ask: yesNo` | spelling (only `ask` is a job) | written act word: whole reading **left** (`noRow edge:force`), verdict unknown |
| `closed:stance` (`yam`, `yar`) | `edge:force`, `series`, `ending` | spelling | left, `noRow edge:force` |
| `closed:pronoun` | a term (anaphor), no frame or link | n/a | `uwen vowurol.` is rejected (no role letter); the role form is `zuwen` |
| discourse hooks (`HOOK_JOB`) | `edge:hook` / `hookJob:discourse`, `series`, `ending`, `gloss` (`instead`) | job, but the gloss is 1:1 with the spelling | `al`, `ul`, `aol`: earlier claim still yes; `el`, `ur`: unknown (the solver retracts) |
| in-clause hooks (`HOOK_IN_CLAUSE`) | `hookJob:clause`, `series`, `ending`, `part` | spelling | `zuhunam al zazozon vowurol.` → `? zuhunam vowurol.` yes |
| join-relations (`JOIN_RELATION`) | `lexReading:joinRelation`, `series`, `gloss` (`without`), `ending` | job (gloss) | `gan` → `? zugedal gan bluwedal.` yes; `guan` → unknown |
| holder seam | `xFamily:holder` (`ending` only) + host `overlay:evidential:th` (`gloss`) | host job; holder has no job | seam: `? zalazun vudurul.` unknown; no seam: yes |
| restrictor (`RESTRICTOR_CORE`) | `lexReading:restrictor`, `series`, `ending` | spelling | `hal` → no; `har` → left (`noRow lexReading:restrictor`) |
| series:join (`a`, `e`, `ao`) | list term, `series` | spelling (series is the job) | `zal` yes, `zel`/`zaol` unknown |
| overlay kinds | `overlay:<kind>:<pos>`, `gloss` from `lexicon-overlays.csv` | job (the gloss column) | see below |

Overlay kinds the solver leaves (`left … noRow`): `mirative:th`, `residue:h`, `plan:th`, `decision:th`, `cause:th`, `stimulus:g`, `phasal:h`, `attempt:h`, `want:th`, `lexReading:sake`, `lexReading:ability`, `slot:bar`; also `joinSeries:ua` (kind), `slot:dependent` (named stand-in), `reading:greeting`. Read (`note`, or a verdict): `evidential`, `may`, `notional`, `locative`, `exchange`, `proxy`, `identity`, `slot:tag`. No note and no left (silently in the program, or no claim to test): `clause_hinge:g`, `list_verb`, `join_relation`, `likeness`, `of_relation`, `pairing`, `mention`, stand-in, hook compound, say, pointer, same-role, extra-noun hook, range member, zone. These are M3's to classify; M2 records only that the reader gives each overlay its gloss.

So: every set whose reading carries `gloss` already has a job of sorts, but the gloss is looked up by spelling and two members never share one. The sets with no job at all are the act and stance words (`closed:turn`, `closed:stance`), in-clause hooks, restrictors and the join series: the reader passes their spelling as `series` + `ending`.

## 4. Pilot worklist (E2)

### Classification rows

| Key | Where | cls | Anchor today |
|---|---|---|---|
| `hookJob:discourse` | `classes.ts:32`; `interpreter.md` line 72 | link | `hooks.md#discourse-hooks` (row text cites `discourse-hooks.md#discourse`) |
| `edge:hook` | `classes.ts:135`; `interpreter.md` line 227 | link | `hooks.md#discourse-hooks` (row text cites `discourse-hooks.md#discourse-placements`) |
| `lexReading:joinRelation` | `classes.ts:48`; `interpreter.md` line 93 | detail:relation | `join-relations.md#join-relations` |
| `overlay:join_relation:g` | `classes.ts:76`; `interpreter.md` line 148 | detail:relation | `join-relations.md#join-relations` |
| `overlay:join_relation:h` | `classes.ts:77`; `interpreter.md` line 149 | detail:relation | `join-relations.md#join-relations` |
| `xFamily:holder` | `scope.ts:63`; `interpreter.md` line 112 | frame:holder, reach clause | `holder.md#naming-a-holder` |

Construction ids: `edge:hook` ← `sentence.leftEdge.W`, `sentence.leftEdge.Hook` (`classes.ts:186`, `interpreter.md` line 1116); `lexReading:joinRelation` ← `token.joinRelationG`, `token.joinRelationH` (`classes.ts:227-228`, line 1144); `overlay:join_relation:*` ← `overlay.{an,on,aon,un,uan,uon,en,aen,oen,uen}.{g,h}` (lines 1179-1180); `xFamily:holder` ← `word.xFamily.holder` (`classes.ts:260`). Links table: `interpreter.md` line 265 (discourse hook `to`), line 268 (carried frame, holder among its setters). Frame families: `interpreter.md` line 34 (`holder`).

### Family profile and pair rows (holder)

Profile: `scope-profiles.ts:194` `{ family: "holder", seat: "body", order: "covers", orderAnchor: HOLDER, underForce: HOLDER }`; `HOLDER` = `holder.md#what-the-holder-covers` (`scope-profiles.ts:18`). Other profiles that cite holder: `stance` `holderSeam: HOLDER, seamHost` (`:138-139`), `attitude` `escapes.holder` (`:180`), `intention` `holderSeam: want-and-decide.md#whose-intention` (`:200`), `notional` `holderSeam`, `seamHost` (`:222`). Rules: `holderOwned` (`:331`), `seamCases` (`:336-346`), escape and covers steps (`:367-389`).

Derived rows naming holder (43, from `PAIR_ROWS`; `interpreter.md` line in brackets where the hand table has one):

- holder over, `covers:holder`: `hinge` [1006], `polarity` [1069], `mirative` [1029], `sake` [973], `contrary` [1030], `say` [960], `ability` [1025], `phase` [1026], `residue` [1027], `occasion` [1031], `binder` [996]
- holder over, `seam:holder` (word shape): `stance` [1015], `intention` [1024, cites `want-and-decide.md#whose-intention`], `notional` [1028, cites `notional.md#follow-up-endings-notional`]
- `force` over holder, `edge`, cites `HOLDER` (no `force` × `holder` line in the hand table found by grep)
- `attitude` over holder, `escape:holder` [985]
- `call` × holder commutes [1080]
- seam-word cases citing `HOLDER` (`over:<host>(seam)` before text order): `stance` × each of `hinge polarity mirative sake say intention ability phase residue notional occasion binder stance` (13 rows; hand table shows it at [972] for `sake` and in the notes); `notional` × each of `hinge polarity mirative sake contrary say intention ability phase residue occasion binder stance` (13 rows; [978] for `sake`)
- `holder` × `holder`: no row; `DEFAULT_ROW` text order (`scope.ts:187`). This is the order `pilot-holder.md` D2 saw.

Scope statements: `interpreter.md` lines 417 (stance: MAY under a holder), 423-434 (`### holder`, 8 quotes), 584 (binder: holder exception). Family profiles prose: lines 902, 903, 906, 907, 908. Pair-table preamble on the seam word: line 947.

No discourse-hook or join-relation family exists: neither is a frame, so neither has a profile or pair row.

### Boundary cells

The `holder` column (`boundaries.ts:68, 82, 96, 110, 124, 138, 152`; `interpreter.md` lines 607, 633, 646, 659, 672 and the member, quote and aside rows):

| Nested kind | Cell | Anchor |
|---|---|---|
| member | blocks | `joins.md#clause-joins` |
| standInDependent | passes (nesting) | `holder.md#what-the-holder-covers` |
| slotDependent | passes (nesting) | `holder.md#what-the-holder-covers` |
| grounds | passes (link) | `holder.md#what-the-holder-covers` |
| island | passes (nesting) | `holder.md#what-the-holder-covers` |
| quote | blocks | `quote-contents.md#quote-acts` |
| aside | blocks | `spans.md#asides-th` |

`carryStart` (`boundaries.ts:36` description names the holder): every row blocks or is unstated; no cell cites `holder.md`. No boundary cell names `discourse-hooks.md` or `join-relations.md`.

### Discourse slots

- `carriedFrame` (`discourse-slots.ts:98-114`; `interpreter.md` line 298): set by a channel, NOTIONAL or holder; `anchors` include `holder.md#naming-a-holder` (`:113`).
- `sentenceBefore` (`discourse-slots.ts:165-178`; `interpreter.md` line 363): read by `discourse edge:hook` and `discourse hookJob:discourse` (`:171`); `anchors` include `hooks.md#discourse-hooks` (`:177`), not `discourse-hooks.md`.

### Reader rules

Rule 9 (`interpreter.md` line 719) names `edge:` frames (a written act word, calls, polar words) as not carried into a short reply; no rule names the holder, discourse hooks or join-relations.

## 5. Job ids for discourse hooks and join-relations

Input for open decision 1 (rows in `closed-words.csv` with a `job` column) and for J1. Ids are proposals; the English is the page's.

### Discourse hooks

Source: `HOOK_JOB`, [`morph-gloss-tables.ts:81-99`](../../../../src/parse/morph-gloss-tables.ts). Kind: `discourse-hook`. The in-clause table `HOOK_IN_CLAUSE` (`:101-114`) reuses the spellings `al am an ol om el em ul um` with other jobs (*including*, *rather*), so a job id must not be the spelling.

| Form | English (page) | Gloss today | Proposed job | Anchor | Line |
|---|---|---|---|---|---|
| `al` | *Additionally, …* | `additionally` | `add` | `discourse-hooks.md#discourse` | `:82` |
| `am` | *Among other things, …* | `additionally.open` | `addOpen` | `discourse-hooks.md#discourse` | `:83` |
| `an` | (no page teaches it at the front) | `additionally.named` | none: open, `pilot-discourse-hooks.md` F2 | – | `:84` |
| `ol` | *In other words, …* | `in.other.words` | `reword` | `discourse-hooks.md#discourse` | `:85` |
| `om` | *To put it one way, …* | `in.other.words.open` | `rewordOpen` | `discourse-hooks.md#discourse` | `:86` |
| `aol` | *In fact, …* / *What's more, …* | `in.fact` | `goFurther` | `discourse-hooks.md#stacked-discourse` | `:87` |
| `aom` | *In fact, and maybe more, …* | `in.fact.open` | `goFurtherOpen` | `discourse-hooks.md#stacked-discourse` | `:88` |
| `ael` | *For example, …* | `for.example` | `instance` | `discourse-hooks.md#stacked-discourse` | `:89` |
| `aem` | *For example, among others, …* | `for.example.open` | `instanceOpen` | `discourse-hooks.md#stacked-discourse` | `:90` |
| `el` | *Instead, …* | `instead` | `replace` | `discourse-hooks.md#discourse` | `:91` |
| `em` | *Instead, for instance, …* | `instead.open` | `replaceOpen` | `discourse-hooks.md#discourse` | `:92` |
| `ul` | *Except, …* | `except` | `except` | `discourse-hooks.md#discourse` | `:93` |
| `um` | *Except, among other exceptions, …* | `except.open` | `exceptOpen` | `discourse-hooks.md#discourse` | `:94` |
| `ar` | *Going back to that, …* | `going.back.to.that` | `addToEarlier` | `discourse-hooks.md#discourse` | `:95` |
| `or` | *As I said, …* | `as.I.said` | `restate` | `discourse-hooks.md#discourse` | `:96` |
| `er` | *Anyway, …* | `anyway` | `backToMain` | `discourse-hooks.md#discourse` | `:97` |
| `ur` | *Never mind that, …* | `never.mind.that` | `dropLast` | `discourse-hooks.md#discourse` | `:98` |

The solver already acts on two of these (probe: `el` and `ur` retract the claim before; `al`, `ul`, `aol` leave it). An `-m` job could also be the `-l` job plus an `open` flag; the table keeps one id per form.

### Join-relations

Sources: `JOIN_RELATION`, `morph-gloss-tables.ts:68-79` (keyed by join series), and 20 rows of kind `join_relation` in `data/lexicon-overlays.csv` (sense forms `an en aen un uan uen on aon oen uon`, letters `g` and `h`, the same glosses). The reader writes `lexReading:joinRelation` with the series' gloss (`src/parse/morph-gloss-labels.ts:141`). Kind: `join-relation`. Anchor for all: `join-relations.md#join-relations`. The `/ɡ/` and `/h/` forms share one job; the letter is the slot.

| Forms | English (page; `/ɡ/`, then `/h/` where it differs) | Gloss today | Proposed job | Line |
|---|---|---|---|---|
| `gan` / `han` | *including / with* | `including` | `include` | `:69` |
| `gen` / `hen` | *exclusive for*; *exclusively for / as the one* | `exclusive-for` | `soleFor` | `:70` |
| `gaen` / `haen` | *open to*; *among options* | `open-to` | `openTo` | `:71` |
| `gun` / `hun` | *against / anti-*; *refusing* | `against` | `against` | `:72` |
| `guan` / `huan` | *without / excluding* | `without` | `without` | `:73` |
| `guen` / `huen` | *open to anything but*; *barring* | `anything-but` | `anythingBut` | `:74` |
| `gon` / `hon` | *prioritizing / headed by* | `prioritizing` | `prioritize` | `:75` |
| `gaon` / `haon` | *starting with* | `starting-with` | `startWith` | `:76` |
| `goen` / `hoen` | *on a par with*; *equating / tying* | `on-a-par` | `onAPar` | `:77` |
| `guon` / `huon` | *deprioritizing / trailing* | `deprioritizing` | `deprioritize` | `:78` |

Where the rows go: the join-relations already have data rows (the overlay file), so a `job` column on `lexicon-overlays.csv` holds them without a second copy; new `closed-words.csv` rows would duplicate those 20 rows. Recommendation: the overlay file, medium confidence (it is the user's open decision 1).

## 6. Differences seen (not hunted)

1. **Written act word leaves the reading.** `yal zazozon vowurol.` (also `yel`, `yol`, `yam`, `yar`) in a probe case: `left t:0.0 noRow edge:force`, so `? zazozon vowurol.` is unknown, while the implied `yal` reads. `speech-moves.md` makes the written `yal` the same statement. Solver side (M3); it is `pilot-discourse-hooks.md` D4 seen from the solver.
2. **Seam hosts.** `holder.md#what-the-holder-covers`: *Only the seven channels and MAY take a holder*; `HOLDER_HOST_KINDS` (`classify.ts:561`) adds NOTIONAL, and `notional.md` teaches it (`pilot-holder.md` D1). Pair rows `holder` × `intention` are fixed by word shape on WANT, PLAN or DECISION, which `HOLDER_HOST_KINDS` does not admit; whether the parser reaches that row another way was not checked.
3. **Two holders.** `holder.md`: *Each clause has one holder*; the engine orders two by text order (`DEFAULT_ROW`, `scope.ts:187`), since `holder` has no `self` profile (`pilot-holder.md` D2).
4. **Discourse-hook anchors.** `hookJob:discourse`, `edge:hook` and the `sentenceBefore` slot cite `hooks.md#discourse-hooks` (a beginner section); the forms are taught in `discourse-hooks.md` `#discourse`, `#stacked-discourse`, `#discourse-placements`, which the rows cite only in their notes. A row's `cite` must pick one.
5. **Join-relation inventory twice.** `JOIN_RELATION` (code) and the 20 `join_relation` overlay rows (data) hold the same glosses; the parser's token path (`token.joinRelationG/H`) gives `lexReading:joinRelation`, so whether `overlay:join_relation:*` (`classes.ts:76-77`) is ever the key the reader uses was not checked. `pilot-join-relations.md` says the forms have no data rows; they do, as overlays.
