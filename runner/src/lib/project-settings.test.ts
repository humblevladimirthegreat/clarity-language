import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, it } from "node:test";
import { z } from "zod";

import { readRequired } from "./fs-required.ts";
import { REPO_ROOT } from "./repo-paths.ts";
import { parseProjectSettings, PLACEHOLDERS, settingsRefusal, settingsSchema, upgraded } from "./project-settings.ts";

const LEAST = { version: 1, name: "sample", checks: { full: { command: ["make", "check"] } } };
const parse = (settings: unknown) => parseProjectSettings(JSON.stringify(settings));
const checks = (more: object) => ({ ...LEAST, checks: { ...LEAST.checks, ...more } });

describe("the project's settings", () => {
  it("need a name and one check, and take a default for the rest", () => {
    const { mainBranch, folders, areas, worktrees, checks: found, generators } = parse(LEAST);
    assert.equal(mainBranch, "main");
    assert.deepEqual(folders, { backlog: "docs/backlog", plans: "docs/plans", runState: "docs/plans/run-state", notes: "docs/meta", procedures: "docs/meta/procedures" });
    assert.deepEqual(areas, { all: ["**"] });
    assert.deepEqual(worktrees, { link: [], copy: [], make: [], handBack: [], results: [], unitLeaves: [], unitIgnores: [] });
    assert.deepEqual(found, { full: { command: ["make", "check"], ignores: [], weight: "light", minutes: 120, env: {} }, extra: [] });
    assert.deepEqual(generators, { afterUnitMerge: [], afterRebase: [] });
  });

  it("are refused with each missing or wrong setting named", () => {
    assert.throws(() => parse({ version: 1 }), { message: ".runner/project.json: `name` is missing; `checks` is missing" });
    assert.throws(() => parse({ ...LEAST, checks: { quick: { command: ["make"] } } }), { message: ".runner/project.json: `checks.full` is missing" });
    assert.throws(() => parse({ ...LEAST, mainbranch: "trunk" }), /`the file`: Unrecognized key: "mainbranch"/);
    assert.throws(() => parse(checks({ quick: { command: [] } })), /`checks\.quick\.command`: Too small/);
    assert.throws(() => parse({ ...LEAST, areas: {} }), /`areas`: at least one area/);
    assert.throws(() => parse(checks({ rerun: { command: ["make", "{files}"] } })), /`checks\.failures` is missing/);
    assert.throws(() => parseProjectSettings("{"), /^Error: \.runner\/project\.json is not JSON: /);
  });

  it("are refused when a command line names a placeholder that is not filled there, or joins {files} to other text", () => {
    assert.throws(() => parse(checks({ quick: { command: ["make", "{files}"] } })), /`checks\.quick\.command`: `\{files\}` is not filled in here; `\{main\}`, `\{worktree\}` may be used/);
    assert.throws(() => parse(checks({ quick: { command: ["make"], env: { OUT: "{result}" } } })), /`checks\.quick\.env\.OUT`: `\{result\}` is not filled in here/);
    assert.deepEqual(parse(checks({ full: { command: ["make"], env: { OUT: "{result}" } } })).checks.full.env, { OUT: "{result}" });
    const rerun = (...command: string[]) => checks({ failures: { command: ["cat", "{log}"] }, rerun: { command } });
    assert.throws(() => parse(rerun("make", "only={files}")), /`checks\.rerun\.command`: `\{files\}` stands alone in its argument/);
    assert.throws(() => parse(rerun("{main}", "{files}")), /its first argument is the program to run/);
    assert.deepEqual(parse(rerun("make", "{files}")).checks.rerun?.command, ["make", "{files}"]);
  });

  it("of an older version are upgraded step by step, and of a newer one refused", () => {
    const steps = [
      ({ title, ...rest }: Record<string, unknown>) => ({ ...rest, name: title }),
      ({ colour: _, ...rest }: Record<string, unknown>) => rest,
    ];
    assert.deepEqual(upgraded({ version: 1, title: "a", colour: "red" }, steps), { version: 3, name: "a" });
    assert.deepEqual(upgraded({ version: 2, name: "a", colour: "red" }, steps), { version: 3, name: "a" });
    assert.deepEqual(upgraded({ version: 3, name: "a" }, steps), { version: 3, name: "a" });
    assert.throws(() => parse({ ...LEAST, version: 2 }), { message: ".runner/project.json is of version 2, and this runner reads up to 1: update the runner" });
  });

  it("take the ones beside the file, for a runner that would refuse them in it, but none twice", () => {
    const joined = (settings: object, added: object) => parseProjectSettings(JSON.stringify({ ...LEAST, ...settings }), JSON.stringify(added));
    const { hooks, notes } = joined({ hooks: { bash: ["a.mjs"] } }, { hooks: { agents: ["b"] }, notes: { records: ["c.md"] } });
    assert.deepEqual([hooks.bash, hooks.agents, notes.records], [["a.mjs"], ["b"], ["c.md"]]);
    assert.throws(() => joined({ hooks: { bash: ["a.mjs"] } }, { hooks: { bash: ["b.mjs"] } }), { name: "Error", message: "`hooks.bash` is in both .runner/project.json and .runner/project-added.json" });
    assert.throws(() => joined({}, { name: "other" }), /`name` is in both/);
    assert.throws(() => joined({}, { nope: 1 }), /Unrecognized key: "nope"/);
  });

  it("refuse a start where there are none", () => {
    assert.match(settingsRefusal("/nowhere") ?? "", /^the project's settings can't be used: \.runner\/project\.json is missing in \/nowhere/);
    assert.equal(settingsRefusal(REPO_ROOT), null);
  });

  it("end a program that loads without them, with one line that says why", () => {
    const module = join(REPO_ROOT, "runner/src/lib/this-project.ts");
    const { status, stdout, stderr } = spawnSync(process.execPath, ["--input-type=module", "-e", `import { settingsOrEnd } from ${JSON.stringify(module)}; settingsOrEnd("/nowhere"); console.log("on");`], { encoding: "utf8" });
    assert.deepEqual({ status, stdout }, { status: 2, stdout: "" });
    assert.match(stderr, /^the project's settings can't be used: \.runner\/project\.json is missing in \/nowhere.*\n$/);
  });

  it("each have a mention on their page", () => {
    const page = readRequired(join(REPO_ROOT, "runner/docs/project-settings.md"));
    type Node = { properties?: Record<string, Node>; items?: Node };
    // A group's keys go by their path (`folders.plans`), those of a check or a generator by their own name (`minutes`).
    const named = (node: Node, path: string, deep: number): string[] =>
      Object.entries(node.properties ?? node.items?.properties ?? {}).flatMap(([key, value]) => {
        const name = path && deep < 2 ? `${path}.${key}` : key;
        const inner = value.properties ?? value.items?.properties;
        return inner === undefined ? [name] : [...(deep ? [name] : []), ...named(value, deep < 1 ? key : name, deep + 1)];
      });
    const settings = named(z.toJSONSchema(settingsSchema, { io: "input" }) as Node, "", 0);
    for (const name of ["mainBranch", "folders.plans", "checks.full", "gate", "minutes", "writes"]) assert.ok(settings.includes(name), `the schema's names lack ${name}`);
    assert.deepEqual([...settings, ...Object.keys(PLACEHOLDERS).map((p) => `{${p}}`)].filter((name) => !page.includes(`\`${name}\``)), []);
  });
});
