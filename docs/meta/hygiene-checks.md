# Hygiene checks

Editors only. The checks whose findings block nothing: what `npm run hygiene` reports, why nothing else runs it, and where its findings go.

## Why a command of its own
<a id="why"></a>

A finding that blocks nothing still costs the session that meets it: the session stops to judge whether the finding is its own, fixes it in passing or files a follow-up, and the next session meets it again. Such findings cost less fixed in bulk, by a story whose only work they are. So no build, verify, test or hook runs these checks or prints what they find. `npm run hygiene` runs them when asked, and the refill of the standing epic `hygiene.md` turns its findings into stories.

A session that meets a hygiene finding leaves it: it neither fixes it outside its task nor lists it in `follow-ups.md`.

## What belongs here
<a id="what-belongs"></a>

A check belongs here when its finding only makes code or notes harder to read or more costly to load: a size, a missing banner, a repeated sentence, repeated code, a function too complex to follow. Every size limit is one. A check stays in the build when its finding is wrong output, a hidden bug, a broken reference, or a test that can harm the machine.

## The checks
<a id="checks"></a>

| Check | Finds |
|-------|-------|
| `source-size` | A hand-written `.ts` or `.mjs` file under `src/` or `scripts/` over the 1500-line ceiling ([limits](code-layout.md#limits)) |
| `soft-target` | One over the 800-line soft target, within the ceiling, with no `// ── Title ──` banner |
| `dead-exports` | An export of a hand-written `.ts` or `.mjs` file under `src/` or `scripts/` (not generated, a test or a test's fixture) that no file under `src/`, `scripts/` or the site's `.vitepress` imports and its own file never uses; a re-export uses a name only while something uses the name it passes on. A browser entry's exports ([browser entries](code-layout.md#browser-entries)), a file a `typeof import()` names and a default export count as used from outside |
| `meta-size` | A finding of the meta-docs lint's size group: a meta page, section or procedure task's load past its record or with none, or `AGENTS.md` or an agent definition past its cap ([the rules](meta-docs.md#the-rules)) |
| `meta-content` | A content finding of the meta-docs lint (`history`, `tool-output`, `restated`) on a page other than `AGENTS.md` and an agent definition, where it does not fail the build |
| `test-cost` | In the last full `npm test` of the checkout, a test file or a test over its budget with no allow row, a run over the suite record, an allow row no longer needed, or a test file that started more processes than its row allows ([test cost](testing.md#test-cost)) |
| `many-readers` | An outside command whose output three or more files take apart, each in its own way (`scripts/lib/command-readers.ts`). A command with an owner gives none ([one reader](code-layout.md#one-reader)), nor does one that prints a file of the repo as it is. The summary counts the calls whose command it cannot name |
| `copies` | A stretch that jscpd finds twice under `src/` and `scripts/`, at least the length `COPY_TOKENS` sets in `scripts/lib/hygiene-linters.ts` |
| `smells` | A finding of the eslint-plugin-sonarjs rules the check runs (`SMELL_RULES`): repeated branches or conditions, dead stores, needless conditions, a function over 200 lines, a cognitive complexity over 50 |

`test-cost` re-times each likely new slow file alone, as `npm test -- --budgets` does, and drops a file that is gone; it says when the checkout has no full run, or when its last one is older than `HEAD`'s commit. `copies` and `smells` (`scripts/lib/hygiene-linters.ts`) leave out test files, which the [lean tests](testing.md#lean-tests) rules govern, and generated code. `copies` also leaves out a pair with both copies under `src/grammar/`: whether grammar rows share a spelled-out shape is a design question. `smells` runs only the sonarjs rules whose finding is a smell or a likely bug and that need no type information; the plugin's other rules, measured on the repo, are style choices or noise.

`npm run hygiene` prints each check's count with its first few findings, and writes every finding to `tmp/logs/hygiene.txt`, one `check: file:line: message` line each; `--json` also writes `tmp/logs/hygiene.json` for a refill, and `--check NAME` runs one check. It exits 0 whatever it finds, and fails only when a check cannot read what it checks.

## Findings that are none
<a id="allowed"></a>

`scripts/lib/hygiene-allow.tsv` holds the findings somebody read and found to be none, so that nobody reads the same code again: a file vendored unchanged, two stretches that only look alike, a rule that misreads a line. A finding that is real but not worth its fix now gets no row: it stays in the list.

A row allows one finding, by its check, its file and its key, which `tmp/logs/hygiene.json` gives with each finding that can take a row (`dead-exports`, `smells` and `copies`), and says why it is none. `npm run hygiene` leaves that finding out and counts it on the check's line. When a file has more findings under one key than rows, all of them are listed, since a new one may be among them. A row that matches nothing or gives no reason is a finding of its check, so a row goes when its code does.

## Adding a check
<a id="adding-a-check"></a>

A check is an entry of `CHECKS` in `scripts/hygiene.ts`: a name, what a finding is, and a function from the repo root to findings. A third-party linter runs through an entry too, its output read into findings, in `scripts/lib/hygiene-linters.ts`; it is a new dependency, so the user approves it. A rule or threshold change to `copies` or `smells` is measured on the repo first: a check here is worth running only while most of its findings are worth a fix.

A check moved here from the build leaves, in the same change, the build's jobs (`scripts/build.mjs`), the scoped verify's (`scripts/lib/changed-scope.ts`), and any rule of the edit-time hook that repeats it (`runner/src/hooks/procedure-at-edit.mjs`). The epic `hygiene.md` gains a row of `## Kinds` for the check's findings, or its findings go to the `other` kind.
