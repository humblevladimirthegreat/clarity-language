---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "split",
  "audit": "auto"
}
---
Split the solver's translator and the reader, two files over the 1500-line ceiling, by moves alone, output unchanged.

**Findings:**

- `source-size: src/interpret/translate.ts:1501: 1712 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `source-size: src/interpret/read.ts:1501: 1518 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

**The change.** Two clusters, one a file. Line numbers are this refill's commit.

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. `src/interpret/read.ts` (1518 lines) has two banner groups: *Units* (47-713) and *Readings* (714-1518). Move every declaration of *Units* to `src/interpret/read-units.ts` with `npm run move-decl`, then its banner by hand. `npm run -s deps -- --split src/interpret/read.ts "src/interpret/read-units.ts:47-713"` prints one cycle between the two files, of functions only, and no load-time read. The exports among them (`holderParty`, `DATED_STANCE_KEYS`, `holderFrame`, `H_RELATION_KEYS`, `readUnit`) are imported elsewhere, and the tool repoints those imports.
3. `src/interpret/translate.ts` (1712 lines) is nearly all methods of the class `Translator`, so it splits by methods to functions ([code layout](../../meta/code-layout.md#methods-to-functions)). Move these methods, which nothing outside the file calls, to `src/interpret/translate-reading.ts` with `npm run move-decl -- src/interpret/translate.ts --method Translator.NAME,… src/interpret/translate-reading.ts`: `talkReading`, `framedReading`, `useNewMembers`, `heldWrap`, `claimReading`, `closeReading` and `likely`. A dry run of these seven passes and takes about 260 lines.
4. That leaves the file within 100 lines of the ceiling, so move the rank methods as well, to `src/interpret/translate-rank.ts`: `placeHeads`, `rankHeads`, `tieHeads` and `substitutedAll`. `ranked` stays, since rows name it (step 5).
5. Leave in the class each method a grammar row names as its `fn` (`"Translator.body"`, `term`, `firstMention`, `members`, `ranked`, `sharedDetails`, `asOne`, `verbJoin`, `finish`), and each one other files call on the instance (`reading`, `unrowed`, `use`, `write`, `leave`, `claim`, `detail`, `w`): moving one of the first changes a row, and the tool refuses the second.
6. Each new file opens with a doc comment of one or two lines on what it holds. No moved body changes but for the signature, call-site and `this` lines. Check each move with `npm run -s deps -- --check-move HEAD:FILE FILE NEWFILES`, and run `npm run lint:load-order`.

**Files:** `src/interpret/read.ts`, `src/interpret/translate.ts`, `src/interpret/read-units.ts`, `src/interpret/translate-reading.ts` and `src/interpret/translate-rank.ts` (new); elsewhere only import lines

## Definition of Done

- `npm run -s hygiene -- --check source-size` lists none of the story's files.
- `npm run -s deps -- --check-move` shows no change to a moved body but the signature, call-site and `this` lines.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
