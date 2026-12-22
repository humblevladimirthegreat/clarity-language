# forms-degree-words handoff

**Status:** IN PROGRESS, 2026-12-22, phase 1 ended.
**Landable cut:** C2: no Done item holds through it yet (the pages match the new glosses and the full verify passes, but the drill still finds 11 texts differing).

## Work map

- D1 (decision 1 built as (a); the drill finds `parser.DEGREE_WORDS` row-driven; a test trades two degree words on an in-memory copy of the tables): C1a (done), C1b, C1c.
- D2 (`src/forms/drill-baseline.json` saved again, no set worse): C3.
- D3 (every page's degree gloss matches the parser; `engine-diff --diff` changes only the glosses decision 1 changes): C1a and C2 (done), C1b (the resume glosses), C3 (the diff).
- C1a (D1, D3): not landable (its glosses need C2's pages).
- C2 (D3): landable.
- C1b (D1, D3): landable.
- C1c (D1): landable.
- C3 (D2, D3): landable.

## Done items that hold

none yet. Phase 1's full `verify` passed after C1a and C2.

## Closed files

- `src/parse/mark-context.ts`
- `src/parse/morph-gloss-tables.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/gloss-inverse.ts`
- `src/interpret/read-context.ts`
- `src/interpret/read.test.ts`
- `src/realize/meaning.test.ts`
- `data/lexicon-published.csv`
- `src/generated/english-wordnet.json`
- `docs/meta/glosses.md`
- `docs/meta/grammar-docs.md`
- `docs/grammar/beginner/very-and-slightly.md`
- `docs/grammar/beginner/comparatives.md`
- `docs/grammar/intermediate/label-reach.md`
- `docs/grammar/intermediate/feelings.md`
- `docs/grammar/say-amounts.md`
- `docs/grammar/beginner/fill-ask-jobs.md`

## Clusters left

1. **C1b, a resume of a degree word read by its job** (D1, D3). `npm run forms -- --drill parser.DEGREE_WORDS --all` lists 11 texts that still differ, all but one a resume of a degree word's stem: `intermediate/resume-sense.md:79` and `:87`, `say-people-places.md:1098`, `:1104`, `:1110`, `:1116`, `:1122`, `:1128`, the two `resolve.content.bound` rows' texts, and the `unpickedContent` rejection text. Three causes:
   - `src/forms/respell.ts:320-380` (`respelledWords`): a resume takes the stem of the latest word with its stem whatever its role letter; the grammar (`resume-sense.md`, *When words of more than one kind share the stem*) takes the latest of its own kind first (the noun roles `z`, `d`, `b` one kind), else the latest of any. So `zazozon welazem gelazem. zalazun welazer gugowul.` respells `welazer` after `gelazem` and stays `welazer` (parse `w-←big`, not `w-←very`).
   - The reader and the realizer: a resume whose antecedent is a degree word (`welazer`, `delazer`, `gelazer`, `helazer`, `yelazer`, `xelazer` after `welazem`) still carries its root (`elaze`), and the realizer writes `p-←elephant`, under a trade `p-←ocean` or `w-←extremely`. In `src/interpret/read.ts` carry the antecedent's job as `degree` (with `ending: resume`) on such a resume, by `here.ctx.anaphors` as `linkerLink` (`src/interpret/read.ts:757-779`) does for a linker; in `src/realize/terms.ts:225-245` (`plainWord`'s resume branches) and `src/realize/link-linker.ts:35` write `p-←<degreeLabel(job)>`.
   - The spelling: `spellBuilt` (`src/forms/code-respell.ts:180-194`) spells a code word alone, so the code resume `delazer` of the degree word `welazem` stays `delazer` when the trade spells *very* `wohalal`. `leafCandidates` (`src/parse/gloss-leaf.ts:44`) should also offer the resume on the traded degree word's stem (`dohalar`), and the line check keeps the one that reads back; never a blanket entry in `respellerInventory`, since `delazer` after `gelazem` *big* must stay.
   - The rejection: `zalazun wohevem welazem gonumul.` rejects `unpickedContent`, its trade `unpickedEnding` (the unpicked marker's check reads the word after it by its ending, `knowing.md#when-unsure`); a degree word should count there by its set, whatever its ending. Find the check with `npm run rejection-of -- unpickedEnding`.
   - tests: each changed test, recorded with `npm run test-doc-reads -- --write FILE…`.
2. **C1c, the trade test** (D1): `src/forms/drill.test.ts` (after line 161, beside *keeps a hook word whole and moves a degree word's ending*): `movedTables(new Map([["parser.DEGREE_WORDS", new Map([["welazem", "wohalal"], ["wohalal", "welazem"]])]]), …)` from `src/forms/drill.ts`, the doc examples using the two words (a plain grade, a restrictor, a resume) reading, glossing and realizing as untraded, each with its traded spelling's job.
3. **C3, the checks** (D2, D3): `npm run forms -- --drill --save` (a full drill, about 8 minutes) into `src/forms/drill-baseline.json`, checked with `--compare`; `npm run engine-diff -- --diff` (the start record was saved with phase 1's baseline), each changed gloss named in the report.

## Open files

- `src/realize/terms.ts`: `plainWord` (line 208) returns `marked(tones, "w-" + degreeLabel(job))` for a detail with a `degree` value; C1b adds the resume branch (lines 225-245).
- `src/forms/code-respell.ts`: `WHOLE_WORD_PARSER_SETS` (line 40) trades `parser.DEGREE_WORDS` whole in `respellerInventory`; C1b may touch `spellBuilt` (line 180) or add a helper that `src/parse/gloss-leaf.ts` calls.

## Facts

- The six members (`src/grammar/forms/degree-words.ts`): `slightly` `wamezem`, `quite` `wadowem`, `very` `welazem`, `extremely` `wohalal`, `completely` `wuhuram`, `sortOf` `waburom`.
- Glosses now: `w-slightly`, `w-quite`, `w-very`, `w-extremely`, `w-completely`, `w-sort-of` (before: `w-small`, `w-ocean` and `w-degree` for three of them). 24 page glosses were rewritten by `npm run regloss-docs -- --write`.
- `degreeJob(word: LexWord, inventory: FormInventory): string | undefined` (`src/parse/mark-context.ts`): the job of a `/w/` content word by its spelling in the inventory.
- `degreeLabel(job: string): string` (`src/parse/morph-gloss-tables.ts`): the label, throwing on an unknown job; on the realizer's import allowlist (`REALIZE_IMPORTS` in `src/realize/meaning.test.ts`).
- The reader (`detailAt`, `src/interpret/read-context.ts`): a degree word's detail has `values` `{ degree: <job> }`, no `root` and no `ending`.
- The gloss index (`closedNamedRoots`, `src/parse/gloss-inverse.ts`): each degree word's root (its code form less the role letter and the ending) is closed-named, so `w-extremely` finds `wohalal`.
- The `m.w:` cells of `elaze`, `adowe` and `uhura` are gone from `data/lexicon-published.csv`.
- The drill after phase 1: 11 of 116 differ (97 before).
- Approach check: not called for (one set, one recipe).

## Decisions settled

- **The degree word's label** (autonomous, Following the grammar): each job's English as `very-and-slightly.md#grading-a-quality` gives it first, `sortOf` as `sort-of`.
- **The meaning view's value** (autonomous, Code shape): a degree word's detail carries `degree: <job>` in place of `root` and `ending`, so a trade of its spelling leaves the meaning as it was.
- **The realizer's import** (autonomous, Code shape): `degreeLabel` joins the glosser label functions the realizer may import, under that entry's stated rule (a label from a job, never a parse-tree word).
