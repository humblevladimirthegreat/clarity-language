# rulings-roles-intention

**Status:** IN PROGRESS, 2026-12-15. Phase 1 (rest) built decisions 6 and 7 (K1, K2); every check of the close passed at its end, and the landing is left. *Decided by agent:* items 3, 9 and 10, the equal rule of item 7, and decision 6's engine design, under **Decisions settled**, not yet reviewed by the user.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 decision 6, `oda` on `/v/` | K1 | holds |
| D2 decision 6, the solver | K1 | holds |
| D3 decision 6, every other letter and as a name | K1 | holds |
| D4 decision 7, the page | K2 | holds |
| D5 decision 7, the witness | K2 | holds |
| D6 `grammar-rows --check`, `unassigned-rows --write` | K3 | holds |
| D7 stamps confirmed | K1, K2 | holds |
| D8 `find.mjs --from 75de3c135` | K3 | holds |
| D9 `engine-diff --diff` | K3 | holds |
| D10 the last report names each item's rule | K3 | open: the rules are under **Facts** |
| D11 `verify --changed` | K3 | holds |
| D12 `npm run build` | K3 | holds |

## Done items that hold

- **D1**: `overlay.odam.v` in `src/grammar/intention/ability.ts` has the `same` pair `zazozon vodaxol.` / `zazozon hodaxol.`; `can-and-cant.md#ability-fallback` teaches `vodaxol` (K1, `bb8a33e4c`).
- **D2**: `node scripts/reading.mjs probe` gives `zazozon vodaxol.` the term `able(o,act(unnamed("t:0.0"),z(azozo)))`, as `hodaxol` (K1).
- **D3**: `rejection-of` gives `reject odaSlot` for `zodaxol vowurol.`, `zazozon dodaxol vayebel.`, `zazozon thodaxol vowurol.`, `zazozon godaxal.`, `odaxon.`, `yodaxon.`; `reserved.odaSlot` is `open`, generated onto `unassigned-reserved.md` under *Role compounds* (K1).
- **D4, D5**: `stance-bars.md#who-sets-the-bar` says *A time offset in a `/b/` after WANT is no person: it says when, not whose, so WANT takes it …*; that sentence is cited on `intentionHost` (`src/grammar/intention/core.ts`), with `zanal thalom blugorum gragel zuol garolem.` an accept witness; the person `/b/` witnesses stay (K2, `81eb4a2b9`).
- **D6**: `grammar-rows --check intention/ability.ts intention/core.ts roles/core.ts roles/parts.ts`: 0 findings; `unassigned-rows --write` leaves no diff.
- **D7**: confirmed `can-and-cant.md#ability-fallback` and `want-and-decide.md#whose-intention` (the section `intentionHost` sits in); `stance-bars.md#who-sets-the-bar` has no row block. `grammar-rows --render`: all up to date.
- **D8**: `node scripts/find.mjs --from 75de3c135 --count` → 0, after K1's parser change (K2 changed no parser).
- **D9, D11, D12**: under **Facts**; the full `npm run verify` on `09b6d2537` passed, 0 new.

## Closed files

`src/grammar/roles/core.ts`, `src/grammar/roles/parts.ts`, `src/grammar/intention/ability.ts`, `src/grammar/intention/core.ts`, `src/grammar/ids.generated.ts`, `src/grammar/render-reserved.ts`, `data/lexicon-overlays.csv`, `src/parse/enforce-binding.ts`, `src/parse/enforce-word.ts`, `src/parse/scope.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/resolve.ts`, `src/parse/resolve.test.ts`, `src/interpret/classes.ts`, `src/interpret/read.ts`, `src/interpret/read-context.ts`, `src/interpret/read-terms.ts`, `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `src/interpret/translate.ts`, `src/interpret/translate-ability.ts` (no change needed for decision 6), `src/realize/terms.ts`, `docs/grammar/beginner/roles.md`, `docs/grammar/intermediate/role-parts.md`, `docs/grammar/beginner/can-and-cant.md`, `docs/grammar/advanced/stance-bars.md`, `docs/grammar/intermediate/want-and-decide.md`, `docs/grammar/cheat-sheets/to-english.md`, `docs/meta/interpreter.md`, `docs/meta/unassigned-reserved.md`.

## Clusters left

1. **K3, the landing** (D10, and D6, D8, D9, D11, D12 again after the runner's rebase): no file of its own. Follow `land-story`: after the rebase onto `main`, `npm run verify -- --since main` (or the full verify), `grammar-rows --check` for `src/grammar/roles/` and `src/grammar/intention/`, `unassigned-rows --write`, `find.mjs --from 75de3c135`, then move the story to done and delete this handoff. The report names each item's rule (under **Facts**).

## Open files

None.

## Facts

- **Each item's rule** (`grammar-rulings.md#roles-intention`), for the last report: 1 rule 1; 2 rule 3; 3 rule 6; 4 is decision 9, rule 2; 5 rule 3; 6 is decision 7, rule 1 (the intuitive branch); 7 rules 6 and 7; 8 is decision 6, rules 5 and 1; 9 Page; 10 Page (stated by `role-parts.md#content-of-the-event`). None was found already settled; every repro showed its difference first.
- **Repros of this phase**, before any change: `rejection-of` accepted `zodaxol vowurol.`, `zazozon dodaxol vayebel.`, `zazozon vodaxol.`, `zazozon thodaxol vowurol.` (a noRow `xFamily:ability` frame), `odaxon.`, and `zanal thalom blugorum gragel zuol garolem.`; `zanal thalom blalazun zuol garolem.` → `intentionHost`. `zazozon vodaxol.` solved as `able(o,oda(z(azozo)))`. `find.mjs --word 'root=oda,role!=h|w|v' --count` → 2 (`odal`, `odam`, plain content words on `can-and-cant.md`).
- **The harness diff.** The `--harness` baseline kept the story's start record (`tmp/state/engine-diff.json`, `75de3c13`). `--diff` on `09b6d2537`: `read: output changed` 4, item 7's (as recorded before); `parse`, `read`, `solve: added` 2 each, the two new doc examples; `realize: added` 11 and `sub: added` 1390, all substitutions of those two sentences or of `vodam`, the plain overlay word the new `odam,v` row registers (as `hodam` and `wodam` are). No removed or changed line besides item 7's.
- **Decision 6's engine.** `data/lexicon-overlays.csv` has `odam,v`, so `hostOverlay()` gives `vodaxol` the ability overlay. `hostlessAbilityVerb(coord: VpCoord): LexWord | undefined` (exported from `src/parse/scope.ts`) picks a verb phrase whose one verb is `oda` on `/v/`; `clauseFrames` files it under `overlay:ability:h`, and `read.ts`'s `vp` case places that frame and sets no verb. `wordValues` (`read-context.ts`) gives its frame `pos: "h"`, and `overlayClassKey` (`classes.ts`) maps the `/v/` ability overlay to `overlay:ability:h`, so `overlay.odam.v`'s `reads.classKey` is `overlay:ability:h`. `enforceWord` runs `odaSlot` on every `x` word of the hostless root, a name's bid shape included, and `abilitySlot` on the other ability words.
- **The print check** of `to-english` fails on `g-words-2` (a table too tall), which this story did not change; the `/v/` block's page has 128px left. Logged in `docs/backlog/follow-ups.md`.

## Decisions settled

- **Item 1, rule 1** (autonomous, stated by an owner): `roles.md#role-compounds` states the rule; the row cites it and keeps the reject witness the lexicon refuses.
- **Item 3, rule 6** (autonomous, following the grammar): `roles.md#the-extra-b-party-b` says that with `-l`, `-m` or `-n` a role word is *any* such participant, so `-n` on any role compound names no one.
- **Item 7's equal rule** (autonomous, following the grammar): `can-and-cant.md#ability-fallback` says `oda` on `/w/` takes *the same `x`, vowel, and ending*, so the built-in ability and `wodaxam` before the plain word compare as one reading.
- **Item 9** (autonomous, pages and tools in line): an `allowed` cited row, with no `site`; `check.ts` refuses a `site` on an `allowed` row.
- **Item 10** (autonomous, stated by an owner): `role-parts.md#content-of-the-event` states that `v` has no compound, so the row is `allowed` and cited there.
- **Decision 9** (built as the epic settled it): the turn block sits after the `vp` `noteHookLandmarks` line in `resolve.ts`.
- **Decision 6's engine** (autonomous, following the user's decision): one key for the clause-wide hostless ability, `overlay:ability:h`, rather than a new `overlay:ability:v`, since the user made the two forms one reading and the solver, standing and realizer already key `:h`. The rejection is a new id, `odaSlot` (letters `h`, `w`, `v`), not `abilitySlot`, whose message names `/v/` and `/ɡ/`. The reservation goes under *Role compounds*, beside `reserved.abilitySlot`. Only one `same` pair: `zazozon dodozel hodaxal.` is no sentence (`shortReplyNoSentence`).
- **Decision 7's page** (built as the user settled it): the first sentence reads *WANT takes no `/b/` for a person*, and the exception follows the holder examples, linking `dated-channel.md#counting-from-now` for how an offset dates a bar.
