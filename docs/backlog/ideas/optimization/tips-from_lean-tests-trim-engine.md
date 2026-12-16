# Tips from the run of `lean-tests-trim-engine.md`

**Status:** IDEA, 2026-12-15, from the retro of `lean-tests-trim-engine.md` (one phase, $23.74, 73 min, 8.1M weighted tokens).

## Problem

Token findings, most costly first:

1. **A leaf's own coverage check missed branch blocks, and a twelfth leaf restored them.** C9 (`a0b97ae1`) checked coverage by merging the lcov files of separate runs line by line. That dropped the branch blocks that only the lending-spec run in `src/spec/check.test.ts` reached. The owner's whole-area diff found 12 lost blocks (P1 calls 59-62) and started C11 (`a4496e36`, 68 API calls, about 90k) to restore them. The owner's calls 61-65 and its turns while it waited cost about 110k more. Total: about 200k weighted tokens and about 14 critical-path minutes (C11's 11.8-minute gap plus the owner's calls). Had C9's check counted branches as the whole-area diff does, C9 would have kept those cases itself, for about 30k and 3 minutes.
2. **The phase owner wrote the coverage guard from scratch.** P1 calls 12-22 (about 167k weighted, at 64-82k context) worked out how `npm test` shards named files and wrote and debugged `tmp/scratch/cov.ts`. The leaves then ran it 44 times, which was fine. The epic's next story, `lean-tests-trim-language.md`, has the same Definition of Done item (line 22: coverage before and after, no line or branch lost). A shared script would have cost about 15k to call.
3. **Verify's doc-reads note was read as nine changed tests.** `verify --since main` printed `9 with no current doc-reads record`. The owner read the 9 as test files the story changed. It spent P1 calls 81-85 (about 93k weighted, at 167k context) on `--help`, three greps of the source, and a re-record of every changed test. The re-record changed nothing, so the cause stayed unknown, as the phase report's *Inefficient* line says. The cause: `docTestsFor` in `scripts/verify.ts` (line 318) checks every test file in the checkout (`globSync(TEST_PATTERNS)`), but the note (line 642) is printed beside the change's test count. The 9 are files no story records (`npm run -s test-doc-reads` lists them; `follow-ups.md` already has an item for them). With a note that said so, this would have cost one turn, about 20k.

## Sketch

1. **A shared coverage-diff script** (findings 1 and 2). Promote `tmp/scratch/cov.ts` to `scripts/coverage-diff.ts` with an `npm run coverage-diff` entry. `run NAME FILE…` covers all the named test files in one run, so nobody merges lcov by hand. `diff BEFORE AFTER [--sources GLOB…]` reports lost lines and lost branch blocks (keep cov.ts's rule that a block counts as lost only when AFTER has more unreached blocks on a line that still runs). A leaf's diff covers the whole area's sources by default, not only its own folder. Add a sentence in `docs/meta/testing.md#lean-tests` that names it. Confidence: medium. **Tier:** needs-user: a new script plus a test, about 150 lines, more than the unattended size. **Probe:** `bash /scratch\/cov[\w-]*\.ts|lcov/`
2. **Verify's note says where the unrecorded files are** (finding 3). In `scripts/verify.ts` line 642, word the note as `(N test files in the checkout, not only this change, with no current doc-reads record: npm run -s test-doc-reads lists them)`, or pass only the change's tests to `docTests` for the count. The first is smaller and keeps the cache's behavior. Confidence: high. **Tier:** needs-user: it rewords verify's summary line, which is not a kind the unattended envelope lists (no code reads the note; `grep -rn "doc-reads record" scripts` finds only this line). **Probe:** `phase-owner: bash /test-doc-reads -- --(help|write)/`

## Open questions

- Sketch 2: reword the note, or count only the change's tests? **Recommendation:** reword it. Counting only the change's tests would hide checkout-wide unrecorded files that `verify --changed` still runs. Confidence: medium.
