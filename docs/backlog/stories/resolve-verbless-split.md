---
{
  "status": "planned",
  "epic": "optimization.md",
  "priority": 4,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "move",
  "audit": "auto"
}
---
Move the verbless-body classifier out of `src/parse/resolve.ts` into a new file `src/parse/verbless.ts`, so the largest hand-written file in the repo drops from 10 lines under the 1500-line ceiling to about 1330. No output changes.

**The change.** With `npm run -s move-decl`, move the 14 top-level declarations at lines 1328-1490 of `src/parse/resolve.ts` to a new file `src/parse/verbless.ts`: `hasVerb`, `VerblessKind`, `SentenceAt`, `VerblessContext`, `sentencesOf`, `hasClause`, `sentenceBeforeReply`, `isEmptyClauseJoin`, `isVerblessClaim`, `isLoneSake`, `isLoneTopic`, `isReactionTarget`, `isIntentionAdverb`, `verblessKind` (take the list from `npm run -s outline -- src/parse/resolve.ts` at the time, in case lines moved):

`npm run -s move-decl -- src/parse/resolve.ts hasVerb,VerblessKind,SentenceAt,VerblessContext,sentencesOf,hasClause,sentenceBeforeReply,isEmptyClauseJoin,isVerblessClaim,isLoneSake,isLoneTopic,isReactionTarget,isIntentionAdverb,verblessKind src/parse/verbless.ts`

Give the new file a one- or two-line header: what a body with no verb reads as (a claim, kept, or a short reply). `resolve.ts` keeps its path and the rest; it imports the three names it uses back (`VerblessContext`, `sentenceBeforeReply`, `verblessKind`, all from `fillAnswers`). Importers change only their import lines, and `resolve.ts` re-exports nothing. Follow the prose through, which changes no output: `docs/meta/interpreter.md` near line 178 and the comment in `src/grammar/fill-ask.ts` near line 28 name `resolve.ts` for `sentenceBeforeReply` / `verblessKind`; point them to `verbless.ts`. `docs/meta/grammar-tables.md` line 68 names `verblessKind` as a rule of the *resolve stage*, a stage, not a file, so it stays.

**Evidence.**

- `src/parse/resolve.ts` is 1490 lines (`wc -l`), the largest hand-written file in the repo (`npm run -s deps -- --over 800`), 10 under the 1500 ceiling of the code layout page: the next feature added there pushes it past.
- Its last banner, *Hooked-join point-back* (line 953), runs to the end of the file and holds the unrelated verbless block at lines 1328-1490.
- `npm run -s deps -- src/parse/resolve.ts --groups "main:1-1327,verbless:1328-1490"` shows the block uses nothing from the rest of the file, and the rest uses three of its names.
- `npm run -s deps -- --split src/parse/resolve.ts "src/parse/verbless.ts:1328-1490"` reports no cycle and no load-time read.
- Five files outside `resolve.ts` import the moved names: `src/interpret/predicate-fns.ts`, `src/interpret/read-reply.ts`, `src/parse/construction-trace.ts`, `src/parse/enforce-structure.ts`, `src/parse/construction-registry.test.ts`.

**Files:** `src/parse/resolve.ts`, `src/parse/verbless.ts` (new), the five importers (import lines only), `docs/meta/interpreter.md` and `src/grammar/fill-ask.ts` (one reference each).

**Definition of Done:** `npm run engine-diff -- --save --reuse` before the move; after it, `npm run -s deps -- --check-move HEAD:src/parse/resolve.ts src/parse/resolve.ts src/parse/verbless.ts` prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm run grammar-check` (a parser-stage file); `npm test`.
