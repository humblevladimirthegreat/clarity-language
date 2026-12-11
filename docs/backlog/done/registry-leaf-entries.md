---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null,
  "global": true
}
---
**Problem.** A phase owner may hand a cluster to a leaf only when the cluster shares no file with another (`conducting.md#running-with-subagents`). Registry files count as shared, so a cluster that edits one is no leaf. Most stories edit at least one: a new sitting adds a sidebar row, a moved H3 adds a hash redirect, a new checkpoint changes its allowlist row, a new root adds a lexicon row. So the owner does those clusters itself, in its own context, and the same files make two runs hold each other (`queues.md#footprints`). Over the last 90 days `data/lexicon-published.csv` changed in 227 commits, `reading-order.ts` in 71, and `hash-redirect.ts` in 41.

**Goals.** Take four registries off the shared list, in two ways:

1. **Semantic merge drivers** for the sidebar (`docs/grammar/.vitepress/lib/reading-order.ts`) and the lexicon CSVs (`data/lexicon-published.csv`, `data/lexicon-compounds.csv`, `data/lexicon-overlays.csv`). Leaves and runs go on editing them as they do now; git merges two sides' edits row by row, and stops only where both sides changed the same row differently.
2. **Entries on the page they describe** for the redirects (`hash-redirect.ts` rows and `scripts/site-redirects.json` `pageMoves`) and the checkpoint allowlist (the tables under `drill-generation.md#allowlist`). Each moves into the frontmatter of the grammar page it concerns, beside `band`, so a cluster that edits a page owns that page's entries.

Out of scope: level reviews, cheat sheets, `AGENTS.md` and `.claude/` stay shared, since edits to them weigh many pages at once. The recipe track settings table (`drill-generation.md#recipe-track-settings`) and the round-trip ratchet (already `merge=union`) stay as they are.

**Design authority:** *none* (tooling and editor docs; no grammar, lexicon content or learner-visible page changes, and the published redirects stay the same).

### Merge drivers

- A driver is a script under `scripts/merge-drivers/`, run by git as `%O %A %B` (base, ours, theirs). It parses the three versions, merges by key, and writes the result to `%A`. It exits 0 on a clean merge. On a key both sides changed differently, it writes standard conflict markers around that row only and exits 1.
- **Lexicon CSVs:** a row's key is its spelling column (the owner names it per file). A row one side adds lands after the row it followed on that side. A cell one side changed is taken. The header must match on all three, or the driver falls back to git's text merge.
- **Sidebar:** the owner may move the data of `reading-order.ts` (orientation, the units and their items) into a JSON file it imports, so the driver parses JSON, not TypeScript; the functions stay in the `.ts`. An item's key is its `link`, and a unit's is its `text`. An item one side adds, moves or drops within a unit, or a unit one side adds, is applied as a three-way merge of each ordered list. Both sides inserting after the same item keep both, ours first.
- `.gitattributes` names each file with its driver. `mergeSafePatterns` (`scripts/lib/run-queue-slots.ts`) counts these drivers as merge-safe, so the runner's footprints and drift leave the files out, as with `merge=union`.
- Git needs each driver defined in the clone's config (`merge.<name>.driver`). Worktrees share it. An npm `prepare` script sets it, so `npm ci` in any clone (the cloud's included) installs it. Without it, git falls back to a text merge without a word, so `npm run backlog -- doctor` prints a `stop` when a driver named in `.gitattributes` is missing from the config.

### Entries in page frontmatter

- **`movedFrom`** on the page a redirect lands on: the retired page files (from `pageMoves`) and the retired fragments (from `hash-redirect.ts`), each with the fragment it lands on or none for the page top. The owner picks the YAML shape. A `pageMoves` row whose target is no grammar page stays in `site-redirects.json`, which then holds only those.
- **`checkpoint`** on each page with an allowlist row: the row's cells (path, status, setting, introduces, notes). A row whose notes say more than the cells keeps them as a YAML block string.
- `publish-docs-extras.mjs` builds the stubs and `dist/amplify-redirects.json` from `movedFrom`. The theme gets the hash rows from a VitePress data loader over all pages' `movedFrom`, not a static import. `move-heading`, `peel-headings` and `peel-band` write `movedFrom` on the target page in place of `hash-redirect.ts` rows.
- Every reader of the allowlist (the lint, `checkpoint-pack.mjs`, `verify`, the peel tools, the meta-doc checks; find them with `grep -rln allowlist src scripts`) reads it through one loader. `npm run allowlist` prints the table the docs held, with `--band` and `--status` filters, so editors still read it in one place.
- `checkpoint` and `movedFrom` are editor data: `transformPageData` drops both from the page data VitePress ships to the browser.
- Each page's read-by block names the code that reads these keys (`npm run page-readers -- --write`).

### Docs

`conducting.md#running-with-subagents` (the shared list loses the sidebar, redirects, the allowlist and the lexicon; it notes that a leaf edits those as usual), `queues.md#merge-safe-paths`, `site-redirects.md`, `drill-generation.md` (`#allowlist` describes the frontmatter and the printer; the `edit-allowlist` task edits frontmatter), and `grammar-docs.md` wherever page frontmatter keys are listed.

## Definition of Done

- In a test repo, two branches that each add a different row at the end of `lexicon-published.csv`, or change the `core` cell of adjacent rows, merge and cherry-pick with no conflict and keep both edits. Tests cover each.
- In a test repo, two branches that each add a different item after the same item of one sidebar unit merge with no conflict, with both items in order. A branch that adds a unit merges beside one that adds an item to another unit. Tests cover each.
- Two branches that change the same lexicon row, or move the same sidebar item, differently leave a conflict on that row or item only, and the driver exits 1. Tests cover each.
- `npm run unit-worktree -- merge` of two unit branches that each add a sidebar row and a lexicon row to the same unit and file merges clean.
- `mergeSafePatterns` returns the sidebar and lexicon paths, and a test covers it.
- `npm ci` sets the drivers in the clone's config, and `backlog doctor` prints a `stop` when one is missing. A test covers the doctor line.
- `hash-redirect.ts` holds no rows, and the hash rows the data loader builds from `movedFrom` equal the 118+ rows the file held before, as a set. The owner checks this once at the migration and records it under the handoff's **Facts**.
- `dist/amplify-redirects.json` and the stub pages under `dist/grammar/` are the same after the change as before (`npm run build`, compared by the owner).
- `move-heading --write` and `peel-headings --write` on a test fixture write `movedFrom` on the target page and touch no other registry. Tests cover each.
- The allowlist tables are gone from `drill-generation.md`, and `npm run allowlist` prints the same rows, cell for cell, as the tables held at the start (checked once by the owner and recorded under **Facts**).
- Every allowlist reader goes through the one loader, and the build still fails on a `generate` page with no checkpoint.
- A built page's JS chunk under `dist/` holds no `checkpoint` or `movedFrom` text (grep for one distinctive allowlist note).
- The docs listed under **Docs** say what changed.
- `npm run verify` passes.

## Open decisions

1. **How the grammar pages' new frontmatter keys (`checkpoint` with block-string notes, `movedFrom` as a list) are read and written outside VitePress.** Today's reader is a flat `key: value` parser, and no YAML library is installed.
   - **A.** Add the `yaml` package (no dependencies of its own) as a devDependency. One module reads every page's frontmatter with it, and the peel tools edit through its document API, which keeps the other keys and comments as they are.
   - **B.** Custom code: extend `parseFrontMatter` into a reader and writer for a fixed YAML subset (block maps, lists of maps, scalars, `|` block strings), with tests.
   - **C.** Each key's value is one line of JSON, which is valid YAML, read with `JSON.parse`. There are no block strings, so long allowlist notes become long single lines.
   - **Recommendation:** (medium) A. A library reads pages the same way VitePress does. A hand-written subset parser can drift from the real one without any test failing, and C gives up readable notes, which the story asks to keep.

   **User decision (2026-12-11):** A. A library reads pages the same way VitePress does. A hand-written subset parser can drift from the real one without any test failing, and C gives up readable notes, which the story asks to keep.
