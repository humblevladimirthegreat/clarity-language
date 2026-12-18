HANDOFF
- Incidents: reopened closed files for an inventory argument their callees now need (read.ts, read-context.ts, enforce.ts, parse-core.ts, sentence-parser.test.ts, enforce-structure.ts, resolve.ts, verb-items.ts, construction-trace.ts); the full verify flagged `sentence.vJoinClose.sharedAfterJoin` untraced after my trace edit, fixed in a later commit and checked with `verify --changed` only (no second full verify: context threshold). Decision 2 settled (autonomous): construction id lists stay. Missing fact in the handoff: none.
- Checks: verify --changed: PASS, 0 new (after the trace fix); full verify before it failed on lint ageben sharedAfterJoin, now fixed.
- Inefficient: the C4b map did not count callers; linkers and hook compounds rippled through about 30 files, which used the phase's context.
- Same fix again: none
