# Tips from forms-spelling-code-types

**Status:** IDEA, 2026-12-22 (retro of `forms-spelling-code-types.md`).
**Related:** `scripts/forms.ts`, [grammar-tables.md](../../../meta/grammar-tables.md#forms-drill)

Two phases, one owner each (P1 `2d32ac12`, P2 `df3b3a85`), no subagents: 3.7M weighted tokens, $11.14, 89 min.

## Problem

1. **A full forms drill of the fork to check text counts.** In P2, call 41 (19:58) ran the full `--drill --compare` and found 28 sets whose text counts had grown, with 0 differing. Call 55 (20:02) ran the same drill on the fork commit beside it, to prove the counts had moved on `main`. The two slowed each other. The owner's last other long check, the full verify, ended at 20:06:37; the first drill had reported by 20:10:54 and the second by 20:13:57. The third drill, call 70, is fixed by `--drill --save-last` (OPT-138).

## Sketch

1. In *The baseline* in `docs/meta/grammar-tables.md`, add that growth in text counts alone is checked against the fork by drilling two or three of the moved sets there, not all of them. Confidence: medium. **Tier:** `needs-user: it narrows a check to a sample, which is not a kind the unattended envelope lists`. **Probe:** `bash /forms -- --drill/`

## Open questions

1. How should the fork be checked when only text counts moved?
   - (a) a full drill of the fork, as here: complete, and about 8 minutes or more
   - (b) two or three of the moved sets on the fork: a few minutes at most, and it samples the cause

   **Recommendation:** (b), medium: a differing reading would already show in the branch's own full drill.
