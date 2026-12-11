/** Tests of the `commands` and `flags` rules of the meta-docs lint, on string fixtures. */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { pathToFileURL } from "node:url";

import { COMMANDS_ALLOW, TOOL_FLAGS, commandFindings, flagFindings, flagRefs, loadCommandInputs, npmRunRefs } from "./meta-docs-commands.ts";
import { repoSpecs, targetKey, type RunHelp, type SpecLookup, type SpecSource } from "./script-specs.ts";
import { REPO_ROOT } from "../../src/repo-paths.ts";

const SCRIPTS = {
  build: "tsx scripts/build.ts",
  "lint:anchors": "tsx scripts/lint-anchors.ts",
  verify: "tsx scripts/verify.ts --quiet",
  parse: "node scripts/parse.mjs",
  find: "node scripts/find.mjs",
};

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

/** A spec source over fixed specs, by target key; a target missing from it does not exist. */
const fixed = (specs: Record<string, SpecLookup>): SpecSource => (targets) => new Map(targets.map((t) => [targetKey(t), specs[targetKey(t)]]));

const SPECS = fixed({
  "script build": { spec: { flags: ["fast"] } },
  "script verify": { spec: { flags: ["changed", "check-lexicon", "quiet"] } },
  "script backlog": { spec: { flags: [], commands: { show: { flags: ["json"] }, next: { flags: ["count"] } } } },
  "file scripts/parse.mjs": { spec: { flags: ["llm-prompt", "at"] } },
  "file scripts/build.ts": { spec: { flags: ["fast"] } },
  "script old": { error: "--help=json printed no spec: the script does not read its arguments with defineCli" },
});

describe("flags", () => {
  const flags = (md: string) => spans(flagFindings(page(md), SPECS, []));

  it("reports a flag that is not in the command's spec", () => {
    const found = flagFindings(page("`npm run build -- --gone`"), SPECS, []);
    assert.deepEqual(spans(found), [[1, "--gone"]]);
    assert.equal(found[0]!.rule, "flags");
    assert.equal(found[0]!.note, "not a flag of `npm run build`");
  });

  it("passes every flag of the spec, and --help", () => {
    assert.deepEqual(flags("`npm run verify -- --changed --check-lexicon --quiet --help`"), []);
  });

  it("reports a dead flag after a direct command, with or without npx", () => {
    assert.deepEqual(flags("`node scripts/parse.mjs --gone 'x'`"), [[1, "--gone"]]);
    assert.deepEqual(flags("`npx tsx scripts/build.ts --gone`"), [[1, "--gone"]]);
    assert.deepEqual(flags("`npx --no-install tsx scripts/build.ts --gone --fast`"), [[1, "--gone"]]);
  });

  it("checks a flag after a subcommand against that command's spec", () => {
    assert.deepEqual(flags("`npm run backlog -- show <id> --json`, `npm run backlog -- next --count 3`"), []);
    const found = flagFindings(page("`npm run -s backlog -- next --json`"), SPECS, []);
    assert.deepEqual(spans(found), [[1, "--json"]]);
    assert.equal(found[0]!.note, "not a flag of `npm run backlog next`");
  });

  it("checks a line that names no command against the spec's own flags", () => {
    assert.deepEqual(flags("`npm run backlog -- --json`"), [[1, "--json"]]);
    assert.deepEqual(flags("`npm run backlog -- gone --json`"), [[1, "--json"]]);
  });

  it("passes a flag of any command after a word that stands for any", () => {
    assert.deepEqual(flags("`npm run backlog -- <command> --json`, `npm run backlog -- show|next --count`, `npm run backlog -- CMD --json`"), []);
    assert.deepEqual(flags("`npm run backlog -- <command> --gone`"), [[1, "--gone"]]);
  });

  it("reports each flag of a command that gave no spec", () => {
    const found = flagFindings(page("`npm run old -- --x`"), SPECS, []);
    assert.deepEqual(spans(found), [[1, "--x"]]);
    assert.match(found[0]!.note!, /^`npm run old` gave no spec: .*defineCli/);
  });

  it("reads a line of a fenced block as a code span", () => {
    assert.deepEqual(flags(["```bash", "npm run build -- --fast", "npm run -s build -- --gone", "```"].join("\n")), [[3, "--gone"]]);
  });

  it("leaves a flag outside code alone", () => {
    assert.deepEqual(flags("run npm run build with --gone, or `npm run build` with `--gone`"), []);
  });

  it("matches a whole flag, so --check is not --check-lexicon", () => {
    assert.deepEqual(flags("`npm run verify -- --check`"), [[1, "--check"]]);
    assert.deepEqual(flags("`npm run verify -- --check-lexicon`"), []);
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
  });

  it("does not read `npm test` as a command", () => {
    assert.deepEqual(flags("`npm test -- --gone`"), []);
  });

  it("asks the spec source for every command of the pages at once", () => {
    const asked: string[][] = [];
    const source: SpecSource = (targets) => (asked.push(targets.map(targetKey)), SPECS(targets));
    flagFindings([...page("`npm run build -- --fast`"), ...page("`npm run verify -- --quiet`", "docs/meta/y.md")], source, []);
    assert.deepEqual(asked, [["script build", "script verify"]]);
  });

  it("drops a finding an allow entry names", () => {
    const md = "`npm run build -- --gone`";
    assert.deepEqual(flagFindings(page(md), SPECS, [{ span: "--gone", why: "test" }]), []);
    const other = [{ span: "--gone", why: "test", file: "docs/meta/other.md" }];
    assert.equal(flagFindings(page(md), SPECS, other).length, 1);
  });
});

describe("flags, on specs read from the scripts", () => {
  // A fixture repo whose script still reads an old flag by hand, so `--legacy` is in its source but not in its spec.
  const root = mkdtempSync(join(tmpdir(), "meta-docs-flags-"));
  const cacheFile = join(root, "specs.json");
  const tool = `import { defineCli } from ${JSON.stringify(pathToFileURL(join(REPO_ROOT, "src", "define-cli.mjs")).href)};
if (process.argv.includes("--legacy")) console.log("legacy");
const cli = defineCli({
  summary: "A fixture tool.",
  commands: {
    show: { summary: "Show one.", flags: { json: { type: "boolean", help: "print JSON" } } },
    list: { summary: "List all.", flags: { all: { type: "boolean", help: "every one" } } },
  },
});
cli.parse(process.argv.slice(2));
`;
  mkdirSync(join(root, "scripts"));
  writeFileSync(join(root, "scripts", "tool.mjs"), tool);
  writeFileSync(join(root, "package.json"), JSON.stringify({ scripts: { tool: "node scripts/tool.mjs" } }));
  after(() => rmSync(root, { recursive: true, force: true }));

  it("passes a flag of a subcommand's spec and fails one that is only in the script's source", () => {
    const specs = repoSpecs(root, loadCommandInputs(root), { cacheFile });
    const md = "`npm run tool -- show <id> --json`, `node scripts/tool.mjs list --all`\n\n`npm run tool -- show --legacy`";
    const found = flagFindings(page(md), specs, []);
    assert.deepEqual(spans(found), [[3, "--legacy"]]);
    assert.equal(found[0]!.note, "not a flag of `npm run tool show`");
  });

  it("never runs a script that does not read its arguments with defineCli", () => {
    const inputs = { scripts: { old: "node scripts/old.mjs" }, read: (path: string) => (path === "scripts/old.mjs" ? `if (process.argv.includes("--x")) work();` : undefined) };
    const refuse: RunHelp = () => assert.fail("ran a script with no defineCli");
    const found = flagFindings(page("`npm run old -- --x`"), repoSpecs(root, inputs, { cacheFile, run: refuse }), []);
    assert.match(found[0]!.note!, /^`npm run old` gave no spec: the script does not read its arguments with defineCli$/);
  });

  it("reads a spec from the cache until a source it imports changes", () => {
    const inputs = loadCommandInputs(root);
    const target = { kind: "script", target: "tool" } as const;
    repoSpecs(root, inputs, { cacheFile })([target]);
    const refuse: RunHelp = () => assert.fail("ran a script the cache holds");
    assert.deepEqual(repoSpecs(root, inputs, { cacheFile, run: refuse })([target]).get("script tool"), {
      spec: { flags: [], commands: { show: { flags: ["json"] }, list: { flags: ["all"] } } },
    });
    const changed = { scripts: inputs.scripts, read: (path: string) => (path === "scripts/tool.mjs" ? `${tool}\n` : inputs.read(path)) };
    let ran = 0;
    const count: RunHelp = (_root, commands) => commands.map(() => (ran++, { code: 0, stdout: '{"summary":"x"}', stderr: "" }));
    repoSpecs(root, changed, { cacheFile, run: count })([target]);
    assert.equal(ran, 1);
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
});

describe("COMMANDS_ALLOW", () => {
  it("gives every entry a reason", () => {
    for (const entry of COMMANDS_ALLOW) assert.ok(entry.span && entry.why.length > 10, entry.span);
  });
});
