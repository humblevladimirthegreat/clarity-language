# Tips from solver-interpreter-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-24 (retro of `solver-interpreter-follow-ups-2026-12-24.md`).
**Related:** [solver.md](../../../meta/solver.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

Three phases, three phase owners, four leaves in phase 1: 8.8M weighted tokens, $27.44, 102 min for 13 fixed items and two dropped. The effort (`xhigh`) fitted: Part 1 changes solver encodings, where a mistake gives a wrong answer that no check sees.

## Problem

Time:

4. **Timing the slow case to its end** (P3, C5, calls 40 to 45): **about 6 critical-path minutes and 100k weighted tokens avoidable** (medium confidence).
   - The first pair code compared every pair's slot with every pooled claim. The item had warned that slots for every pair grow the program fast.
   - Call 40 timed it on logs of 20, 40 and 80. The 20 by 20 case already took 8.3 s to translate, and the 40 by 40 case then ran for 130 s and 121 s more. The owner rewrote the code (call 44, 107k with carry), and the same case took 0.2 s.
   - It should have cost under a minute of timing, and a first version that meets each claim with only the pairs it names.

Not a finding of its own: C6's 9.1-minute turn (calls 16 and 17) outlived its prompt cache, and call 18 wrote the context again (94k). OPT-184 covers it.

## Sketch

4. **For finding 4:** in the `reading-probe` warning of `scripts/hooks/procedure-at-edit.mjs`, say: time new solver code on growing logs, smallest first, and stop at the first size that takes over about 5 s (low confidence that it comes back).
   - **Tier:** deferred: a later retro finds another owner or leaf that timed solver code for over 2 minutes after a smaller size had already shown it too slow
   - **Probe:** `phase-owner: bash /performance\.now\(\)/` or `worker: bash /performance\.now\(\)/`
