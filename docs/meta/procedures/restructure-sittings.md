# Restructuring sittings

Editors only. How to measure a sitting, split one off a page, move H3s between sittings, and split an H3 in place. What one sitting holds: [one sitting](../grammar-docs.md#one-sitting); one sitting per file: [how to apply](../learning-levels.md#how-to-apply). Wrapped by the `restructure-sittings` skill.

Each tool below prints a dry run by default and applies it with `--write`; its `--help` lists its flags, what the dry run shows and what `--write` writes.

| Task | Load it with `npm run -s procedure -- restructure-sittings <task>` when you |
|------|------|
| `measure-sittings` | count a grammar page's lines and taught H3s, or ask whether a sitting must split |
| `peel-band` | split one band of a grammar page off onto a new sitting |
| `peel-h3s` | peel named H3s onto a new sitting of another band |
| `move-h3` | move H3s into another existing sitting, or record such a move made by hand |
| `split-h3` | split an H3 in place and retarget the links to its old id |
| `move-anchor` | move an id that has no heading cluster to another page |

## Sitting length {#sitting-length}
<!-- when: task=measure-sittings; runs=page-lines -->

`npm run page-lines` counts lines and taught H3s per grammar page. A sitting past 10 taught sections splits ([sitting length](drill-generation.md#sitting-length)).

## Peel a band onto a new file {#peel-band}
<!-- when: task=peel-band; runs=peel-band -->

`npm run peel-band` copies one band of a grammar page onto a new sitting, and its `--write` adds `movedFrom` entries on the new page ([site redirects](../site-redirects.md)), its sidebar row in `docs/grammar/.vitepress/lib/reading-order.json`, link rewrites, and its `checkpoint` front matter with status **generate** ([drill allowlist](drill-generation.md#allowlist)) (the build fails until the sitting has a Practice or a **skip** reason).

## Peel named H3s onto a new sitting {#peel-headings}
<!-- when: task=peel-h3s; runs=peel-headings -->

To peel named H3s onto a new sitting of another band, use `npm run peel-headings`; its `--write` adds the same entries as [`peel-band`](#peel-band). Split Practice by hand.

### The new sidebar row {#peel-sidebar-row}
<!-- when: task=peel-band, peel-h3s; runs=peel-band, peel-headings -->

The new sidebar row of either peel (`peel-band` or `peel-headings`) goes directly after its parent, in the parent's [unit](../learning-levels.md#units), unless `--unit` names another.

## Move an H3 between sittings {#move-heading}
<!-- when: task=move-h3; runs=move-heading -->

`npm run move-heading` moves H3 clusters into another existing sitting, rewrites links to them, and adds `movedFrom` entries on the target page; `--record-only` writes only those entries for a move already made by hand, and `--emptying` lets a merge whose next step removes the source page move its last taught section. Practice, the `checkpoint` front matter, the sidebar and reviews stay hand work.

## Split an H3 on its page {#split-heading}
<!-- when: task=split-h3; runs=retarget-id -->

1. Split the H3 by hand. Give each new H3 its own `{#id}`, none of them the old id, and remove the old id and any `<a id>` line under it.
2. `npm run retarget-id -- --page a.md --id old --to new --list` prints every reference to `a.md#old`. Pick the default target, the H3 most references mean, and read each sentence to see which H3 it means.
3. `npm run retarget-id -- --page a.md --id old --to new --except path/b.md:88=other,…` rewrites each reference to `--to` or to its line's exception, and adds a `movedFrom` entry on the landing page.
4. The tool sends a whole line to one target. A line marked `(×2)` whose references mean different H3s is fixed by hand after `--write`.

## Move an anchor to another page {#move-anchor}
<!-- when: task=move-anchor; runs=retarget-id -->

For an id with no heading cluster to cut, such as an `<a id>` line whose teaching moves to an earlier page. A whole H3 moves with `move-heading` instead.

1. Move the anchor by hand: remove the old id from `a.md` and add the new one on `b.md` (the same name or a new one).
2. `npm run retarget-id -- --page a.md --id old --to b.md#new` rewrites every reference, as in [splitting an H3](#split-heading).
3. The dry run flags a rewrite on a stage page that now points to a later stage page. Reword those links or drop them; the build's `lint:forward-links` decides.

## After any of these {#after}
<!-- when: task=peel-band, peel-h3s, move-h3, split-h3, move-anchor; runs=peel-band, peel-headings, move-heading, retarget-id -->

1. Commit before and after each `--write` so its diff stands alone ([fence automated rewrites](conducting.md#fence-automated-rewrites)).
2. Run `npm run cheat-sheet-blocks -- --write`, then `npm run build`. When a sheet's layout changed, run the [print check](cheat-sheets.md#print-breaks).
3. Keep `AGENTS.md` a routing table of topic nouns ([how to apply](../learning-levels.md#how-to-apply)).
4. When the restructure moved, peeled, merged, or rewrote sections, its tail is a style tail. Run `npm run changed-sections -- <rev>` with the commit before the restructure, and hand that list to a fresh `style-editor` subagent that made none of the changes ([what the build checks](../doc-style.md#what-the-build-checks)). A move changes what comes before a section, so a lead, a first-use gloss, or a preview that was right in the old place can be wrong in the new one.
