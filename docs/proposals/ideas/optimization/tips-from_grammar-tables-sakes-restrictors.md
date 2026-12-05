# Tips from the grammar-tables-sakes-restrictors run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-sakes-restrictors.md`: two planners (tag `a` and `trial`) side by side, two plan checks, then phases P1 to P3, 2026-12-05 07:15 to 08:13.
**Related:** [cli-report.ts](../../../../src/parse/cli-report.ts), [cli.ts](../../../../src/parse/cli.ts), [conducting.md](../../../meta/procedures/conducting.md)

## Problem

The run cost about 8.7M weighted tokens over 57 minutes. The two planners cost 1.0M each and ran side by side for 8.5 minutes. The two plan checks cost 0.4M and 0.3M and ran one after the other for 4.3 minutes. The conductors and their workers cost 2.3M (P1, 3 surveys), 2.0M (P2, 4 rows units) and 1.7M (P3, 3 units). The phases took 13.2, 14.2 and 16.6 minutes. In each phase the conductor spent 2.6 to 3.7 minutes before its units started. No worker held up its phase: every unit ran 3.8 to 5.2 minutes, and the slowest unit of each phase ended within 1 minute of the others. Most of each phase went to the conductor's merge and checks after its units: 5.3, 6.6 and 8.7 minutes. The workers' reads were sliced.

**Tokens**

1. **No parse tool prints a failed parse's rejection id** (about **75k weighted**). `scripts/parse.mjs` prints `ERROR <message>` for a failed parse, and `--json` gives `{ input, error: message }`. Neither shows the `ConstructionError.rejection` id, which every `reject` row is checked against. Surveys and rows units need that id for each reject witness.
   - P1 S3 (`a477b69f`): calls 25 and 28 to 29 tried `--help` and `--json` and found no id. Call 31 grepped `check.ts` for how the check gets it. Call 34 wrote `tmp/scratch/s3-rej.ts`, a `tsx` probe that imports `parseWithTables` and prints `e.rejection`. That was about 50k with carry.
   - P3 R5 (`acc0a737`): calls 15 and 16 went looking for `s3-rej.ts`, which was gone with S3's worktree, then worked around it. That was about 23k. The P3 report's *Inefficient* line names this call.
   - Should cost: one call with a flag, about 5k per unit.

**Time**

2. **`npm test` runs before a full verify that runs it again** (open opportunity `tests-run-twice-at-phase-end`, about **4.3 critical-path minutes**). Each conductor ran `npm test` and then `npm run verify -- --allow-generate`, whose `test` job runs the same suite.
   - The extra `npm test` runs took 1.1 minutes in P1 (call 44), 1.3 in P2 (call 48) and 1.2 in P3 (call 69).
   - In P3 the first `npm test`, piped through `tail -15`, failed and cut off the shard summaries. So the conductor ran it again (call 70, 0.7 minutes) with no edit in between, only to see which shards failed. The P3 report's *Inefficient* line names this.
   - Should cost: 0 minutes. The verify's `test` job gives the same result.

The P3 conductor also ran `npm run engine-diff -- --save --reuse` in the foreground before it started its units (1.6 minutes). P1 and P2 ran it in the background. That is under the bar alone, so it is not a finding.

## Sketch

1. **Print the rejection id.** In `describeError` in `src/parse/cli-report.ts`, when the error is a `ConstructionError`, add its id to the error line: `ERROR [shortReplyNoSentence] <message>`. In the `--json` branch of `src/parse/cli.ts`, add `rejection` to the error object. Then add one line to the usage text, and one to the *Survey* step of `docs/meta/grammar-tables.md` (line 148), saying the id is there. Confidence **high**: S3's probe showed that the id is on the error, and both units that needed it spent calls on it.
   **Tier:** needs-user: it changes `src/parse/cli-report.ts` and `src/parse/cli.ts`, which are under `src/`

## Open questions

1. Should the rejection id be in the default error line, or only behind a flag (`--constructions`, or a new `--rejections`)? A default change is the simplest for workers to find, but tests or scripts that match `ERROR <message>` may need updating. A flag changes no output that other code reads. **Recommendation:** put it in the default line in brackets after `ERROR`, and check `src/parse/*.test.ts` for exact matches first. Confidence **medium**.
