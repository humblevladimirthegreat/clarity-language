---
{
  "epic": "full-check.md",
  "after": [],
  "related": [
    "cache-unread-marks"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "cache",
  "audit": "review"
}
---
The result cache of `npm test` does not see a page added to a folder that a test lists through git, so a change to the new page skips the test.

**Cases:** `npm run full-check -- --check read-records`:

```
runner/src/hooks/procedure-at-edit.test.ts reads docs/meta/truth-check.md, which its record lacks (…)
```

The other two are the same test with `docs/meta/generic-ui-adapters.md` and `runner/docs/run-recordings.md`.

**The cause.** The test runs its hook, whose `loadMetaPages` (`scripts/lib/meta-docs-pages.ts`) asks `git ls-files` for the pages under `docs/meta/` and `.claude/agents/` and reads each one. The recorder logs each file read and each folder listed by Node, and a list that git gives is neither. So the record names each page of the day it was made and no folder, and a page added since is not in the key until the test is recorded again.

**Since:** no pass of `read-records` is recorded, so `--blame` has no range to search. The three pages came in on 2026-12-27 with the merges `63c28e3b7` (`hygiene-trim-solver-layout-pages`) and `1e522777c` (`runner-recordings`), after `cache-records-fresh` had made the records whole. The build and the tests with no cache passed on 2026-12-28, so no skipped run hid a failure.

**What the page says:** "A folder the test listed counts by every file under it, one added since among them." (`test-caches.md#result-cache`). It does not say that a list from git is left out.

**The change.** `scripts/lib/git-files.ts` is the one reader of `git ls-files`. Either the recorder logs, for each call of it, the folders its pathspecs name, so that they count as listed, or the test states them on a `// reads:` line. The first settles every test that lists through git, and the second this one alone. The owner first counts the tests with a record that reach that reader on the real checkout: `runner/src/hooks/procedure-at-edit.test.ts` is the only one the check found, since only a page added after the recording shows the fault.

## Definition of Done

- A test shows that a page added under `docs/meta/` after `runner/src/hooks/procedure-at-edit.test.ts` was recorded is in that test's key, and that a later change to the page changes the key
- Every other test with a record that lists files of the real checkout through `scripts/lib/git-files.ts` is covered the same way, or the story's last commit says that there is none
- `docs/meta/test-caches.md#result-cache` says how a folder listed through git counts
- `npm run full-check -- --check read-records` names no file for `runner/src/hooks/procedure-at-edit.test.ts`
- `npm test`
- `npm run verify -- --since origin/main`
