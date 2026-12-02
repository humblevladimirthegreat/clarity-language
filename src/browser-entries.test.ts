/**
 * The docs site bundles these `src/` files for the browser (the `${srcDir}/…` aliases in the VitePress
 * config): nothing they reach may import a Node API (`node:*`, or `src/repo-paths.ts`, which reads files).
 * Each entry is bundled with esbuild for the browser, which fails on any Node import. Rule:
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

const where = (m: Message) => (m.location ? `${m.location.file}:${m.location.line}` : "?");

describe("browser entries", () => {
  it("finds the parser and reader entries among the site's aliases", () => {
    const names = aliases.map(([alias]) => alias);
    for (const alias of ["@parse-browser", "@interpret-browser"]) assert.ok(names.includes(alias), `${alias} not found in ${names.join(", ")}`);
  });

  for (const [alias, entry] of aliases) {
    it(`${alias} (${relative(root, entry)}) bundles for the browser with no Node import`, async () => {
      let errors: Message[] = [];
      try {
        await build({
          entryPoints: [entry],
          bundle: true,
          write: false,
          platform: "browser",
          format: "esm",
          target: "es2022",
          logLevel: "silent",
          alias: Object.fromEntries(aliases),
          // Vite-only imports: data files and asset suffixes resolve in the site build, not here.
          external: ["@data/*", "*?raw", "*?url", "*?worker"],
        });
      } catch (error) {
        errors = (error as { errors?: Message[] }).errors ?? [error as Message];
      }
      const lines = errors.map((m) => `${where(m)}  ${m.text}`);
      assert.equal(
        errors.length,
        0,
        `${relative(root, entry)} reaches code the browser cannot load. Pass data in through the entry's tables or a generated module, never a load*() helper that reads a file (docs/meta/code-layout.md#browser-entries):\n${lines.join("\n")}`,
      );
    });
  }
});
