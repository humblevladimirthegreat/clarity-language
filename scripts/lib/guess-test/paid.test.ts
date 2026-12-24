import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { guardSpend, OverCapError } from "../design-search/spending.ts";
import type { GitRun } from "../git-run.ts";
import { VERIFY_JOB_ENV } from "../verify.ts";
import { paidRefusal, paidRuns, type PaidRequest } from "./paid.ts";

const LINE =
  "**Paid runs:** authorized by the user on 2026-12-24, in their words *yes*. It covers `npm run guess-test` on the sets `shortlist`, `strong` and `possible`, " +
  "the judge's calls, and a set whose estimate is over the spending cap. It covers no other command, and not the set `taught`.";
const story = (line: string): string => `---\n{}\n---\nA story.\n\n${line}\n`;

/** A checkout on the story's branch, whose `main` holds `onMain`; the branch's own file is never read. */
const gitWith = (onMain: string | undefined, branch = "run/my-story"): GitRun => (_, ...args) => {
  if (args[0] === "branch") return { ok: true, out: branch };
  assert.deepEqual(args, ["show", "refs/heads/main:docs/backlog/stories/my-story.md"]);
  return onMain === undefined ? { ok: false, out: "fatal: path does not exist in 'refs/heads/main'", reason: "no-such-ref" } : { ok: true, out: onMain };
};
const RUN = { RUN_QUEUE_CHILD: "1" };
const ask = (more: Partial<PaidRequest>) => paidRefusal({ env: RUN, dryRun: false, set: "shortlist", otherItems: false, overCap: false, story: "my-story", root: "/repo", git: gitWith(story(LINE)), ...more });

describe("a paid run of the guess test", () => {
  it("is refused under npm run verify, a dry run included", () => {
    assert.match(ask({ env: { [VERIFY_JOB_ENV]: "test" }, dryRun: true })!, /under npm run verify/);
  });

  it("is allowed outside a run, and inside one for a set its story's line on main names", () => {
    assert.equal(ask({ env: {}, story: undefined }), undefined);
    assert.equal(ask({}), undefined);
    assert.equal(ask({ story: undefined, dryRun: true }), undefined);
  });

  it("is refused inside a run without a story, or for another run's story", () => {
    assert.match(ask({ story: undefined })!, /without --story ID/);
    assert.match(ask({ env: { PHASE_OWNER_CONTEXT: "1" }, story: undefined })!, /without --story ID/);
    assert.match(ask({ git: gitWith(story(LINE), "run/another") })!, /not on its branch/);
  });

  it("is refused when the line is on the branch and not on main", () => {
    assert.match(ask({ git: gitWith(story("No line yet.")) })!, /has no \*\*Paid runs:\*\* line/);
    assert.match(ask({ git: gitWith(undefined) })!, /main has no story my-story/);
  });

  it("is refused for a set the line doesn't cover, forms given one by one, and items of another file", () => {
    assert.match(ask({ set: "taught" })!, /names shortlist, strong, possible, not taught/);
    assert.match(ask({ set: undefined })!, /not forms given one by one/);
    assert.match(ask({ otherItems: true })!, /covers the audit's items/);
  });

  it("goes over the cap only with --over-cap, which the line must cover inside a run", () => {
    assert.throws(() => guardSpend("guess-test", 101, false, () => {}), OverCapError);
    assert.equal(ask({ overCap: true }), undefined);
    const under = LINE.replace(", and a set whose estimate is over the spending cap", "");
    assert.match(ask({ overCap: true, git: gitWith(story(under)) })!, /does not cover a set whose estimate is over/);
  });
});

describe("a **Paid runs:** line", () => {
  it("authorizes nothing unless it says that the user did, and names the sets of this command", () => {
    assert.deepEqual(paidRuns(story(LINE)), { sets: ["shortlist", "strong", "possible"], overCap: true });
    assert.equal(paidRuns(story(LINE.replace("authorized by", "not authorized by"))), undefined);
    assert.equal(paidRuns(story("**Paid runs:** none.")), undefined);
    assert.deepEqual(paidRuns(story("**Paid runs:** authorized by the user. It covers `npm run guess-test` on the set `strong`, but not a set whose estimate is over the spending cap.")), { sets: ["strong"], overCap: false });
  });
});
