# An ASP compile mode: rules written in Ageben, run on outside data without the interpreter

**Status:** IDEA, 2026-12-21. Asked for 2026-12-21 (user): a compile mode of the solver's translator, not a separate target language.  
**Related:** the translator and its encoding ([solver-encoding.md](../../meta/solver-encoding.md), `translate()` in [translate.ts](../../../src/interpret/translate.ts)), the one Clingo caller ([solve-clingo.ts](../../../src/interpret/solve-clingo.ts)) and the jobs ([solver-jobs.md](../../meta/solver-jobs.md)); [Ageben Spec](../../meta/ageben-spec.md) and its read-back; the store and its slices (`knowledge-store.md`); the planner, the other new work on the solver (`plan-planner.md`); kinds on roles in action descriptions (`readActions` in [actions.ts](../../../src/interpret/actions.ts)); the preference consistency blurb in `various-interpreter-applications.md`; outside: [Potassco](https://potassco.org/) (Clingo, `clingo-dl`, `clingcon`).

Not design authority. Tooling only: the sketch adds no form and changes no reading.

## Problem

The solver turns a log into a Clingo program, answers one question and throws the program away. That covers every question about what was said. It does not cover rules meant to run on data that never was Ageben: this week's staff and shifts, a database's orders, a stream of requests. Writing that data as Ageben facts works for six nurses and fails for sixty over four weeks, since every row goes through the parser, the reader and the generic encoding and the program passes the size limit. And the answer is read by code on a machine that has no interpreter, not by a person.

So rules stated in Ageben, the ones ASP is best at (rostering, timetabling, configuration, assignment, diagnosis), cannot leave the interpreter. A person who writes the rules of a roster in Ageben must write them again in a program, and nothing holds the two together.

## Sketch

**Compile the rules once and leave the data open.** Given a slice of rules and a declared input schema, the translator emits a domain-specific `.lp` file: the solver's translation done ahead of time on the rules, with the data predicates left as inputs and `#show` naming the output. Any Clingo runs it: a server, a cron job, a script.

| | A solve run | A compiled program |
|---|---|---|
| Input | Ageben sentences | facts from outside, in thousands of rows |
| Encoding | generic: `holds(...)`, `view(H, P)`, switches, `fired` / `used` | the domain's: `assign(ana, mon_night)` |
| Lifetime | built per question, cached, gone | built once from the rules, run on each new batch |
| Runs on | the interpreter, through `clingo-wasm` | any Clingo, no TypeScript |
| Output | an Ageben answer | output atoms read by code |

**Worked example.** A spec says: every nurse works at most five shifts a week; no nurse works a night and then the next morning; each shift needs two nurses, one of them senior; Ana prefers no weekends. The input schema names `nurse/1`, `senior/1`, `shift/2` and `prefers_off/2`, the output `assign/2`. The mode emits about a dozen rules: a choice rule per nurse and shift, three constraints, one weak constraint for the preference. A hospital's script feeds it each week's data and reads a roster back.

**Flattening.** The reified encoding is what lets one encoding take any log. A program whose facts all come from one declared source drops it: `holds(view(src, P))` becomes `P`, `neg(P)` a constraint or a classical negation, and a closed-world switch that is on becomes plain default negation. A flattening that would turn a holder's view into the speaker's claim is refused, never done silently: hearsay must not become fact on the way out.

**Read-back is exact.** The program's rules are the spec's rules, so the program reads back against the spec by translation, not by an implementer's summary: each emitted rule is traced to the reading it came from, and a rule with no reading, or a reading with no rule, is reported. The spec's own checks (clashes, gaps) already ran on the same readings before the mode emits anything.

**Why an answer holds.** Keeping the `fired` / `used` twins lets a caller ask *why is Lee on Tuesday night?* and get the readings it rests on, which the realizer can write back as Ageben. It costs grounding size, so it is a switch.

**What the mode refuses.** A reading with no row; a rule set the schema does not close (a predicate neither input, derived nor output); an input schema that collides with a reserved predicate. Each refusal names the reading.

**Not one run, later.** Two things a single solve cannot do, both outside the first version:

- **Multi-shot.** Keep the program loaded, add facts, ground only what is new, solve again: a program that takes a stream. The repo calls `clingo-wasm` single-shot, and `knowledge-store.md` already lists whether its build allows this under *Not checked*.
- **Theory extensions.** Rosters with real clock times want `clingo-dl` (difference constraints) or `clingcon`, since grounding every minute is too large. A compiled program could target them where the native Clingo has them; the in-browser solver probably cannot.

## Open questions

1. **How the input schema is declared.** (a) A sidecar file listing predicates and their kinds; (b) in Ageben, as kinds on roles, the way an action description gives each role a kind; (c) inferred from the rules: every predicate no rule derives is an input. **Recommendation:** (b), with (c) as the check that the declaration is complete. A sidecar is a second place the data's shape is stated. Confidence **medium**.

2. **What *prefers* compiles to.** A preference is a weak constraint with a weight and a priority, and no row turns a stated preference into one yet. (a) Wait for the preference consistency work and take its reading; (b) a row of this mode's own, one level per stated preference, all of equal weight. **Recommendation:** (a): the weight of a preference is a meaning question, and the mode should take the solver's answer, not make one. Confidence **medium**.

3. **Whether provenance is kept.** (a) Always; (b) a switch, off by default; (c) a switch, on by default. **Recommendation:** (c): an answer that can say why it holds is the reason to write rules in Ageben, and a caller that needs speed turns it off. Confidence **low**: the grounding cost on a real roster is unmeasured.

4. **Where the mode lives.** (a) A mode of `translate()`, sharing every row; (b) a second translator over the same rows. **Recommendation:** (a): a row that differs between solving and compiling would let the solver and a shipped program disagree. Confidence **high**.

5. **Which Clingo it targets.** The repo keeps to the Clingo 5 and 6 common ground ([adding a row](../../meta/solver.md#adding-a-row)). A compiled program runs on a Clingo someone else installs. (a) The same common ground; (b) the newest native Clingo, with theory extensions allowed. **Recommendation:** (a) for the first version. Confidence **medium**.

6. **Whether a compiled program is stored.** The store's text is the only authority. (a) Never stored: rebuilt from the rules each time; (b) stored as a cache keyed by the hashes of its rules and schema (`knowledge-store.md`, *Identity by hash*). **Recommendation:** (b), never as a record. Confidence **medium**.

## Non-goals

- Not a separate target language, and no row of its own that decides a reading.
- Not a replacement for the solver: a question about what was said stays a solve run.
- No language model writes or repairs a compiled program.
- Not plain Datalog: a rule set with no choice rules runs on Clingo as it is, and a Datalog engine as a second target is a separate idea.
