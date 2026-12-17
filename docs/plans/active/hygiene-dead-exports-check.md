# hygiene-dead-exports-check handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 preflight.

## Work map

- D1 (`npm test -- scripts/hygiene.test.ts` passes, with the new cases): C1.
- D2 (`npm run -s hygiene -- --check dead-exports` runs on the repo; each finding listed here, marked dead or wrong): C1.
- D3 (`npm run -s hygiene -- --help` lists `dead-exports`): C1.
- D4 (`npm run lint:meta-docs` passes): C2.
- D5 (`npm run verify -- --changed` passes): C2, last.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the check** (D1, D2, D3): `scripts/lib/deps.ts` (Importers group, 639-840: an export-line reader and a name-level import index beside `directImporterIndex`, reusing `importsOf`, `resolveSpecifier`, `projectSourceFiles`, `readSiteAliases`; own-file uses from `analyze`), `scripts/lib/deps.test.ts`, `scripts/hygiene.ts` (`CHECKS` entry after `soft-target`), `scripts/hygiene.test.ts` (fixture tree). Then the measured findings go into this handoff.
2. **C2, the docs** (D4, D5): `docs/meta/hygiene-checks.md` (*The checks* table), `docs/backlog/epics/hygiene.md` (`## Charter` bullet, *The stories* step 1 and step 3 rank).

## Open files

None yet.

## Facts

- Phase 1 takes both clusters; the story is size 1.

## Decisions settled

1. **Where the code lives.** The name-level import index and export lines go in `scripts/lib/deps.ts` beside the importer code `npm run deps -- --importers` uses, so there is one parser; the check function lives in `scripts/hygiene.ts`. Class: autonomous (code layout inside the story's named files).
2. **A re-export.** A re-export (`export { x } from`, `export *`) counts as a use of the name it names only while something uses the re-exported name, followed through chains; a namespace import or dynamic `import()` uses every export. Class: autonomous (the story's *What counts as a use* spells it out).
