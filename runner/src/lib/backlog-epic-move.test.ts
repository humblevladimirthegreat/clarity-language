import assert from "node:assert/strict";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";

import { withStatus } from "./backlog-epic-move.ts";
import { EPIC_MOVE_SUBJECT } from "./backlog-files.ts";
import { replay } from "./git-replay.ts";
import { alpha, beta, explain, layout, ONE, READY, REFINING, SCENES } from "./git-scenes/backlog-epic-move.ts";
import { tempCheckout } from "./temp-checkout.ts";

describe("withStatus", () => {
  it("replaces a keyword, puts one before other words, and adds a line under the title when there is none", () => {
    assert.equal(withStatus(alpha, "REFINING"), alpha.replace("READY,", "REFINING,"));
    assert.equal(withStatus(beta, "REFINING"), beta);
    assert.equal(withStatus("# A\n\n**Status:** READY\n", "REFINING"), "# A\n\n**Status:** REFINING\n");
    assert.equal(withStatus("# A\n\n**Status:** drafted 2026-12-01.\n", "READY"), "# A\n\n**Status:** READY, drafted 2026-12-01.\n");
    assert.equal(withStatus("# A\n\n**Status:**\n", "READY"), "# A\n\n**Status:** READY\n");
    assert.equal(withStatus("# A\n\nThe design.\n", "READY"), "# A\n\n**Status:** READY\n\nThe design.\n");
    assert.equal(withStatus("The design.\n", "REFINING"), "**Status:** REFINING\n\nThe design.\n");
  });
});

describe("the epics' move", () => {
  /** The paths of the move's one commit: the epics' new paths, then their old ones. */
  const PATHS = [...["alpha", "gamma", "beta"].map((e) => `${ONE}/${e}.md`), `${READY}/alpha.md`, `${READY}/gamma.md`, `${REFINING}/beta.md`].join(" ");

  it("moves every epic in one commit, next --explain the same as a checkout built in the one folder, and a second run adds no commit", () => {
    // The live readers read the one folder alone, so the old layout's reading is taken from the same backlog built there.
    const current = tempCheckout("backlog-epic-move-current-");
    let before: string;
    try {
      for (const [path, text] of Object.entries(layout(() => ONE))) {
        mkdirSync(dirname(join(current, path)), { recursive: true });
        writeFileSync(join(current, path), text);
      }
      before = explain(current);
    } finally {
      rmSync(current, { recursive: true, force: true });
    }
    assert.match(before, /blocked epic refining/, "the fixture's refining epic blocks its story");

    const { base, moved, after, again, commitsAfterAgain } = replay(SCENES, "moves").result;
    assert.deepEqual(moved.moved, ["alpha.md", "gamma.md", "beta.md"]);
    assert.deepEqual(after, {
      commits: [`${moved.commit} ${EPIC_MOVE_SUBJECT}`, `${base} the old layout`],
      renames: [`R100\t${READY}/alpha.md\t${ONE}/alpha.md`, `R100\t${READY}/gamma.md\t${ONE}/gamma.md`, `R100\t${REFINING}/beta.md\t${ONE}/beta.md`],
      texts: [alpha, beta],
      oldLeft: false,
      status: "",
      explain: before,
    });
    assert.deepEqual([again, commitsAfterAgain], [{ moved: [], commit: null }, 2]);
  });

  it("sets each epic's keyword from the folder it was in, in the same commit", () => {
    assert.deepEqual(replay(SCENES, "keyword").result, { beta, commits: [`commit --only --quiet -m ${EPIC_MOVE_SUBJECT} -- ${PATHS}`] });
  });

  it("refuses an epic file with a change git has not committed, and off main, and moves nothing", () => {
    const { result, root } = replay(SCENES, "refused");
    assert.deepEqual(result, {
      dirty: `the epics are not moved while ${READY}/alpha.md has a change git has not committed: commit or discard it`,
      leftAlone: true,
      offMain: `the epics move only on main, and ${root} is on run/x`,
      stillOld: true,
      commits: [],
    });
  });
});
