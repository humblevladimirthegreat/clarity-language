---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
**Problem.** A story that builds the same recipe once per case can spend many phases before anyone asks whether one general change would settle every case. `forms-word-grammar` ran 8 phases against a first estimate of 3: each set it opened needed the same pieces again (a code function, a shape in `src/parse/classify.ts`, an entry in `src/parse/slot-match.ts`, a spelling call at each realizer site). Its phase 3 wrote the root-cause idea `word-code-per-set.md` by the [same-fix-again rule](../../meta/procedures/conducting.md#same-fix-again), but that rule makes the fix and logs the idea, so the run went on case by case for five more phases while `forms-code-table` was written beside it; once built, that table let `forms-word-drill` run 3 phases against a map forecast of 8. `forms-by-id` (first estimate 3, ran 9) ran the same way and raised nothing.

**Goals.** An owner who meets a sign that the work is one recipe repeated decides whether to keep going or to stop so that the general change is built first, the user settling the choice. The signs are read by the owners from what they already have; the runner is not changed.

**Design authority:** none. Procedures and the phase owner and retro agents.

**The approach check.** A phase owner runs it when it writes a root-cause idea itself, when its handoff names one an earlier phase wrote that no check has judged, or when a later phase starts past the forecast: the phases before it are more than the story's first estimate and run far from it by the [trigger](../../meta/procedures/planning.md#phases). It asks whether the work items still open are more cases of the recipe. When they are, it raises a blocking decision (class Scope): (a) carry on case by case, or (b) stop, so that the story is cut at a landable end, the general change is written as a story, and the cases left wait on it. The write-up compares the cases left times the phases a case has taken with the general change's size. When they are not, it records the signal and its reason in the handoff's **Facts**, so a later phase does not judge that signal again. Its phase report says which, on an `- Approach check:` line.

**At the map.** A preflight whose work list is three or more cases of one recipe, each touching more than one file, names the general change that would cover them, and raises the approach decision before any case is built.

**Not built: a recurring file group signal.** A runner signal was measured and left out: three source files (under `src/` or `scripts/`, test, data and docs files left out) that three or more of the branch's commits change together. Over the 351 stories merged from 2026-12-01 to 2026-12-19 it fires on 15, among them `forms-word-grammar` and `forms-by-id`; of the 10 with sizes on record, 5 ran far over their size, 1 under, and 4 ran to size. It finds a recipe no owner noticed, but too often for a prompt to name it.

Effort is `xhigh` because it changes a procedure step every phase owner follows, where a wrong rule passes every check and costs each later run.

## Definition of Done

- `conducting.md` has an approach check section (`#approach-check`) that states when it runs, its test, the decision it raises with its options and its write-up, how a kept signal is recorded in the handoff's **Facts**, and the report's `- Approach check:` line; in a session the decision is asked at once.
- [Same fix again](../../meta/procedures/conducting.md#same-fix-again) sends an owner who writes a root-cause idea to the approach check, and has it name the idea in the handoff's **Facts**.
- A later phase runs the approach check first when its handoff names a root-cause idea no check has judged, or when it starts past the forecast.
- The preflight's work map names the general change for a work list of three or more cases of one recipe, and raises the approach decision before any case is built.
- The phase owner agent and [the phase report](../../meta/procedures/runs.md#phase-report) name the `- Approach check:` line.
- The retro agent asks whether a root-cause idea or an approach check in the run covered work the same run then did case by case, and says so in its findings.
- `npm run verify -- --since main` passes.
