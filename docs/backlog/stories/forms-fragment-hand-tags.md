---
{
  "epic": "forms-from-rows.md",
  "after": [
    "forms-fragment-tags"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "areas": [
    "language",
    "tooling"
  ]
}
---
Every fragment the tagger leaves is tagged by hand from its sentence, as `forms-from-rows.md#fragments` designs it (decisions 3, 4 and 6 of `forms-from-rows.md#open-decisions`). Story `forms-fragment-tags` built the tag, the readers that strip it (`stripFormTags`, `src/forms/form-tag.ts`), the site rule (`docs/grammar/.vitepress/lib/form-tag-md.ts`) and the tagger (`src/forms/tag-fragments.ts`, `npm run forms -- --tag-fragments`), and ran its `--write`. This story adds the sequence tag of decision 6 and a way to write hand tags in bulk, then tags every fragment left. Story `forms-fragment-check` turns on the build check once no fragment is left untagged.

Effort is `xhigh` because a hand tag that names the wrong one of two members spelled alike passes every check until the two move apart.

## Where it stands

Measured 2026-12-19 with `npm run forms -- --tag-fragments`, whose log `tmp/logs/forms-tag-fragments.log` lists each fragment left with its page, line, section and candidates. The dry run would write 28 tags by the section rule on 2 pages (fragments added since the write), and it leaves 3,929 fragments on 127 pages:

- **2,870 on pages no family file judges**, which the tagger never tags. The cheat sheets hold 780, Claritish 420, the recipe track (`english.md`, `say-*.md`) 557, `terminology` 218, `finger-code` 162 and `pegs` 52. The rest are stage pages such as `phonotactics` 241, `letter-names` 190 and `phonology` 163. For these the log gives no candidates.
- **744 spell no member.** About 520 of them spell two forms in a row and take a sequence tag (decision 6): `bl-` 458 and `gl-` 41, `thu` and `tha`, `-rx`, `-lx` and `-nx`, `ruwu` and `rawa`. The others are letters or sound clusters taught as sounds, tagged `none`.
- **315 spell two or three forms**, none of them of their section's sets. Examples: `wa` as the letter name or `form.numberWord.exponentUp` (71), `form.digit.seven` or `form.numberMarker.label` (50), `ro` as `form.numberMarker.rank` or a letter name (41), and a vowel-series member against a join or span vowel.

None of the fragments left sits inside a generated block (`<!-- generated: … -->`), so no generator needs to write a tag.

Work in this order, so that no step breaks the build:

1. **The sequence tag** (decision 6). The tools learn it before any page carries one. `FORM_TAG_RE` already admits `+`. The retie (`src/forms/retie.ts`, which respells by tag at `tagAfter`) respells each member part and keeps a literal part as written. The site renders the tag as the untagged span. Choose a literal part's syntax that the site's attribute parser keeps whole.
2. **The tagger for hand work.** The log names candidates for every fragment it leaves, including on pages no family file judges. The tagger writes hand tags from a file (`--apply FILE`, lines of page, line, span and tag), so that no leaf edits spans one at a time. Then the rule's 28 tags are written by `--write` as a commit of their own.
3. **The hand tags.** Leaves take groups of pages that share no file. Each leaf reads each fragment's sentence and writes its decisions to an apply file in its worktree, then applies them as a commit of its own. A leaf may write lines by script for a group it has read and judged alike, such as every `bl-` of the extra-noun prefix on one page.

## Definition of Done

- Decision 6 of `forms-from-rows.md#open-decisions` is built as its User decision says, in the retie and the site: `npm run retie-docs -- --forms MAP` respells each member part of a sequence tag under the map and keeps a literal part, and the site renders a sequence-tagged span as the untagged span. A test covers each.
- The tagger's log names the candidate tags of each fragment it leaves, on pages no family file judges included.
- `npm run forms -- --tag-fragments --apply FILE` writes the tags a file lists. It refuses the whole file, writing nothing, when a line's span is not on that line of its page, the span already has a tag, a tag names no member of the inventory, or a sequence tag's parts do not join to the span's letters. A test covers each refusal.
- `npm run forms -- --tag-fragments --write` has run on the pages as they stand, as a commit of its own.
- Each fragment the tagger leaves is tagged by hand from its sentence: `none` when it names no form, and a sequence tag when it spells two forms in a row. The hand tags are written with `--apply` in commits of their own, and the handoff gives the count of hand tags per page.
- Every fragment on the grammar pages carries a tag: `npm run forms -- --tag-fragments` leaves none.
- No page's rendered text changes.
- `npm run build` is clean.
- `npm run verify -- --changed` passes.
