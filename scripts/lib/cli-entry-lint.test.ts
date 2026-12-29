import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { lintCliEntries } from "./cli-entry-lint.ts";

/** Lints `scripts`, each run as `tsx <file>`, over the given sources. */
function lint(files: Record<string, string>, scripts: Record<string, string> = {}) {
  const all = { ...Object.fromEntries(Object.keys(files).map((file) => [file.replace(/^scripts\/|\.\w+$/g, ""), `tsx ${file}`])), ...scripts };
  return lintCliEntries(all, (path) => files[path]).map(({ script, line, message }) => `${script}:${line} ${message}`);
}

const SPEC = `defineCli({ summary: "s", flags: { all: { type: "boolean", help: "h" } } })`;

describe("lintCliEntries", () => {
  it("passes a parse reached through local functions after pure builders, and work after it", () => {
    const source = [
      `const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");`,
      `const NAMES = new Set(["a", "b"]);`,
      `const cli = ${SPEC};`,
      `function readArgs(argv) { return cli.parse(argv); }`,
      `async function main() { const { flags } = readArgs(process.argv.slice(2)); for (const n of NAMES) await work(n, flags); }`,
      `if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();`,
    ].join("\n");
    assert.deepEqual(lint({ "scripts/ok.ts": source }), []);
  });

  it("fails on a call, an await or a loop before the parse, each at its line", () => {
    const source = [`const ROWS = readFileSync("data/x.csv", "utf8");`, `await READY;`, `for (const r of ROWS) count += r.length;`, `${SPEC}.parse(process.argv.slice(2));`].join("\n");
    assert.deepEqual(lint({ "scripts/busy.ts": source }), [
      `busy:1 does work before its defineCli parse: readFileSync("data/x.csv", "utf8")`,
      `busy:2 does work before its defineCli parse: await READY`,
      `busy:3 does work before its defineCli parse: for (const r of ROWS) count += r.length;`,
    ]);
  });

  it("fails on a defineCli whose parse no top-level statement reaches", () => {
    assert.deepEqual(lint({ "scripts/lib-only.ts": `export const cli = ${SPEC};\nexport function run(argv) { return cli.parse(argv); }` }), [
      "lib-only:1 reaches no parse of its defineCli from its top level",
    ]);
  });

  it("fails on a script with no defineCli unless it is a listed non-CLI", () => {
    assert.deepEqual(lint({ "scripts/raw.ts": `const [file] = process.argv.slice(2);` }, { dev: "vitepress dev docs/grammar" }), [
      "raw:1 reads its arguments without defineCli, and is not a listed non-CLI",
    ]);
  });

  it("leaves a command of the runner's package to its repository", () => {
    assert.deepEqual(lintCliEntries({ setup: ".runner/node_modules/.bin/story-runner setup" }, () => undefined), []);
  });

  it("reads a bundled CLI's cli-args.ts whole, and neither its wrapper nor its cli.ts", () => {
    const files = {
      "scripts/tool.mjs": `await runBundled("tool");`,
      "src/tool/cli.ts": `const rows = loadRows();`,
      "src/tool/cli-args.ts": `export const cli = ${SPEC};\nexport const DEFAULTS = loadDefaults();`,
    };
    assert.deepEqual(lintCliEntries({ tool: "node scripts/tool.mjs" }, (path) => files[path as keyof typeof files]), [
      { script: "tool", file: "src/tool/cli-args.ts", line: 2, message: "does work in the spec that answers --help: loadDefaults()" },
    ]);
  });

  it("follows an entry's named import of a spec module, reading the module whole and the entry to its parse", () => {
    const files = {
      "scripts/split.ts": `import { cli as spec } from "./lib/split-cli.ts";\nfunction main() { spec.parse(process.argv.slice(2)); }\nmain();`,
      "scripts/lib/split-cli.ts": `export const cli = ${SPEC};\nexport const ROWS = loadRows();`,
      "scripts/stuck.ts": `import { cli } from "./lib/split-cli.ts";\nexport function run(argv) { return cli.parse(argv); }`,
    };
    const findings = lintCliEntries({ split: "tsx scripts/split.ts", stuck: "tsx scripts/stuck.ts" }, (path) => files[path as keyof typeof files]);
    assert.deepEqual(findings.map(({ script, file, line, message }) => `${script} ${file}:${line} ${message}`), [
      "split scripts/lib/split-cli.ts:2 does work in the spec that answers --help: loadRows()",
      "stuck scripts/lib/split-cli.ts:2 does work in the spec that answers --help: loadRows()",
      "stuck scripts/stuck.ts:1 reaches no parse of its imported defineCli from its top level",
    ]);
  });
});
