---
{
  "status": "done",
  "epic": "optimization.md",
  "priority": 7,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Let `node scripts/parse.mjs` print a failed parse's rejection id, so survey and rows workers stop writing their own scratch script to find which row rejected a sentence. Labeled `review`: kind `other`, it changes `src/parse/`, and the retro's preferred form (the id on the default error line) would change the script's output.

**The change.** Add a flag `--rejections` to `scripts/parse.mjs` / `src/parse/cli.ts`, parsed in `src/parse/cli-args.ts`. With it, a failed parse's error line reads `ERROR [<rejection id>] <message>`, and `--json` adds `rejection` to the error object. Without the flag, the output is byte-identical to today's. Document the flag in the usage text and in the *Survey* step of `docs/meta/grammar-tables.md` (about line 148). If a procedure page tells conductors to write a *rejection probe* paragraph into survey and rows briefs, drop it (S5 found none in `docs/meta/grammar-tables.md`, `docs/meta/procedures/conducting.md` or `.claude/agents/`).

**Evidence.** Three retros paid for the missing id, about **0.25M tokens** in total: `tips-from_grammar-tables-sakes-restrictors.md` (finding line 12, sketch lines 28-29) about 75k (S3 calls 25-34, R5 calls 15-16); `tips-from_grammar-tables-feelings-topic.md` (finding line 13, sketch 2 lines 25-26) about 110k (conductor calls 10 and 13-14 of P1; S1 to S4 each wrote a `rej.ts`, 10k to 15k each; a P2 brief rewrite, 10k); comparatives-relations under 50k. Both tips files live under `docs/backlog/ideas/optimization/`. Still open: `describeError` (`src/parse/cli-report.ts` lines 32-36) prints `ERROR <message>` with no `ConstructionError.rejection`, and nothing in `src/parse/cli*.ts` names `rejection`. Every grammar-tables run with survey or rows units pays it again.

**Files:** `src/parse/cli-report.ts`, `src/parse/cli.ts`, `src/parse/cli-args.ts`, their tests (`src/parse/cli-report.test.ts` and/or `src/parse/cli-args.test.ts`), `docs/meta/grammar-tables.md`.

**Open decisions:**

1. **Flag or default line.** The retro recommends printing the id on the default error line (medium). A flag keeps the change inside the charter (*output never changes*); the default line changes `parse.mjs` output. Recommended (S5): the flag.

   **User decision (2026-12-07):** the flag, `--rejections`; the default output stays byte-identical.

2. If the default line is chosen, the story must first check that no script or test reads `parse.mjs` error lines or its `--json` error object, and the story leaves this epic's charter (the user's word is needed for an output change).

   **User decision (2026-12-07):** does not apply: the flag was chosen, so the story stays inside the charter.

**Definition of Done:** `npm run engine-diff -- --save --reuse` before the change; after it, `npm run engine-diff -- --diff` (no difference), `npm run round-trip -- --check` (no change), `npm test -- src/parse/cli-report.test.ts`, `npm test -- src/parse/cli-args.test.ts` and `npm test` pass; `node scripts/parse.mjs '<a rejected input>'` (and with `--json`) gives the same bytes before and after without the flag; `npm run verify -- --changed` passes with no new errors.
