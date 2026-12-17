# Differences (leaf C4b)

## causation.md#if, rule 1 (a form rule the engine misses)

- Quote: "*if* = hinge root `ohe`: outcome first, then the hinge + its `bl-` word (the condition), kept together." (prose: "Say the outcome first, then the *if* hinge, then the condition as the `bl-` word right after it".)
- Forms (parse.mjs --check-lexicon, reading.mjs): `thohem blerulal zazozon vowurol.` and `zazozon thohem blerulal vowurol.` parse, and each reads as `zazozon vowurol thohem blerulal.` does (frame hinge `thohem` hosted `blerulal`, claim `vowurol`); the solver answers `yel zazozon vowurol thohem blerulal.` yes from the first. A split pair is rejected (`zazozon thohem vowurol blerulal.`, the `bl-` word needs its `/th/` word right before it, clause.md#extra-nouns), so "kept together" holds.
- Engine now: accepts a hinge pair with a `bl-` noun anywhere before or after the outcome; only `blarl` must come last (its sentence follows).
- Change (recommended, medium confidence): the page side of rule 1, since the earlier pair is intuitive and reads the same. `overlay.ohem.th` gains `thohem blerulal zazozon vowurol.` as an `accept` witness; the summary and the prose say the outcome-first order is the usual one and a pair with a `bl-` noun may also come first (only `blarl` stays last, dependents.md#hinges); no engine change. The other way (the engine rejects a pair before the outcome) would need a reject row and must spare the `blarth` pair that evidentiality.md teaches first.
