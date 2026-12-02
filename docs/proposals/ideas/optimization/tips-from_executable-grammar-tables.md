# Tips from executable-grammar-tables: token spend and wall clock

**Status:** IDEA, 2026-12-02.  
**Related:** [code-layout.md](../../../meta/code-layout.md), `.claude/agents/proposal-worker.md`, `.claude/agents/phase-executor.md`, `src/find/cli.ts`, `src/interpret/browser.ts`, `src/parse/browser.ts`, `src/interpret/solve-browser.test.ts`

Not design authority. Tooling and procedure only.

## Problem

The run had a pilot (P1, 23 min), then P2 to P4 (37, 24 and 23 min), with 18 workers. It cost about 12.6M weighted tokens: 11.7M in the four phase processes and 0.9M in the runner. Three causes qualify. All three are token findings, and the first of them is also the run's one time finding. Left out:

- The four phase-end full verifies (3.6 to 3.8 min each). The procedure asks for them.
- The runner's verify after the rebase (4.4 min).
- The runner's check of the variant ratchet against `main` (0.7 min).
- The P2 executor's scoped verify rerun with no edit (call 48, 2.6 min).
- R3b's second start in P3 (4.4 min on the critical path).
- E1's `npm test -- src/parse/` rerun with a glob in P4 (0.6 min).

Each of these is under the thresholds on its own, and no two of them share a cause.

### Tokens

1. **The J1 brief told the worker to load hook jobs with `loadClosedWords()` in the reader, which must stay free of Node APIs (about 310k tokens).** P2's first J1 worker spent 39 calls (311k). In calls 1 to 25 it found every site it would change. In calls 26 to 38 it worked out that `src/interpret/browser.ts` is bundled for the docs site (`@interpret-browser`, used by `GlossOverlay.vue`). It confirmed this by bundling the reader with esbuild by hand (calls 35 and 38). `loadClosedWords()` goes through `src/repo-paths.ts` and `node:fs`, so the worker stopped before any edit. The executor settled the decision and started a second J1 (438k), which did the whole unit. One worker with the right brief would have cost about what the second one did. The constraint is written in only one place, the doc comment on line 1 of `src/interpret/browser.ts`. `code-layout.md`, the meta pages and the agent files never mention it, so neither the plan writer nor the executor saw it. It cost about 1.3 min of wall clock, since T3 ran nearly as long as the second J1.

2. **Write and Edit calls were refused because the worker had not opened the file with Read (about 200k tokens).** The P3 setup commit (`5a286123`) created four empty grammar files. Each row worker then wrote its file whole, the Write was refused, and the worker Read the file and wrote all of it again. A refused Write still pays for its whole output, and its content stays in context for the rest of the transcript. The places:
   - R1: calls 26 to 29, a 19k-character file written twice (81k + 27k for the Read; about 83k avoidable).
   - R3: calls 19 to 22 (50k + 21k; about 50k).
   - R4: calls 25 to 27 (30k + 12k), plus calls 40 to 45: an Edit on `scripts/page-readers.ts`, refused inside a batch whose scoped verify then ran on unchanged code and had to run again (about 53k).
   - P2's second J1: calls 33 to 36, Edits on `src/interpret/match.ts`, which it had read only with `sed` (about 20k).

   Each worker should have paid for one Read of a few lines before its first Write. R3 named this in its *inefficient* line, and the P3 report lists it.

3. **M2 ran 49 `find.mjs` queries as 49 separate processes. The loop hit the 400 s Bash timeout, and the worker polled it past its cache lifetime (about 180k tokens; 11 min on the critical path).** In P1, M2 wrote `tmp/scratch/m2-gather.sh` at call 27. The script runs `node scripts/find.mjs … --json` once per overlay kind, construction and word key. Each run parses every doc example again, which takes about 13 s (measured: `find.mjs --word form=aol --count`, 13.3 s). The loop ran from 18:55:36 to about 19:07:14 (11.6 min). At 400 s it was moved to the background. The next call (28, a grep) then rewrote the whole 109k context, at a cost of 130k against about 20k for that call otherwise. Calls 32, 34 (`sleep 60`), 36 and 37 (an `until … sleep 5` loop) were polls (about 68k). M2 ended at 19:10:20. M1, M3 and M4 had all ended by 18:59:23, so the pilot's one wave waited about 11 min on this loop. Parsing the docs once and running all 49 queries over that parse would take about 20 to 30 s.

## Sketch

1. **Write down the rule that the browser entries use no Node APIs, and test it.**
   - `docs/meta/code-layout.md`: a short *Browser entries* section. `src/parse/browser.ts` and `src/interpret/browser.ts` are bundled for the docs site, so nothing they reach may import `node:*` or `src/repo-paths.ts`. Data reaches them through `ClassifyTables` and `ReadOptions.tables` (or a generated module, as J1 chose), never through a `load*()` helper that reads a file.
   - `.claude/agents/proposal-worker.md`: one line pointing to that section, beside the code-layout line.
   - `.claude/agents/phase-executor.md`: when a brief moves data into `src/parse` or `src/interpret`, it says how the data reaches the browser entry.
   - A test that bundles both entries with esbuild (`platform: "browser"`) and fails on an unresolved `node:` import. It can sit beside the esbuild build `src/interpret/solve-browser.test.ts` already runs. Then `verify --changed` catches the mistake in one run, instead of a worker spending 13 calls to find it.

2. **Read before replacing a file.**
   - `.claude/agents/proposal-worker.md`, next to the edit-shape rule: "Write and Edit refuse a file you have not opened with the Read tool in this session. That includes a stub the executor made and a file you read only through Bash. Read it first (a few lines with `limit` is enough), then Write or Edit."
   - `.claude/agents/phase-executor.md`: a brief whose unit fills a stub made by the executor names the stub and says to Read it first.

   In R1, this would have replaced 81k + 27k + 56k with about 5k + 56k.

3. **Let `find.mjs` run many queries on one parse.**
   - `src/find/cli.ts`: a `--batch FILE` flag. Each line of FILE is `LABEL<TAB>flags…`. The docs are parsed once, each query is matched against that one parse, and the output is one labelled block (or one JSON object keyed by label) per query.
   - `.claude/agents/proposal-worker.md`: extend the line that points workers at `find.mjs`: "for more than a few queries, write them into one `--batch` file; never loop over `find.mjs` in the shell."

   M2's 49 queries would then have been one run of about 30 s instead of 11.6 min, with no background move and no polls.

## Open questions

- **Sketch 1: a test, or the doc line alone?** The doc line saves the exploration only if the plan writer and the executor read it. The test catches the mistake at the first scoped verify, whoever made it. **Recommendation:** both, since the test costs about one esbuild run (a second or two); **medium** confidence that the doc line alone would have changed J1's brief.
- **Sketch 2: a hook instead of the agent-file line?** A PreToolUse hook could turn a Write to an existing file the transcript never opened with Read into a short refusal, before the model writes the content. The harness already refuses, though, and the cost is the output itself, which a hook cannot save. **Recommendation:** the agent-file line and the brief rule; **high** confidence.
- **Sketch 3: `--batch`, or a cache of parsed examples between processes?** A cache under `dist/find/`, rebuilt when docs, src or data change (as `src/find/entries-cache.ts` does for English entries), would make every single query fast, including loops agents write anyway. It needs a staleness key that misses no input. **Recommendation:** `--batch` first (**high**), and the cache only if later reviews still show loops (**low**).
