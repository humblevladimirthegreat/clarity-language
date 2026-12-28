import { strict as assert } from "node:assert";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";
import { TIPS_DIR } from "../optimize.ts";
import type { GitRun } from "./git-run.ts";
import { storyRetro } from "./story-retro.ts";
import { tempCheckout } from "./temp-checkout.ts";

const WROTE = "# Tips from the run of my-story\n\n## Problem\n\n1. A finding.\n\n## Sketch\n\n1. A fix.";

/** A git whose history added `added` (commit, path) newest first, each holding `WROTE`. */
function history(added: [string, string][]): GitRun {
  return (_cwd, ...args) => {
    if (args[0] === "rev-parse") return { ok: true, out: added.map(([commit]) => commit).join(",") };
    if (args[0] === "log") return { ok: true, out: added.map(([commit, path]) => `\0${commit}\n\n${path}`).join("\n") };
    if (args[0] === "show") return { ok: true, out: WROTE };
    throw new Error(`unexpected git ${args.join(" ")}`);
  };
}

let root: string;

const tips = (name: string): string => `${TIPS_DIR}/${name}`;

describe("storyRetro", () => {
  beforeEach(() => {
    root = tempCheckout("story-retro-");
    mkdirSync(join(root, TIPS_DIR), { recursive: true });
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("shows the report as committed, and says whether the checkout's copy is the same, trimmed or deleted", () => {
    const git = history([["c2", tips("tips-from_my-story-longer.md")], ["c1", tips("tips-from_my-story.md")]]);
    assert.deepEqual(storyRetro(root, "my-story", git), { path: tips("tips-from_my-story.md"), body: WROTE, commit: "c1", now: "deleted" });
    writeFileSync(join(root, tips("tips-from_my-story.md")), `${WROTE}\n`);
    assert.equal(storyRetro(root, "my-story", git)?.now, "same");
    writeFileSync(join(root, tips("tips-from_my-story.md")), "# Tips from the run of my-story\n");
    assert.deepEqual(storyRetro(root, "my-story", git), { path: tips("tips-from_my-story.md"), body: WROTE, commit: "c1", now: "trimmed" });
  });

  it("takes the latest retro, shows an uncommitted one as it is, and gives null with none", () => {
    assert.equal(storyRetro(root, "my-story", history([])), null);
    const git = history([["c3", tips("tips-from_my-story-2.md")], ["c1", tips("tips-from_my-story.md")]]);
    assert.equal(storyRetro(root, "my-story", git)?.commit, "c3");
    writeFileSync(join(root, tips("tips-from_my-story-3.md")), "# New\n");
    assert.deepEqual(storyRetro(root, "my-story", git), { path: tips("tips-from_my-story-3.md"), body: "# New\n", commit: null, now: "uncommitted" });
  });
});
