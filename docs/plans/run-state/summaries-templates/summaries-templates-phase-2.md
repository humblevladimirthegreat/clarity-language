HANDOFF

C2 is done: nine templates write a sentence from a row's fields, and `grammar-rows --summaries` lists the 126 rules only owned text states. No template sentence renders on a page yet. C3 (mark the sentences) is next, and its list of 18 candidates is in the handoff. The build's forms check has not been run on any template sentence; the handoff says how to test each pair first.

- Incidents: one closed file was edited, `src/grammar/summary-text.ts`, so that a sentence's `home` can name two replacements. The `letters` template of phase 1 stated a rule backwards on `reserved.leanL`; fixed. No leaves were run.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 191s)
- Inefficient: reading the 695 short owned sentences and two full dumps of template output took a large share of the context, so C3 did not fit.
- Same fix again: none
- Approach check: none
- Resized: none
