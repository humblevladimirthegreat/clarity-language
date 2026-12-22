# A tool sandbox: the runtime refuses what a grant does not cover

**Status:** IDEA, 2026-12-14. Decided 2026-12-14 (user): a capability sandbox is wanted, with Wassette or WebAssembly components as candidates; which, and when, is open. Added 2026-12-21 (user): Unison as a candidate for level 3 (question 3); the agent and the executor stay in TypeScript (`plan-executor.md`, *Non-goals*).  
**Related:** what calls a tool (`plan-executor.md`); what a plan and its termination rules are (`ageben-plan.md`); what lists a plan's capabilities before a run (`plan-planner.md`); grants and the gate (`agent-tool-permissions.md`, `sayStands` in [solve-say.ts](../../../src/interpret/solve-say.ts), [say reach](/permission-consent#say-reach)); tool descriptions (`generic-ui.md`, `readActions` in [actions.ts](../../../src/interpret/actions.ts)); the calibration ledger in `various-interpreter-applications.md`; outside: [Wassette](https://microsoft.github.io/wassette/latest/design/permission-system.html) and its [threat model](https://microsoft.github.io/wassette/latest/design/mcp-threat-model.html), [WASI releases](https://wasi.dev/releases) and [language support](https://wasi.dev/languages), [Unison abilities](https://www.unison-lang.org/docs/fundamentals/abilities/) and [Unison Cloud](https://www.unison-lang.org/blog/cloud-byoc/).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

Every check on a plan reasons from action descriptions. The gate asks whether a described act is permitted; nothing stops a tool from doing more than its description says. A tool in the executor's own process can read any file and reach any host, so a description that understates its tool defeats the gate, the termination bound and every standing instruction at once.

## Sketch

**Hand over the thing, not its name.** A tool given a path can open any path. A tool given an open handle can touch only that. The executor opens what a grant covers and hands it over, so a grant in the log becomes something the runtime enforces:

| In the log | At run time |
|------------|-------------|
| The act and its object (*read this folder*) | a handle to that folder, read only |
| This-act reach | handed over for one call, in one state of the plan's machine, and taken back on any way out |
| Standing reach | held for the run |
| Withdrawal | the handle is closed, or the tool is started again without it |

**Levels:**

| Level | How | Covers | Cost |
|-------|-----|--------|------|
| 0 | in process | pure functions, the wizard world | none |
| 1 | a subprocess under runtime permission flags (Deno has them; Node's own are unchecked at the repo's version) | JavaScript tools | a process start per call |
| 2 | an operating-system sandbox or a container | any binary, an MCP server | heavier, Linux tooling |
| 3 | a WebAssembly component given only what it imports | the handle model exactly | few libraries ship as components |

**What it adds past refusing:**

- **A refusal is an observation.** The run log records that the tool tried something outside its description, the strongest evidence the calibration ledger gets, and the description is marked suspect. It is a different stop from a gate refusal, where the plan asked for what was not permitted.
- **A plan's capabilities are known first.** With the bound on tool calls, the person approving a plan sees every capability it needs and in which state each is held.
- **Path checks** (`ageben-plan.md`, *Termination*): no path from a state holding one capability to a state holding another; two side-by-side steps that both write one file.

**What it does not do.** A tool can still do the wrong thing inside what it was handed. The runtime can hold a tool to one mail server and cannot enforce *send only to Ana*: that stays with the gate. A server that keeps running between calls has its capabilities fixed at its start, so a this-act grant is enforced there only by the gate.

**Components and their interface.** A component states what it exports and imports in an interface file (WIT), and has no file, network or clock unless the host passes one in. Against an action description:

| Interface | Action description |
|-----------|--------------------|
| function name | the verb of the `call` line, through the binding |
| each parameter and its type | a role and its kind; a person says which is the thing acted on and which the recipient |
| the success type | the `yields` question |
| the error cases | nothing today: fallbacks could branch on them |
| a borrowed handle | the thing acted on and the capability; a borrow ends with the call, as this-act reach does |
| the imports | the kinds of grant the tool could ever need (*may use files*, not which folder) |
| nothing | `needs`, `gives`, whether it can be undone |

So an interface drafts the `call` and `yields` lines and a person writes the rest. A description drafts an interface for a tool written here, with loss: kinds are richer than interface types. **A check when a tool is registered,** before it runs: a description that says the tool sends, over a component that imports no network, is wrong; a component that imports the network under a description with no effect outside the machine can do more than it admits.

**Wassette** (Microsoft, 2025; known from its documentation only) runs components as MCP tools, each starting with nothing, enforced below the agent. It fits as an enforcement backend behind the executor's *hand over* and *take back*, with three conditions: its policy file is generated from the say words in force and never edited; its grant tools are reachable by the executor only, never as a step in a plan, since an agent that grants itself defeats the gate; and a grant can be made and withdrawn around one call.

**Porting.** Almost no library ships as a component; one builds it. Pure computation in Rust or JavaScript takes hours (a JavaScript component embeds an engine: megabytes, no JIT). A library that reaches files or HTTP through Node or the operating system takes days, its I/O rewritten. One that needs threads, child processes or native extensions takes weeks or cannot be done. The agent's likely tools are thin wrappers over I/O, easier written fresh than ported; large libraries stay at levels 1 and 2. WASI 0.3 is listed stable in 2026, and most toolchains still target 0.2.

## Open questions

1. **When.** (a) With the executor; (b) when the first tools with real effects arrive, the executor built against *hand over* and *take back* from the start. **Recommendation:** (b): the wizard world needs none. Confidence **high**.
2. **First level for real tools.** (a) Level 1; (b) level 2; (c) level 3. **Recommendation:** (a) for JavaScript tools and (b) for MCP servers, since both take existing libraries. Confidence **medium**.
3. **Wassette, Wasmtime directly, Unison, or neither, for level 3.** A one-day spike answers: can a grant be made and withdrawn around one call with no restart (its docs say a policy change may need one); can its grant tools be hidden from a plan; how much work is one real tool, such as a file send, as a component? **Unison** is a second way to get the handle model, by types instead of imports. A Unison function's abilities (its typed effects: files, network, storage) are part of its type, and an ability does nothing until a handler gives it a meaning. So a tool typed to use the network and nothing else cannot open a file, and the check when a tool is registered becomes a type check: its abilities against its description. A grant is a handler, installed around one call and gone when the call returns: one that lets requests through to one mail server and refuses the rest is this-act reach on that server. The handler sees every request, so an attempt outside the grant is logged as an observation without the tool being stopped by the operating system. It would run out of process, a Unison service behind MCP that the executor reaches like any other server; its entry function takes the grant as an argument and installs the handler, so the grant never leaves the executor's hands as a tool the plan could call. Costs: few libraries, so its tools are written fresh, as the agent's thin wrappers over I/O would be anyway (*Porting*); hosting on Unison Cloud is a commercial product, though the language is open source and runs locally; and models have seen little Unison, so a handler that is subtly too wide is a real risk, which a test per grant kind would cover. Unchecked: how a grant passes across MCP to the entry function, and whether a service can take a different handler on every call. **Recommendation:** Wassette if the first two are yes, for tools written here with serious effects; Wasmtime directly if the first is no, for per-call control at more work; run the same spike on one Unison tool, and prefer Unison for tools written fresh here if a per-call grant works, since it checks before a run what the others refuse during one. Confidence **low**: nothing here has been run.
4. **Where a tool's capabilities are stated.** An action description says what must be true and what the act causes, not what it touches. (a) Derived from the call's arguments, as the handle model does; (b) declared in the tool's sidecar; (c) read from a component's imports. **Recommendation:** (a), with (c) as the check on it where there is a component. Confidence **medium**.
5. **Should a description state a tool's failure cases?** An interface lists them and a description has no part for them. Which existing form would carry it is a grammar question for the user. No recommendation.

## Non-goals

- Not a replacement for the gate: the gate decides, the sandbox enforces.
- No policy file is an authority: the log is.
