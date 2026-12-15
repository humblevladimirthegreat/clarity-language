# rulings-roles-intention

**Status:** IN PROGRESS, 2026-12-15. A session build stopped with work left, after its first sitting (C1, C2, C4). The story was rewritten for what remains: decisions 6 and 7 (one phase), then the close (the next). *Decided by agent:* items 3, 9 and 10 and the equal rule of item 7, under **Decisions settled**, not yet reviewed by the user.

## Work map

| Item | Cluster | State |
|------|---------|-------|
| D1 decision 6, `oda` on `/v/` | K1 | open |
| D2 decision 6, the solver | K1 | open |
| D3 decision 6, every other letter and as a name | K1 | open |
| D4 decision 7, the page | K2 | open |
| D5 decision 7, the witness | K2 | open |
| D6 `grammar-rows --check`, `unassigned-rows --write` | K3 | holds for C1 to C4; check again after K1, K2 |
| D7 stamps confirmed | K1, K2 | holds for C1 to C4; open for K1, K2 |
| D8 `find.mjs --from 75de3c135` | K3 | holds for C1 to C4; check again after K1 |
| D9 `engine-diff --diff` | K3 | holds for C1 to C4 (under **Facts**); open for K1, K2 |
| D10 the last report names each item's rule | K3 | open; the rules so far are under **Decisions settled** |
| D11 `verify --changed` | K3 | open |
| D12 `npm run build` | K3 | open |

## Done items that hold

None of the rewritten story's items holds whole yet. What the branch already holds, from the story as first written:

- **Item 1** (rule 1): `zodozwuzeduyol vezuvel.` is a reject witness of `word.xFamily.role`, which cites *It is never one piece of another compound.* (`roles.md#role-compounds`); the lexicon refuses it (C1).
- **Item 2** (rule 3): `reserved.roleHookedPart`, `noSpelling`, `closed` on `design-decisions.md#hooked-parts-and-the-result`; its entry on `unassigned-reserved.md` is generated (C1).
- **Item 3** (rule 6): `ywozebebun.` glosses `y-role-agent-pill` and reads with no `(named)` mark: `word.xFamily.role` has `reads.named: false`, and `thing()` in `read-context.ts` also checks the `xFamily:` key (C1).
- **Item 5** (rule 3): `reserved.roleNonPart` is `closed` on `design-decisions.md#kind-indefinites` (C1).
- **Item 7** (rules 6 and 7): `zalazun gwuzaruyoxam.` reads with an ability frame and solves as `holds(able(a,isa(alazu,aruyo)))`; `same` with `zalazun wodaxam gwuzaruyom.` on `role.ability` (C2; `src/interpret/equal.test.ts`, *sameReadings: can on one adjective*).
- **Item 9** (Page): `pointerOtherState` and `pointerOtherExtent` are rows in `src/grammar/roles/parts.ts`, `allowed`, cited on the `dwugar` / `dwuwar` sentence of `role-parts.md#content-of-the-event`; `enforce-binding.ts` runs them (C1).
- **Item 10** (Page): `zwavowurel vezuvel.` is a reject witness of `roleCompoundEventPart`, cited on `role-parts.md#content-of-the-event` (C1).
- **Decision 9** (rule 2): every sentence body opens a turn in `resolve.ts`, so `zazozon vowurol. zahelan dwuyer vayebel.` binds; witness on `pointer.part.y`, sentence on `role-parts.md` (C4; `src/parse/resolve.test.ts`).
- Items 4, 6 and 8 are decisions 9, 7 and 6.

## Closed files

`src/grammar/roles/core.ts`, `src/grammar/roles/parts.ts`, `src/parse/enforce-binding.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/resolve.ts`, `src/parse/resolve.test.ts`, `src/interpret/read-context.ts`, `src/interpret/read-terms.ts`, `src/interpret/equal.ts`, `src/interpret/equal.test.ts`, `src/interpret/translate.ts`, `src/realize/terms.ts`, `docs/grammar/beginner/roles.md`, `docs/grammar/intermediate/role-parts.md`, `docs/meta/interpreter.md`.

## Clusters left

1. **K1, decision 6** (D1, D2, D3, D7): `src/grammar/intention/ability.ts`, `data/lexicon-overlays.csv` (an `odam` row on `v`, beside the `h` and `w` rows at lines 87 and 88), `src/parse/enforce-word.ts` (about line 362), `src/parse/scope.ts`, `src/interpret/read.ts`, `src/interpret/translate-ability.ts` (open file), `docs/grammar/beginner/can-and-cant.md#ability-fallback`, `docs/meta/unassigned-reserved.md` (generated).
2. **K2, decision 7** (D4, D5, D7): `docs/grammar/advanced/stance-bars.md#who-sets-the-bar` (line 130), `src/grammar/intention/core.ts` (`intentionHost`, line 132).
3. **K3, the close** (D6, D8, D9, D10, D11, D12): no file of its own; `grammar-rows --render --write` and `unassigned-rows --write` after K1 and K2, then the landing.

## Open files

- `src/grammar/intention/ability.ts`: item 7 is done there (`role.ability`'s witness and pairs, row 61's `program`). K1 adds the `/v/` row and pair, and the rejection and reservation rows.
- `src/interpret/translate-ability.ts`: `predicateAbility(claim)` is exported, and `abilityOf` uses `verbAbility(...) ?? predicateAbility(...)`. K1 makes `vodaxol` reach the same encoding as `hodaxol`.

## Facts

- **The start record.** `tmp/state/engine-diff.json` in this worktree was saved at `75de3c135`, before the first change. `--diff` against it on `55b617149` gave 4 differences, all `read: output changed`, all item 7's ability frame on a role word: `zazozon gwozeduyoxul.`, `zodozel gwudayebexal.`, `zodozel gwudayebexul.`, `zalazun gwuzaruyoxam.`. No parse, sub, solve or realize difference: the solve job records only clashes, so item 7's encoding does not show. With that result recorded, a phase may save its own record before K1 (`npm run engine-diff -- --save`), so its `--diff` shows only K1 and K2.
- **`find.mjs --from 75de3c135`** on `55b617149`: 0 broken examples.
- **The full verify** on `df1c4589c` failed only on two stale read-by blocks, fixed in `55b617149`.
- **Decision 6, what blocked the first try.** `zazozon vodaxol.` is accepted but reads unlike `hodaxol`: `hostOverlay()` in `src/parse/classify.ts` looks up `overlayKey(word.pos, host + "m")`, and `data/lexicon-overlays.csv` has `odam` rows on `h` and `w` only, so the `/v/` word gets no overlay. A `hostlessAbilityVerb` helper in `scope.ts` and a `vp` case in `read.ts` were tried without that row and reverted. `enforce-word.ts` (about line 362) skips `abilitySlot` for the hostless root (`tables.hostlessAbilityRoot`), which is why `zodaxol`, `dodaxol` and `thodaxol` are accepted.
- **Decision 6's repro**, before any change: `zodaxol`, `dodaxol`, `vodaxol` and `thodaxol` accepted, `/th/` read as a frame. Doc examples: none uses `oda` with `x` on a letter other than `/h/`, `/w/` and `/v/`; the two `oda` hits, `odal` and `odam`, are plain content words.
- **Decision 6, as a name.** The likely reading of *as a name* is the bid shape with no letter, `odaxon.`; `yodaxon` falls under the `/y/` letter's own rule. A new rejection id (say `odaSlot`, letters `h`, `w`, `v`) fits better than `abilitySlot`, whose message names `/v/` and `/ɡ/` only and would mislead.
- **Decision 7's repro**: `zanal thalom blugorum gragel zuol garolem.` is already accepted, so only the page sentence and the witness are needed. `intentionHost`'s reject witnesses keep a person `/b/` (`zanal thalom blalazun zuol garolem.`) and a decision's time offset (`zazozon thogem blugorum grugel vowurol.`).
- **Witness tables.** `houseTables()` (`src/lint/practice-fixtures.ts`) has no `oda` overlay, so a test that parses `wodaxam` or `vodaxol` uses `loadDefaultTables()`.
- **The equal rule** for item 7 is documented in `docs/meta/interpreter.md`, *Equal readings*, as *Can on one adjective by its vowel*. In `equal.ts`, `Canon.detail` compares an ability frame on a `slot:adj` or `xFamily:ability` detail as `{family: "ability", stanceVowel}`. `termBody` drops a role term's `stanceVowel` when a detail carries that frame. `read-context.ts` `detailAt` keeps an ability adjective's root in its values.
- **The realizer** (`plainWord` in `src/realize/terms.ts`) drops the `xFamily:ability` frame on a role word, whose built leaf already writes the vowel.

## Decisions settled

- **Item 1, rule 1** (autonomous, stated by an owner): `roles.md#role-compounds` states the rule; the row cites it and keeps the reject witness the lexicon refuses.
- **Item 3, rule 6** (autonomous, following the grammar): `roles.md#the-extra-b-party-b` says that with `-l`, `-m` or `-n` a role word is *any* such participant, so `-n` on any role compound names no one, not only on `ywozebebun`.
- **Item 7's equal rule** (autonomous, following the grammar): `can-and-cant.md#ability-fallback` says `oda` on `/w/` takes *the same `x`, vowel, and ending*, so the built-in ability and `wodaxam` before the plain word compare as one reading. The user chose the pair (`oda` on `/w/`).
- **Item 9** (autonomous, pages and tools in line): an `allowed` cited row, with no `site`. `check.ts` refuses a `site` on an `allowed` row, and `rowSite` takes the cite before `site` anyway.
- **Item 10** (autonomous, stated by an owner): `role-parts.md#content-of-the-event` states that `v` has no compound, so the row is `allowed` and cited there, not `open`.
- **Decision 9** (built as the epic settled it): the leaf's turn block sits after the `vp` `noteHookLandmarks` line in `resolve.ts`, away from `rulings-clause`'s `enterMove` line.
