HANDOFF
- Incidents: none. Closed files reopened only for an extra `tables`/`inventory` argument a changed callee needed: `src/realize/terms-pronoun.ts`, `src/realize/frames-stance.ts`, `src/realize/terms.ts`, `src/realize/terms-list.ts`, `src/realize/claim.ts`, `src/interpret/read-context.ts`. The phase also did the frame-label part of C5c and gloss-inverse's C7 line, since those files were already open. `docs/meta/realizer.md` needed a fix because `EXTRA_NOUN` was renamed (lint meta docs). That edit also did C10's realizer item.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 97s). engine-diff gives the same 1 difference as before (`yel thur zazozon vowurol.`, gap noParse -> noSpell).
- Inefficient: C4b part 2 reached further than the handoff mapped (digit syllables through spokenNumber, builtLeaf's six callers, frameLabel through the mind map). Reading those call chains one at a time took several small lookup turns.
- Same fix again: none
