# Tips from the browser-checks run

**Status:** IDEA, 2026-12-09. Written by the retro after `npm run run-queue` ran `browser-checks.md` (planner, phase P1, 2026-12-09).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [cheat-sheets.md](../../../meta/procedures/cheat-sheets.md)

## Problem

The run cost about 1.6M weighted tokens ($5.26) over about 17 minutes. Planning took $1.90, 576k and 6 minutes, with no research unit, no revision and no trim. Phase P1 took $3.36, 1.05M and 11 minutes, with six units in one message (D1, S1 to S4, L1) and two continuations of S4.

There is no time finding. No gap between calls passed 30 s in either main transcript. S4's failed continuation took about a minute (it started 14:32, the second one 14:33), and D1 ran alongside it. The planner spent no avoidable 50k: its whole read of `planning.md` (9k, about 40k carried) is its job, and its npm-config and Chromium probes (calls 10 to 16 and 22) fed D1's design and the run's `LD_LIBRARY_PATH` workaround.

**1. The conductor settled S4's split point as an unmeasured value, and the continuation that tried it failed (about 70k weighted tokens avoidable).**

The story allowed only `<PageBreak />` lines, so S4's first worker (`a9b01efd`, 43k) rightly stopped on a `table-too-tall` series table (1001px against a ~979px box). That stop was in scope. The conductor then settled the split and named its place: "split before **Order series**" (call 28). It had not measured the rows. The lint reports slice and table heights, not row heights, so that place was a guess. The first continuation (`a27f6ec6`, 42k, 9 calls) tried it: page 1 came to 1061px, 82px over, and the worker restored the sheet. The conductor then wrote a second note (call 30, 13k) with a rule instead of a place: "split at series boundaries only, one split first, a second only if the lint still fails". It launched a second continuation (call 31, 11k), which passed with one split before **Join series** (`accc33b4`, 91k).

- **Avoidable:** the failed continuation (42k), conductor calls 30 and 31 (24k), and the extra note carried over the conductor's last 16 calls (about 5k): about 70k.
- **Should have cost:** one continuation briefed with the rule, about what the second one cost.
- **Named by:** the phase report's *Inefficient* line ("I briefed S4's split point without measuring it first").

A second waste falls below the bar on its own: workers ran the lint twice with no edit between to read heights (S2 calls 3 to 4, S3 3 to 4, S4 3 to 4, S4's second continuation 6 and 8), about 27k in all. Each first run piped `--json --report` through `tail -60`, or through `npm run` without `-s`, so the JSON came back cut off or unparseable. The *Inefficient* line names this too.

## Sketch

**1a. Settle the rule, not an unmeasured value.** In `.claude/agents/conductor.md`, *Open decisions*, after the class bullets, add: "When the settled answer is a value the next worker can measure and you have not (a split point, a size, a count), settle the rule and its bounds, and let the worker pick the value by trying it. In `browser-checks` P1, a split point named without measuring failed and cost a continuation." Confidence **medium**: the second note's rule worked on the first try, and a rule cannot pass a worse guess on.
**Tier:** unattended · **Probe:** `bash /briefs\/notes\/.*[Ss]ettled/`

**1b. Read heights from one saved report.** In `docs/meta/procedures/cheat-sheets.md`, *Print breaks*, add a bullet: "**Heights:** `npm run -s lint:cheat-sheet-print -- --only ID --report --json > tmp/scratch/<ID>-print.json` saves each page slice's and table's height. Query that file; never pipe the JSON through `tail`, and do not run the lint again just to measure." Confidence **medium**. Alone this saves about 27k per run like this one, below the bar, but it is the measuring step 1a points the worker to.
**Tier:** unattended · **Probe:** `bash /lint:cheat-sheet-print.*--json/`

## Open questions

- **Should the lint report row heights, so a conductor could measure a split point itself?** Options: add each table's row heights to `--json`; or leave the lint as it is and rely on 1a. **Recommendation:** rely on 1a (**medium**). A worker tries a split in one lint run, and row heights would add output that only table splits need.

## Ledger watch

OPT-026: not exercised, a queue run with no runner session (planner and conductor only)
OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-041: not exercised, probe matched nothing
OPT-042: not exercised, probe matched nothing
OPT-043: not exercised, probe matched nothing
