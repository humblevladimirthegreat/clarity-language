# Tips from the lean-tests-shard-load build

**Status:** IDEA, 2026-12-14. Retro of `lean-tests-shard-load` (one phase, a session build in session `3f049644`, one leaf C3, 4.2M weighted tokens with the leaf's 846k, 32 min). The retro gate skipped the retro, but a closed file (`scripts/lib/test-shards.ts`) had to be reopened, so it ran on the session's own measures (no retro pack).

**Related:** `scripts/move-decl.ts`

## Problem

1. **`move-decl` quirks cost retries and hand fixes (about 150k weighted tokens).** The leaf's calls 8 to 22 hit a refusal caused by a dynamic import in a test and a false cycle on `SPEECH_MARK`. The session's calls 79, 84, 90, 91, 96 and 97 then fixed by hand the `.ts` suffixes and `"` quotes that `move-decl` wrote, and an `export {…} from` it did not follow. The `.ts`-suffix item was already logged on 2026-12-11 (`follow-ups.md`), so this cost recurs. Items 139 to 141 there log the rest.

## Sketch

1. **Make `move-decl` match the code it edits.** In `scripts/move-decl.ts`, write each repointed import with the ending (`.js` or `.ts`) and the quote style the importing file already uses, follow `export {…} from` re-exports, leave a dynamic `import()` in a test out of the move check, and count a cycle only across a load-time read. These are the follow-ups dated 2026-12-11 and 2026-12-14 (`follow-ups.md`), each with a test. Confidence: high.
   **Tier:** needs-user: a change to what an existing script writes, outside the unattended kinds.
   **Probe:** `bash /move-decl -- [a-z]/`
