---
{
  "epic": "generic-ui.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true
}
---
The permissions check's half of `generic-ui.md#the-gate`: the check answers for a command's own claim, so a grant can name roles.

## Definition of Done

- The check answers for a command's own claim, beside the call of four action classes and a payload it answers today, with the same verdict table, silence setting and question (`generic-ui.md#the-gate`).
- A grant and a ban that name roles (*you may send files to Alazun*) hold on a claim that fits them and not on one that does not: tests for allow, deny and ask.
- A solver row the claim needs is added only for a reading a grammar page already teaches, citing that page; a grant whose reading no page teaches stays `beyond`, and the story logs it as a follow-up.
- If a grant that names roles waits on such a follow-up, each manifest action names its class and payload role as the first cut (`generic-ui.md#the-gate`), and the follow-up says what the claim still lacks.
- The call the check takes today answers exactly as before: the permissions tests pass with no change to what they expect.
- `docs/meta/agent-permissions.md` states the claim form in its sections on the call, the act and the verdict.
- `npm run engine-diff -- --diff` changes only the rows this story adds.
- `npm run round-trip -- --check` and `npm test` pass.
