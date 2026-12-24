---
{
  "epic": "follow-ups.md",
  "after": [
    "summaries-drop-cues"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "engine",
    "language"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 13 follow-ups in the knowledge store, in how a hook or a resume is read and written back, and in two sets of internal names that still spell a role letter.

*Its items are quoted as they were found: phase 1 [checks each one](../../meta/procedures/conducting.md#check-items) before its work map.*

It waits on `summaries-drop-cues`, which edits `src/grammar/types.ts`. It is not cloud-safe, since `npm run taxonomy-pack` downloads WordNet. Part 3 renames across about 60 files, so it goes last.

Parts, in order: Part 1, The knowledge store; Part 2, Hooks and resumes, read and written back; Part 3, Names that spell a role letter.

## Part 1: The knowledge store

**Items:**

- 2026-12-23 (`store-taxonomy`, phase 1): the taxonomy pack leaves out common roots whose word has a second noun sense: *dog*, *cat*, *lion* and *horse* get no kind, since the story gives no sentence to a root whose WordNet senses disagree (376 roots, listed in `tmp/logs/taxonomy-pack.log` by `npm run taxonomy-pack`). `taxonomy` in `src/knowledge/taxonomy.ts` could drop, before it compares them, each sense whose root above has another lexicon `kind` than the root itself: *dog* the person goes, *dog* the animal stays. Measure how many true and false sentences that adds before taking it. The same pass should settle `police.kind` and `deaf.kind`, which come out as *group* though the root *police* also names one officer.
- 2026-12-23 (the ten-method trial of `ageben-plan.md`): `readingStanding` (`src/knowledge/entry-type.ts`) reads only the outside of a clause chain, so an entry whose every clause is a guess, hearsay or a plan is typed `fact` with commitment `yes`: `zazozon thomam vowurol xam zalazun thomam vehohel.` (*maybe Azozon walks, and maybe Alazun sits*), the same with `thebam`, and `zuwen thagom vowurol xan zuwen thagom vehohel.`, where `zazozon thomam vowurol.` alone has no type and commitment `no`. An entry's type and commitment should come from its members' standings.
- 2026-12-23 (`store-slice`, phase 1): `allReadings` (`src/interpret/read.ts`) does not visit the clause a frame hosts, so a hinge's condition is missing from what it returns (`zual ganozal vavobol thohem blarl zanozar vowurol.` gives one reading). `loadPack` (`src/knowledge/pack.ts`) looks for unread parts through it, so an unread part inside a rule's condition is probably not reported; no such case was tried. `sentences` in `src/knowledge/rule-map.ts` walks the frames itself.
- 2026-12-23 (retro of store-slice.md): `src/knowledge/slice.test.ts` takes 11.0 s alone (`npm run test-times -- --alone src/knowledge/slice.test.ts`), over the budget of 5 s a file (`docs/meta/testing.md`). It runs `follows` and `clashes` on the whole store and on the slice for each goal of `src/knowledge/fixtures/wizard-goals.txt`. Make it faster, or give it a row in `scripts/lib/test-cost-allow.tsv` that names what it covers.
- 2026-12-23 (`store-admission`, phase 1): `admit` (`src/knowledge/admission.ts`) does not look at the sidecar's `from`, so a fact derived from an unconfirmed rule, or from a dropped batch, is stored on the gate alone. Decision 4 of the closed epic `knowledge-store.md` (user, 2026-12-23) says an entry stays while anything still supports it; `store-hash` builds that provenance, and should hold an entry in `waits` when nothing it was derived from is stored.
- 2026-12-24 (`plan-text`, phase 1): structural search (`matchesOf` in `src/search/search.ts`) labels a match *in force* unless a later reading withdraws it, so a command inside a stored plan (a log turn marked `plan`) shows as *in force*, which `docs/meta/knowledge-store.md#types` says it never is; *former* would be wrong too. No page or store that people search holds a plan yet.
- 2026-12-24 (`plan-methods`, phase 1): the check that no method uses itself looks at one pack at a time: `loadPack` (`src/knowledge/pack.ts`) calls `methodCycles` (`src/knowledge/methods.ts`), while `joinPacks` and `withEntries` (`src/knowledge/store.ts`) put packs and admitted batches together with no check, so two methods from different packs or batches may use each other. Call it there too, and refuse the join or the batch, before anything makes a plan from a store's methods.

**Files:** `src/knowledge/taxonomy.ts`, `src/knowledge/entry-type.ts`, `src/interpret/read.ts`, `src/knowledge/pack.ts`, `src/knowledge/rule-map.ts`, `src/knowledge/slice.test.ts`, `src/knowledge/fixtures/wizard-goals.txt`, `scripts/lib/test-cost-allow.tsv`, `src/knowledge/admission.ts`, `src/search/search.ts`, `docs/meta/knowledge-store.md`, `src/knowledge/methods.ts`, `src/knowledge/store.ts`

## Part 2: Hooks and resumes, read and written back

**Items:**

- 2026-12-23 (`engine-follow-ups-2026-12-23`, phase 1): in a verbless clause, an extra-noun hook after a `/ɡ/` word's own `bl-` word fails to round-trip with a new member as the subject: `zodozel gorel blogozel al blohahal.` gives `gap:noSpell`, *gloss does not round-trip*. The parser glosses the pair beside the landmark (`[g-IDENTITY | bl-cat | [in | bl-house]]`), and the reader and the realizer put it on the landmark (`[bl-cat | [in | bl-house]]`), as `leftDetails` in `src/interpret/read.ts` says. `sharedHostNode` in `src/parse/gloss-structure.ts` finds that `/ɡ/` word's bracket for a hosted list; use it for a lone landmark too when the hook is an extra-noun hook.
- 2026-12-23 (`engine-follow-ups-2026-12-23`, phase 1): a genitive after a kind reference is read as the claim's: `zuan godozel om blazozon vowurol.` gives `gap:noRule`, *claim detail hookJob:genitive*, while the parser glosses it in the subject's bracket (`[z-the-kind | g-dog | [used-by | bl-Azozon]]`). `kindReference` in `src/interpret/read-terms.ts` makes a thing and no list, so `sharedHookList` in `src/interpret/read.ts` does not find it. Settle from `universals-domains.md#kind-reference` and `social-ties.md#genitive` whether the kind can have a user, then read it there or refuse it.
- 2026-12-23 (`resume-antecedent-label`, phase 1): the realizer has no text for a linker on **-r** that resumes nothing: `npm run realize` on `xahor zazozon vowurol.` ends in a `noSpell` gap, since it writes `x-←it-follows` where the morph line has `x-←east`. `LINKER_LINKS` in `src/realize/link-linker.ts` writes `values.gloss`, which the reader took from the resume itself; with no `resumes` on the link, write the root's label as `topicLeaf` does.
- 2026-12-23 (`resume-antecedent-label`, phase 1): the realizer has no text for a resumed adjective with a degree word before it: `zalazun vowurol. zazozon welazem gowuror.` (`[w-very | g-←walk]`) ends in the `noRule` gap *slot:adj that is not a plain content word*. `plainWord` in `src/realize/terms.ts` calls `resumeLeaf` only for a word with no details of its own; write the degree words before the resume, as it does before a word on **-l**.

**Files:** `src/parse/gloss-structure.ts`, `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/realize/link-linker.ts`, `src/realize/terms.ts`

## Part 3: Names that spell a role letter

**Items:**

- 2026-12-22 (`forms-job-role-letters-rows`, phase 1, leaf C2): the noun-phrase rule names are now built from the role's job (`subjectCoord`, `objectCoordPart`, ids such as `sentence.unit.subjectCoord`), but the hand-written rule names and unit kinds `gCoord`, `hCoord`, `gCoordPart`, `hCoordPart`, `gJoinClose`, `hJoinClose`, `vJoinClose`, `gPackage` (about 60 files under `src/parse/grammar/`, `src/grammar/`, `src/realize/`) still spell a role letter, with the row ids that name them (`sentence.unit.hCoord`, `sentence.gPackage.*`); a trade does not move them, but the two spellings now sit side by side.
- 2026-12-22 (`forms-job-role-letters-rows`, phase 1, leaf C1): the count key `perLetter` of `COUNT_KEYS` (`src/grammar/types.ts:432`) now counts by role, so its name no longer says what it counts.

**Files:** `src/parse/grammar/`, `src/grammar/`, `src/realize/`, `src/grammar/types.ts`

## Dropped

- 2026-12-23 (`store-admission`, phase 1): `admit` does not look at the sidecar's `from`: fixed by `store-hash` in `46e8a3dd6`. The gate reports each id in `from` that names nothing that stands as `unsupported`, and such an entry waits (`src/knowledge/admission.test.ts`, *waits*, after its batch is dropped).

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fixed item has a test that shows it
- Part 1: `npm run test-times -- --alone src/knowledge/slice.test.ts` is within the budget of 5 s, or the file has its row in `scripts/lib/test-cost-allow.tsv`
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fixed item's sentence is a test, and gives no gap from `npm run realize`
- Part 2: `npm run engine-diff -- --diff` changes only what a fixed item of Parts 1 and 2 names
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: the names each fixed item lists are gone from `src/`, and the rename alone changes nothing in `npm run engine-diff -- --diff` but the ids it renames
- Part 3: `npm run round-trip -- --check` and `npm test` pass
- `npm run verify -- --changed`
