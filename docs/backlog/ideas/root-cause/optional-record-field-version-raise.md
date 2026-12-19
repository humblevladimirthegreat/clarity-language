# An optional record field without a store version raise

**Status:** IDEA (2026-12-19). Written by phase 2 of story `runner-idle-and-pause.md` under [same fix again](../../../meta/procedures/conducting.md#same-fix-again).

**Related:** [`scripts/lib/backlog-store.ts`](../../../../scripts/lib/backlog-store.ts) (`UPGRADE_STEPS`), [`scripts/lib/backlog-store-version.json`](../../../../scripts/lib/backlog-store-version.json), [`scripts/lib/backlog-schemas.ts`](../../../../scripts/lib/backlog-schemas.ts), `scripts/lib/git-answers/`, [versions](../../../meta/procedures/backlog.md#story-state-files).

## Problem

Each new optional field on a story's record or a `spent` entry raises the store version and adds an upgrade step that changes nothing, only so that code at the old version refuses the new field rather than reading it wrongly. Each raise also changes the recording of every git scene that seeds a store, about 25 modules, so the change carries a `record-git` run and a large tool-written diff. Fixes of this shape:

- `790c03c85` (version 11): `sizeHistory`, `sizes` on a record;
- `1e684a8c4` (version 12): `mergeFigures`, `changes` and `mergeWaitMs`, with 30 files of recordings;
- `a5d7da1d0` (version 13): `lastMark`, `last` on a record;
- `eb16581aa` (version 15): `stepCellsField`, `cells` on a `spent` entry;
- `ba640ecb5` (version 16, `runner-idle-and-pause` C7): `interruptedMark`, `interrupted` on a `spent` entry, with 25 modules recorded again, and recorded again after the rebase that met `eb16581aa`'s raise to the same version.
- *runner-pause-now C1: a pause may hold now and a running life gateOwed (store version 17)…* (version 17): `pauseNowAndGateOwed`, `now` on a pause and `gateOwed` on a running life, with 26 modules recorded again and the version pinned in `scripts/lib/backlog-store-startup.test.ts` raised by hand.

Each raise also makes a live runner reload at the merge.

## Sketch

Two parts, either of which helps alone:

- **Recordings that do not hold the version.** The scenes seed their stores at `STORE_VERSION`, and the snapshot's commit hash then changes with it. Seeding them at a fixed version, or recording the snapshot with the version left out, would leave a raise with no recordings to make.
- **An additive change that needs no raise.** The store could keep a second number for additive changes: code at the same major version reads a record with a field it does not know, keeps it on a write, and refuses only a major raise. A no-op step would then be needed only for a change that older code would misread.
