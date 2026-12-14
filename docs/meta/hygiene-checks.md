# Hygiene checks

Editors only. The checks whose findings block nothing: what `npm run hygiene` reports, why nothing else runs it, and where its findings go.

## Why a command of its own
<a id="why"></a>

A finding that blocks nothing still costs the session that meets it: the session stops to judge whether the finding is its own, fixes it in passing or files a follow-up, and the next session meets it again. Such findings cost less fixed in bulk, by a story whose only work they are. So no build, verify, test or hook runs these checks or prints what they find. `npm run hygiene` runs them when asked, and the refill of the standing epic `hygiene.md` turns its findings into stories.

A session that meets a hygiene finding leaves it: it neither fixes it outside its task nor lists it in `follow-ups.md`.

## What belongs here
<a id="what-belongs"></a>

A check belongs here when its finding only makes code or notes harder to read: a size, a missing banner, a repeated sentence, duplicated code. A check stays in the build when its finding is wrong output, a hidden bug, a broken reference, a test that can harm the machine, or growth of what every session loads (the caps on `AGENTS.md` and the agent definitions).

## The checks
<a id="checks"></a>

| Check | Finds |
|-------|-------|
| `source-size` | A hand-written `.ts` or `.mjs` file under `src/` or `scripts/` over the 1500-line ceiling ([limits](code-layout.md#limits)) |
| `soft-target` | One over the 800-line soft target, within the ceiling, with no `// ── Title ──` banner |
| `meta-content` | A content finding of the meta-docs lint (`history`, `tool-output`, `restated`) on a page other than `AGENTS.md` and an agent definition, where it does not fail the build ([the rules](meta-docs.md#the-rules)) |

`npm run hygiene` prints each check's count with its first few findings, and writes every finding to `tmp/logs/hygiene.txt`, one `check: file:line: message` line each; `--json` also writes `tmp/logs/hygiene.json` for a refill. It exits 0 whatever it finds.

## Adding a check
<a id="adding-a-check"></a>

A check is an entry of `CHECKS` in `scripts/hygiene.ts`: a name, what a finding is, and a function from the repo root to findings. A third-party linter runs through an entry too, its output read into findings; it is a new dependency, so the user approves it.

A check moved here from the build leaves, in the same change, the build's jobs (`scripts/build.mjs`), the scoped verify's (`scripts/lib/changed-scope.ts`), and any rule of the edit-time hook that repeats it (`scripts/hooks/procedure-at-edit.mjs`). The epic `hygiene.md` gains a row of `## Kinds` for the check's findings, or its findings go to the `other` kind.
