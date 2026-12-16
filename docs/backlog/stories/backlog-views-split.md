---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "split",
  "audit": "auto"
}
---
Move the read-only views of the `backlog` CLI (`next`, `show`, `graph`, as lines) out of `scripts/backlog.ts` into a new `scripts/lib/backlog-views.ts` with `move-decl`, taking `scripts/backlog.ts` from 1765 lines, past the 1500-line ceiling ([code layout](../../meta/code-layout.md#splitting-a-file)), to about 1425. `backlog-cli-split` then moves its command line out.

**Findings:**

- `source-size: scripts/backlog.ts:1501: 1765 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

## Evidence

- `scripts/backlog.ts` is 1765 lines with no banners (`npm run -s deps -- scripts/backlog.ts`: one group, 1-1765). `npm run -s outline -- scripts/backlog.ts` shows the views running from `const p` (about line 719) to `mermaidLines` (about 1030-1055), between the CLI spec and parser (65-717) and the write commands (`checkKind` onward).
- `npm run -s deps -- --split scripts/backlog.ts "scripts/lib/backlog-views.ts:62-63,113-113,719-1055"` (with `shownPhase` at 63 and `md` at 113, which the views use): no cycles; one-way imports `graphLines, md, nextLines, p, queueLines, readyLines, showJson, showLines, urgentLines`; every load-time read ok.
- `npm run -s deps -- --importers scripts/backlog.ts`: `scripts/lib/backlog-migration-views.ts` imports `nextLines` and `queueLines`; no other moved name has an outside importer.
- The dry run below exits 0 and would write `scripts/backlog.ts`, `scripts/lib/backlog-migration-views.ts` and `scripts/lib/backlog-views.ts`.

## The change

Run `npm run -s move-decl -- scripts/backlog.ts shownPhase,md,p,where,nextLines,urgentLines,forceNextLine,skippedText,bareLines,caseLines,sharedText,pickContext,pickText,areasText,slotText,explainLines,underWayAt,queueLines,readyLines,setBy,parkLines,showLines,showJson,topLevel,storyMark,graphLines,mermaidLines scripts/lib/backlog-views.ts`, first with `--dry-run`. It moves 27 declarations, writes the imports and repoints `scripts/lib/backlog-migration-views.ts`. Give the new file a leading doc comment of one or two lines (the read-only views of the `backlog` CLI: `next`, `show` and `graph`, as lines). Never re-export a moved name from `scripts/backlog.ts`. If another story has changed `scripts/backlog.ts` first, run the `--split` check again on the views' new line range (from `const p` to the end of `mermaidLines`), add any new view declaration in that range to the list, and dry-run again before moving.

## Files

`scripts/backlog.ts`, new `scripts/lib/backlog-views.ts`, `scripts/lib/backlog-migration-views.ts` (its import line only).

## Definition of Done

- `npm run -s deps -- --check-move HEAD:scripts/backlog.ts scripts/backlog.ts scripts/lib/backlog-views.ts` prints nothing.
- `npm run typecheck` passes.
- `npm run -s hygiene -- --check source-size` lists no file of this story.
- `npm run -s backlog -- next`, `npm run -s backlog -- show optimization-refill-2026-12-16` and `npm run -s backlog -- graph --epic optimization.md` print the same before and after the move (`cmp`).
- `npm test` passes.
- `npm run verify -- --changed` passes, then the full `npm run verify`.
