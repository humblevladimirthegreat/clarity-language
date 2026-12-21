---
{
  "epic": "max-cloud.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 5 (`max-cloud.md#part-5-every-open-story-says-whether-it-is-cloud-safe`): `cloud` becomes `true` or `false` on every story not done, every writer of a story sets it, and each open story gets its value.

## Definition of Done

- `npm test`'s story checks fail on a story not done whose `cloud` is neither `true` nor `false`; a test proves it.
- `npm run backlog -- new` takes `--cloud` or `--no-cloud` and refuses a story with neither; a test proves the refusal.
- Each other writer of a story sets it: the refill's work names it for each story (`standing-epics.md#refill-work`), and a cap split and a cut's rest story take their parent's value; tests prove the last two.
- Each open story has `true` or `false`, decided by the rule of `backlog.md#frontmatter-fields` from its own Definition of Done.
- `backlog.md` (*Frontmatter fields*, *What the tests check*) states the rule.
