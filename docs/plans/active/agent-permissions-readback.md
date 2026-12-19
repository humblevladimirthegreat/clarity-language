# agent-permissions-readback: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (the question on an ask verdict, from the realizer, a gap named): C1, open.
- D2 (yes / no, fill and why questions through `ask` and `sayStands`, each tested): C2, open.
- D3 (the canonical text, one in-force say record per line, two logs with one state print the same): C3, open.
- D4 (`npm run permissions`: log file and tool call to verdict, flags for the canonical text and the why reply, a CLI test): C4, open.
- D5 (`docs/meta/agent-permissions.md` owns the question, the canonical order and the CLI): C5, open.
- D6 (`npm run verify -- --changed`): each cluster's check, and the phase's full verify.

- C1 (D1): landable.
- C2 (D2): landable.
- C3 (D3): landable.
- C4 (D4): landable.
- C5 (D5, D6): landable.

Forecast: C1 ~26k, C2 ~25k, C3 ~12k, C4 ~15k, C5 ~8k by `outline --cluster`; no fixed phase (one engine area, no grammar rows). Two phases, as `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1): `src/agent/permissions/check.ts`, `src/agent/permissions/check.test.ts`, new `src/agent/permissions/question.ts` and `question.test.ts`; reads `src/realize/realize.ts` (`realize`, `Realized`, `Gap`) and `src/realize/meaning.ts` (`project`).
2. C2 (D2): new `src/agent/permissions/readback.ts` and `readback.test.ts`; reads `src/interpret/ask.ts` (`ask`), `src/interpret/read.ts` (`readQuestion`), `src/interpret/reply.ts` (yes / no / cannot-say drafts, `fillFragmentDrafts`, `whyReply`).
3. C3 (D3): new `src/agent/permissions/canonical.ts` and `canonical.test.ts`; reads `src/interpret/in-force.ts` (`inForceReport`, its say pick) and the realizer as C1.
4. C4 (D4): new `src/agent/permissions/cli.ts`, `cli-args.ts`, `cli.test.ts`, `scripts/permissions.mjs`, `package.json` (the `permissions` script), `src/agent/ageben.ts` (bundle exports of the question, read-back and canonical text); the precedent is `src/spec/cli.ts`, `src/spec/file.ts` (`parseProbe` line format) and `scripts/lib/run-bundled.mjs`.
5. C5 (D5, D6): `docs/meta/agent-permissions.md` (status line, the call's result table gains `question`, new sections for the question, reading back, the canonical text and the CLI), `AGENTS.md` (the `agent-permissions.md` row).

## Open files

None.

## Facts

- `checkPermission(turns, call, { tables, silence })` in `check.ts`; `PermissionResult` has `verdict`, `basis`, `act`, `say`, `test`, `records`, `unread`, `reason`. `readTurns`, `verdictFor`, `ACTION_SENSES`, `KIND_SENSES` are exported.
- Probed 2026-12-19: the realizer writes `yem zuwen d<src/a.ts> varuyol hwuvam.` back as `yem zuwen varuyol d<src/a.ts> hwuvam.` (trip `ok`), its view a `force` frame (`series e, ending m, ask yesNo`) over a `say` frame (`reach u, part v, answer a, ending m`, party speaker).
- Probed 2026-12-19 with `reading.mjs probe`: the solver answers a yes / no question with a say word (`yes because t:0.0`), but a fill or why question with one is `beyond` (`noRow wordFamily:say`), so the library answers fill and why itself, through `ask` and `checkPermission`.
- The interpreter's `ask` treats a frame on the question as a filter of equal values, so the read-back strips the question's say word before it asks.
- Fill forms: `zar` / `dar` blanks (`yel zar varuyol d<src/a.ts> hwuval.`); why: `thahum blar` before the body.

## Decisions settled

- **The question's form** (Autonomous, Following the grammar): the agent asks in its own voice, `yem zuwen` + the act's payload and verb + `hwuvam`, as [say words](../../grammar/intermediate/permission-consent.md#say-words)' *ask permission under ask* (`yem zuwen vehohel hwuvam.`) teaches; built from the act's reading with the agent as the speaker, a force frame and a say frame, by the realizer.
- **Yes / no** (Autonomous, Code shape): the question's act is read as a tool call (its verb's sense back to an action class, its `/z/` name as the agent, its span as the payload) and checked; its say word's answer vowel says which verdict counts as *yes* (`a` allow, `u` deny, `o` required), and silence answers *cannot say*.
- **Fill** (Autonomous, Code shape): `ask` with the say word stripped lists the say-framed readings whose claims fit, each binding checked as a tool call; the answer lists the bindings that stand as asked.
- **Why** (Autonomous, Code shape): the check's `records` and `test`, as `whyReply` ids plus each record's text.
- **The canonical text** (Autonomous, Code shape): each in-force say record as a line of the solver fixture's format, `Speaker: text`, the text from the realizer, ordered by ending (rule, person, tacit), then speaker, then text.
- **The CLI** (Autonomous, Code shape): `npm run permissions -- LOG --action A --payload P --agent NAME [--kind K] [--folder F]… [--silence ask] [--state] [--why]`.
