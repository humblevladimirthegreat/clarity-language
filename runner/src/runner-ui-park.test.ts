/** The runner UI's answer to a park, end to end: a parked story's decision accepted on the page, then the runner's next pick. */
import assert from "node:assert/strict";
import { appendFileSync, readFileSync } from "node:fs";
import { request } from "node:http";
import { join } from "node:path";
import { describe, it } from "node:test";

import { STORIES_DIR } from "./lib/plan-paths.ts";
import { parkOf } from "./lib/run-queue-life.ts";
import { world } from "./lib/run-queue-world.ts";
import { QueueRun } from "./run-queue.ts";
import { createRunnerUi } from "./runner-ui.ts";

/** A POST of `body` to the server on `port`, with the headers its page sends: the status and the JSON answer. */
function post(port: number, path: string, body: Record<string, unknown> | null): Promise<{ status: number; json: { ok: boolean; message: string } }> {
  const headers = { Host: `127.0.0.1:${port}`, Origin: `http://127.0.0.1:${port}`, "Content-Type": "application/json" };
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, method: body === null ? "GET" : "POST", path, headers }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, json: JSON.parse(Buffer.concat(chunks).toString("utf8")) }));
    });
    req.on("error", reject);
    req.end(body === null ? undefined : JSON.stringify(body));
  });
}

describe("the runner UI on a parked story", () => {
  it("Accept recommendation on a parked story's only decision lifts its park, and the next pick takes the story up", async () => {
    const w = world(["alpha"]);
    w.usage = [10];
    w.outcomes = ["BLOCKED"];
    w.reportBody = "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n";
    w.afterPhase = (count) => {
      if (count === 1) w.reportBody = "";
    };
    await new QueueRun(w.deps, { resume: false }).run();
    const park = parkOf(w.run("alpha").life);
    assert.deepEqual(park?.decisions.map((d) => [d.n, d.recommendation]), [[1, "(a)."]], "one decision, with a recommendation the page offers to accept");

    // The server on the world's root, with the world's git and clock; nothing here launches a run or a cloud session.
    const refuse = (what: string) => () => assert.fail(`the server ran ${what}`);
    const ui = await createRunnerUi({
      root: w.root,
      runsRoot: w.root,
      port: 0,
      git: w.deps.git,
      now: w.deps.now,
      launch: refuse("the runner's launch"),
      cloudLaunch: refuse("a cloud launch"),
      cloudCancel: refuse("a cloud cancel"),
      startWatcher: refuse("a watcher"),
    });
    try {
      // What the page's **Accept recommendation** posts for decision 1 of the story.
      const answer = await post(ui.port, "/api/control/decide", { target: "alpha", n: 1, accept: true });
      assert.equal(answer.status, 200, answer.json.message);
      assert.match(answer.json.message, /^runner-ui: alpha: answered decision 1; .*; the park is lifted$/);
    } finally {
      await ui.close();
    }
    const answered = parkOf(w.run("alpha").life);
    assert.ok(answered?.lifted !== undefined, "the answer lifts the park");
    assert.deepEqual(answered.decisions[0]?.answer && [answered.decisions[0].answer.text, answered.decisions[0].answer.accepted], ["(a).", true]);
    assert.equal(w.store.events().at(-1)?.by, "ui");

    await new QueueRun(w.deps, { resume: false }).run();
    assert.deepEqual(w.phases, ["alpha:1", "alpha:1:rest", "alpha:2"], "the next pick takes the story up and reruns its parked phase");
    assert.equal(parkOf(w.run("alpha").life), undefined, "taking it up clears the park");
    assert.equal(w.story("alpha").status, "done");
  });

  it("Accept recommendation on a story's decision open in its own file, with no park, answers it in the file and clears its decisions from the backlog", async () => {
    const w = world(["alpha"]);
    const file = join(w.root, STORIES_DIR, "alpha.md");
    appendFileSync(file, "\n## Open decisions\n\n1. **Which spelling.**\n   - (a) one\n   - (b) two\n\n   **Class:** blocking, Language goals.\n   **Recommendation (high):** (a).\n");
    const refuse = (what: string) => () => assert.fail(`the server ran ${what}`);
    const ui = await createRunnerUi({
      root: w.root,
      runsRoot: w.root,
      port: 0,
      git: w.deps.git,
      now: w.deps.now,
      launch: refuse("the runner's launch"),
      cloudLaunch: refuse("a cloud launch"),
      cloudCancel: refuse("a cloud cancel"),
      startWatcher: refuse("a watcher"),
    });
    type Shown = { park: unknown; decisions: { n: number; recommendation: string | null }[] };
    const alpha = async (): Promise<Shown> => {
      const { json } = await post(ui.port, "/api/backlog", null);
      return (json as unknown as { items: { stories: (Shown & { id: string })[] }[] }).items.flatMap((i) => i.stories).find((s) => s.id === "alpha")!;
    };
    try {
      const before = await alpha();
      assert.deepEqual([before.park, before.decisions.map((d) => [d.n, d.recommendation])], [null, [[1, "(a)."]]], "the page gets the file's decision to offer");
      const answer = await post(ui.port, "/api/control/decide", { target: "alpha", n: 1, accept: true });
      assert.equal(answer.status, 200, answer.json.message);
      assert.deepEqual((await alpha()).decisions, [], "answered, it is no longer offered");
    } finally {
      await ui.close();
    }
    assert.match(readFileSync(file, "utf8"), /\*\*User decision \(\d{4}-\d{2}-\d{2}\):\*\* \(a\)\./);
    assert.equal(parkOf(w.run("alpha").life), undefined, "nothing is parked in the store");
  });
});
