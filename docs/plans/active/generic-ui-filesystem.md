# The filesystem server, held to reads

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight)
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (the server as a development dependency, run over a temporary folder): C1, open.
- D2 (a manifest of reading functions only, in the permission classes' roots): C1, open.
- D3 (the policy ban, and *forbidden* for a write act): C1, open.
- D4 (end-to-end tests: a named file, a folder's list, a described file): C1, open.
- D5 (`docs/meta/generic-ui.md` names the server and its policy): C1, open.
- D6 (`npm test` passes): C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D6): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2, D3, D4, D5, D6), about 78k by `outline --cluster`: `package.json`, `package-lock.json`, `src/generic-ui/manifest.ts` and its test, `src/generic-ui/host.ts`, `src/generic-ui/query.ts`, `src/generic-ui/mcp.ts`, `src/generic-ui/lines.ts`, `src/generic-ui/filesystem.ts`, `src/generic-ui/filesystem.test.ts`, `src/generic-ui/fixtures/filesystem.txt`, `src/generic-ui/fixtures/filesystem.json`, `src/generic-ui/fixtures/filesystem-policy.txt`, `docs/meta/generic-ui.md`.

## Open files

None.

## Facts

- `@modelcontextprotocol/server-filesystem` 2.5.0, Node 24 or later, no install scripts. It lists no resources, so a lookup by noun finds nothing in it. `--read-only` serves only its reading tools.
- `list_directory` answers with one text, a line per entry: `[FILE] name` or `[DIR] name`, each name relative to the folder. So the binding must say how a text splits into values, and what folder a name is under.
- `npm install` in the repo needs `npm_config_allow_scripts` dropped from its environment, as `scripts/npm-ci.mjs` does.

## Decisions settled

- **Reading is *see*, and listing is *contain*** (autonomous, following `agent-permissions.md#the-act`): the read class's root `ayebe`, and the root of the kind *folder*, `ovona`, whose verb the check's own facts already use for what a folder holds. No new root is needed.
- **Two functions, not every reading tool** (autonomous, code shape): the server's other reading tools read or list in another way, so they would share a root with these two, and an application has one function for a verb; a search by pattern and a file's details have no role to sit in.
- **How a list splits is in the binding file, not in the adapter** (autonomous, code shape): the adapter is one per protocol and knows no application.
