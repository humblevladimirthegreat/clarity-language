PARKED
- Incidents: none
- Checks: verify --wait: BASELINE saved 2026-12-11T01:51:12.567Z, 183 error key(s), head 9cb62d85e97b (no edits besides the handoff)
- Inefficient: a first key-uniqueness probe guessed the `src/csv.ts` API and had to be rerun.

Preflight mapped the story into five clusters (lexicon driver and plumbing; page frontmatter and the allowlist; `movedFrom` and the site build; sidebar JSON, sidebar driver and the peel tools; docs) and committed the handoff (784b7bdc3). Clusters C2 to C4 store nested YAML in grammar page frontmatter, and the repo has no YAML parser, so choosing between a library and custom code is a blocking Maintainability decision. The phase parked before any edit.

## Open decisions

1. **How the grammar pages' new frontmatter keys (`checkpoint` with block-string notes, `movedFrom` as a list) are read and written outside VitePress.** Today's reader is a flat `key: value` parser, and no YAML library is installed.
   - **A.** Add the `yaml` package (no dependencies of its own) as a devDependency. One module reads every page's frontmatter with it, and the peel tools edit through its document API, which keeps the other keys and comments as they are.
   - **B.** Custom code: extend `parseFrontMatter` into a reader and writer for a fixed YAML subset (block maps, lists of maps, scalars, `|` block strings), with tests.
   - **C.** Each key's value is one line of JSON, which is valid YAML, read with `JSON.parse`. There are no block strings, so long allowlist notes become long single lines.
   - **Recommendation:** (medium) A. A library reads pages the same way VitePress does. A hand-written subset parser can drift from the real one without any test failing, and C gives up readable notes, which the story asks to keep.
