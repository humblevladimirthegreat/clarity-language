/**
 * Under `scripts/`, only `plan-paths.ts` names an epic folder, old or new (`backlog-store.md#moving-the-files`): every
 * other reader asks `findEpic`, `epicFiles` or `epicPath`, and an epic's state comes from its **Status:** keyword
 * (`epic-status.ts`), never its folder. Exempt are tests and fixtures, which build the old layout on purpose; the
 * readers of older layouts; and the upgrade step that moves the files. The doctor, which stops on a run branch that
 * still has an epic in an old folder, asks `oldEpicFolders` and `movedEpicPath`.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, it } from "node:test";

const SCRIPTS = join(import.meta.dirname, "..");
const CODE = /\.(?:ts|mts|mjs|js|cjs)$/;
/** Files allowed to name an epic folder, from `scripts/`. */
const EXEMPT = new Set(["lib/plan-paths.ts", "lib/backlog-legacy.ts", "lib/backlog-legacy-fixture.ts", "lib/backlog-migrate.ts", "lib/backlog-epic-move.ts"]);
/** A test or a fixture, by file name. */
const TEST_OR_FIXTURE = /\.test\.[a-z]+$|fixture|^lib\/git-scenes\//;
/** An epic folder by path, or a `plan-paths.ts` constant that names one. */
const NAMES_EPIC_FOLDER = /backlog\/epics\b|epics\/(?:ready|refining)\b|\b(?:EPICS_DIR|EPICS_READY_DIR|EPICS_REFINING_DIR|OLD_EPIC_DIRS)\b/;

function codeFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "node_modules") return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return codeFiles(path);
    return CODE.test(entry.name) ? [path] : [];
  });
}

describe("epic folders", () => {
  it("are named under scripts/ only by plan-paths.ts and the exempt files", () => {
    const naming = codeFiles(SCRIPTS).flatMap((file) => {
      const rel = relative(SCRIPTS, file).replace(/\\/g, "/");
      if (EXEMPT.has(rel) || TEST_OR_FIXTURE.test(rel)) return [];
      return readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, i) => (NAMES_EPIC_FOLDER.test(line) ? [`scripts/${rel}:${i + 1}: ${line.trim()}`] : []));
    });
    assert.deepEqual(naming, []);
  });
});
