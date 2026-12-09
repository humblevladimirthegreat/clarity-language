// Who may reach the backlog's database. SQLite is imported by the store module alone, and the store module only by
// its own test code and the migration, so nothing else under scripts/ reads or writes the store yet.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { describe, it } from "node:test";

const ROOT = join(import.meta.dirname, "..", "..");
// Put together from two parts, so no line of this file reads as an import of it.
const SQLITE = ["node", "sqlite"].join(":");
const STORE = "scripts/lib/backlog-store.ts";
/** The files that may import the store module, besides those beside it named `backlog-store-…`. */
const STORE_USERS: readonly string[] = ["scripts/lib/backlog-store.test.ts", "scripts/lib/backlog-migrate.ts", "scripts/lib/backlog-migrate.test.ts"];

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
  return STORE_USERS.includes(path) || (posix.dirname(path) === posix.dirname(STORE) && posix.basename(path).startsWith("backlog-store-"));
}

/** One line per file that imports SQLite and is not the store module, or imports the store module and may not. */
function findings(files: readonly SourceFile[]): string[] {
  const out: string[] = [];
  for (const { path, text } of files) {
    const targets = new Set(specifiers(text).map((specifier) => target(path, specifier)));
    if (targets.has(SQLITE) && path !== STORE) out.push(`${path} imports ${SQLITE}: only ${STORE} may`);
    if (targets.has(STORE.replace(/\.ts$/, "")) && path !== STORE && !mayImportStore(path)) {
      out.push(`${path} imports ${STORE}: only the store's own tests and the migration may`);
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
  it("are the store's tests and the migration, and SQLite's is the store module alone", () => {
    const files = sources("scripts");
    const store = files.find((file) => file.path === STORE);
    assert.ok(store, `${STORE} is among the ${files.length} files read`);
    // The module that holds the database does import SQLite, so a pass below is not the parser missing it.
    assert.ok(specifiers(store.text).includes(SQLITE), `${STORE} imports ${SQLITE}`);
    assert.ok(files.some((file) => specifiers(file.text).some((specifier) => `${target(file.path, specifier)}.ts` === STORE)), `some file imports ${STORE}`);
    assert.deepEqual(findings(files), []);
  });

  it("finds an import of SQLite and an import of the store module in files that may have neither", () => {
    const made: SourceFile[] = [
      { path: STORE, text: `import { DatabaseSync } from "${SQLITE}";\n` },
      { path: "scripts/lib/backlog-store.test.ts", text: `import { memoryStore } from "./backlog-store.ts";\n` },
      { path: "scripts/lib/backlog-store-contract.ts", text: `import {\n  createStore,\n  type Store,\n} from "./backlog-store.ts";\n` },
      { path: "scripts/lib/backlog-migrate.ts", text: `import { createStore } from "./backlog-store.ts";\n` },
      { path: "scripts/lib/backlog-migrate.test.ts", text: `const store = await import("./backlog-store.ts");\n` },
      // Not imports: a mention in a comment, a string, and a file whose name only starts the same.
      { path: "scripts/lib/plain.ts", text: `// the store imports ${SQLITE}\nconst name = "${SQLITE}";\nimport version from "./backlog-store-version.json";\n` },
      { path: "scripts/lib/direct.ts", text: `import { DatabaseSync } from "${SQLITE}";\n` },
      { path: "scripts/lib/required.mjs", text: `const { DatabaseSync } = require("${SQLITE}");\n` },
      { path: "scripts/hooks/lazy.mjs", text: `const sqlite = await import('${SQLITE}');\n` },
      { path: "scripts/backlog.ts", text: `import { openStore } from "./lib/backlog-store.ts";\n` },
      { path: "scripts/runner-ui/api.ts", text: `import type { Store } from "../lib/backlog-store.ts";\n` },
      { path: "scripts/lib/backlog-snapshot.ts", text: `export { type StoreDump } from "./backlog-store.js";\n` },
      { path: "scripts/backlog-store-tool.ts", text: `const { openStore } = require("./lib/backlog-store");\n` },
    ];
    assert.deepEqual(findings(made), [
      `scripts/lib/direct.ts imports ${SQLITE}: only ${STORE} may`,
      `scripts/lib/required.mjs imports ${SQLITE}: only ${STORE} may`,
      `scripts/hooks/lazy.mjs imports ${SQLITE}: only ${STORE} may`,
      `scripts/backlog.ts imports ${STORE}: only the store's own tests and the migration may`,
      `scripts/runner-ui/api.ts imports ${STORE}: only the store's own tests and the migration may`,
      `scripts/lib/backlog-snapshot.ts imports ${STORE}: only the store's own tests and the migration may`,
      `scripts/backlog-store-tool.ts imports ${STORE}: only the store's own tests and the migration may`,
    ]);
  });
});
