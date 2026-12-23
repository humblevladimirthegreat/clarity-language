---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `script-speed`, audit `auto`), from the 2026-12-23 refill (scout S1): have the unused-results lint rule out a call by the type of the function called, before it asks TypeScript to resolve the call. Its findings are unchanged.

## The change

Most of the lint's time is `checker.getResolvedSignature`, which checks every argument of a call, so each `it("…", () => { … })` has the test's whole body checked. Nearly every call can be ruled out without it. In `scripts/lint-unused-results.ts`:

1. Add `callSignatures(call, checker)`: the call signatures of `checker.getTypeAtLocation(call.expression)`, or `undefined` when the callee is `super` or `import`, its type is a union, it has no call signature, or a signature has no `declaration`. `undefined` always means *resolve the call as today*.
2. In `fileFindings`' branch for a statement that is not a `void` expression (lines 193 to 199), skip the statement when its expression is a call and one of these holds:
   - every signature is declared in `@types/node/test.d.ts`, which is what `nodeTestCall` (line 134) tests
   - every signature's return type (`checker.getReturnTypeOfSignature`) is `void`, `undefined`, `null`, `never`, or boolean-, number- or string-like, since such a value is neither a git result nor a thenable
   
   Never skip when a signature's declaration is a member named `npm`: `callsDepsNpm` (line 68) flags that by its declaration, whatever it returns.
3. In the return rule (line 202), call `runQueueCallee` only when `callSignatures` is `undefined` or some signature's declaration has a name in `ENDING` (line 92). This still goes by the declaration and never by the name at the call, so an import under another name is still found.
4. Leave the `void` branch and `droppedPromise` as they are for every call not skipped.

The lint has no finding on the tree, so equal output there proves little. The proof is a tree with many findings: a scratch script makes a copy of the checkout (a detached worktree under `tmp/`, removed after) in which it strips a leading `await` or `void` from every expression statement, and turns every `return CALL;` whose callee is named in `ENDING` into a bare `CALL;`. Those edits give no npm result and no `void` discard, so the script also plants, in one file under `scripts/`, an unread statement calling the `npm` member of a `Deps`, and a `void` of a git result and of an npm result with no comment on the line above. Both versions of the lint then run over that copy.

**Files:** `scripts/lint-unused-results.ts`, `scripts/lint-unused-results.test.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-23/S1.md`, `## unused-results-signature-first`. The four type lints share one TypeScript program in one process (`scripts/lint-typed.ts`), so the cost left is type checking. In its CPU profile (`node --cpu-prof --import tsx scripts/lint-typed.ts`), `unusedResults` is the largest part, 75.6 of 187 s sampled under load, of it `getResolvedSignature` 61 s inclusive. The new test rules out 44,210 of 48,145 calls that are statements and 44,039 of 44,302 calls that are not returned. User CPU of today's lint and of a copy with the change, three runs each:

| | `unusedResults` | the four lints together |
|---|---|---|
| today | 27.7, 32.1, 24.6 s | 66.8, 74.6, 63.8 s |
| signature first | 17.0, 20.9, 18.4 s | 50.6, 63.9, 52.3 s |

About 9 s of the part and 11 to 16 s of the job, which every full verify and build runs. The refill's auditor measured medians of 24.0 against 17.0 s and 62.4 against 52.5 s over nine runs each, and both versions gave the same 864 findings on a tree edited so in memory (7 git results, 805 dropped promises, 52 stops not returned).

## Definition of Done

- On the scratch copy described above, today's version and the new one print byte-identical output, and it holds at least 100 findings, with at least one of each message the lint has, the planted ones included; the counts are named in the merge commit.
- On the tree, the saved output of `npx --no-install tsx scripts/lint-typed.ts` and of `npx --no-install tsx scripts/lint-unused-results.ts` is byte-identical before and after.
- `npm test -- scripts/lint-unused-results.test.ts scripts/lint-typed.test.ts` passes, with new cases that must still be found: `stop` imported under another name, `stop` called through a namespace, an optional call, an overloaded function with one overload that returns a promise, and a generic function that returns its argument's promise.
- The user CPU of `scripts/lint-typed.ts` before and after, three runs each, is named in the merge commit.
- `npm run verify` passes.
