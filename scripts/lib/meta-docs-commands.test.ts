/** Tests of the `commands` and `flags` rules of the meta-docs lint, on string fixtures. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  COMMANDS_ALLOW,
  TOOL_FLAGS,
  commandFindings,
  commandSources,
  flagFindings,
  flagRefs,
  hasFlag,
  loadCommandInputs,
  npmRunRefs,
} from "./meta-docs-commands.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";

const SCRIPTS = {
  build: "tsx scripts/build.ts",
  "lint:anchors": "tsx scripts/lint-anchors.ts",
  verify: "tsx scripts/verify.ts --quiet",
  parse: "node scripts/parse.mjs",
  find: "node scripts/find.mjs",
};

const FILES: Record<string, string> = {
  "scripts/build.ts": `if (args.includes("--fast")) fast();`,
  "scripts/lint-anchors.ts": `const github = args.includes("--github");`,
  "scripts/verify.ts": `import { parseArgs } from "./lib/verify-args.ts";\nimport { run } from "../src/run/index.js";`,
  "scripts/lib/verify-args.ts": `import "./deep.ts";\nexport const FLAGS = ["--changed", "--check-lexicon"];`,
  "scripts/lib/deep.ts": `export const DEEP = "--two-levels";`,
  "src/run/index.ts": `export const run = (a: string[]) => a.includes("--from-src");`,
  "scripts/parse.mjs": `import { runBundled } from "./lib/run-bundled.mjs";\nawait runBundled("parse");`,
  "scripts/lib/run-bundled.mjs": `export async function runBundled(name, extraEntries = []) {}`,
  "src/parse/cli.ts": `import { usage } from "./usage.js";\nif (arg === "--llm-prompt") prompt();`,
  "src/parse/usage.ts": `export const usage = "parse [--at N]";`,
  "scripts/find.mjs": `await runBundled("find", ["worker.ts"]);`,
  "src/find/cli.ts": `const count = argv.includes("--count");`,
  "src/find/worker.ts": `const batch = "--batch";`,
};
const read = (path: string): string | undefined => FILES[path];

const page = (text: string, file = "docs/meta/x.md") => [{ file, text }];
const spans = (findings: { line: number; span: string }[]) => findings.map((f) => [f.line, f.span]);

describe("commands", () => {
  it("reports an unknown script in prose, in a code span and on a fenced line", () => {
    const md = ["run npm run gone here", "then `npm run -s gone2 -- --x`", "```", "npm run gone3", "```"].join("\n");
    const found = commandFindings(page(md), SCRIPTS, []);
    assert.deepEqual(spans(found), [
      [1, "npm run gone"],
      [2, "npm run gone2"],
      [4, "npm run gone3"],
    ]);
    assert.equal(found[0]!.rule, "commands");
    assert.equal(found[0]!.file, "docs/meta/x.md");
    assert.match(found[0]!.note!, /no script "gone"/);
  });

  it("passes a script of package.json", () => {
    assert.deepEqual(commandFindings(page("`npm run build` and `npm run lint:anchors`"), SCRIPTS, []), []);
  });

  it("reads past -s and --silent", () => {
    assert.deepEqual(commandFindings(page("`npm run -s build`, `npm run --silent verify`"), SCRIPTS, []), []);
    assert.deepEqual(spans(commandFindings(page("`npm run -s gone`"), SCRIPTS, [])), [[1, "npm run gone"]]);
  });

  it("strips the punctuation after a name", () => {
    const md = ["npm run lint:anchors: the anchors", "see `npm run build`. Or **`npm run verify`**; (`npm run build`)"];
    assert.deepEqual(commandFindings(page(md.join("\n")), SCRIPTS, []), []);
    assert.deepEqual(
      npmRunRefs("    x.ts   # npm run lint:anchors: what it prints").map((r) => r.name),
      ["lint:anchors"],
    );
  });

  it("skips a placeholder name", () => {
    const md = "`npm run <tool>`, `npm run NAME`, `npm run lint:*`, `npm run …`";
    assert.deepEqual(commandFindings(page(md), SCRIPTS, []), []);
    assert.deepEqual(
      npmRunRefs(md).map((r) => r.placeholder),
      [true, true, true, true],
    );
  });

  it("skips `npm run` with no name after it, and `npm test`", () => {
    assert.deepEqual(commandFindings(page("the `npm run` scripts; `npm test -- gone`"), SCRIPTS, []), []);
  });

  it("drops a finding an allow entry names, on its file only when the entry has one", () => {
    const pages = [...page("`npm run gone`", "docs/meta/a.md"), ...page("`npm run gone`", "docs/meta/b.md")];
    assert.deepEqual(commandFindings(pages, SCRIPTS, [{ span: "npm run gone", why: "test" }]), []);
    const one = commandFindings(pages, SCRIPTS, [{ span: "npm run gone", why: "test", file: "docs/meta/a.md" }]);
    assert.deepEqual(
      one.map((f) => f.file),
      ["docs/meta/b.md"],
    );
  });
});

describe("flags", () => {
  const flags = (md: string) => spans(flagFindings(page(md), SCRIPTS, read, []));

  it("reports a flag that is in none of the script's sources", () => {
    const found = flagFindings(page("`npm run build -- --gone`"), SCRIPTS, read, []);
    assert.deepEqual(spans(found), [[1, "--gone"]]);
    assert.equal(found[0]!.rule, "flags");
    assert.equal(found[0]!.note, "not in the sources of `npm run build`");
  });

  it("reports a dead flag after a direct command, with or without npx", () => {
    assert.deepEqual(flags("`node scripts/parse.mjs --gone 'x'`"), [[1, "--gone"]]);
    assert.deepEqual(flags("`npx tsx scripts/build.ts --gone`"), [[1, "--gone"]]);
    assert.deepEqual(flags("`npx --no-install tsx scripts/build.ts --gone --fast`"), [[1, "--gone"]]);
  });

  it("reads a line of a fenced block as a code span", () => {
    assert.deepEqual(flags(["```bash", "npm run build -- --fast", "npm run -s build -- --gone", "```"].join("\n")), [
      [3, "--gone"],
    ]);
  });

  it("leaves a flag outside code alone", () => {
    assert.deepEqual(flags("run npm run build with --gone, or `npm run build` with `--gone`"), []);
  });

  it("finds a flag in the package.json value, a file it names, and a file that one imports", () => {
    assert.deepEqual(flags("`npm run verify -- --quiet --changed --from-src`"), []);
    assert.deepEqual(flags("`npm run lint:anchors -- --github`"), []);
  });

  it("follows relative imports one level only", () => {
    assert.deepEqual(flags("`npm run verify -- --two-levels`"), [[1, "--two-levels"]]);
  });

  it("follows runBundled to its entry, its extra entries, and what they import", () => {
    assert.deepEqual(flags("`node scripts/parse.mjs --llm-prompt --at 3 'x'`, `npm run parse -- --at 3`"), []);
    assert.deepEqual(flags("`node scripts/find.mjs --count --batch f`, `npm run -s find -- --batch f`"), []);
    assert.deepEqual(
      commandSources("file", "scripts/find.mjs", SCRIPTS, read),
      ["scripts/find.mjs", "src/find/cli.ts", "src/find/worker.ts"].map((f) => FILES[f]),
    );
  });

  it("matches a whole flag, so --check is not found in --check-lexicon", () => {
    assert.deepEqual(flags("`npm run verify -- --check`"), [[1, "--check"]]);
    assert.deepEqual(flags("`npm run verify -- --check-lexicon`"), []);
    assert.equal(hasFlag(`"--check-lexicon"`, "--check"), false);
    assert.equal(hasFlag(`x--check`, "--check"), false);
    assert.equal(hasFlag(`"--check=<n>"`, "--check"), true);
  });

  it("finds a flag as a key of a defineCli spec, and only there", () => {
    const spec = `const cli = defineCli({ summary: "x", flags: { since: { type: "string" }, "tsv-only": { type: "boolean" } } });`;
    assert.equal(hasFlag(spec, "--since"), true);
    assert.equal(hasFlag(spec, "--tsv-only"), true);
    assert.equal(hasFlag(spec, "--only"), false);
    assert.equal(hasFlag(spec.replace("defineCli(", "other("), "--since"), false);
  });

  it("reads a flag up to its = value", () => {
    assert.deepEqual(flags("`npm run verify -- --changed=src --gone=1`"), [[1, "--gone"]]);
  });

  it("ends a command at &&, ||, ;, a comment and a pipe into another command", () => {
    assert.deepEqual(flags("`npm run build && git merge --no-edit`"), []);
    assert.deepEqual(flags("`npm run build || echo --gone`"), []);
    assert.deepEqual(flags("`npm run build; other --gone`"), []);
    assert.deepEqual(flags("`npm run build 2>&1 | grep --gone`"), []);
    assert.deepEqual(flags(["```", "npm run build # not --gone", "```"].join("\n")), []);
    assert.deepEqual(flags("`npm run build -- --gone && true`"), [[1, "--gone"]]);
  });

  it("gives each command of a span its own flags", () => {
    assert.deepEqual(flags("`npm run build -- --fast then npm run verify -- --changed`"), []);
    assert.deepEqual(flags("`npm run verify -- --fast then npm run build -- --changed`"), [
      [1, "--fast"],
      [1, "--changed"],
    ]);
  });

  it("reads past a | between the flags of a usage line", () => {
    assert.deepEqual(flags("`npm run -s build -- [--fast N | --gone] [--gone2 F] '<text>' …`"), [
      [1, "--gone"],
      [1, "--gone2"],
    ]);
    assert.deepEqual(flags("`npm run build -- --fast | --gone`"), [[1, "--gone"]]);
    assert.deepEqual(flags("`npm run build -- --fast <a|b> --gone`"), [[1, "--gone"]]);
  });

  it("skips the flags of npm, node, git and tsx", () => {
    assert.ok(["--no-install", "--test-name-pattern", "--no-ff", "--silent"].every((f) => TOOL_FLAGS.has(f)));
    assert.deepEqual(flags("`npm run build --silent -- --test-name-pattern=x --no-ff --no-install`"), []);
    assert.deepEqual(
      flagRefs("`npm run build --silent`").map((r) => r.skip),
      ["tool"],
    );
  });

  it("skips a placeholder flag and the flags of a placeholder command", () => {
    assert.deepEqual(flags("`npm run build -- --FLAG --no-… --lint-*`"), []);
    assert.deepEqual(flags("`npm run <tool> -- --gone`, `npm run NAME -- --gone`"), []);
  });

  it("leaves an unknown script to the commands rule and a missing file to the paths rule", () => {
    assert.deepEqual(flags("`npm run gone -- --x`, `node scripts/gone.mjs --x`"), []);
    assert.equal(commandSources("script", "gone", SCRIPTS, read), undefined);
    assert.equal(commandSources("file", "scripts/gone.mjs", SCRIPTS, read), undefined);
  });

  it("does not read `npm test` as a command", () => {
    assert.deepEqual(flags("`npm test -- --gone`"), []);
  });

  it("drops a finding an allow entry names", () => {
    const md = "`npm run build -- --gone`";
    assert.deepEqual(flagFindings(page(md), SCRIPTS, read, [{ span: "--gone", why: "test" }]), []);
    const other = [{ span: "--gone", why: "test", file: "docs/meta/other.md" }];
    assert.equal(flagFindings(page(md), SCRIPTS, read, other).length, 1);
  });
});

describe("loadCommandInputs", () => {
  it("reads the scripts of package.json and repo files by their path from the root", () => {
    const { scripts, read: readRepo } = loadCommandInputs(REPO_ROOT);
    assert.equal(typeof scripts["verify"], "string");
    assert.match(readRepo("scripts/lib/run-bundled.mjs") ?? "", /export async function runBundled/);
    assert.equal(readRepo("scripts/no-such-file.ts"), undefined);
    assert.equal(readRepo("scripts/lib"), undefined);
  });

  it("resolves the flags of the bundled CLIs on the tree", () => {
    const { scripts, read: readRepo } = loadCommandInputs(REPO_ROOT);
    const md = "`node scripts/parse.mjs --check-lexicon 'x'`, `node scripts/find.mjs --batch f`";
    assert.deepEqual(flagFindings(page(md), scripts, readRepo, []), []);
    assert.equal(flagFindings(page("`node scripts/parse.mjs --no-such-flag-here`"), scripts, readRepo, []).length, 1);
  });
});

describe("COMMANDS_ALLOW", () => {
  it("gives every entry a reason", () => {
    for (const entry of COMMANDS_ALLOW) assert.ok(entry.span && entry.why.length > 10, entry.span);
  });
});
