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

**Goals.** A signal that the work is one recipe repeated reaches the owner of the next phase, and the owner who meets it decides whether to keep going or to cut the story so that the general change is built first, the user settling the choice.

**Design authority:** none. Procedures, the runner's phase prompt, the phase owner and retro agents.

**The approach check.** A phase owner runs it when its prompt names a signal, or when it writes a root-cause idea itself. It asks whether the work items still open are more cases of the recipe the signal names. When they are, it raises a blocking decision (class Scope): (a) carry on case by case, or (b) cut the story at the cluster under way, write the general change as a story of its own, and move the cases left into a split that runs after it. The write-up compares the cases left times the phases a case has taken with the general change's size. When they are not, it records the signal and its reason in the handoff's **Facts**, so a later phase does not judge that signal again. Its phase report says which, on an `- Approach check:` line.

**The signals.** Before it launches phase 2 or later, the runner gathers the signals from the run branch and the earlier phase reports, and the prompt names each one:
- **a root-cause idea**: an earlier phase's `Same fix again` line that names an idea;
- **a recurring file group**: three source files (under `src/` or `scripts/`, test, data and docs files left out) that three or more of the branch's commits change together. Measured on 2026-12-19 over the 351 stories merged since 2026-12-01: it fires on 15, among them `forms-word-grammar` and `forms-by-id`, and of the 10 with sizes on record, 5 ran far over their size;
- **past the forecast**: the phases run so far are past the story's first estimate and run far from it by `ranFar` (`scripts/lib/backlog-sizes.ts`).

**At the map.** A preflight whose work list is three or more cases of one recipe, each touching several files, names the general change that would cover them, and building it first is the approach decision, raised before any case is built.

Effort is `xhigh` because it changes the runner's phase prompt and a procedure step every phase owner follows, where a wrong rule passes every check and costs each later run.

## Definition of Done

- `conducting.md` has an approach check section (`#approach-check`) that states when it runs, its test, the decision it raises with its options and its write-up, how a kept signal is recorded in the handoff's **Facts**, and the report's `- Approach check:` line; in a session the decision is asked at once.
- [Same fix again](../../meta/procedures/conducting.md#same-fix-again) sends an owner who writes a root-cause idea to the approach check in the same phase.
- The preflight's work map names the general change for a work list of three or more cases of one recipe, and raises the approach decision before any case is built.
- Before phase 2 and later, the runner gathers the three signals the story names and passes each to the phase owner's prompt, through a repeatable `npm run conduct` flag; a test covers each signal, and one shows a launch with no signal leaves the prompt as it is.
- The recurring file group detector is a function with a test over a fixed list of commits, apart from git.
- The phase owner agent and [the phase report](../../meta/procedures/runs.md#phase-report) name the `- Approach check:` line.
- The retro agent asks whether a root-cause idea written in the run covered work the same run then did case by case, and says so in its findings.
- `npm run verify -- --changed` passes.
