import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { checkSession, latestListing, ruledSkills, skillNames, warning } from "./check-new-skills.mjs";

/** How Claude Code starts a hook: node loads the TypeScript of the installed runner only through it. */
const LAUNCHER = join(import.meta.dirname, "../../.runner/hook.mjs");

process.env["HOOK_FIRE_LOG"] = devNull;

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hook = join(root, "scripts", "hooks", "check-new-skills.mjs");

const listing = (content: string) => JSON.stringify({ type: "attachment", attachment: { type: "skill_listing", content } });

describe("check-new-skills", () => {
  it("reads skill names, with or without a description, and names that hold a colon", () => {
    const content = "- update-config: Use this skill. Examples: a\n- anthropic-skills:pdf\n- plugin:deploy: Deploys.\n- ship-local (ship): Ships.\n  not a skill line";
    assert.deepEqual(skillNames(content), ["update-config", "anthropic-skills:pdf", "plugin:deploy", "ship-local"]);
  });

  it("takes the latest listing and skips a torn line", () => {
    const jsonl = [listing("- a: x"), '{"type":"user"}', listing("- b: y"), '{"attachment":{"type":"skill_listing"'].join("\n");
    assert.equal(latestListing(jsonl), "- b: y");
    assert.equal(latestListing('{"type":"user"}'), null);
  });

  it("counts every skillOverrides key of the settings files that exist", () => {
    const dir = mkdtempSync(join(tmpdir(), "cns-"));
    try {
      writeFileSync(join(dir, "a.json"), JSON.stringify({ skillOverrides: { x: "on", y: "off" } }));
      writeFileSync(join(dir, "b.json"), JSON.stringify({ model: "opus" }));
      assert.deepEqual([...ruledSkills([join(dir, "a.json"), join(dir, "b.json"), join(dir, "none.json")])].sort(), ["x", "y"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("warns only about unruled skills", () => {
    assert.equal(warning([]), null);
    assert.match(warning(["new-one"]) ?? "", /new-one/);
  });

  /** A project whose settings rule on the skill `known`, and a transcript in a temp folder; `use` gets their paths. */
  function withProject(use: (paths: { dir: string; project: string; transcript: string }) => void) {
    const dir = mkdtempSync(join(tmpdir(), "cns-"));
    try {
      const project = join(dir, "project");
      mkdirSync(join(project, ".claude"), { recursive: true });
      mkdirSync(join(project, ".runner"));
      writeFileSync(join(project, ".runner", "project.json"), JSON.stringify({ version: 1, name: "skills", checks: { full: { command: ["true"] } } }));
      writeFileSync(join(project, ".claude", "settings.json"), JSON.stringify({ skillOverrides: { known: "on" } }));
      use({ dir, project, transcript: join(dir, "t.jsonl") });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  it("checks a session once, and only once a listing is in its transcript", () => {
    withProject(({ dir, project, transcript }) => {
      const check = () => checkSession({ session_id: "s1", transcript_path: transcript }, { markers: join(dir, "markers"), root: project, home: dir });
      writeFileSync(transcript, '{"type":"user"}\n');
      assert.equal(check(), null);
      writeFileSync(transcript, listing("- known: k\n- stranger: s") + "\n");
      assert.equal(check(), warning(["stranger"]));
      assert.equal(check(), null);
    });
  });

  it("as a hook, reads its input and the environment and prints the warning as a systemMessage", () => {
    withProject(({ dir, project, transcript }) => {
      writeFileSync(transcript, listing("- known: k\n- stranger: s") + "\n");
      const env = { ...process.env, CLAUDE_PROJECT_DIR: project, CHECK_NEW_SKILLS_DIR: join(dir, "markers"), HOME: dir };
      const out = execFileSync("node", [LAUNCHER, hook], { input: JSON.stringify({ session_id: "s1", transcript_path: transcript }), env, encoding: "utf8" });
      assert.deepEqual(JSON.parse(out), { systemMessage: warning(["stranger"]) });
    });
  });
});
