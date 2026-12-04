# U1: unassigned-reserved survey (P5a)

Survey of `docs/meta/unassigned-reserved.md` for decision 5: (1) the entries of the three pilot families, as the
reservation rows R5 (`join-relations.ts`), R6 (`discourse-hooks.ts`) and R7 (`holder.ts`) write; (2) a census of the
whole page. Rejection ids are what the parser throws today (`ConstructionError.rejection`, through `parseWithTables`
with the default tables, the same call `grammar-rows --check` makes). Probe files: `tmp/scratch/u1-forms.txt`,
`tmp/scratch/u1-ids.ts`, `tmp/scratch/u1-census.ts`.

**No page spelling of the three families is accepted today**, so part (1) shows no acceptance difference. Two
spellings fail with a different id than the page names (K1, K2 below).

## Part 1: the three families

Row kinds: **rejection row** (a `ConstructionRow` with `rejection`, the reservation fields from F1, the spellings as
`reject`), **no-spelling row** (the same with no witness, marked as F1's "no spelling" mark), **`RuleException`**
(on a `WordRule`; none of the three files has `wordRules`, so no entry here takes this kind). A D-row of
`design-decisions.md` has no heading anchor: `decision` is the D-id (each one checked to exist in the *By design*
table); a named section is `design-decisions.md#<id>` (checked).

Suggested row ids use a `reserved.` prefix, since the rejection ids `hookDiscourseStack`, `holderSeamW` and
`holderSeamSpeaker` are already the ids of the allowed enforcement rows in these files.

### join-relations.ts (R5): 2 entries

| # | Entry (page section) | Row kind | Status | `note` / `decision` | Spellings | Parser today |
|---|----------------------|----------|--------|---------------------|-----------|--------------|
| J1 | **`/th/`…-n** (Joins) | no-spelling row | open | Join-relations frame a noun or an event, and a stance is neither, so no reading composes. | none | (no spelling to probe; the page names no id) |
| J2 | **-n** on `/w/` (Restrictors) | rejection row, no `rejection` id | open | `/w/` is never a phrase-list item, so there is no package to name. | `wan` | no word: a grammar error with no rejection id |

- J1: suggested id `reserved.thJoinRelation`; slot `{ letters: ["th"], endings: ["n"] }`.
- J2: suggested id `reserved.wJoinRelation`; slot `{ letters: ["w"], endings: ["n"] }`. A `reject` string on a row with
  no `rejection` checks only that the text fails (`rejectOf` in `src/grammar/check.ts`). **Boundary:** the entry sits
  under Restrictors and points to join-relations for the `/h/` twin; if restrictors gets its own file later, it moves
  there.
- Not taken (other families): stacked **-r** on `/ɡ/` `/h/` joins (`gaer`, `haer`, `huar`; `stackedJoinResume`, Joins
  and Restrictors), **-x** on a join **-n** (`zanx`, `joinPlural`), and **-n** on a hooked join (`zoxuan`, hooked
  joins).

### discourse-hooks.ts (R6): 2 entries

| # | Entry (page section) | Row kind | Status | `note` | Spellings | Parser today |
|---|----------------------|----------|--------|--------|-----------|--------------|
| H1 | stacked **-r** at the front of a sentence (Hooks — in-clause) | rejection row, `rejection: "hookDiscourseStack"` | open | Extra-noun point-back is assigned; as sentence glue they have no guess (*For example, anyway?* *In fact, as I said?*). | `aor`, `aer`, `uor` | `aor`, `aer`: `hookDiscourseStack`; `uor`: `stackedHookResume` |
| H2 | discourse **`oel`** / **`ual`** / **`uel`** / **`uol`** (and **-m** / **-n**) at the front (Hooks — in-clause) | rejection row, `rejection: "hookDiscourseStack"` | open | *Toward*, *out of*, *through* and *against* give no guessable sentence-to-sentence glue. | the twelve words, at the front | all twelve: `hookDiscourseStack` |

- H1: suggested id `reserved.discourseStackedR`. The page writes `aor …`; the bare word and a sentence give the same
  id. Witnesses that pass today: `"aor zazozon vowurol."`, `"aer zazozon vowurol."`,
  `{ text: "uor zazozon vowurol.", rejection: "stackedHookResume" }` (the page names `hookDiscourseStack` for the
  entry; `uor` is caught earlier, as a range hook with no sides).
- H2: suggested id `reserved.discourseZoneHooks`. The page gives no sentence; these pass today (all
  `hookDiscourseStack`): `oel` `oem` `oen` `ual` `uam` `uan` `uel` `uem` `uen` `uol` `uom` `uon`, each as
  `"<hook> zalazun vezuvel."`. Ten of the twelve are already `reject` witnesses of the allowed `hookDiscourseStack`
  row; `uem` and `uom` are not.
- Both duplicate witnesses of the allowed `hookDiscourseStack` row, which cites `#stacked-discourse` ("No other
  two-vowel hook opens a sentence"). R6 may instead keep one set of witnesses; that is the orchestrator's call.
- Not taken: same-role **`ael`** between two words (`hookSameRoleStack`, an in-clause use, same-role-words.md), the
  other in-clause hook entries, hook prefixes and hooked joins.

### holder.ts (R7): 3 entries

| # | Entry (page section) | Row kind | Status | `decision` | Spellings | Parser today |
|---|----------------------|----------|--------|------------|-----------|--------------|
| K1 | a role pointer in a holder seam, or as a viewpoint lateral's facing anchor (Role pointers) | rejection row, `rejection: "holderSeamW"` | closed | `design-decisions.md#pointers-in-a-seam` | `theyemwuzer`, `howuhethwuzer` | `theyemwuzer`: `resumeUnbound` (page: `holderSeamW`); `howuhethwuzer`: no word (page: no word) |
| K2 | a tag in a holder seam (Tag pronouns) | rejection row, `rejection: "holderSeamW"` | closed | `D-56` | `theyemwar` | `resumeUnbound` (page: `holderSeamW`) |
| K3 | the speaker in a holder seam (Pronouns and plurality) | rejection row, `rejection: "holderSeamSpeaker"` | closed | `D-68` | `theyomuwen`, `theyomuwenx` | both `holderSeamSpeaker` |

- **K1, K2 (mismatch, not an acceptance):** `theyem` is *th-humanity*, not a holder host (`HOLDER_HOST_KINDS` is
  evidential, MAY, NOTIONAL), so `theyemwar` and `theyemwuzer` are not seams at all: they fail as an unbound `-r`
  resume. The same spelling is in the D-56 row of `design-decisions.md`. With the CLUES host `theyom` they fail as the
  page says: `zalazun theyomwar vudurul.` and `zalazun theyomwuzer vudurul.` give `holderSeamW` (the first is already
  the allowed row's witness). Repro: `npx --no-install tsx tmp/scratch/u1-ids.ts tmp/scratch/u1-forms.txt`.
  For R7: use the `theyom…` sentences as witnesses, or the page's spellings with `rejection: "resumeUnbound"`; the
  user decides whether the page and D-56 should read `theyomwar` / `theyomwuzer`.
- K1: suggested id `reserved.holderSeamPointer`. `howuhethwuzer` is an `/h/` viewpoint lateral, not a holder seam; it
  fails before any rejection id (`Expected "ae", … but "w" found`). Give it a plain-string witness only if the row has
  no `rejection`, or split it into a second row with no `rejection`.
- K2: suggested id `reserved.holderSeamTag`. K3: `reserved.holderSeamSpeaker`; witnesses
  `"zalazun theyomuwen vudurul."`, `"zalazun theyomuwenx vudurul."`.
- **Boundary, not taken:** D-46 (`thalom blalazun`, `thagom blalazun`, `thogem blalazun`, `thogem blral`, Role-letter
  structure): all four give `intentionHost`, whose anchor is `want-and-decide.md#whose-intention`, so it belongs to
  that family, though its fix is a holder seam. Recall of a tag "with no earlier holder" (D-72) is a tag binder, not a
  view holder.

## Part 2: census of the whole page

Counted by `tmp/scratch/u1-census.ts`: an entry is a bullet, or a data row of the numeric-prefix table, under any `##`
section but *How to use* and *Related meta*.

| Count | Value |
|-------|-------|
| Entries | 192 (185 bullets, 7 table rows) |
| open (marked) | 101 |
| open (unmarked number cells, open by the page's rule) | 14 (7 bullets, 7 table rows) |
| closed | 77 |
| Entries naming at least one rejection id | 93 |
| Entries saying the parser gives *no word* | 19 |
| Entries with no spelling (only letters, endings, glosses or ids) | 20 |
| Rejection ids in `REJECTIONS` | 154 |
| … named by some entry | 89 |
| … named by no entry | 65 |
| Ids the page names that are not in `REJECTIONS` | 0 |

Entries per section: Numbers free forms 23, numeric prefixes 12, Restrictors 5, Joins 8, Comparison bars 2, Hosted
relations 4, Hooks in-clause 10, Hook compounds 1, Hook prefixes 6, Hooked joins 8, Label reach 1, Role compounds 9,
Role pointers 6, Tag pronouns 13, Role letter + `w` 1, Say words 5, Pronouns and plurality 7, Name instances 1,
Identity 5, Closed-root endings 7, Stand-ins 5, Sentence linkers 4, Turn words 13, Spans 4, Values and sakes 5,
Role-letter structure 23, Vowel series 3, Phonology 1.

The no-spelling entries (20): `/th/`…-n; `/y/` number `-n` / `-r` rest; second comparee (`barCount`); D-50 hook
compound; role compound on `/v/` `/w/` `/th/`; hooked-parts role word; D-24 pointer on `/y/` `/x/`; **-x** on `/h/`
`/w/` and linkers; D-37 **-x** on a stance; **-x** on an interjection; `/z/` `/d/` as second identity label; D-33 bare
`/ɡ/` after the verb; clause-hinge **-l** on *until* …; **-x** on a stand-in; D-31 polar order; mention or aside under
`/y/`; D-36 **-n** on a sake; `/w/` before `/z/` `/d/` `/b/` `/v/`; a new tone mark; D-23 `~` and `!!!`.

Rejection ids no entry names (65): `verbSharedOwn genitiveHost polarOrder sentenceEndMark toneStack toneTarget
linkerMidSentence pluralInterjection emotionTail sakeEnding sakeStackedVowel hookedJoinLandmark
hookedJoinPointBackLandmark hookedJoinUnbound labelReachArrow pluralKindAfterUniversal stackedHookResume
rankJoinNumberManner hookSameRole predicateAfterVerb standInHost standInHostUndo hingeStack stanceNumber handDepth
handDepthChannel degreeNumber degreePlaceShape numberResumeUnbound tagUnbound thousandsGroup numberPlural resumeUnbound
pointerUnbound topicUnbound genericPlural topicOfTopic pointerOwnSlot clauseSingleItem leftFence slotlessHost
joinlessRun emptyIsland islandOneSlot islandSlotRole islandBinder landmarkLateralBound asOfIntroduceBound
asOfResumeBound hookResumeNoun asOfPerHost asOfOffset channelOffsetSign hingeOffsetWarrant joinDetail unpickedHost
unpickedEnding unpickedJoin unpickedStandIn unpickedContent respectivePartner wNoHost turnMidSentence islandUnclosed
islandStrayClose`. Many guard a defined form's misuse (an unbound resume, a stray island bracket) rather than a
spelling with no reading, so they need no entry; some (`clauseSingleItem` for D-39, `polarOrder` for D-31,
`sakeEnding` for D-36, `pluralInterjection`, `toneStack` for D-23) look like the id of an entry that names none.

Census caveats: "no spelling" is a heuristic (no backticked form that is not a rejection id, a `/letter/` or an
ending); "no word" counts the phrase, so it includes entries that also name an id (K1).
