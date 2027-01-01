# Full check

Editors only. The checks too slow for a build: what `npm run full-check` runs, what belongs in it, how its passes are kept, how it finds the merge that broke a check, and how to add or move one.

A build tests a change. These checks test the whole language against the whole engine, and most changes leave their answers alone, so they run all together, now and then, in work whose job is to run them. No build, verify, test or hook starts the command, and a story about something else never does. A failure here is a real fault, unlike a [hygiene finding](hygiene-checks.md): a wrong answer, a sentence with two trees, a printed sheet that breaks, a cache that skipped a check it should have run.

## What belongs here
<a id="what-belongs"></a>

A check belongs here when all three hold:

- it asks about the whole corpus or every combination, so its cost does not shrink with the change;
- a smaller check of the same thing stays in the build, `npm test` or a story's own Definition of Done, unless nothing smaller would mean anything;
- a fault found days later is still cheap to fix, since the check names the case that fails.

A lint does not belong here, since what it finds is most often the edit just made. Nor does a paid check, which the user starts.

## The checks
<a id="checks"></a>

| Check | Its own page | What stays in a build or a story |
|-------|--------------|----------------------------------|
| `truth-check` | [the truth check](truth-check.md#truth-run) | the default run, in a story that changes the solver; one question a rule in `npm test` |
| `solver-laws` | [the laws](truth-check.md#laws) | a few cases of each law in `npm test`; a story that changes the solver may still run them all |
| `claims-every-word` | [claims](grammar-tables.md#claims-words) | the build's claims jobs, on one word of each kind |
| `grammar-check` | [one tree per sentence](procedures/read-ageben.md#grammar-check) | its quick part in `npm test`; a story that changes the sentence grammar runs it all |
| `cheat-sheet-print` | [print breaks](procedures/cheat-sheets.md#print-breaks) | a story that changes a sheet's layout runs it |
| `no-cache-build` | [test caches](test-caches.md) | the same jobs and tests, less those a cache skips |
| `read-records` | [test caches](test-caches.md) | the record of each test a change edits, and each build job's, which every run of it makes again |
| `forms-drill` | [the baseline](forms-drill.md#drill-baseline) | [the boundary test](form-tables.md#boundary-test) and a drill of a few sets, in `npm test`; a story that means to move a set drills that set |
| `form-trades` | [closed forms](procedures/retie.md#closed-forms) | `lint ageben marks` and `lint form literals`, which find most texts that would not follow a trade, and the retie's own tests |
| `round-trip-variants` | [variants](realizer.md#variants) | the doc examples' own round trip, in `npm test` |
| `goal-slices` | [what a slice saves](knowledge-store.md#slice-measure) | one goal for each verdict, in `npm test` |
| `word-diff` | [the differential test](form-tables.md#word-grammar) | three of the reversed choices, in `npm test` |
| `trial-copies` | [the wizard's world](plan-planner.md#world) | a few of the drawn sequences, enough for each verb, in `npm test` |
| `act-descriptions` | [verb descriptions](wizard-game.md#descriptions) | every case in the game itself, and on a copy the first case of each doer, thing and receiver, in `npm test` |

- **`no-cache-build`** marks a failure as the cache's fault when the keys the caches held before the run would have skipped that job or test. The fix is then the key or the record, as well as what failed.
- **`read-records`** makes each test's record of what it reads again, and fails on a file the test's key by the record in git [does not lead to](test-caches.md#result-cache): a change to that file skips the test. A build job is not compared, since each run of it [records itself](test-caches.md#build-job-cache) and no record of it is in git. A file that only the old record names is no failure, and neither is one that every key holds or that git ignores. It leaves out a test with no key, which always runs, and it puts the record file back. With `--check read-records --only FILE` it records and compares one test, or each test whose key leads to FILE, in a few minutes in place of the whole check's time. Such a run keeps no result, so `--save-passes` never takes it for a pass. A record out of date can miss a test that has come to reach FILE.
- **`forms-drill`** fails on each set whose result differs from the saved baseline, or whose drill throws. A set that only has more texts passes. A failure whose story meant the move is settled by saving the baseline.
- **`form-trades`** gives two members of a form table each other's spelling, in a scratch tree of the checkout's commit for each trade: `concrete` and `named` of the word endings, and `openBack` and `openFront` of the vowel series. It runs the closed-form retie there, stamps the sections and claims the retie moved with nobody reading them, and builds. A failure is a text, a tool or an engine that names a form by its letters: name the form by its job, mark it in its test ([marks](testing.md#ageben-marks)), or teach the retie to move it. What the trade itself breaks, a rule of the language that the new spelling meets, is listed with its reason in `TRADES` (`scripts/lib/full-check-trades.ts`), and an entry that no longer fails is a failure too. Its note counts the lines each retie left to review. The tree is removed at the end, and what its commands printed is in `tmp/logs/full-check-form-trades.log`. Each trade takes a retie and a build of its own, so the check is slow: `--check form-trades --trade NAME` makes one trade (`endings` or `vowels`) and keeps no result, as `--only` does.
- **`round-trip-variants`** passes when a stored count fell or a new trip came out right, and its note says how many did, so that a refill can lock them in. The trips behind a rise are in `tmp/logs/round-trip-variants-check.log`.
- **`goal-slices`**, **`word-diff`**, **`trial-copies`** and **`act-descriptions`** each run one test file with every case, of which `npm test` runs a few ([full check cases](testing.md#full-check-cases)). `word-diff` reverses each listed choice of the word grammar. A choice listed as one whose order matters fails when the test's strings no longer show it, and one listed as free fails when they show that its order does matter. `npm test` fails on a choice in neither list.
- **Not run is not passed.** A check that crashed, or did not get the memory it needs, is `not run`. Run it again alone with `--check NAME`.
- **Beside other work.** Each check waits for the free memory a heavy run needs. Only the builds in `no-cache-build` and `form-trades` and the drill in `forms-drill` take a heavy-build slot: the solver's checks run for most of an hour, and a held slot would stop every other verify.

## The passes
<a id="passes"></a>

`scripts/lib/full-check-passes.json` holds, for each check, the commit of `main` it last passed on and the day, or `null` when it never passed. `npm run full-check -- --save-passes` writes it from the last run: each check that passed gets that run's commit, and every other check keeps the pass it had.

A pass speaks for one commit's code, so the command refuses a run on any other code, and a checkout that has changed since. Files under `docs/plans/` and `docs/backlog/` do not count as code. So run the checks before the branch's first change, and write only stories and plans before you save.

How old the oldest pass is shows wherever a refill of the epic can be started ([how old the last passes are](../../.runner/node_modules/story-runner/docs/standing-epics.md#passes-age)), and [a release](releases.md#releasing) warns once it is older than `PASSES_LIMIT_DAYS` (`.runner/node_modules/story-runner/src/lib/check-passes.ts`) or a check never passed.

## Which merge broke it
<a id="blame"></a>

`npm run full-check -- --blame NAME` takes the failing cases of the check's last run and finds the merge each one came in with. It tries them on the last run's commit and on the last pass, then halves the range between, in a worktree it removes at the end. Each commit is checked by its own code.

- **Not new:** the case fails at the last pass too, so the check or the case was added since.
- **Does not fail again:** the case passed on the last run's own commit the second time, so it fails by luck.
- **With no pass recorded** there is no range, so it says so and searches nothing.

Where the failing cases can be named to the check, only they run again: the truth check's and the laws' sentences, a sheet, a set of spellings, a trade, a test file. One case that cannot be named makes each step run the whole check.

## Adding or moving a check
<a id="adding-a-check"></a>

A check is an entry of `CHECKS` in `scripts/full-check.ts`: its name, what it finds, the command it runs, and the function that runs it (`scripts/lib/full-check-output.ts`). Give it a `null` entry in the passes file, in the order of `CHECKS`; `npm test` fails without one.

- **Failures.** The function reads the command's output into failures. A failure's `case` must be spelled the same on every commit, so leave counts and line numbers out of it, or `--blame` takes one fault for two.
- **An unfinished command** throws `NotRun`. Test for the last line the command prints, never the exit code alone, since a crash can exit 1 too.
- **Named cases.** When the command can run some cases alone, give each failure `named`, and leave out a name an older commit does not know.

A check moved here from the build or the merge gate leaves a smaller one behind, and in the same change leaves the build's jobs (`scripts/lib/build-jobs.ts`) and the scoped verify's (`scripts/lib/changed-scope.ts`). Add its row to [the checks](#checks), and say on its own page that this command runs it.
