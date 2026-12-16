---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes five small tooling gaps: the outline's `--summaries` code lines, `record-git --check` on a changed scene file, the token report's subagent start times, `page-refs` on backlog files and editor data, and the edit-time hook's Bash writes and status reads.

Parts, in order: 1, outline; 2, recorded git; 3, token report; 4, page-refs; 5, edit-time hook.

## Part 1: outline

**Items:**

- 2026-12-14 (`verify-and-test-tooling-fixes`, session build, leaf L4): in `--summaries` mode `scripts/outline.ts` (about line 516) calls `outlineCode(file, …)` for each code file and drops the lines it returns, so a code file prints nothing there; print them or stop computing them.

**State at the refill:** holds. `summariesMain` (`scripts/outline.ts:499`) ends with `for (const file of code) outlineCode(file, readFileSync(file, "utf8"), opts);` at line 516, dropping the returned lines; its own doc comment (line 498) says *code files outlined as without it*. The plain path prints them at line 402 (`for (const line of outlineCode(file, text, opts)) console.log(line);`).

**The change.**
1. In `summariesMain` (`scripts/outline.ts:499`), print the lines at line 516 as line 402 does: `for (const file of code) for (const line of outlineCode(file, readFileSync(file, "utf8"), opts)) console.log(line);`. Print rather than stop computing, since the doc comment at line 498 and the `--summaries` help (line 61) promise the code outline.
2. Export `summariesMain` and test it in `scripts/outline.test.ts` with `mock.method(console, "log")` (the file already does so at line 232), on a Markdown page and a `.ts` file: the `.ts` file's declaration lines are logged. Call the function rather than spawn the script, so the file's process count (`scripts/lib/test-processes.tsv`) does not rise.

**Files:** `scripts/outline.ts`, `scripts/outline.test.ts`.

## Part 2: recorded git

**Items:**

- 2026-12-15 (`runner-tests-and-test-helpers`, session build): `npm run record-git -- --all --check` printed *matches its recording* for five modules whose scene files had changed (`meta-docs-pages`, `meta-docs-tasks`, `token-report-clusters`, `token-report-session-cost`, `token-report-story`), while `scripts/lib/git-answers.test.ts` failed on their stale scene-file hashes; have `--check` (`scripts/record-git.ts`) also fail on a scene file changed since its recording.

**State at the refill:** holds. `recordModules` (`scripts/lib/git-record.ts:205`) in check mode (lines 216–219) compares with `compareRecordings` (line 168), which compares the git version, the scenes, their trees and their calls but not `sceneHash`; `recordScenes` (line 149) puts the fresh hash in the recording at line 158. `staleRecordings` (`scripts/lib/git-scene.ts:209`) is what `scripts/lib/git-answers.test.ts` asserts on, and it does compare the hash (line 217).

**The change.**
1. In `compareRecordings` (`scripts/lib/git-record.ts:168`), add a line after the git-version check: when `recorded.sceneHash !== fresh.sceneHash`, push `` `${module}: its scene file changed since it was recorded` `` (the wording `staleRecordings` uses, `scripts/lib/git-scene.ts:218`), so `--check` exits 1 through `failed` (line 219).
2. Add a case to the `compareRecordings` block of `scripts/lib/git-record.test.ts` (line 57): a recording whose `sceneHash` differs and whose scenes are equal gives that one line.

**Files:** `scripts/lib/git-record.ts`, `scripts/lib/git-record.test.ts`.

## Part 3: token report

**Items:**

- 2026-12-15 (retro of lean-tests-trim-language.md): `token-report`'s Phases line times each subagent from its transcript's first timestamp, which is the parent session's copied one (00:31:37 for all nine workers of `lean-tests-trim-language`), so it put C7 at 59 minutes (really 12.8) and the owner's own time at 9, and hid the serial waves; in `scripts/lib/token-report-story.ts` (about line 605, `ms(a.start)`) start a subagent at its first timestamp after the copied prefix (or its Agent call's time), and do the same for the *Subagents* start column.

**State at the refill:** holds; no commit since touched the start time. A subagent's `start` is set once, in `listTranscripts` (`scripts/lib/token-report-parse.ts:180`), as `firstTimestamp(subLines)` at line 201 (`firstTimestamp`, line 138). The Phases line reads it at `scripts/lib/token-report-story.ts:644` (`const a0 = ms(a.start)`), and the *Subagents* table prints it in `subagentLines` (`scripts/lib/token-report-sections.ts:109`, line 117), so one fix at the source fixes both.

**The change.**
1. In `listTranscripts` (`scripts/lib/token-report-parse.ts:180`), set a subagent's `start` to the time of the Agent call that started it: in its parent's transcript (the main session's lines, or the parent subagent's when `meta.parentAgentId` is set), the `tool_use` of the Agent tool whose `tool_result` names this agent's id. Fall back to `firstTimestamp(subLines)` when no such call is found (an older transcript, a parent not read). Take the Agent call rather than a cut of the copied prefix, since the call's time is recorded in the parent whatever shape the copied lines take, and the item names it as an option.
2. Check the result on `npm run -s token-report -- --story lean-tests-trim-language` (or the newest story with forked workers): the nine workers no longer share 00:31:37, and C7's Phases minutes are near 12.8.
3. Test it in `scripts/lib/token-report-parse.test.ts` with a fixture main transcript holding an Agent call at a later time than the subagent transcript's copied first line: the subagent's `start` is the call's time.

**Files:** `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-parse.test.ts`.

## Part 4: page-refs

**Items:**

- 2026-12-15 (`decision-records`, phase 2): `npm run page-refs -- <file> --id <id>` refuses a backlog epic (`missing docs/grammar/grammar-rulings.md`), though `decisions.md#migration` names it for the links into a removed section; let it take a file under `docs/backlog/`, or name the grep that stands in for it.
- 2026-12-15 (`backlog-and-tool-cli-fixes`, session build): `findPageReferences` in `scripts/lib/retarget-id.ts` reads unblanked page text, so `npm run page-refs` lists references inside `checkpoint:` and `movedFrom:` editor data, while `findReferences` and `retargetText` now skip them through `scannedText`; decide whether `page-refs` should list them.

**State at the refill:**
- Item 19: holds. `npm run -s page-refs -- docs/backlog/epics/follow-ups.md --id refill` prints `missing docs/grammar/follow-ups.md`: `META_PAGE` (`scripts/page-refs.ts:50`) takes only `docs/meta/` and `docs/meta/procedures/`, so anything else goes to `grammarRefs` (line 124). The `decisions.md` epic that cited the need is finished and gone, but a section of an epic still gets cites (`` `epic.md#id` ``) from stories and other epics, and nothing lists them.
- Item 25: holds. `findPageReferences` (`scripts/lib/retarget-id.ts:121`) splits the raw `text` (line 125), while `findReferences` (line 48) and `retargetText` (line 80) split `scannedText(text, file)` (line 94), which blanks editor data with `blankEditorData` (`src/lint/page-front-matter.ts:31`). The anchor and forward-link lints skip editor data too.

**The change.**
1. Item 25: skip editor data. In `findPageReferences` (`scripts/lib/retarget-id.ts:121`), split `scannedText(text, file)` instead of `text` at line 125. Skip them, since `page-refs` answers what must change when an id moves or goes, and `retarget-id` and the lints leave editor data alone, so listing it names lines no one edits. Test in `scripts/lib/retarget-id.test.ts` (`findPageReferences` block, line 230): a page whose front matter has a `movedFrom:` entry naming the target gives no reference from it.
2. Item 19: take a backlog epic. Widen `META_PAGE` (`scripts/page-refs.ts:50`) to also match `docs/backlog/epics/<name>.md`, and for such a target add the story files under `docs/backlog/stories/` to the pages `metaRefs` reads (line 150, beside `loadMetaPages` and `loadEpics`), since stories hold most cites of an epic's sections. Update the header comment (lines 8–11) and the `PAGE` help. Test in `scripts/page-refs.test.ts` through `metaRefs` (line 74) with an epic target and a story page citing `` `name.md#id` ``.

**Files:** `scripts/lib/retarget-id.ts`, `scripts/lib/retarget-id.test.ts`, `scripts/page-refs.ts`, `scripts/page-refs.test.ts`.

## Part 5: edit-time hook

**Items:**

- 2026-12-16 (`runner-session-transport`, session build, leaf C4): `bashEdits` in `scripts/hooks/procedure-at-edit.mjs` misses a Bash write by absolute path into a worktree when the command has no leading `cd DIR && `: the root is then the session's checkout (a driver session's main checkout), and after its prefix is cut the `docs/…` match fails on the `/` before it; find the checkout from the written path itself.
- 2026-12-16 (`optimization-refill-2026-12-16`, tips `tips-from_lean-tests-corpus.md` sketch 2): `runNames` in `scripts/hooks/procedure-at-edit.mjs` (about line 179) counts `npm run -s run-queue -- --status` as a runner call, so a status read gets the runner's procedure sections. Leave `run-queue` out of the names when every `run-queue` call in the command is `--status`, with a test in `scripts/hooks/procedure-at-edit.test.ts` on `npm run -s run-queue -- --status; npm run -s procedure -- session-builds`. The retro marked it needs-user: it narrows which calls the edit-time hook delivers sections to.

**State at the refill:**
- Item 34: holds; the last commit (`cc694bd5c`) does not touch it. `callOf` (`scripts/hooks/procedure-at-edit.mjs:231`) takes the root from `commandDir` (line 206) and `checkoutOf` (line 213) at line 239. `bashEdits` (line 192) cuts `${root}/` (line 194), so with the main checkout as root a path `<main>/tmp/worktrees/x/docs/a.md` becomes `tmp/worktrees/x/docs/a.md`, and the lookbehind `(?<![\w./-])` at line 195 refuses the `docs/` after `/`.
- Item 51: holds. `runNames` (line 179) returns every `npm run NAME` with no regard to its arguments.

**The change.**
1. Item 34. In `callOf` (`scripts/hooks/procedure-at-edit.mjs:231`), for a Bash call, also collect each absolute path the command writes that lies outside the cwd's checkout and under `docs/`, `src/`, `data/` or `scripts/` of another checkout: find that checkout with `checkoutOf` on the path's folder (line 213), and report the edit against it. Return the call with that checkout as `root` when the command has no edits under the cwd's own checkout; when it writes into two checkouts, take the written path's checkout, since the sections go with the file edited. Move the absolute-path match out of `bashEdits` (line 192) into a helper `absoluteWrites(command)` beside it. Test in `scripts/hooks/procedure-at-edit.test.ts` with a fake `run` (the file's fake git) that places `/w/main/tmp/worktrees/x` as its own checkout: `cat > /w/main/tmp/worktrees/x/docs/meta/a.md <<EOF` from cwd `/w/main` gives root `/w/main/tmp/worktrees/x` and edit `docs/meta/a.md`.
2. Item 51. In `runNames` (line 179), drop `run-queue` from the names when every `npm run [-s] run-queue` in the command is followed by `-- --status` and no other flag before the next `;`, `&&`, `|` or end. Test it as the item gives: `npm run -s run-queue -- --status; npm run -s procedure -- session-builds` gives `["procedure"]`, while `npm run -s run-queue -- --status && npm run -s run-queue` keeps `run-queue`.

**Files:** `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`.

## Definition of Done

- Part 1: `npm run -s outline -- docs/meta/testing.md scripts/outline.ts --summaries | grep -c summariesMain` prints at least 1
- Part 1: `npm test -- scripts/outline.test.ts`
- Part 2: `npm test -- scripts/lib/git-record.test.ts scripts/lib/git-answers.test.ts`
- Part 2: `npm run -s record-git -- --all --check` exits 0 on the story's head
- Part 3: `npm test -- scripts/lib/token-report-parse.test.ts scripts/lib/token-report-story.test.ts`
- Part 3: `npm run -s token-report -- --story lean-tests-trim-language` shows distinct subagent start times (local transcripts)
- Part 4: `npm test -- scripts/lib/retarget-id.test.ts scripts/page-refs.test.ts scripts/lib/link-rewrite.test.ts`
- Part 4: `npm run -s page-refs -- docs/backlog/epics/follow-ups.md --id refill` lists references and exits 0
- Part 5: `npm test -- scripts/hooks/procedure-at-edit.test.ts`
- `npm run verify -- --changed`
