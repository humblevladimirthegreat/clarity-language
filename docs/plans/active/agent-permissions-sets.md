# agent-permissions-sets: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1 (Decision 4: the call takes each resource's kind and folders; the facts go to the solver, never logged, never a say): C3, open.
- D2 (Decision 2: each set form tried under a say word through `sayStands`, each result recorded here): phase 1 probes, holds; C2 and C3 add the rows' results under **Facts**.
- D3 (each form a row or page teaches but the engine lacks is built on its grammar row, with a test): C2, open.
- D4 (Decision 3: a form no row or page settles parks the story with its reproduction; no glob): holds through phase 1 (every listed form is taught, see **Facts**); C2 re-checks it as it builds.
- D5a (Decision 11: the folder root's verb sense set by `lexicon.md`'s procedure): C1, open.
- D5b (Decision 11: *everything «src» holds* under a say word reaches each resource the facts place in that folder): C2 (the row) and C3 (the test through the check), open.
- D6 (Decision 12, with a test of a resource two folders down): C3, open.
- D7 (tests: a grant over every file reaching a file the facts name, a ban over every file beating a grant for one, *everything but X* leaving X out, a resource the facts do not name): C3, open.
- D8 (`docs/meta/agent-permissions.md` says how a grant names a set and what the facts hold): C3, open.
- D9 (`npm run verify -- --changed`): each cluster, and the phase's full verify.

- C1 (D5a): landable.
- C2 (D3, D4, D5b row): landable (solver rows with their grammar rows, fixture and tests; no parser change).
- C3 (D1, D5b test, D6, D7, D8, D9): landable.

Forecast: C1 ~5k, C2 ~26k by `outline --cluster` (solver work, likely two to three times that with probes and goldens), C3 ~18k; plus the close, since the story changes grammar rows. Two to three phases, against `size` 3: no resize.

## Done items that hold

- D2: phase 1's probes through `checkPermission` (results under **Facts**).
- D4: phase 1 found no form the tool needs that no row or page settles.

## Closed files

none

## Clusters left

1. **C1** (D5a): `data/lexicon-published.csv:895` (the `folder` row, `ovona`): `english_by_pos` empty → `v:hold`. Then the tests that read the lexicon (`grep -rl --include='*.test.ts' lexicon-published src scripts`), and any gloss golden that prints `v-folder`.
2. **C2** (D3, D4, D5b row), the solver rows for the forms the engine lacks (see **Facts**, *engine gaps*). Files: `src/interpret/translate-body.ts:73-114` (`universalBody`), `src/interpret/steps.ts:117-130` (`universalInstance`), `src/interpret/translate.ts:580-590` (`frames.universal`) and `:880-900` (the body's `universalBody` call), `src/interpret/translate-conditions.ts:215` (`ctx.every` for a hinge per member), `src/interpret/translate-say.ts:210-225` (the say word's fence), `src/grammar/joins/clauses.ts:69-120` (row `joinSeries.ua`, solver rows 8 and 10), `src/grammar/joins/universals.ts:10-42` (row `shared.kind`), `src/interpret/standing.ts:207-209` (`binder.every-kind`, `binder.hooked-every`, `binder.everything`: check that the new rows agree with what each says), `src/interpret/solve.test.ts:295-297` (uses `zodozel zual vowurol.` as its frame with no row: give it another), a solver fixture (`src/interpret/fixtures/solve-lists.txt` or a new `solve-universals.txt`) and its golden `.lp`, `src/interpret/accounting.test.ts` (drop the cases the rows clear). Each review-later row lands in its own commit with its ledger line (**Decisions settled**).
3. **C3** (D1, D5b test, D6, D7, D8, D9 with the last full verify), the library: `src/agent/permissions/check.ts` (`ToolCall`, `actGloss`, `checkPermission`), `src/agent/permissions/check.test.ts`, `src/agent/ageben.ts:87` (type re-exports), `docs/meta/agent-permissions.md` (a new `## Sets` section and the `call` bullet; the **Status:** line). Then log the follow-ups named under **Facts**.

## Open files

none

## Facts

- **Probes, 2026-12-19** (phase 1, through `checkPermission`, act *Azozon writes «src/a.ts»*, `zazozon d<src/a.ts> varuyol.`; facts as turns `z<src/a.ts> gavonal.` (*«src/a.ts» is a file-box*) and `z<src> d<src/a.ts> vovonal.` (*«src» holds «src/a.ts»*)):
  - *every file* `zazozon dual gavonal varuyol hwuval.`: with the facts, allow (`allowed`); with none, deny (`silence`, say `none`). Works today.
  - ban over *every file*: `hwuvul` by the policy and a person's grant for «src/a.ts» (`yazozon zawan d<src/a.ts> varuyol hwuvam.`), either order: deny, test `ban`. A rule grant for the one file then a later rule ban over every file: deny, test `withdrawn`; a rule ban over every file then a later rule grant for the one: allow, test `withdrawn` (the later say with the opposite answer and the same source replaces the earlier, permission-consent.md#say-reach). So a D7 test of a ban beating a grant uses two sources.
  - a person's grant over *every file* (`yazozon zawan dual gavonal varuyol hwuvam.`): allow.
  - *everything but X* `zazozon d<src/a.ts> dual varuyol hwuval.`, *every file but X* `zazozon d<src/a.ts> dual gavonal varuyol hwuval.`, bare *everything* `zazozon dual varuyol hwuval.`, and *everything «src» holds* `zazozon dual gwedovonal bl<src> varuyol hwuval.`: each turn is left out, `join.ua (noRow)`, so silence.
  - *every file* with an extra-noun hook after the kind, `zazozon dual gavonal el bl<src> varuyol hwuval.`: silence, nothing unread: the hook places the act, so the say's act (writing at «src») does not fit the plain act; it narrows nothing, as `agent-tool-permissions.md#set-words` says.
- **Results after C2 and C3** (through `checkPermission`, the facts given as the call's `kind` and `folders`; `src/agent/permissions/check.test.ts`, *grants over sets*): *every file*: allow for a file the facts name, silence for a resource with no kind; a policy ban over every file beside a person's grant for one: deny, test `ban`; *everything but «src/a.ts»* (row 88): silence for «src/a.ts», allow for «src/b.ts» (kind file); *every file but X* (row 8 with exceptions) and bare *everything* (row 88): as the C2a probes, allow only what the facts put in a kind; *everything «src» holds* `dual gwedovonal bl<src>` (row 89): allow for «src/a.ts» and for «src/x/a.ts» two folders down (folders `src`, `src/x`), silence for «lib/b.ts»; the policy ban over that set beside a person's grant: deny, test `ban`. The facts are in no record. No form the tool needs was left unsettled, so nothing parked and no glob was added. A common-noun leftover (`zogozel zual`) stays `noRow` (follow-up).
- **The folder verb's lemma** is `contain` (`v:contain`), not `hold`: `hold` is the concrete label of the fermata root `ohuro`, and with `v:hold` the realizer wrote `vovonal` for `vohurol` (round trip `yol duel gogozel vohurol.`). The sense stays decision 11's, *hold, as a folder holds its papers*.
- **Engine gaps** (`reading.mjs probe`, outside a say word too): `noRow joinSeries:ua` for a closed `zual` with leftovers (`zodozel zual vezuvel.`, `zazozon zual gogozel vezuvel.`), with no kind, and with a role compound in the kind's place (`zual gwedanam blayan vezuvel.`, `zual gwuzowurol vezuvel.`). `universalInstance` (steps.ts) returns undefined when the list has members or its one kind detail is not a one-root content word, and `universalBody` returns `noRow` then, or when the instance has details (translate-body.ts:81). Under a say word, `universalBody` writes the whole as one term `T[every(K)]` beside the per-member rule (R4a-11, translate-body.ts:99-105) and refuses `none`, `open`, a denial and a universal verb.
- **Where each reading is taught:** *everything but X*: joins.md#everything-ua ("One item before it, in the same role = *everything but* that item") and universals-domains.md#universals-domains-generics; what *everything* ranges over: rank-joins.md#invert-u-stacks ("What *everything* / *anything* ranges over = context, or a SHARED `/ɡ/` that names the kind"); the bounded set: universals-domains.md#kind-domains ("name the set a claim covers = a SHARED word after the join that bounds it", `gwedanam blayan` = known to the two of us); the say over an every: permission-consent.md#say-reach ("Over a list or an every: the say word applies to each member, whatever its answer, a ban included").
- **How a say word fits:** `sayStands` (solve-say.ts) adds `ask(T)` for each term whose source claim fits the asked act by `fitsQuestion`, and the question's own term counts; so a per-member say term over the question's resource is found once the translator writes it.
- **Roots:** folder `ovona` (no abstract sense; `vovonal` is its verb, `vovonam` is no lexicon word); file-box `avona` (aliases *file*, *database*); program `ebuyo` (🧑‍💻, the nearest root to a *command*); write `aruyo` (`varuyol`).
- A hooked join also bounds a set by a place (`daxual bl<src>`, *everything in «src»*, hooked-joins.md#hooked-joins, advanced); decision 11 chose the by-set form, so C3 logs a follow-up that the hooked join was not weighed.

## Decisions settled

- **The by-set form's ending** (autonomous, following the grammar): the bound word is `gwedovonal`, not the epic's `gwedovonam`: a role compound's `-l` takes the root's concrete verb sense and `-m` its abstract (roles.md#role-compounds); the folder row has no abstract, and `gwedanam` takes `-m` because *know* is the book root's abstract. The grant is `zazozon dual gwedovonal bl<src> varuyol hwuval.`, and the fact `z<src> d<src/a.ts> vovonal.`
- **The folder verb's sense** (autonomous, lexicon detail, by the user's decision 11): `english_by_pos` `v:hold` on the folder row, the concrete sense's verb.
- **The domain of a closed `zual` with no kind** (review later, medium; its own commit in C2): *everything*, and *everything but X*, range over the things the situation puts in a kind, `holds(isa(X, K))` with `K` any kind, each leftover written `X != x` as O-3's exceptions are; *every K but X* is row 8 with the leftovers as exceptions. Reason: rank-joins.md#invert-u-stacks says *everything* ranges over the context, the solver knows a thing of the context only through what the log says of it, and `isa` is the one predicate every kind shares, so the row adds no predicate; a domain of every term the log names would add one and reach things the situation never placed. In the check, the call's `kind` is what puts its resource in that domain.
- **The bounded set** (review later, medium; its own commit in C2): a closed `zual` with a role compound in the kind's place, reach `e`, part `d` and its other party in a `bl-` word, covers the undergoers of the event whose doer is that party: `holds(T[X]) :- holds(C[X]), on(Id).`, `C[X]` the claim *PARTY VERB X* (universals-domains.md#kind-domains). Reach `u` with no `bl-` word (*whoever*, *whatever*) comes with it only where it is the same code; any other key it clears is named in the commit.
- **Resource kinds** (autonomous, code shape): a closed `ResourceKind` of `file`, `folder` and `command`, each a published root by concrete sense as `ACTION_SENSES` is: file-box, folder, program. No root has *command* as its sense, so it takes the nearest, with a follow-up (decision 10).
- **The facts** (autonomous, code shape, by the user's decision 4): `ToolCall` takes optional `kind` and `folders` (every folder the resource sits in, decision 12). The check spells each fact from its morph gloss, *«payload» is a K* and *«F» holds «payload»* for each folder, reads them and adds their readings only to the log it hands `sayStands`, after the turns; they are never in `records` or `unread`, and hold no say word.
