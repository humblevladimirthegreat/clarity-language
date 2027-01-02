# Hygiene

**Status:** READY, 2026-12-14. *Noted, 2026-12-15:* `npm run english-helper-recall -- --check` failed on `hygiene-small-smells`'s branch with 6 metrics past tolerance (prompt chars medians up about 5k; checkpoint construction recall page 48.1 → 45.8; closed root row first, verify precision), which a refactor of `coverage.ts` that leaves behaviour unchanged cannot explain; the check is deferred, and the story landed past it at the user's word. *User decision*, 2026-12-15: the ideas `scoped-check-machine-load.md` and `eslint-over-code.md` become the `other` stories `hygiene-scoped-check-load` and `hygiene-eslint-code`, each taking its idea's recommendations. Story `hygiene-dedupe-tooling.md` landed 2026-12-15. Story `hygiene-eslint-code.md` landed 2026-12-15.
**Standing:** stories 6
**Parallel:** yes
**Related:** [hygiene checks](../../meta/hygiene-checks.md), [code layout](../../meta/code-layout.md), [meta-docs.md](../../meta/meta-docs.md#the-rules), [backlog.md](../../../.runner/node_modules/story-runner/docs/backlog.md)
**Design authority:** none (code and notes only; output unchanged)

## Charter
<a id="charter"></a>

Clear the findings of `npm run hygiene` in bulk. A hygiene finding blocks nothing, and no session fixes one in passing ([hygiene checks](../../meta/hygiene-checks.md#why)), so this epic's stories are where they are fixed. It owns the code's structure: splitting files, section banners, moving declarations between files, and deleting dead code (exports, functions and files that nothing imports or calls); `optimization.md` proposes none of these. It covers the checks the command runs, and a check it gains from the first refill after that check lands:

- **`source-size`:** split a file over the 1500-line ceiling at clean points.
- **`soft-target`:** mark the sections of a file over the 800-line soft target with `// ── Title ──` banners, so `outline` and `deps` see its seams.
- **`dead-exports`:** delete an export nothing imports or uses: the declaration, or for a name an `export { … }` list passes on from an import, its entry in that list.
- **`meta-size`:** bring a meta page, a section or a procedure task's load back under its record, most often by splitting the page so that a section most readers skip becomes a page of its own ([shape](../../meta/meta-docs.md#shape)), else by cutting, moving or linking; or raise the record when the growth is content the page owns. `AGENTS.md` and the agent definitions are only trimmed or split, since their caps never rise.
- **`meta-content`:** reword or cut a sentence on a meta page that a content rule flags: a date, duration or count in prose, a tool's output in a code span, a run of words two pages share (one page keeps it and the other links to it).
- **`test-cost`:** make a slow test file or test cheaper by the [lean tests](../../meta/testing.md#lean-tests) rules, give it an allow row that says what it covers that a cheaper test could not, or remove an allow row no longer needed.
- **`many-readers`:** give a command whose output several files take apart one function that reads it, in one module, and make that module the command's owner ([one reader](../../meta/code-layout.md#one-reader)).
- **`copies`:** move code repeated across files into one function, constant or table, and call it from both places.
- **`smells`:** fix a sonarjs finding: merge a collapsible `if`, drop a dead store, simplify a needless condition, split a function too long or too complex to follow, and put a possible bug (two branches that do the same, a call with an extra argument) to the user.

Output never changes: no parse, reading, realization, built page, generated file or script output differs before and after a story of this epic. The one exception is `many-readers`: where two readers of a command disagree, the one that was wrong gives the right answer after the story.

## Kinds
<a id="kinds"></a>

A story is `auto` only when its kind's tier is `auto`, it meets its kind's rules, and it touches nothing on the always-review list.

| Kind | Tier | Effort | Rules |
|------|------|--------|-------|
| `split` | auto | high | `source-size` files, split per [code layout](../../meta/code-layout.md#splitting-a-file): groups from `npm run -s deps -- FILE`, moves by `npm run move-decl`; importers change only their import lines; about 3 files at most; output unchanged |
| `dead-code` | auto | medium | deletes exports, functions or files that nothing imports or calls: `npm run -s deps -- --uses NAME` finds no reference outside the declaration, and no page under `docs/` outside `docs/plans/` names it; importers change only their import lines; about 6 files at most; output unchanged |
| `banners` | auto | medium | `soft-target` files: adds `// ── Title ──` comment lines above existing groups of declarations and changes no other line; about 12 files at most |
| `trim` | review | medium | `meta-size` findings: each page split, its sections moved to a page of their own with a pointer row where they were, or trimmed by cutting, moving or linking, adding no rule and dropping none; the story names which, page by page, and why; a record raised only with its reason; about 6 pages at most; `npm run lint:meta-docs` passes |
| `meta-doc` | auto | medium | `meta-content` findings on pages under `docs/meta/`, never `AGENTS.md` or a procedure step: a sentence reworded, cut, or replaced by a link to the page that keeps it, adding no rule; about 8 pages at most; `npm run lint:meta-docs` passes |
| `dedupe` | auto | high | `copies` findings: the repeated code moves into one function, constant or table in the module that owns it, or a new module beside both users, and both copies call it; importers change only their import lines and calls; about 4 findings at most; output unchanged |
| `one-reader` | review | high | `many-readers` findings: one function in the module that owns the command reads it, and every other file calls that. The phase owner first runs the old readers on the same recorded output (a name with a space, one with an accent, one that starts with a space, a rename, an empty answer) and lists each case where they disagree, with the answer that is right; it ends by giving the command its row in `COMMAND_OWNERS`; about 2 commands at most; `npm run lint:command-readers` passes, and output changes only in the cases listed |
| `smell` | auto | medium | `smells` findings of the rules `no-collapsible-if`, `no-inverted-boolean-check`, `no-redundant-boolean`, `prefer-single-boolean-return`, `no-redundant-jump`, `no-useless-catch`, `no-dead-store`, `no-redundant-assignments`, `no-small-switch` and `no-commented-code`: behaviour unchanged; about 15 findings at most; output unchanged |
| `test-cost` | review | high | `test-cost` findings: a test made cheaper by the lean tests rules, keeping every bug it catches; an allow row added with its reason; a row no longer needed removed; about 5 test files at most; `npm test` passes |
| `untangle` | review | high | `smells` findings of `cognitive-complexity` and `max-lines-per-function`: a function split into named steps or restructured; about 3 functions at most; output unchanged |
| `other` | review | by its hardest item | anything else: a `smells` finding of any other rule, which may be a bug, so a fix may change behaviour; a record raised, or a trim of `AGENTS.md`, an agent definition or a procedure step; a finding a check gets wrong (a row of `scripts/lib/hygiene-allow.tsv`); the findings of a check with no row here |

**Always review:** a change to any output, the runner's machinery (`.runner/node_modules/story-runner/src/run-queue.ts`, `.runner/node_modules/story-runner/src/lib/run-queue-*.ts`, `.runner/node_modules/story-runner/src/conduct.ts`, `.runner/node_modules/story-runner/src/lib/plan-paths.ts`, `.runner/node_modules/story-runner/src/optimize.ts`, `.runner/node_modules/story-runner/src/runner-ui.ts`, `.runner/node_modules/story-runner/src/runner-ui/`, `.runner/node_modules/story-runner/src/lib/runner-lock.ts`, `.runner/node_modules/story-runner/src/lib/runner-status.ts`, `.runner/node_modules/story-runner/src/lib/runner-launch.ts`), spending (models, efforts, workers, budgets), `data/`, `docs/grammar/`, a new dependency, and removing or weakening a check.

A story's proof commands are its Definition of Done: its phase owner runs each before it reports `DONE`. A `split`, `dead-code`, `dedupe`, `smell` or `untangle` story under `src/` runs `npm run engine-diff -- --save --reuse` before and `npm run engine-diff -- --diff` after, `npm run round-trip -- --check` and `npm test`.

## Turned down
<a id="turned-down"></a>

## Refill
<a id="refill"></a>

Hygiene refill `{story}` runs `npm run hygiene` and turns its findings into at most **Standing:**'s `stories` stories of this epic. Every story costs the same overhead however many findings it holds (an audit or the user's review, a phase owner's start, a retro, a merge), so the refill writes few stories and fills each one.

Terms are the backlog's (`.runner/node_modules/story-runner/docs/backlog.md`, `.runner/node_modules/story-runner/docs/standing-epics.md`): epic, story, **standing epic**, **refill**, **kind**, **audit** (`auto` or `review`). Procedure: `backlog#stories` and `backlog#commands-and-checks`.

A finding the refill does not write stays where it is: the next refill's run of the command finds it again, so this epic keeps no list of findings left out.

### The findings

1. In the run worktree, run a full `npm test` first, so the `test-cost` check reads this commit's times, then `npm run -s hygiene -- --json`, and read `tmp/logs/hygiene.json`: each finding is a `check`, a `file`, a `line` and a `message`, and one that can take an allow row has its `key`.
2. Read `hygiene.md#kinds` and `hygiene.md#turned-down`, and the open stories of every epic (`npm run -s backlog -- graph`, then read the stories whose names suggest an overlap). Drop a finding an open story of this epic already quotes, and one a line under *Turned down* names. Note, for each finding left, the open stories of other epics that edit its file.
3. For a `restated` finding, read both pages and pick the one that keeps the sentence: the page that owns the topic by `AGENTS.md`'s routing table.
4. For a `copies` finding, read both copies. Drop one whose copies only look alike and would change apart, each answering to a different rule or owner, and list it with that reason under *Left* in `S.md`. Such a finding gets its row in `scripts/lib/hygiene-allow.tsv` from a story of the `other` kind ([findings that are none](../../meta/hygiene-checks.md#allowed)), so the next refill does not read it again.

### The stories

1. **Group** the findings by check, then by folder (`src/parse/`, `src/interpret/`, `scripts/lib/`, `docs/meta/procedures/`, `.runner/node_modules/story-runner/docs/`, and so on). A `source-size` finding is `split`, a `dead-exports` finding `dead-code`, a `soft-target` finding `banners`, a `meta-size` finding `trim`, a `meta-content` finding `meta-doc`, a `test-cost` finding `test-cost`, a `many-readers` finding `one-reader`, a `copies` finding `dedupe`, and a `smells` finding `smell`, `untangle` or `other` by its rule (the text before the first colon of its message), as `## Kinds` lists them. A finding on `scripts/lib/hygiene-allow.tsv` itself is `other`, whatever its check. A group with a file on the always-review list is `review`, and so is an `other` group.
2. **Fill each story** with one kind, up to that kind's limit in `## Kinds` for each phase of its `size`, and `size` at most 2. A story holds at least 5 findings, but a `split` story may hold one file and a `one-reader` story one command. Two stories never edit the same file.
3. **Rank** the stories best first: an `other` story of possible bugs, then `many-readers` (two readers that disagree are a bug in one of them), `source-size`, `dead-exports`, `meta-size`, `test-cost`, `copies`, `meta-content`, the `smell` findings, `untangle`, and `soft-target` from the largest file down. Choose the groups from the counts and the messages alone, before you read any code: print `smells` as a count per rule and `soft-target` as a count. Take one command for `one-reader`, since each such story edits `scripts/lib/command-readers.ts`. Before you outline a file to split, ask whether an open story's change belongs in it, even when the story does not name the path. Write at most **Standing:**'s `stories`; the cap is a ceiling, not a target.
4. **Write** each with `npm run backlog -- new <id> --epic hygiene.md --kind K --audit auto|review --areas A,B --effort E`, after checking the id is free in `docs/backlog/stories/` and `docs/backlog/done/`. The areas follow `backlog.md#areas`: a split, a dedupe or an untangle names the area of its files (`engine` for `src/`, `tooling` for `scripts/`), and banners, smells and meta-page wording are minor changes, so name the one area whose files the story edits. The effort is the one its hardest item needs, by `planning.md#choosing-effort`; the kind's default in `## Kinds` is the floor, and a story set above it names the item that needs it in one sentence of its body. Add `--after` each open story of another epic that edits the same file, and `--cloud` when the [`cloud` field](../../../.runner/node_modules/story-runner/docs/backlog.md#frontmatter-fields) allows. Never pass `--priority`: the auditor sets an `auto` story's. Write the body after the frontmatter: one sentence on what the story does; **Findings:** each finding as its line in `tmp/logs/hygiene.txt`, verbatim; **The change.** numbered steps a phase owner with no other context can work from, naming each file and the lines of each group or sentence today; **Files:**; and a `## Definition of Done` of proof commands as `- ` bullets: `npm run -s hygiene -- --check <check>` lists none of the story's files, the kind's proof commands from `## Kinds`, and `npm run verify -- --changed` once, last.
5. Write `docs/plans/run-state/{story}/S.md` with two sections: `## Written`, a `### <story id>` per story with its findings quoted; and `## Left`, the count of findings left per check, and each `copies` finding dropped with its reason. Write `None.` under an empty section.
6. Run `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts`, and commit the stories and `S.md` as `{story} S: write N stories`. Then run `npm run verify -- --since main` once, for the whole branch: no `--changed` comes before it, since it checks the same files.

The refill fixes nothing itself: it writes stories and its run-state file, probes in `tmp/scratch/`, and deletes nothing it did not make. It never edits `AGENTS.md`, anything under `.claude/`, `data/`, `docs/grammar/`, `src/` or `scripts/`, `package.json`, or this epic, and never links to a file under `docs/backlog/` or `docs/plans/`: it names it by filename in backticks. No style pass, recall check or checkpoint work. The owner's final report ends with the line `refill: written N, auto N, findings per story N to N`, and names anything that needs the user (an `other` story worth a word).

### Definition of Done

- `docs/plans/run-state/{story}/S.md` quotes under *Written* every finding a story holds, counts the rest under *Left*, and is committed with the stories it names.
- The refill wrote at most **Standing:**'s `stories` stories, each of one kind of `## Kinds`, none with `size` over 2, and no two of them naming the same file under **Files:**.
- Every story the refill wrote has `priority: null`, an `audit` label its kind's tier allows, its findings quoted, and a `## Definition of Done` of proof commands; no `auto` story touches a file on the always-review list.
- `npm test -- .runner/node_modules/story-runner/src/backlog.test.ts` and `npm run verify -- --since main` pass after the last edit.
