/**
 * The docs site bundles these `src/` files for the browser (the `${srcDir}/…` aliases in the VitePress
 * config): nothing they reach may import a Node API (`node:*`, or `src/repo-paths.ts`, which reads files).
 * Each entry is bundled with esbuild for the browser, which fails on any Node import, and reaches none of the
 * development-only modules (`peggy`'s in-memory word grammar), nor the MCP adapter with its SDK. Rule:
 * docs/meta/code-layout.md#browser-entries. `verify --changed` runs this test on any `src/` code change.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { build, type Message } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = readFileSync(join(root, "docs/grammar/.vitepress/config.ts"), "utf8");

/** The site's aliases that point into `src/`, as `[alias, absolute path]`. */
const aliases = [...config.matchAll(/'(@[\w-]+)':\s*`\$\{srcDir\}\/([\w./-]+\.ts)`/g)].map(
  ([, alias, file]) => [alias!, join(root, "src", file!)] as const,
);

/** Browser-safe modules that no page loads yet, held to the same rule. */
const NO_ALIAS_YET = [
  ["the world's application", join(root, "src/game/application.ts")],
  ["the knowledge store", join(root, "src/knowledge/pack.ts")],
  ["the knowledge store's index", join(root, "src/knowledge/index-roots.ts")],
  ["the knowledge store's gate", join(root, "src/knowledge/admission.ts")],
  ["the knowledge store's hash", join(root, "src/knowledge/hash.ts")],
  ["the knowledge store's derived results", join(root, "src/knowledge/derived.ts")],
  ["the argument map", join(root, "src/argument/browser.ts")],
  ["the plan reader", join(root, "src/plan/read-gloss.ts")],
] as const;

/** What no entry may reach: the word grammar built by `peggy` in memory, for tools and tests only, and the MCP adapter, for Node only. */
const NOT_IN_BROWSER = ["src/forms/word-grammar.ts", "src/generic-ui/mcp.ts"];

const where = (m: Message) => (m.location ? `${m.location.file}:${m.location.line}` : "?");

describe("browser entries", () => {
  it("finds the parser and reader entries among the site's aliases", () => {
    const names = aliases.map(([alias]) => alias);
    for (const alias of ["@parse-browser", "@interpret-browser", "@highlight-browser"]) assert.ok(names.includes(alias), `${alias} not found in ${names.join(", ")}`);
  });

  for (const [alias, entry] of [...aliases, ...NO_ALIAS_YET]) {
    it(`${alias} (${relative(root, entry)}) bundles for the browser with no Node import`, async () => {
      let errors: Message[] = [];
      let inputs: string[] = [];
      try {
        const out = await build({
          entryPoints: [entry],
          bundle: true,
          write: false,
          platform: "browser",
          format: "esm",
          target: "es2022",
          logLevel: "silent",
          metafile: true,
          alias: Object.fromEntries(aliases),
          // Vite-only imports: data files and asset suffixes resolve in the site build, not here.
          external: ["@data/*", "*?raw", "*?url", "*?worker"],
        });
        inputs = Object.keys(out.metafile.inputs);
      } catch (error) {
        errors = (error as { errors?: Message[] }).errors ?? [error as Message];
      }
      const lines = errors.map((m) => `${where(m)}  ${m.text}`);
      assert.equal(
        errors.length,
        0,
        `${relative(root, entry)} reaches code the browser cannot load. Pass data in through the entry's tables or a generated module, never a load*() helper that reads a file (docs/meta/code-layout.md#browser-entries):\n${lines.join("\n")}`,
      );
      const reached = NOT_IN_BROWSER.filter((file) => inputs.some((input) => input.endsWith(file)));
      assert.deepEqual(reached, [], `${relative(root, entry)} reaches a module that no browser entry may hold (docs/meta/code-layout.md#browser-entries)`);
    });
  }
});
