# Handoff: rulings-replies-and-stand-ins

**Status:** IN PROGRESS, 2026-12-31, phase 1 done: C1 is built, C2 to C4 are left.
**Landable cut:** C1: the parser's lines of D1, D2 and D3 hold through it

## Work map

- D1 (every idea built or dropped): C1 done; C2 to C4 open. `## Dropped` of the story holds the two lines phase 1 dropped.
- D2 (each sentence of the probe table is a test): C1's are witnesses of rows; C2 to C4 open.
- D3 (no claim of the lines is pending, `claims` and `claims -- --solver` pass): C1 done; the five marks left are C2's and C3's (*Facts*).
- D4 (own commit and ledger line): C2 (decision 2, and `glohevem` before `blarm`), C4 (decisions 4, 5 and 6).
- D5 (`npm run engine-diff -- --diff`): C4, at its end.
- D6 (`npm run sweep -- --diff`): C4, at its end.
- D7 (`npm run round-trip -- --check`): C4, at its end.
- D8 (`npm run build`): C4, by the full `verify`.
- D9 (`npm test`): C4, by the full `verify`.
- D10 (`npm run verify -- --changed`): C4, by the full `verify`.

Clusters:

- C1 (D1, D2, D3: the parser's lines of decision 1): landable. Done.
- C2 (D1, D2, D3, D4: decisions 2 and 3, and `glohevem` before `blarm`): landable. The refusal of `varn barl`, the page's `glohevem` sentence with D-89, and the sentence on an offer that opens a sentence.
- C3 (D1, D2, D3: *no, luckily* to a question with `zul` or `dul`): landable.
- C4 (D1, D2, D4 to D10: decisions 4, 5 and 6, a carried *should*): landable. Then the checks of the whole branch.

## Done items that hold

- none whole yet. Of D2, these sentences are tests: `… hadurom darl …` (`standInHost`), `hezem bl_7` (`retiredDespiteHinge`), `hal. welazem.` (`wReplyHostless`), `azozoxan xezem` (`reserved.offerBeforeLinker`), `hewem blarm gohevem` (`sentence.hUnitRule.standInMark`), `zodozel varn gamahum zarl …` (`word.ending.standInNamed`).

## Closed files

- `src/parse/enforce.ts`
- `src/parse/enforce-retired.ts`
- `src/parse/mark-context.ts`
- `src/parse/tokens.ts`
- `src/parse/types.ts`
- `src/parse/sentence-build.ts`
- `src/parse/grammar/modifier-rules.ts`
- `src/parse/construction-registry.test.ts`
- `src/interpret/read-terms.ts`
- `src/grammar/dependents/stand-ins.ts`
- `src/grammar/dependents/hinges.ts`
- `src/grammar/dependents/linkers.ts`
- `docs/grammar/beginner/dependents.md`
- `docs/grammar/intermediate/sentence-linkers.md`

## Clusters left

In this order:

1. C2 (D1, D2, D3, D4). Files: `src/parse/enforce-structure.ts`, `src/grammar/dependents/stand-in-vowels.ts`, `docs/grammar/intermediate/stand-in-vowels.md`, `docs/grammar/advanced/stand-in-roles.md`, `docs/grammar/intermediate/conversation-length.md` and the row of its `#conversation-length`, `docs/meta/design-decisions.md`, `docs/meta/unassigned-reserved.md`, `data/lexicon-overlays.csv` (only if the gloss of `ohevem` has to name the exception), `docs/backlog/agent-decisions.tsv`. Three commits: decision 2, `glohevem`, decision 3.
2. C3 (D1, D2, D3). Files: `src/interpret/read-reply.ts`, `src/interpret/reply-clause.ts`, `src/interpret/read-reply.test.ts`, `src/grammar/fill-ask.ts`.
3. C4 (D1, D2, D4, D5, D6, D7, D8, D9, D10). Files: `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/grammar/sakes/core.ts`, `src/grammar/fill-ask.ts`, `docs/grammar/beginner/fill-ask-jobs.md`, `docs/grammar/beginner/ought-for-a-sake.md`, `docs/backlog/agent-decisions.tsv`.

C3 and C4 share `read-reply.ts` (819 lines) and `reply-clause.ts` (584 lines), about 141k by `outline --cluster` with the pages and rows: take C2 and C3 in one phase, or C3 and C4 in a fresh one.

## Open files

- `src/parse/enforce-structure.ts`: `enforceVerbContent` (line 439) refuses a plain `/b/` noun that opens the sentence after the verb. For decision 2 it must also refuse a `/b/` stand-in right after the verb (`standInVerbRecipient`). There the clause's `dependent.orodo` is `barl`, and `varn` is the verb phrase right before it.
- `src/grammar/dependents/stand-in-vowels.ts`: the row `standInVerbRecipient` (line 640) gains the reject witness `zazozon varn barl zalazun vehohel.`, and the claim at line 922 loses its `pending`. The two `glohevem` claims on a `bl-` stand-in (lines 779 and 780) go or turn into `refused`, by `blNoHost`, once the page drops them.
- `docs/grammar/intermediate/stand-in-vowels.md`, `#stand-in`: *`gohevem` right after it or `glohevem` right before it* must except a `bl-` stand-in, next to the sentence C1 added (*A hinge's stand-in takes the marker too: …*).
- `src/grammar/fill-ask.ts`: the claims at lines 442 and 443 lose their `pending` with C3; `reading.shortReply` (line 40) states the carried *should* with C4.

## Facts

- Every line of the story's probe table gave what its *Today* column says at the start.
- **The clause after a speech-act verb.** `verbStandInTypeAt` (`src/parse/mark-context.ts`) makes `varn` a stand-in when a subject comes right after it, or words that describe a whole sentence under `zarl` (`describesSubjectAhead`), or a verb comes later before any other stand-in. In `varn barl …` the stand-in `barl` comes first, so `varn` stays a plain verb and `barl` opens the dependent.
- **Linkers.** A call with an offer (`yalazuxan xezem …`) is still taken, since the page lets a `/y/` turn word come before a linker. Only the offer on your own name is refused. `xahom xezem` already got the error that names the rule.
- **Decision 3's sentence.** `alazuxun zalazun vehohel er.` parses (*Alazun-passing | z-Alazun | v-sit | there*). `conversation-length.md#conversation-length` says: *In Ageben, add `x` and one vowel before `-n` on a greeting (your own name with a period, `SELFn.`) or a call (their name under `/y/`, `yalazun.`).*
- **D-89** (`docs/meta/design-decisions.md` line 86) says: *On a stand-in the unpicked marker is the `/ɡ/` word (`gohevem` right after it, `glohevem` right before it), never `wohevem`*. It gains the exception of a `bl-` stand-in.
- **The page on decision 2** already says it: *That sentence starts right after the verb and opens with any word a sentence opens with, except a plain `/b/` word or, as after `darl`, a `/y/` or `/x/` word.* (`stand-in-roles.md#speech-act-verbs`)
- **The reply reader, for C3 and C4:**
  - `src/interpret/reply-clause.ts`: `function carries(unit: Unit): boolean` (line 77, *not a `/th/` word*), `function denyVerb(build: Build, src: Clause, vul: LexWord | undefined): Clause[] | undefined` (line 312), `function rebuiltClause(build: Build, chain: readonly Clause[], lead: readonly Unit[], dependent: Clause["dependent"], hostWord: LexWord | undefined): Clause | undefined` (line 401), `export function replyReader(result: ParseResult, ctx: Ctx, read: ReadClause)` (line 447).
  - `src/interpret/read-reply.ts`: `function carries(frame: Frame, edge: Set<LexWord>): boolean` (line 85), `function rebuild(reply: Reading, base: Reading, edge: Set<LexWord>, blanks: readonly LexWord[], keep?: Frame, host?: LexWord): void` (line 297), `function deny(vul: ListTerm, verb: Term): ListTerm` (line 351), `export function underNo(result: ParseResult, ui: number, bi: number, reading: Reading, said: Reading): OwnNo | undefined` (line 525).
  - `yel zazozon zul vowurol. yuol tholezem.` leaves `clash t:1.0 atom owuro(z(azozo))`: the `vul` goes on the verb and the noun keeps its `zul`.
- **The *should* row.** In `src/grammar/sakes/core.ts` the sake family's variant `prescription` (`word: { stanceVowel: ["front"] }`, `traits: { layer: "claim" }`) is what is claimed and asked; the forms `lexReading:sake` and `overlay:sake:stance` say `inShortReply: "dropped"`.
- **A should beside a denial.** The solver has no row for it (`zazozon thawethem vowurol vul.`; follow-up of 2026-12-29 on `prescriptionOf` in `src/interpret/translate-sake.ts`). The `vul.` of decision 4 only needs *unknown* to `zazozon vowurol.`, by the probe table.
- **Tests and claims.** Claims compared by a second reader are stamped with `npm run grammar-rows -- --confirm-claims PAGE#ID`; C2 to C4 change claims of `stand-in-vowels.md#stand-in`, `stand-in-roles.md#speech-act-verbs` and `fill-ask-jobs.md#short-replies`, so those need the reader once more.

## Decisions settled

- The story's decisions 1 to 6 as its `## Decisions settled` picks them. The user gave the story its priority in the runner UI on 2026-12-30, after the audit had moved it to review for decisions 4 and 6. That is the go-ahead to build it and no answer to those two, which are settled here by confidence.
- Decision 4 (a *should* carries into a short reply to a question that asks about it): blocking (Language goals, `purpose.md#sakes-gratitude-and-oughts`), accepted at high confidence. `ought-for-a-sake.md` says that in a question *The *should* is then what you ask about*, by the user's ruling of 2026-12-27, and a reply that loses it answers another question. C4 flags it in the ledger.
- Decision 6 (whose sake a carried *should* serves: the asker's): blocking by the same test. The story had it at medium; phase 1 takes it at high, since `fill-ask-jobs.md#short-replies` states the rule (*Person pointers … keep the people they pointed to*) and under (b) `vul.` to *Should I walk, for my health?* would speak of the replier's health. C4 flags it in the ledger, with the change of confidence.
- `glohevem` before `blarm` (a line of decision 1): it goes against D-89 as written, so blocking (Contradiction), high and accepted. No `bl-` noun takes a `gl-` word before it, and the learner has `blarm gohevem`. C2 flags it in the ledger.
- Decisions 2 and 5 are review later, each with its own commit and ledger line.
- `welazem` counts every compound, sake word, label word and restrictor on `/ɡ/` or `/h/` as a word it may describe, so `yel zazozon guzemel hual vowurol. wamezem.` is refused now, with two such words. Autonomous, Stated by an owner (`fill-ask-jobs.md#short-replies`, *If that sentence has none, or two or more, it isn't clear which word you mean*).
- `hezem` before a rank or a code is refused by the same row as before a noun (`retiredDespiteHinge`, D-76). Autonomous, Following the design.
