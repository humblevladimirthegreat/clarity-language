---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "auto"
}
---
Gives the solver one table that says what a word right before an adjective does to the claim, in place of a guard for each kind in four functions.

**Why `xhigh`:** it is a solver encoding, and a place that is missed gives a wrong answer and no error.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `solver-words-on-an-adjective.md`, *One place says what a word on an adjective does to the claim*:

  > **Problem.**
  >
  > A `/w/` word before an adjective can change what the adjective says (*can be sleepy*, *no longer sleepy*) or add to it (*pleasantly hot*). The solver refuses an adjective with such a word (`noRow slot:adj`) unless a guard names the kind, and each kind it learned took the same edits again in up to four functions:
  >
  > - ability (row 61): `abilityDetail` in `unrowed`, `detailAbility` in `detail` and `namedAdjectives`, `ability` in `detailMatch`;
  > - a stage of change (row 72): `detailPhase` in the same three, `stage` in `detailMatch`;
  > - a sake word (`solver-unread-sentences-2026-12-28` C3): `detailSake` in `unrowed` and `detail`, and a mark in `marksOf`.
  >
  > A place that is missed gives a wrong answer and no error. A sake word on a name's adjective was first reported as dropped, since `namedAdjectives` does not go through `detail`.

  > **Sketch.**
  >
  > One table says, for each kind of word that can stand on an adjective, whether the plain adjective still holds, how the word is written (around the adjective, or as a mark beside the claim), in which sentences it may be read (a predicate, a role's noun, a denial, a condition), and how a question with it is compared. The four functions read the table. A kind with no entry stays `noRow`, as now.

**Fixes so far:** ability (row 61), a stage of change (row 72), a sake word (`solver-unread-sentences-2026-12-28` C3). **Cases still open:** the lines of `solver-reads-taught-words.md` on a `/w/` word before an adjective: a restrictor, a mood word, an *already* word, and `wamezem`, `wuhuram` or `wemem` before the adjective that the sentence says. That story waits on this one and leaves them to it.

**Probes at the refill (2027-01-02),** with `node scripts/reading.mjs probe`, each asked `zazozon guzemel.`:

| Said | Today |
|------|-------|
| `zazozon wal guzemel.` | *no* |
| `zazozon wamezem guzemel.` | *yes*, and `wamezem` is named as dropped |
| `zazozon wuvum guzemel.` | *unknown* (`noRow slot:adj`) |
| `zazozon wevum guzemel vezuvel.` | *unknown* (`noRow slot:adj`) |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **The general change, or case by case.**
   - (a) One table that the four functions read, then one entry for each kind still open. About three phases, once.
   - (b) Go on as before. Each kind takes about half a phase, the same edits in up to four functions, and a place that is missed tells a learner something wrong.

   **Class:** autonomous, General fix or case by case. **Confidence:** high.
   **Pick:** (a). At least four kinds are still open, and a forgotten entry gives *unknown* where a forgotten edit gives a wrong answer.
2. **Which words the table takes in.**
   - (a) The words on an adjective alone.
   - (b) Every word that a `/w/` can grade, on a restrictor and a hinge too.

   **Class:** autonomous, Code shape. **Confidence:** medium.
   **Pick:** (a). *Sort of*, *almost* and the degree words on a restrictor or a hinge share one reader already (`hedgeOf`, `marginOf`), so (b) would rebuild what works.
3. **A kind with no entry.**
   - (a) It stays `noRow`, as now, and the sentence says what was not read.
   - (b) The plain adjective is taken to hold.

   **Class:** autonomous, Following the design. **Confidence:** high.
   **Pick:** (a). Under (b) *no longer sleepy* would answer *yes* to *sleepy*.

**The change.** The table first, with the three kinds the solver has and no answer moved. Then an entry for each open kind, from what its page says of the plain adjective: *still* and *already* keep it, *no longer* and *not yet* deny it.

**Files:** `src/interpret/translate.ts`, `src/interpret/match.ts`, `src/interpret/translate-marks.ts`, `docs/meta/solver.md`, and the tests beside them

## Dropped

- `war`, `wer` and `wur` before an adjective, with a `/w/` restrictor on `-m`: the same words on `/h/` have no row either, so `solver-reads-taught-words` gives both their row at once. A word with no entry stays `noRow`.
- `wual` with occasions (*always sleepy but when it rains*) and a graded restrictor (`wamezem wal`): no page says what either leaves of the one adjective.
- *Can* on one adjective of a list (`zazozon wodaxam guzemel gelazem gal.`) stays `noRow`: a claim of one adjective with *can* is the clause's own *can*, and the matcher takes the word for that one's.

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- `unrowed`, `detail`, `namedAdjectives` and `detailMatch` read the table, and none of them names a kind of its own.
- Each kind still open has an entry with a test, or is listed under `## Dropped` with its reason.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` changes only answers that an entry names.
- `npm run truth-check` lists no wrong answer that it did not list before.
- `npm run round-trip -- --check` and `npm test` pass.
- `npm run verify -- --changed` passes.
