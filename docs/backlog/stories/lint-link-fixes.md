---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make the link and meta-doc lints see what they miss today: anchors of same-folder cheat-sheet links, headings after an unpaired backtick, a procedure call followed by prose punctuation, and a fixture tree for the forward-links lint.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`cli-lint-fixes.md` P1): `scripts/lint-forward-links.ts` always reads the real stage pages, so `scripts/lint-forward-links.test.ts` cannot reach the new same-page message; add a flag such as `--root DIR` pointing it at a fixture tree, and a case for that message.
- 2026-12-08 (`cli-lint-fixes.md` P1): `resolveLinkPage` (`scripts/lib/peel-band.ts`, about line 368) reads a bare same-folder name in `docs/grammar/cheat-sheets/` (such as `joins-hooks.md` in `to-english.md:33`) as a stage page, so `deadAnchors` in `scripts/lint-anchors.ts` never checks the anchors of such links; resolve a name that exists beside the linking file first.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P1): the heading scan of `npm run lint:meta-docs` blanks code spans across line breaks (`scripts/lib/meta-docs-shape.ts`, the inline-code pattern of `scripts/lint-anchors.ts`), so one unpaired backtick hides every heading after it from `section-size` while `npm run -s procedure` still sees them; stop a code span at the end of its block, or report an unpaired backtick as a finding.
- 2026-12-09 (`meta-docs-briefs-by-task.md` P1): the lint rule `procedure-calls` (`procedureCalls`, `scripts/lib/meta-docs-tasks.ts`) reads a call's arguments up to a backtick or a quote, so a call on a fenced line followed by prose punctuation (`write-story,`) would be resolved with the comma and fail; none exists today.

**State at the refill (2026-12-11):** every item still holds. `scripts/lint-forward-links.ts` reads the stage pages from a fixed `grammarDir` (line 26) and `lessonPages()` (line 28); its test (`scripts/lint-forward-links.test.ts`) only runs it on the real pages. `resolveLinkPage` (`scripts/lib/peel-band.ts` line 368) maps a bare name with no folder to a stage page (`${stem}.md`, line 378) unless the linking page is a lesson. `blankCode` (`scripts/lint-anchors.ts` line 39), which `scripts/lib/meta-docs-shape.ts` uses (line 57), blanks inline code with `` /(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g `` (line 55), which runs across line breaks and blank lines. `procedureCalls` is at `scripts/lib/meta-docs-tasks.ts` line 183.

**The change.**

1. `scripts/lint-forward-links.ts`: add `--root DIR` (default the repo's `docs/grammar`) that sets `grammarDir` (line 26), and take the stage order from the real `lessonPages()` filtered to the pages present under that root; document it in `USAGE`. Have the test write a fixture tree to a temp folder (two stage pages, one with a same-page link) and a case in `scripts/lint-forward-links.test.ts` that reaches the same-page message.
2. `scripts/lib/peel-band.ts` `resolveLinkPage` (line 368): when `dirs` is empty and the linking page is in `cheat-sheets/` (`pageKeyOf(from)` starts with `${SHEET_DIR}/`), resolve the name beside it first (`${SHEET_DIR}/${stem}.md`); add the case to the file's test (`scripts/lib/peel-band.test.ts`), and check that `deadAnchors` in `scripts/lint-anchors.ts` now checks `joins-hooks.md#…` links in `docs/grammar/cheat-sheets/to-english.md`. Fix any dead anchor the wider check finds only if it is a typo; report any other.
3. `scripts/lint-anchors.ts` `blankCode` (line 55): stop an inline code span at a blank line, as CommonMark ends it at the end of its paragraph (`[\s\S]*?` becomes a pattern that cannot cross `\n\s*\n`), so one unpaired backtick hides no heading after its paragraph; add a case in `scripts/lint-anchors.test.ts` and one in the `section-size` test of `scripts/lib/meta-docs-shape.ts`.
4. `scripts/lib/meta-docs-tasks.ts` `procedureCalls` (line 183): trim trailing prose punctuation (`,`, `.`, `;`, `:`, `)`) from each argument before resolving it, and add a case in `scripts/lib/meta-docs-tasks.test.ts` with `write-story,` on a fenced line.

**Files:** `scripts/lint-forward-links.ts`, `scripts/lint-forward-links.test.ts`, `scripts/lib/peel-band.ts`, `scripts/lib/peel-band.test.ts`, `scripts/lint-anchors.ts`, `scripts/lint-anchors.test.ts`, `scripts/lib/meta-docs-shape.ts` and its test, `scripts/lib/meta-docs-tasks.ts`, `scripts/lib/meta-docs-tasks.test.ts`.

## Definition of Done

- `npm test -- scripts/lint-forward-links.test.ts scripts/lib/peel-band.test.ts scripts/lint-anchors.test.ts scripts/lib/meta-docs-tasks.test.ts` passes, with the new cases above.
- `npm run lint:anchors` and `npm run lint:meta-docs` pass.
- `npm run verify -- --changed` passes.
