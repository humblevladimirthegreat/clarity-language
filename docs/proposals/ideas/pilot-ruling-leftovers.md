# Pilot ruling leftovers: hooks, the holder, and unbuilt solver rows

**Status:** IDEA, 2026-12-03. Split from the pilot `executable-grammar-tables.md`; its next step, `grammar-tables-first-families.md`, keeps only work that leaves every engine's output unchanged. Everything here changes what a sentence parses as or answers. User decisions, all recorded in the pilot's file and none carried out: 2026-12-02 (its decision 3) the engine work, the matcher bugs and *engines follow the pages*; 2026-12-03 (its second sitting) the two hook rejections, the second-hook solver rule and J1. Added 2026-12-04 from `grammar-tables-first-families.md` (deleted when it finished): the holder-host guard, decided by the user 2026-12-04 and not carried out, and that plan's 28 differences between page and engine, not yet ruled.
**Related:** [discourse-hooks.md](../../grammar/intermediate/discourse-hooks.md), [in-clause-hooks.md](../../grammar/intermediate/in-clause-hooks.md), [holder.md](../../grammar/intermediate/holder.md), [solver.md](../../meta/solver.md), [interpreter.md](../../meta/interpreter.md), [unassigned-reserved.md](../../meta/unassigned-reserved.md), `src/grammar/discourse-hooks.ts`, `src/grammar/holder.ts`, `src/parse/enforce-structure.ts`, `src/interpret/translate-links.ts`; repros in `p3-rows.md`, `p4-engines.md`, `u1-unassigned.md` and `p5-gate.md` under `docs/proposals/run-state/executable-grammar-tables/`. The idea `solver-gaps.md` holds other unbuilt solver rows.

## Problem

The pilot of the grammar tables compared three pages with the engines and the user ruled on every difference. The rulings that needed no behavior change, or that tested the tables, landed in the pilot. The rest are ruled and waiting: the engines still accept forms the pages reject, and leave `noRow` where a page gives a meaning.

## Sketch

**Rejections** (each with its page sentence, and a reservation row where the form is unassigned):

- **A hook that ends its clause.** `zazozon vowurol bazozon al.` parses; `hookBeforeJoin` already rejects the same hook before a clause join. The rule becomes *a hook with nothing on its right*, at a join or at the end of the clause. A `-r` hook is exempt, since it points back.
- **A resume hook with a noun, after a join.** `zazozon vowurol xam ur bazozon zalazun vezuvel.` parses as an extra noun, while `ur bazozon zalazun vezuvel.` is `hookResumeNoun`. The check runs after a join too. A parser bug: the page's rule already covers it.
- **J1.** `/th/`…`-n` on a join (`zazozon than vowurol.` → `th-and.named`) is rejected, as its `unassigned-reserved.md` entry says.

**The holder-host guard** (decided by the user 2026-12-04: respell, then widen). `holderHostForms` and `holderGrades` (`src/root-tails.ts:195`, `src/lexicon-place.ts:199`) do not cover every `/th/` overlay form. Widening them fails `src/root-tails.test.ts` (*clear of the holder check*) on 22 published roots that start with a non-host `/th/` overlay form: agora agoro agoru ahuma ahura ebela ebemo ememu enamo ezeme ezemo ezemu odema ogela ogele ogemu ogera ohele ohemu ovamu owema unomu. The clash exists today: `thogemuzozol` and `thagoruzozol` (unlisted compounds on `ogemu` and `agoru`) fail as `holderHost`. The work: `convert-word` for each root, `retie-docs`, then widen the guard. Not chosen: `isNonHostSeam` exempting a cut that is a published five-letter root; widening only to the overlay kinds with no published clash (notional, phasal, want, cause).

**Solver rows the pages already promise** (the engine gives `noRow` or leaves a part unused):

- a second discourse hook, at the front (`al el …`) and after a join;
- a later clause's hook;
- the holder over a second channel, PLAN, a sake, *although*, an attitude;
- the *or* rows inside a holder's view;
- a written act word (`yal zazozon vowurol.`).

**Matcher bugs:** the matcher compares a holder by root, and compares a discourse hook, so `al zalazun vowurol.` no longer answers `yel zalazun vowurol.`.

**Engines follow the pages:**

- a carried holder reads the same as a stated one;
- `er al` covers `al er` (`interpreter.md:229`);
- `-n` on a join-relation does not read as `(named)`;
- a logged channel value keeps the ending a question keeps;
- the realizer gains a rule for a join-relation without its partner.

Each item lands alone with its `engine-diff`, so the records it moves are read as the change.

## Open questions

1. **Before or after the position field.** `grammar-tables-first-families.md` added a closed vocabulary of positions to the row types (`at`, `atOnly`; [positions](../../meta/grammar-tables.md#positions)); it finished 2026-12-04, so (a) is now open to plan. Options: (a) run this after that, so the two hook rejections are row diffs and test the field; (b) run it now, with engine lines as in the pilot. **Recommendation: (high)** (a): the pilot's main finding was that six of eight rulings needed engine code for want of that field, and these two are the next test of it.
2. **Whether the solver rows belong here or in `solver-gaps.md`.** Options: (a) here, since the same sitting ruled them; (b) move them there, so one idea holds every unbuilt solver row. **Recommendation: (low)** (a). Nothing but tidiness separates the two; what would settle it is whether the user plans the solver work as one proposal.
3. **The first families' 28 differences, not yet ruled.** `grammar-tables-first-families.md` compared the hooks and joins pages with the engines and kept every difference as the engine has it. Each needs a ruling before it can land here. The repro of each is in its run-state file, deleted with the plan and read with `git show ad9cde31:docs/proposals/run-state/grammar-tables-first-families/<file>`:

   | Page § H3 | Differences | File |
   |---|---|---|
   | discourse-hooks.md#stacked-discourse | 2 | `hk1.md` |
   | discourse-hooks.md#discourse-placements | 1 | `hk1.md` |
   | hooks.md § Including (`am` / `al`) | 3 | `hk2.md` |
   | in-clause-hooks.md#hook-resume | 1 | `hk3.md` |
   | ranges.md#ranges | 1 | `hk3.md` |
   | hooked-joins.md#hooked-joins-endings | 1 | `hk4.md` |
   | joins.md § How many items | 1 | `jn1.md` |
   | joins.md § Right-close fence | 1 | `jn1.md` |
   | joins.md § Unspecified member (`-r`) | 2 | `jn2.md` |
   | joins.md § Clause joins (`/x/`) | 1 | `jn2.md` |
   | list-structure.md#respectively | 3 | `jn3.md` |
   | rank-joins.md#rank-joins | 2 | `jn3.md` |
   | rank-joins.md#invert-u-stacks | 2 | `jn3.md` |
   | universals-domains.md#universals-domains-generics | 1 | `jn4.md` |
   | universals-domains.md#kind-reference | 2 | `jn4.md` |
   | universals-domains.md#bound-tags | 1 | `jn4.md` |
   | verb-and-stance-joins.md#vp-clause-forms | 1 | `jn5.md` |
   | list-verbs.md#list-verbs | 2 | `jn6.md` |

   join-limits.md *Constraints* and named-phrases.md (`jn4.md`) are logged but not counted. Options: (a) a sitting on the 28 before this idea is planned, so they join its sketch; (b) plan this idea as it stands, and the 28 go to a later rulings idea. **Recommendation: (medium)** (a): the hook rejections here and the hooks differences touch the same H3s, so one sitting rules them together.

## Not yet

The numeric prefix rulings are the idea `numeric-prefix-bodies.md`.
