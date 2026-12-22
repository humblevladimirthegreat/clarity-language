# Handoff: generic-ui-mcp

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (the SDK is a dependency, only the adapter imports it, no browser entry or agent bundle reaches it): C1, open
- D2 (every call has a timeout, and a timed-out call is `refused`, naming the tool): C1, open
- D3 (a stub server over the game engine with the ten pilot verbs and a binding file; a second stub application that shares a root): C2, open
- D4 (end-to-end tests over the stub servers, eight cases): C2, open
- D5 (`docs/meta/generic-ui.md` states the adapter and the stub servers): C3, open
- D6 (`npm test` passes): C3, open

Clusters, in order:

- C1 (D1, D2): landable. The adapter and its tests, with the dependency.
- C2 (D3, D4): landable. The stub servers, the wizard's binding file and the end-to-end tests.
- C3 (D5, D6): landable. The page, then the full verify.

Forecast: one phase, about 32k tokens of files read for all three clusters.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1 (D1, D2): `package.json`, `package-lock.json`, `src/generic-ui/mcp.ts` (new), `src/generic-ui/mcp.test.ts` (new), `src/generic-ui/adapter.ts`, `src/generic-ui/values.ts`, `src/generic-ui/host.ts` (`callTool`), `src/browser-entries.test.ts`, `scripts/lib/agent-bundle.test.ts`
- C2 (D3, D4): `src/generic-ui/stub-server.ts` (new), `src/generic-ui/stub-wizard.ts` (new), `src/generic-ui/fixtures/wizard.json` (new), `src/generic-ui/test-apps.ts`, `src/generic-ui/mcp-apps.test.ts` (new)
- C3 (D5, D6): `docs/meta/generic-ui.md`, `AGENTS.md` if its row needs the adapter named

## Open files

None.

## Facts

- The worktree's `node_modules` is a link to the main checkout's: remove the link and install in the worktree, never through the link.
- The pilot (`src/interpret/fixtures/actions-wizard.txt`) reads into ten records with no gaps, and each has a gives line, so all ten are actions and none is a query. The queries of the tests come from the second application.
- The files stub (`src/generic-ui/fixtures/files.txt`) has *burn*, a root it shares with the wizard, and the query *give*.

## Decisions settled

- **The stub servers write the protocol by hand** (autonomous, code shape): D1 lets only the adapter import the SDK, so the stubs answer its JSON-RPC messages themselves, and the SDK's client checks each answer against its schemas.
- **What an MCP application knows by name or noun comes from its resources** (autonomous, code shape): `find` calls no tool, and a server's resource list is what the protocol has for saying what exists. A resource gives its noun, traits or name word in `_meta`; a server that gives none has nothing looked up by noun.
- **A tool's text goes on the call's effect** (autonomous, code shape): the epic has the adapter turn a result into effects, and without its text *see* would tell the person nothing.
