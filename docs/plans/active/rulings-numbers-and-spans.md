# Handoff: rulings-numbers-and-spans

**Status:** IN PROGRESS, 2026-12-30, phase 2 done (C1 to C5 are on the branch; C6 left, which C5 made necessary)
**Landable cut:** C4: D4 holds through it, with the parts of D1, D2 and D3 that C1, C2, C3 and C4 name

## Work map

All quoted ideas held; none is dropped.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every idea built or dropped | C1, C2, C3, C4, C5 | holds: all built |
| D2 | each sentence of the probe table is a test | C1, C2, C3, C4, C5 | holds |
| D3 | no claim pending; `claims`, `claims -- --solver` | C1, C4, C5 | holds: both passed whole, 0 failures |
| D4 | own commit and ledger line of decisions 3 and 4 | C2, C3 | holds |
| D5 | `engine-diff -- --diff` | C5, C6 | held after C5; run again after C6 |
| D6 | `sweep -- --diff` | C5, C6 | held after C5; run again only if C6 edits `src/interpret/` |
| D7 | `round-trip -- --check` | C5, C6 | held after C5, its record lowered |
| D8 | `npm run build` | C5, C6 | held in the full `verify` after C5; the landing's run meets it |
| D9 | `npm test` | C5, C6 | as D8 |
| D10 | `verify -- --changed` | C5, C6 | as D8 |

- C1 (D1, D2, D3): landable. Done: the number lines of decision 1.
- C2 (D1, D2, D4): landable. Done: decision 4, no zero in front of an exponent.
- C3 (D1, D2, D4): landable. Done: decision 3, a number may start at its point.
- C4 (D1, D2, D3): landable. Done: a mark right after an inner bracket, and decision 2.
- C5 (D1, D2, D3, D5, D6, D7, D8, D9, D10): not landable (the permission check now passes over a ban that names a file with `@`, C6). Done: a foreign name is not the foreign word.
- C6 (D5, D6, D7, D8, D9, D10): landable. The permission check covers a file that a rule names with `@`, then the landing.

## Done items that hold

- D1, D2, D3, D4: C1 to C5; the full `verify` after C5 passed (0 new)

## Closed files

- `src/grammar/numbers/measures.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/numbers/roles.ts`
- `src/grammar/numbers/exponents.ts`
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/speech/tone.ts`
- `src/grammar/types.ts`
- `src/grammar/render.ts`
- `src/forms/number-body.ts`
- `src/parse/enforce-word.ts`
- `src/parse/morph-gloss.test.ts`
- `src/realize/numbers.ts`
- `src/realize/terms-number.test.ts`
- `docs/grammar/advanced/numeric-derivation.md`
- `docs/grammar/advanced/special-values.md`
- `docs/grammar/intermediate/digitless-exponents.md`
- `docs/grammar/intermediate/measures-and-percent.md`
- `docs/meta/design-decisions.md`
- `src/forms/span-scan.ts`
- `src/forms/gloss-assemble.ts`
- `src/parse/enforce.ts`
- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss.test.ts`
- `src/parse/invalid-forms.test.ts`
- `src/interpret/read-context.ts`
- `src/interpret/value.ts`
- `src/interpret/value.test.ts`
- `src/interpret/match.ts`
- `src/interpret/browser.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-helpers.ts`
- `src/interpret/solve-small-readings.test.ts`
- `src/interpret/audit.test.ts`
- `src/grammar/spans/core.ts`
- `src/grammar/word-groups.ts`
- `docs/grammar/advanced/span-nesting.md`
- `docs/grammar/beginner/spans.md`
- `docs/grammar/cheat-sheets/restrictors-spans.md`
- `docs/grammar/say-people-places.md`
- `docs/meta/glosses.md`
- `docs/meta/solver.md`

## Clusters left

1. **C6** (D5, D6, D7, D8, D9, D10), about 30k with the landing: `src/agent/permissions/act.ts:40-96`, `src/agent/permissions/check.ts:168-260`, `src/agent/permissions/command.ts:45-130`, `src/agent/permissions/check.test.ts`, `docs/meta/agent-permissions.md`; then grep `src/generic-ui/` and `src/plan/` for another place that asks a log about a payload it writes as `d<…>`

## Open files

None.

## Facts

- *The regression C6 fixes.* C5 made `d@<README>` and `d<README>` two things for the solver. The permission check writes a call's payload as `d<…>` alone, so a rule that names the file with `@` no longer covers the call. Measured with `npm run permissions -- --action write --payload README --agent azozon --silence deny LOG`, verdict on `main` and on this branch:

  | Log, each line said by `Jordan:` | `main` | this branch |
  |---|---|---|
  | `yazozon varuyol hwuvam.` then `yazozon varuyol d@<README> hwuvum.` | deny (forbidden) | **allow (allowed)** |
  | `yazozon varuyol d@<README> hwuvum.` alone | deny (forbidden) | silence |
  | the same ban with `d<README>` | deny (forbidden) | deny (forbidden) |

  A permission that names the file with `@` falls to silence too on this branch; its verdict on `main` was not measured.
- *Declarations.* `act.ts`: `export const span = (role: Pos, payload: string): string`; `export function callAct(call: ToolCall, tables: ClassifyTables): Asked`; `export type ActAsked = { act?: string; reading: Reading; facts: Fact[] }`; `export type Fact = { gloss: string; reads: (claim: Claim) => boolean; folder?: string }`; `export function payloadFacts(payload: string, about: { kind?: ResourceKind | undefined; folders?: readonly string[] | undefined }, tables: ClassifyTables): Fact[]`. `check.ts`: `export function verdictFor(s: SayStanding, silence: Silence): Pick<PermissionResult, "verdict" | "basis">`; `export async function checkPermission(turns: readonly Turn[], call: ToolCall | CommandCall, options: CheckOptions): Promise<PermissionResult>`. `command.ts`: `export function commandAct(call: CommandCall, tables: ClassifyTables): Asked`.
- *The solver's terms.* A span with `@` is `called(lit("koala"))`, one without it `lit("koala")`; `export function isNamedLiteral(t: Extract<Term, { kind: "literal" }>): boolean` and `export function sameLiteral(a: Term, b: Term): boolean` are in `src/interpret/value.ts`.
- *No test caught it:* the permission tests write every payload without `@`, so C6 adds the three logs of the table as tests.
- *`engine-diff` after C5* holds only added and removed examples: the two thousandths (`drobamomomoxobeval`, `drobamomomoxobewom`) and `zazozon d<C#> varuyol.`; it exits 1 because it has differences.
- *Generators:* `zsh tmp/scratch/regen.sh` in the run worktree runs them in order.

## Decisions settled

The story's four, by its picks (decisions 3 and 4 review later, in the ledger). Further, all autonomous:

1. **A thousandth before `x` is one run of digits** (Stated by an owner): settled by `digitless-exponents.md#nested-rank`, where a rank's comma opens a place within a place. The page's two examples wrote it with a comma.
2. **`xromowul` joins D-96** (Following the design): the same error and the same advice as a wiped amount under `/x/`.
3. **Every number with an empty exponent on `#-` is refused, groups and decimals too** (Following the design): `stacked-markers.md` gives the rule with no exception.
4. **The page also gives the first group's limit of three digits** (Pages and tools in line): the parser had it, and `digitless-exponents.md#group-separator` states it for a free number.
5. **`|` closes an island in an aside too** (Following the design): decision 2 (a) says *any island in them*, and the parser refused an aside's (`islandUnclosed`) and dropped the brace from a cite's gloss. `spanInside` closes it.
6. **The gloss of `<…>` keeps `#` and `|`** (Stated by an owner, decision 2): it split a final mark off the spelling, and `say-people-places.md#literal-content` said that `#` closes before `>`.
7. **C6: a call is covered by a rule that names its file with `@` or without** (Following the design), to be built: a file is a work with that name, and a ban must not weaken by how it is spelled. Two ways: ask about the act under both spellings and take a ban from either, or give the solver a fact that the two are one file. The first changes nothing outside `src/agent/permissions/`.
