---
{
  "status": "planned",
  "epic": "scope-traits.md",
  "priority": 3,
  "after": [
    "scope-traits-row-fields",
    "scope-traits-reading-changes",
    "ending-grades-principle",
    "vowel-series-principle"
  ],
  "related": [],
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
Roll the learner badge out (`scope-traits.md#badges`) under every heading that teaches a scope-taking word, as a fenced automated rewrite: commit before, run the generator's `--write`, commit, then hand fixes. Adjust the wording from the trial in `scope-traits-row-fields` first if the user asked for changes. The generated badge blocks are tool-owned; no page edits them by hand afterwards.

Files: the generator script and its test, every grammar page with a scope-taking heading (a hub rewrite: it runs after the two other wave-1 epics so no other wave-1 story is editing those pages), `docs/meta/grammar-docs.md` (a short rule that badge blocks are generated, beside the read-by and agent-summary blocks).

**Definition of Done:** every scope-taking heading has its badge and the generator's check mode reports none missing or stale; `npm run -s lint:forward-links` reports nothing new; a full `npm run verify` passes against the baseline.
