---
{
  "epic": "full-check.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": null,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling"
  ],
  "kind": "cache",
  "audit": "review"
}
---
Fixes the build job cache and the test result cache, which skip a job or a test after a change to a file it reads, when it began to read that file after its record was made.

**The cause.** A key holds the files the record in git names, and the record is made only when its test, its entry or its command line changes. What a run reads also depends on the files it reads, so the record falls behind with none of those three changed: a folder the job lists gets a new file, a script the test starts gets a new import, or a row or data file names another page. The run just after such a change is not skipped, since the names in the folder or the script's hash changed. Every later change to the new file is.

**Cases:** `npm run full-check -- --check read-records`, on `813860d68`: about 1300 gaps, in 13 jobs and 11 tests.

- `lint md balance` and `lint ageben` read `docs/meta/form-tables.md`, which their records lack: a line with a lone backtick added to that page changes neither job's key, so the next build skips both.
- `scripts/hooks/guard-long-read.test.ts` reads `scripts/lib/markdown-outline.ts` through the hook it starts: a change to that module leaves the test's key as it was, and so with 199 other files.
- `docs:publish` lacks 470 files, among them the components of the argument map and `data/packs/`.
- `lint anchors` lacks 210, `scripts/lib/changed-reach.test.ts` 149 and `scripts/lib/trip-cache-file.test.ts` 115.
- `src/solver-laws/laws.test.ts` lacks 16 grammar pages its exceptions quote, and `src/forms/retie-source.test.ts` both lexicon files.

The build with neither cache passed on the same commit, so no skipped run hid a failure there.

**Since:** no pass of `read-records` is recorded, so there is no range to search. The fault is as old as the two caches.

**What the page says:** "A helper's change to which files a test reads is seen only once the test is recorded again" (`test-caches.md#result-cache`), and the same of a build job. So the page states the gap as a limit, and `code-layout.md#fail-loudly` rules it out: "A cache, a scope or a reuse that meets a state it does not know runs the check, never takes the state as unchanged."

**The change.** Making the records again closes today's gaps and none of tomorrow's. What a run reads can change only when a file it read has changed, so a record made by the last passing run itself is always enough. First measure what recording costs a run, under the preload that the two recorders use (`scripts/lib/doc-reads-preload.cjs`):

- When it is small, each run that is not skipped records what it reads, and the key it saves holds those files.
- When it is not, the key covers what the record cannot know: the import closure of each module the record names, and the content of each file in a listed folder that the record does not name. The gaps neither reaches, such as the pages a row quotes, then need their readers to state them.

## Definition of Done

- A test shows, for a build job and for a test file, that a change to a file added to a folder it lists after its record was made runs it again.
- A test shows the same for a module that a script the test starts has imported since.
- `docs/meta/test-caches.md` says what a record now covers, and no longer states the limit quoted above.
- `npm run full-check -- --check read-records` passes, or, when runs record themselves and no record is left in git to compare, the check goes from the command and its page with the reason.
- The time of a full `npm test` and of `npm run build` with nothing to skip, before and after, is in the story's last commit.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
