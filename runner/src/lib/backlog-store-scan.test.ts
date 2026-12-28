// Who may reach the backlog's database. SQLite is imported by the store module alone, and the store module only by
// the modules beside it named `backlog-store-…`, its own test, the migration and the git scenes. Everything else under
// runner/src/ reaches the store through one of those modules.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { describe, it } from "node:test";
import { checkoutRoot } from "./checkout-root.ts";

const ROOT = checkoutRoot();
// Put together from two parts, so no line of this file reads as an import of it.
const SQLITE = ["node", "sqlite"].join(":");
const STORE = "runner/src/lib/backlog-store.ts";
/** The store module's own test and the migration's two files: with the files named `backlog-store-…`, all that may import it. */
const OWN_TEST = "runner/src/lib/backlog-store.test.ts";
const MIGRATION: readonly string[] = ["runner/src/lib/backlog-migrate.ts", "runner/src/lib/backlog-migrate.test.ts"];
const WHO_MAY = "only runner/src/lib/backlog-store-*, the store's own test, the migration and the git scenes may";
/** The git scenes, which build the repos tests replay: like a test's own setup, a scene may make a store or write its version. */
const SCENES_DIR = "runner/src/lib/git-scenes/";

type SourceFile = { path: string; text: string };

/** Every module a source file names: in an import or a re-export, in `import()` and `require()`, typed or not. */
function specifiers(text: string): string[] {
  const out: string[] = [];
  for (const match of text.matchAll(/^\s*(?:import|export)\s+[^;]*?\s*from\s*["']([^"']+)["']/gm)) out.push(match[1]!);
  for (const match of text.matchAll(/^\s*import\s*["']([^"']+)["']/gm)) out.push(match[1]!);
  for (const match of text.matchAll(/\b(?:import|require|getBuiltinModule)\s*\(\s*["'`]([^"'`]+)["'`]/g)) out.push(match[1]!);
  return out;
}

/** A relative specifier as a path from the repo's root, with no code extension; any other specifier as it is. */
function target(from: string, specifier: string): string {
  if (!specifier.startsWith(".")) return specifier;
  return posix.normalize(posix.join(posix.dirname(from), specifier)).replace(/\.(?:ts|js|mjs)$/, "");
}

function mayImportStore(path: string): boolean {
  const beside = posix.dirname(path) === posix.dirname(STORE) && posix.basename(path).startsWith("backlog-store-");
  return beside || path === OWN_TEST || MIGRATION.includes(path) || path.startsWith(SCENES_DIR);
}

/**
 * The one other module that may import SQLite: the run-queue hook, which runs under plain `node` on every Bash call and
 * reads one story's `sessionBuild` part read-only to let its claiming session's `run-story --session` through. The
 * store's own test may too, for a second connection that holds the file's lock while the store reads.
 */
const HOOK_READER = "runner/src/hooks/deny-run-queue.mjs";

/** One line per file that imports SQLite and may not, or imports the store module and may not. */
function findings(files: readonly SourceFile[]): string[] {
  const out: string[] = [];
  for (const { path, text } of files) {
    const targets = new Set(specifiers(text).map((specifier) => target(path, specifier)));
    if (targets.has(SQLITE) && path !== STORE && path !== HOOK_READER && path !== OWN_TEST) out.push(`${path} imports ${SQLITE}: only ${STORE} may`);
    // The hook's test builds a real store file for the hook to read.
    if (targets.has(STORE.replace(/\.ts$/, "")) && path !== STORE && !mayImportStore(path) && path !== HOOK_READER.replace(/\.mjs$/, ".test.ts")) {
      out.push(`${path} imports ${STORE}: ${WHO_MAY}`);
    }
  }
  return out;
}

/** The `.ts` and `.mjs` files under `dir`, a path from the repo's root, with their text; `node_modules` is passed over. */
function sources(dir: string): SourceFile[] {
  const out: SourceFile[] = [];
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules") out.push(...sources(path));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".mjs")) {
      out.push({ path, text: readFileSync(join(ROOT, path), "utf8") });
    }
  }
  return out;
}

describe("the store's importers", () => {
  it("are the modules named backlog-store-…, its own test, the migration and the git scenes, and SQLite's is the store module alone", () => {
    const files = sources("runner/src");
    const store = files.find((file) => file.path === STORE)!;
    // The module that holds the database does import SQLite, so a pass below is not the parser missing it.
    assert.ok(specifiers(store.text).includes(SQLITE), `${STORE} imports ${SQLITE}`);
    assert.ok(files.some((file) => specifiers(file.text).some((specifier) => `${target(file.path, specifier)}.ts` === STORE)), `some file imports ${STORE}`);
    assert.deepEqual(findings(files), []);
  });

  it("finds an import of SQLite and an import of the store module in files that may have neither", () => {
    const made: SourceFile[] = [
      { path: STORE, text: `import { DatabaseSync } from "${SQLITE}";\n` },
      { path: "runner/src/lib/backlog-store.test.ts", text: `import { memoryStore } from "./backlog-store.ts";\n` },
      { path: "runner/src/lib/backlog-store-contract.ts", text: `import {\n  createStore,\n  type Store,\n} from "./backlog-store.ts";\n` },
      { path: "runner/src/lib/backlog-migrate.ts", text: `import { createStore } from "./backlog-store.ts";\n` },
      { path: "runner/src/lib/backlog-migrate.test.ts", text: `const store = await import("./backlog-store.ts");\n` },
      // Not imports: a mention in a comment, a string, and a file whose name only starts the same.
      { path: "runner/src/lib/plain.ts", text: `// the store imports ${SQLITE}\nconst name = "${SQLITE}";\nimport version from "./backlog-store-version.json";\n` },
      { path: "runner/src/lib/direct.ts", text: `import { DatabaseSync } from "${SQLITE}";\n` },
      { path: "runner/src/lib/required.mjs", text: `const { DatabaseSync } = require("${SQLITE}");\n` },
      { path: "runner/src/hooks/lazy.mjs", text: `const sqlite = await import('${SQLITE}');\n` },
      { path: "runner/src/lib/backlog-store-clone.ts", text: `import { openStore } from "./backlog-store.ts";\n` },
      { path: "runner/src/lib/backlog-store-clone.test.ts", text: `import { createStore } from "./backlog-store.ts";\n` },
      { path: "runner/src/lib/git-scenes/run-queue-park.ts", text: `import { STORE_VERSION } from "../backlog-store.ts";\n` },
      // Not the store's: the name only starts the same, the folder is another, or the module reaches the store directly.
      { path: "runner/src/lib/backlog-storefront.ts", text: `import { openStore } from "./backlog-store.ts";\n` },
      { path: "runner/src/backlog-store-tool.ts", text: `const { openStore } = require("./lib/backlog-store");\n` },
      { path: "runner/src/runner-ui/backlog-store-api.ts", text: `import type { Store } from "../lib/backlog-store.ts";\n` },
      { path: "runner/src/backlog.ts", text: `import { openStore } from "./lib/backlog-store.ts";\n` },
      { path: "runner/src/lib/backlog.ts", text: `import { type Store } from "./backlog-store.ts";\n` },
      { path: "runner/src/lib/backlog-snapshot.ts", text: `export { type StoreDump } from "./backlog-store.js";\n` },
      { path: "runner/src/lib/backlog-migrate-report.ts", text: `import { storeVersion } from "./backlog-store.ts";\n` },
    ];
    assert.deepEqual(findings(made), [
      `runner/src/lib/direct.ts imports ${SQLITE}: only ${STORE} may`,
      `runner/src/lib/required.mjs imports ${SQLITE}: only ${STORE} may`,
      `runner/src/hooks/lazy.mjs imports ${SQLITE}: only ${STORE} may`,
      `runner/src/lib/backlog-storefront.ts imports ${STORE}: ${WHO_MAY}`,
      `runner/src/backlog-store-tool.ts imports ${STORE}: ${WHO_MAY}`,
      `runner/src/runner-ui/backlog-store-api.ts imports ${STORE}: ${WHO_MAY}`,
      `runner/src/backlog.ts imports ${STORE}: ${WHO_MAY}`,
      `runner/src/lib/backlog.ts imports ${STORE}: ${WHO_MAY}`,
      `runner/src/lib/backlog-snapshot.ts imports ${STORE}: ${WHO_MAY}`,
      `runner/src/lib/backlog-migrate-report.ts imports ${STORE}: ${WHO_MAY}`,
    ]);
  });
});
