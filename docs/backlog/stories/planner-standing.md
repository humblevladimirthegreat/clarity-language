---
{
  "epic": "plan-planner.md",
  "after": [
    "planner-unknowns"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Builds `plan-planner.md#standing`: standing instructions such as *whenever you give something away, tell Ahelan*, added to each plan they apply to.

Its effort is `xhigh` because it settles which existing sentences say such an instruction, and an instruction that is missed is broken without a sign.

Phase 1 settles the wording first, with `node scripts/reading.mjs` and `probe`. The epic's own example, `hwovol zazozon vowurol thohem blarl zalazun vezuvel.`, is read as a requirement over the whole thought. Still to be tried: a condition about any thing or anyone, the required act before or after the other, and a ban in place of a requirement. If no sentence the grammar has can say one of these, the story leaves that kind out, and logs it as a question for the user. It adds no form and changes no reading.

## Definition of Done

- `make` takes the standing instructions from the policy file and the log, by what is in force there. One that was withdrawn does nothing.
- An instruction whose condition comes true at a step of the plan has its required act in the plan too, before or after that step as it says. The added step names the instruction and the step it goes with, in `make`'s answer.
- Whether the condition comes true is asked of the solver on the trial copy, so an instruction may be about the act, the kind of thing, who gets it, or what the act causes. A test has each.
- A condition that only the run can tell counts as met, and the answer says so.
- No added step sets off an instruction. A test has two instructions that would set each other off.
- When the required act is banned or can't be done, the step it goes with is in no plan. Another way to the goal is found where there is one, and otherwise the answer names the instruction.
- An instruction to log each step adds nothing, and `make` says that the run's record already does it. One that names a place to write to adds the act.
- An instruction the planner can't read is named in the answer with why, as the gate names a rule it can't read. It is never passed over in silence.
- Stored methods and the policy file are unchanged after planning.
- `docs/meta/plan-planner.md` shows the sentences that work, with their English, and what isn't covered.
- `npm test`
- `npm run verify -- --changed`
