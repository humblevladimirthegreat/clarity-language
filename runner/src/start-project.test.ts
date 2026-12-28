import assert from "node:assert/strict";
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import { readRequired } from "./lib/fs-required.ts";
import { installRunner } from "./lib/installed-project.ts";
import { resolveSection } from "./lib/page-section.ts";
import { SampleProject } from "./lib/sample-project.ts";

const SETTINGS = ".runner/project.json";
const PIN = `git+ssh://git@example.com/story-runner.git#${"a".repeat(40)}`;

/** The section that a person who starts a project follows. */
const STEPS = resolveSection(readRequired(join(import.meta.dirname, "../docs/project-settings.md")), "starting")!.text;
/** Each command of its `sh` blocks, in order. */
const COMMANDS = [...STEPS.matchAll(/^ *```sh\n([^]*?)^ *```$/gm)].flatMap((block) => block[1]!.trim().split("\n").map((line) => line.trim()));

const STORY = `
A read-me that says what the project is for.

**Design authority:** none.

## Definition of Done

- \`README.md\` says what the project is for.
`;

describe("a project started in an empty repository by the page's steps", () => {
  let sample: SampleProject;
  /** What `doctor` said after each step. */
  const said: Record<string, string> = {};
  let run = "";

  const write = (file: string, text: string): void => {
    mkdirSync(dirname(join(sample.root, file)), { recursive: true });
    writeFileSync(join(sample.root, file), text);
  };
  const settings = (): Record<string, unknown> => JSON.parse(readFileSync(join(sample.root, SETTINGS), "utf8")) as Record<string, unknown>;
  const doctor = (): string => {
    const { status, out } = sample.tried("sh", "-c", COMMANDS.find((line) => line.endsWith(" doctor"))!);
    assert.equal(status, out.startsWith("OK: ") ? 0 : 1, out);
    return out;
  };

  /** What `npm install --prefix .runner <address>` leaves, with no network. */
  function install(): void {
    installRunner(sample.root);
    write(".runner/package.json", JSON.stringify({ dependencies: { "story-runner": PIN } }));
    write(".runner/package-lock.json", "{}");
    write(".runner/node_modules/.package-lock.json", JSON.stringify({ packages: { "node_modules/story-runner": { resolved: PIN } } }));
  }

  /** Answers the questions of a project whose check is a script of its own and whose worktrees need nothing. */
  function answer(): void {
    write("check.sh", "#!/bin/sh\nfor file in *.md; do test -s \"$file\"; done\n");
    write(SETTINGS, JSON.stringify({ ...settings(), push: false, checks: { full: { command: ["sh", "check.sh"] } } }, null, 2));
  }

  before(() => {
    sample = new SampleProject(join(import.meta.dirname, "../samples/new/agent"));
    sample.startRepository();
    for (const line of COMMANDS) {
      if (line.startsWith("npm install ")) {
        install();
        said["install"] = doctor();
      } else if (line.endsWith(" run-queue")) {
        run = sample.runner(...SampleProject.queueArgs("--stories", "1"));
      } else sample.passes("sh", "-c", line);
      if (line.endsWith(" init")) {
        said["init"] = doctor();
        answer();
        said["answer"] = doctor();
      }
      if (line.endsWith(" doctor")) said["doctor"] = doctor();
      if (line.includes(" backlog new ")) appendFileSync(join(sample.root, "docs/backlog/stories/first-story.md"), STORY);
    }
  });
  after(() => sample.remove());

  it("has its first story built and merged", () => {
    assert.match(sample.git("log", "--format=%s", "main"), /^first-story: merge run\/first-story$/m, run);
    assert.equal(readFileSync(join(sample.root, "README.md"), "utf8"), "What this project is for.\n");
  });

  it("is told what is missing after each step, until nothing is", () => {
    assert.match(said["install"]!, /there is no \.runner\/project\.json\n {2}settle it: `\.runner\/node_modules\/\.bin\/story-runner init`/);
    assert.match(said["install"]!, /Git does not ignore `\.runner\/node_modules`/);
    // Each question the settings hold is one that the page speaks of.
    const asked = [...said["init"]!.matchAll(/`([\w.]+)` has no answer yet/g)].map((m) => m[1]!);
    assert.deepEqual(asked, ["push", "checks.setup", "checks.full.command"]);
    for (const path of asked) assert.ok(STEPS.includes(`- \`${path}\`: `), path);
    assert.doesNotMatch(said["init"]!, /does not ignore/);
    for (const [what, settle] of [["nothing is committed", "git commit"], ["agents and hooks are not as it writes them", "story-runner setup"], ["store", "story-runner backlog migrate --write"]]) {
      assert.match(said["answer"]!, new RegExp(`${what}.*\\n {2}settle it: .*${settle}`), settle);
    }
    assert.match(said["doctor"]!, /^OK: /);
  });

  it("keeps what is there when `init` runs again, and has the pin written from npm's record when it is gone", () => {
    rmSync(join(sample.root, ".runner/package.json"));
    const again = sample.runner("init");
    assert.match(again, /^wrote \.runner\/package\.json\nThen run/);
    assert.deepEqual(JSON.parse(readFileSync(join(sample.root, ".runner/package.json"), "utf8")), { private: true, dependencies: { "story-runner": PIN } });
    assert.match(sample.runner("init"), /^init: nothing was missing\n/);
    sample.git("checkout", "--quiet", ".runner/package.json");
  });

  it("is told of a whole check that is not there, of one whose command is not, and of agents that are gone", () => {
    const good = settings();
    write(SETTINGS, JSON.stringify({ ...good, checks: {} }));
    assert.match(doctor(), /`checks\.full` is missing\n {2}settle it: edit \.runner\/project\.json/);
    write(SETTINGS, JSON.stringify({ ...good, checks: { full: { command: ["no-such-check"] } } }));
    rmSync(join(sample.root, ".claude/agents/phase-owner.md"));
    const out = doctor();
    assert.match(out, /`checks\.full` runs `no-such-check`, and there is no program `no-such-check` on the PATH/);
    assert.match(out, /agents and hooks are not as it writes them \(\.claude\/agents\/phase-owner\.md\)\n {2}settle it: `\.runner\/node_modules\/\.bin\/story-runner setup`/);
    sample.git("checkout", "--quiet", ".");
  });

  it("is told of a setup that fails in a new worktree, which is gone afterwards", () => {
    const good = settings();
    write("setup.sh", "test -e only-in-the-main-checkout\n");
    write("only-in-the-main-checkout", "");
    write(SETTINGS, JSON.stringify({ ...good, checks: { ...(good["checks"] as object), setup: { command: ["sh", "{worktree}/setup.sh"] } } }));
    sample.git("add", "setup.sh", SETTINGS);
    sample.git("commit", "--quiet", "--message=a setup");
    assert.match(doctor(), /`checks\.setup` fails in a new worktree: .* failed in .*; see .*doctor-setup\.log\n {2}settle it: /);
    assert.equal(sample.git("worktree", "list").trim().split("\n").length, 1);
  });
});
