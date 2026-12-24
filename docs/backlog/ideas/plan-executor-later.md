# Plan executor, later: what the first version leaves out

**Status:** IDEA, 2026-12-24. Split from `plan-executor.md` when it became an epic. Each part waits until something needs it.  
**Related:** the epic `plan-executor.md`; what makes a plan (`plan-planner.md`); what decides at a stop (`ageben-agent.md`); what holds a tool to its description (`tool-sandbox.md`); `effect-v4.md`.

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

The executor's first version runs a plan as it is written and stops when it can't go on. Whoever decides at that stop, and whoever makes plans, will want more from it.

## Sketch

- **Is a good end still reachable?** After a failure, the machine can say whether any path from here still ends in *done*. If so, the plan's own backups cover it and no new plan is needed. For the agent.
- **Replacing part of a plan mid-run.** The agent plans one nested part again and keeps the rest, finished steps included. Tried on 2026-12-24 with XState 5.33.5: a half-finished plan with two steps in either order was carried into a machine whose open step had become two steps, and ran to its end. The epic works out a position from the record, so this also needs a rule for which recorded events still count.
- **Undo along the path taken.** For tools marked as ones that can be undone, the record gives the order to undo them in. The agent asks for it at a stop, and the executor never starts it.
- **Two calls at the same moment,** for steps in either order. The first version does them one after another. It needs an order for the record's lines, and a rule for a refusal while the other call is under way.
- **A check of a step's needs before the call,** from its `needs` lines. Today the tool refuses what it can't do. A check beforehand helps only where a tool's refusal comes late or costs something.
- **A standing instruction given during a run** (*log every step that sends something outside the team*), taken in from the next step on. `plan-planner.md` weaves such instructions into a plan.
- **`runPlan(text)` as a typed function,** so that ordinary code can call a plan.
- **Generated tests of a tool against its description,** from its `gives` lines, with the results in the calibration ledger of `various-interpreter-applications.md`.

## Open questions

1. **Effect for calling a tool.** (a) Plain TypeScript, as the first version has it; (b) Effect, whose types make a missing tool or an unhandled failure a type error, with a grant as a requirement that only the current step's layer provides. The compiler's check stops at casts and `any`, so the sandbox still has to enforce it. **Recommendation:** (a) until `effect-v4.md` has landed and its pilot has shown its worth. Confidence **low**.
2. **XState 6 and its packages** (named by the user, 2026-12-14). On 2026-12-24 version 6 was in beta and refused the machines' data form. `@xstate/effect` (1.0.0-alpha.12) needs Effect 4 and XState 6, and `@xstate/webmcp` (0.1.0-beta.0) offers a running machine as WebMCP tools. No options until version 6 is stable.
