---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Make three doc lints check what they are meant to: `lint:anchors` reads the backlog's links and flags a link to a missing page, `lint:prose` refuses pages outside `docs/grammar/`, and `lint:forward-links` says which page rule a same-page forward link breaks.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-05 (`backlog-tracker.md` P2, the rest of an item the `meta-doc-stale-links` story took): "no lint flags a dead link under `docs/backlog/`: `scripts/lint-anchors.ts` skips every path `isNoLinkPath` (`scripts/lib/plan-paths.ts`) names, so the epics' link to the removed `meta/procedures/proposals.md` went unnoticed."
- 2026-12-07 (`agent-summaries.md` P3): "`lint:prose` flags `editor-path` on `docs/meta/grammar-docs.md` (lines 19, 20, 608, 613, 718) and `docs/meta/doc-style.md` (73, 112), a rule meant for grammar pages; it should not run on meta pages, or the lines need a fix."
- 2026-12-08 (`vowel-series-principle.md` P1): "`lint:forward-links` flags a link to a section further down the same stage page as a forward link (J1's `#everything-ua` on joins). A same-page link should pass, or the lint's rule should say why not."

**State at the refill (2026-12-08):** the `proposals.md` link itself is gone (`meta-doc-stale-links`), but the gap stays. `scripts/lint-anchors.ts` `markdownFiles` (line 166) skips every folder `isNoLinkPath` names (line 170), so no file under `docs/backlog/` is read as a source; and the check loop (lines 152 to 162) skips a link whose target page does not exist (`idsOf` returns `undefined`), so a link to a missing page passes everywhere, not only in the backlog. A rough count today finds about 26 such links under `docs/backlog/ideas/`, 8 under `docs/backlog/rejected/` and 4 under `docs/meta/`. `npm run lint:prose -- docs/meta/grammar-docs.md docs/meta/doc-style.md` prints 7 `editor-path` and 55 `link-filename` hits: the script (`scripts/lint-prose-style.ts`, line 38) takes any path, while every rule is written for grammar pages (line 1). `scripts/lint-forward-links.ts` compares a same-page link by offset on purpose: [teach now](../../meta/grammar-docs.md#teach-now-dont-preview-later) lists "this page's later H3s before they are taught" under *Cut*, but the failure line (line 124) says only `forward link to PAGE#id`.

**The change.**

1. `scripts/lint-anchors.ts`: read Markdown under `docs/backlog/` as link sources (all of it but `done/`, which is a frozen record), while `isNoLinkPath` keeps its other job: no page may link into those folders. Flag a relative `.md` link whose target file does not exist, as a new finding (`dead page link`) beside the dead-anchor one, for every scanned file; grammar links still resolve through `resolveLinkPage`, and a grammar link the site resolves is not dead. Fix each dead link the new check finds in the same story: retarget it when the page moved (`git log --follow` names the new path), or turn it into the page's name in backticks when the page is gone. Update the header comment. Add cases to `scripts/lint-anchors.test.ts` for a dead page link in `docs/backlog/` and in `docs/meta/`.
2. `scripts/lint-prose-style.ts`: refuse a path outside `docs/grammar/` with a one-line message (`lint:prose checks grammar pages only: <path>`) and exit 2, rather than run the grammar rules on it; the rules are the grammar pages' wording rules, and meta pages follow [doc style](../../meta/doc-style.md) by review, so a meta page needs no lint here. Say it in the usage comment (line 4).
3. `scripts/lint-forward-links.ts`: keep same-page links checked (the page rule wants them flagged), and when the target is the same page, print `link to a later section of this page (PAGE#id)` and end the failure block with a `Fix:` line citing `docs/meta/grammar-docs.md#teach-now-dont-preview-later`: teach the section first, move the link to the target's own section, or drop it. Name the same-page case in the header comment.

**Files:** `scripts/lint-anchors.ts`, `scripts/lint-anchors.test.ts`, `scripts/lint-prose-style.ts`, `scripts/lint-forward-links.ts` (with a case in `scripts/lint-forward-links.test.ts` if it can reach the message), and the Markdown files under `docs/backlog/` (not `done/`) and `docs/meta/` whose dead links step 1 finds.

**Definition of Done:** `npm run -s lint:anchors` passes after the dead links are fixed, and the new test cases fail without step 1; `npm run -s lint:prose -- docs/meta/doc-style.md` exits 2 with the one-line message, and `npm run -s lint:prose` with no paths prints what it did before; `npm run -s lint:forward-links` passes on today's pages; `npm test -- scripts/backlog.test.ts` `npm test -- scripts/lint-anchors.test.ts scripts/lint-forward-links.test.ts` passes; `npm run verify -- --changed` passes.
