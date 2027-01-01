PARKED

- Incidents: phase 1's handoff had accepted the story's decisions 4 and 6 and `glohevem` at high confidence, raising 6 from medium. I took that back: `agent-ideas.md#settled-decisions` and the story's Audit keep them for the user, and nothing was built on them. C2 and C3 are done. New ledger line: `rulings-replies-and-stand-ins-1` (medium). The new page example did not come back from the realizer, fixed in `src/realize/acts.ts`.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 117s). The first full run failed on two lints, both from one test I wrote.
- Inefficient: a full verify lost to a letter pattern in that test, which `lint:form-literals` shows in seconds; wide greps of claim rows; two calls a hook blocked for a pipe after a lint.
- Same fix again: none
- Approach check: none

## Open decisions

1. **Whether a *should* carries into a short reply.** After `yel zazozon vowurol thobathel.` (*Should Azozon walk, for my health?*), the reply `hanurul.` now says that he does walk at night, and `vul.` that he doesn't walk: claims nobody made. This is the story's decision 4. It touches *sakes, gratitude and oughts* (`purpose.md#sakes-gratitude-and-oughts`).
   - (a) Yes, when the question asks about it: `hanurul.` is *he should walk at night*, and `vul.` is *he shouldn't*.
   - (b) No, as today: the reply drops the *should* with the other `/th/` words, and says that he walks at night.

   **Class:** blocking, Language goals.
   **Recommendation (high):** (a). The page says that the *should* is what such a question asks about, so a reply without it answers another question, and a learner who answers *At night* is heard to claim a walk.
2. **Whose sake a carried *should* serves.** It matters only if the *should* carries. `thobathel` with no `/b/` beside it is for the health of whoever says it. This is the story's decision 6.
   - (a) The asker's, as in the question: `vul.` is *he shouldn't, for your health*.
   - (b) The replier's, as a new `thobathel` would have it: `vul.` is *he shouldn't, for my health*.

   **Class:** blocking, Language goals.
   **Recommendation (medium):** (a). The reply takes up the words of the question, and *I* and *you* in it already keep the people they pointed to (`fill-ask-jobs.md#short-replies`). That sentence speaks of person words and not of a sake with no holder said, so (b) is still defensible.
3. **Whether `glohevem` goes before a `bl-` stand-in.** The page and D-89 of `design-decisions.md` let `glohevem` stand right before any `-rm` stand-in, but the parser refuses `zazozon vowurol hewem glohevem blarm zalazun vehohel.`, since no `bl-` noun takes a `gl-` word before it. An agent settled that rule, so it is no answer of yours to D-89. This is a line of the story's decision 1.
   - (a) The page and D-89 except a `bl-` stand-in, and the learner says `hewem blarm gohevem`, which parses.
   - (b) The parser takes `hewem glohevem blarm` too, and the rule on `bl-` nouns gets this one exception.

   **Class:** blocking, Contradiction.
   **Recommendation (high):** (a). `clause.md#extra-nouns` has the `bl-` word come right after its host, and `blarm gohevem` already says the same, so a learner loses no meaning and keeps one rule for `bl-` words.
