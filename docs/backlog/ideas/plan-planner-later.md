# Plan planner, later: what the first version leaves out

**Status:** IDEA, 2026-12-26. Split from `plan-planner.md` when it became an epic. Each part waits until something needs it.  
**Related:** the epic `plan-planner.md`; what a method may hold ([methods](../../meta/ageben-plan.md#methods)); where methods are kept, and who confirms one ([knowledge store](../../meta/knowledge-store.md)); what asks for a plan (`ageben-agent.md`); what holds a tool to its description (`tool-sandbox.md`); `plan-executor-later.md`.

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

The planner's first version uses methods as they were written, and forgets each plan once it is made. A store of methods that grows needs to know which of them still work, which have failed, and what is missing.

## Sketch

- **Methods carry their tests.** A method has a goal it must be able to reach. An entry that makes that goal unreachable is refused.
- **Repair by exception.** A method that failed gains a *not when Y* and isn't dropped.
- **A list of what is missing.** Each *no plan* is kept under its goal's root, and says which method or tool to write next.
- **A plan that worked becomes a method,** with its names turned into roles. The steps that a standing instruction added are taken out first, or the instruction would be baked in.
- **Tools that only work something out** (a date, a string, a unit), marked `pure`, may be called while planning.
- **What a plan would be able to reach,** such as folders and hosts, listed before it runs. It needs `tool-sandbox.md`.

## Open questions

1. **May a method name one exact tool?** Decided for now (user, 2026-12-26): no, only a finished plan does. (a) Leave it so; (b) allow it where the author says so, and the method then breaks when its tool changes. **Recommendation:** (a), until a stored method fails because a newer tool took over one of its steps. Confidence **low**.
2. **Does a method's record of success count?** The planner takes the most specific way and then the shortest. (a) Leave it so; (b) between ways that are level, take the one that has worked most often, by the store's [counts](../../meta/knowledge-store.md#candidates), before asking the person. **Recommendation:** none until there are enough runs to count.
