- Outcome: BLOCKED
- Phase: P1 of `realizer-tidy-order.md`. All five units are merged and verified. It stopped before P2 because the new variant key `lexReading:standInNamed` cannot be accepted under the page's rule.
- Commits: 899e3073b 1a348c21a 7bec356d6 fddbe0362 ba97f214b 8d9304ede dcd56f94f 9df39746c ff3b97565
- Decided by agent: none review-later. Autonomous: N1 also edits the speller and the glosser (medium), T1 keeps the `noRule` gap, D1 keeps the key, D2 rewords the bullet.
- Blocked: 1. the `lexReading:standInNamed` key and the stand-in/noun gloss collision
- Checks: `verify: PASS, 0 new, 0 resolved, 1 baseline still open`. `round-trip --check` holds. `--variants --check` exits 1 on `lexReading:standInNamed` new (4) alone. The `engine-diff` realize changes are all `rua`/`rue` texts.
- Units: 5 (N1 ran twice)
- Incidents: N1's first run stopped at its open decision, because the fix needed `src/parse/`. I widened N1's **May edit** list in the plan to `gloss-leaf-number-label.ts`, `morph-gloss-labels.ts` and `gloss-inverse.test.ts`, and reran N1. I fixed one dead anchor in D1's moved row (`#stand-in-back`).
- Inefficient: V1 spent 4 extra round-trip runs in the old tree, because that tree's tool saves no check log.

## Open decisions

1. **The new variant key `lexReading:standInNamed` (4 trips, all `gap:noParse`).** Its trips are new series variants of `stand-in-roles.md` lines 111, 127 and 172 (`daern`, `duern`, `duorn`, `zaern`). The parser glosses the stand-in `daern` and the noun `danumom` alike, as `d-agreement`. The same holds for `duern`/`doduhom` (*decline*) and `duorn`/`dobebum` (*denial*), from `namedContent` in `src/parse/morph-gloss-labels.ts`. So the realizer spells the stand-in as the noun, and the line no longer parses. This breaks `glosses.md#round-trip` (*glosses must never merge two forms*), and `daern` is taught at `stand-in-roles.md:123`. `realizer.md` (*The ratchet*) accepts a new key only when every trip filed under it is `ok`. Until this is settled, `--variants --check` cannot exit 0, and P2's and P3's checks need it at 0.
   - (a) Accept the key now, with a reason that names the 4 `noParse` gaps. This goes against the page's rule for a new key, which weakens the check.
   - (b) Fix the collision as `glosses.md#round-trip` says, in a unit before P2. Either give the stand-in labels their own glosses (for example a `.content` suffix), or reword the three noun senses in the lexicon. Then accept the key under the page's rule, since its other trips are new coverage.
   - (c) Keep the variant corpus from mapping a stand-in's series onto `ae`, `ue` and `uo`. That loses coverage of taught forms.
   - **Recommendation:** (medium) (b), with the stand-in side renamed. It fixes a published gloss that merges two forms, and it touches only closed labels, not the lexicon. Which label the learner sees is the user's choice.
