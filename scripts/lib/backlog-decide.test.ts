import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import type { Story } from "./backlog.ts";
import { decide } from "./backlog-decide.ts";
import { forgetStore } from "./backlog-store-for.ts";
import { seedRoot } from "./backlog-store-seed.ts";
import { mainCheckout } from "./checkouts.ts";
import { replay } from "./git-replay.ts";
import { STORIES_DIR, storyId } from "./plan-paths.ts";
import {
  ANSWERED,
  BARE_TEXT,
  EPIC,
  EPIC_REL,
  EPIC_TEXT,
  ID,
  NOW,
  OPEN,
  OPEN_REL,
  OPEN_TEXT,
  REFINING,
  REFINING_REL,
  REFINING_TEXT,
  REPRO,
  REPRO_TEXT,
  SCENES,
  STORY_REL,
  STORY_TEXT,
} from "./git-scenes/backlog-decide.ts";

/** The `git commit` of `path` with `message`, as `commitFiles` runs it. */
const commitOf = (message: string, path: string): string => `commit --only --quiet -m ${message} -- ${path}`;

/** The day `NOW` dates an answer with. */
const DAY = NOW.toISOString().slice(0, 10);

/** `text` with `line` added after a blank line under the decision whose recommendation line is `under`. */
const withLine = (text: string, under: string, line: string): string => {
  assert.equal(text.split(under).length, 2, under);
  return text.replace(under, `${under}\n\n   ${line}`);
};

/** The commits among `calls`. */
const commitsOf = (calls: string[]): string[] => calls.filter((c) => c.startsWith("commit "));

describe("decide", () => {
  it("run twice for one decision, adds one answer line and one event", () => {
    const { first, second, calls, head, text, answers, answer } = replay(SCENES, "twice").result;
    assert.ok(first.ok && second.ok, JSON.stringify([first, second]));
    assert.deepEqual([first.commit, first.answered, first.lifted], [head, [1], false]);
    assert.deepEqual([second.commit, second.already], [null, [1]]);
    assert.equal(text.match(/\*\*User decision \(2026-12-10\):\*\* A\./g)?.length, 1);
    assert.ok(!text.includes("B, after all"));
    assert.equal(answers, 1);
    // One commit in all: the second run finds the answer in the file and runs no git.
    assert.deepEqual(calls, [`ls-files -s -z -- ${STORY_REL}`, `add --all -- ${STORY_REL}`, commitOf(`${ID}: user decision 1`, STORY_REL), "rev-parse HEAD"]);
    assert.deepEqual(answer, { text: "A.", accepted: true, at: NOW.toISOString() });
  });

  it("--accept-all makes one commit and lifts the park", () => {
    const { one, all, calls, lifted, answers } = replay(SCENES, "acceptAll").result;
    assert.ok(one.ok && all.ok, JSON.stringify([one, all]));
    assert.deepEqual([all.answered, all.already, all.lifted], [[1], [2], true]);
    assert.deepEqual(commitsOf(calls), [commitOf(`${ID}: user decision 2`, STORY_REL), commitOf(`${ID}: user decisions`, STORY_REL)]);
    assert.deepEqual([lifted, answers], [NOW.toISOString(), 2]);
  });

  it("the last answer on an epic's park removes it, with the answer and the Status clause in one commit, its REFINING keyword left alone", () => {
    const { result, calls, park, text } = replay(SCENES, "epic").result;
    assert.ok(result.ok, JSON.stringify(result));
    assert.deepEqual([result.lifted, park], [true, undefined]);
    assert.deepEqual(commitsOf(calls), [commitOf(`${EPIC}: user decision 1`, EPIC_REL)]);
    assert.ok(text.includes("   **User decision (2026-12-10):** yes, in two"), text);
    assert.ok(text.includes(`**Status:** REFINING, 2026-12-01. User decision (2026-12-10), ${EPIC}, decision 1: yes, in two.`), text);
  });

  const noCommit = replay(SCENES, "noCommit").result;

  it("refuses a number out of range, parked or not, --accept-all over a decision with no recommendation and a letter the park's decision lacks, writing nothing", () => {
    assert.deepEqual(noCommit.refused, [
      { ok: false, reason: "decision 2 has no recommendation to accept" },
      { ok: false, reason: "epic `e.md`'s Open decisions has decision 1, not 2" },
      { ok: false, reason: `story \`${ID}\`'s park has decisions 1 to 2, not 3` },
      false,
      { ok: false, reason: "decision 1 has no option (c)" },
    ]);
    assert.deepEqual(noCommit.afterRefused, { calls: [], texts: [STORY_TEXT, EPIC_TEXT], events: 0 });
  });

  it("a file that holds the answer gets no commit, and the store gets the answer", () => {
    const { answered, calls, text, answer } = noCommit;
    assert.ok(answered.ok, JSON.stringify(answered));
    assert.deepEqual([answered.commit, answered.answered, calls, text, answer], [null, [1], [], ANSWERED, "A."]);
  });

  it("a refused commit stops before the store and leaves the file as it was", () => {
    const { result, text, answers, answer } = replay(SCENES, "refused").result;
    assert.deepEqual(result, { ok: false, reason: `the commit of ${STORY_REL} failed, so the store is unchanged: git commit failed (other): hook said no` });
    assert.deepEqual([text, answers, answer], [STORY_TEXT, 0, undefined]);
  });

  it("--pick answers with the option's text, as the park's answer and in a file with no park", () => {
    const { parked, stored, open, calls, story, text, answers } = replay(SCENES, "pick").result;
    assert.ok(parked.ok && open.ok, JSON.stringify([parked, open]));
    assert.deepEqual([parked.answered, stored, open.answered, answers], [[1], { text: "(b) B.", accepted: false, at: NOW.toISOString() }, [3], 1]);
    assert.equal(story, withLine(STORY_TEXT, "**Recommendation (high):** A.", `**User decision (${DAY}):** (b) B.`));
    assert.equal(text, withLine(OPEN_TEXT, "**Recommendation (medium):** (a). Smaller.", `**User decision (${DAY}):** (b) Two.`));
    assert.deepEqual(commitsOf(calls), [commitOf(`${ID}: user decision 1`, STORY_REL), commitOf(`${OPEN}: user decision 3`, OPEN_REL)]);
  });

  it("with no park, answers <n> with text and --accept-all into the file alone, skips a decision answered already, and sends nothing to the store", () => {
    const r = replay(SCENES, "noPark").result;
    assert.deepEqual(r.text, { ok: true, commit: r.text.ok && r.text.commit, answered: [2], already: [], lifted: false, ready: false, next: [] });
    assert.deepEqual(commitsOf(r.textCalls), [commitOf(`${OPEN}: user decision 2`, OPEN_REL)]);
    const second = withLine(OPEN_TEXT, "**Recommendation (medium):** (b). Wider.", `**User decision (${DAY}):** two, and wider`);
    assert.equal(r.afterText, second);
    assert.ok(r.all.ok, JSON.stringify(r.all));
    assert.deepEqual([r.all.answered, r.all.already], [[3], [1, 2]]);
    assert.deepEqual(commitsOf(r.allCalls), [commitOf(`${OPEN}: user decisions`, OPEN_REL)]);
    assert.equal(r.final, withLine(second, "**Recommendation (medium):** (a). Smaller.", `**User decision (${DAY}):** (a). Smaller.`));
    assert.deepEqual([r.again, r.againCalls], [{ ok: true, commit: null, answered: [], already: [1, 2, 3], lifted: false, ready: false, next: [] }, []]);
    assert.deepEqual([r.answers, r.record], [0, null]);
  });

  it("with no park, an epic stays REFINING while a decision is open and turns READY in the commit of its last answer; --accept of a recommendation of none is refused", () => {
    const r = replay(SCENES, "refining").result;
    assert.deepEqual([r.none, r.noneCalls], [{ ok: false, reason: "decision 2 recommends none of its options, so there is nothing to accept" }, []]);
    assert.ok(r.first.ok && r.last.ok, JSON.stringify([r.first, r.last]));
    assert.deepEqual([r.first.ready, r.last.ready, r.answers], [false, true, 0]);
    const clause = (n: number, answer: string): string => ` User decision (${DAY}), ${REFINING}, decision ${n}: ${answer}`;
    const first = withLine(REFINING_TEXT, "**Recommendation (medium):** (a). Two parts.", `**User decision (${DAY}):** (a). Two parts.`).replace("REFINING, 2026-12-01.", `REFINING, 2026-12-01.${clause(1, "(a). Two parts.")}`);
    assert.equal(r.firstText, first);
    const last = withLine(first, "**Recommendation (medium):** none of these; ask the user.", `**User decision (${DAY}):** (b) Two.`).replace("**Status:** REFINING, 2026-12-01.", `**Status:** READY, ${DAY}.`);
    assert.equal(r.text, last.replace("Two parts.\n", `Two parts.${clause(2, "(b) Two.")}\n`));
    assert.deepEqual(commitsOf(r.calls), [commitOf(`${REFINING}: user decision 1`, REFINING_REL), commitOf(`${REFINING}: user decision 2`, REFINING_REL)]);
  });

  it("with no park, refuses a file with no Open decisions, a number past its decisions, a letter the decision lacks and --pick over all, writing and committing nothing", () => {
    const { refused, calls, texts, answers } = replay(SCENES, "noParkRefused").result;
    assert.deepEqual(refused, [
      { ok: false, reason: "story `2026-12-03-bare` is not parked and has no Open decisions section" },
      { ok: false, reason: `story \`${OPEN}\`'s Open decisions has decisions 1 to 3, not 4` },
      { ok: false, reason: "decision 3 has no option (z)" },
      { ok: false, reason: "--pick answers one decision, not all of them" },
    ]);
    assert.deepEqual({ calls, texts, answers }, { calls: [], texts: [BARE_TEXT, OPEN_TEXT], answers: 0 });
  });

  it("`decide recall-check-back-on 1 --accept` on a story with no park writes the recommendation under the item", () => {
    const { out, text, answers } = replay(SCENES, "repro").result;
    assert.deepEqual(out.lines[0], `answered decision 1 of story ${REPRO}, by user`);
    assert.deepEqual([out.errors, out.code, answers], [[], 0, 0]);
    assert.equal(text, withLine(REPRO_TEXT, "**Recommendation (medium):** (a). It keeps decision 1's choice.", `**User decision (${DAY}):** (a). It keeps decision 1's choice.`));
  });

  /** `run` on a checkout whose store holds story `name` with `text` as its file, no park; the checkout removed after. */
  const withStory = <T>(name: string, text: string, run: (at: ReturnType<typeof mainCheckout>, id: string) => T): T => {
    const id = storyId(name);
    const root = mkdtempSync(join(tmpdir(), `decide-${name}-`));
    try {
      mkdirSync(join(root, ".git"));
      mkdirSync(join(root, STORIES_DIR), { recursive: true });
      writeFileSync(join(root, STORIES_DIR, `${id}.md`), text);
      const at = mainCheckout(root);
      const story: Story = { status: "todo", epic: "e.md", priority: 1, after: [], related: [], size: 1, defer_until: null, id, body: "The part.\n" };
      seedRoot(at, [story], {}, { "e.md": 1 });
      try {
        return run(at, id);
      } finally {
        forgetStore(at);
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };

  /** A git that runs nothing and answers every call. */
  const deps = { git: () => ({ ok: true, out: "" }) as never, now: () => NOW, pause: () => {} };

  it("refuses a story whose questions sit under a **Decisions:** lead, the reason naming Open decisions", () => {
    const text = "---\nepic: e.md\n---\n\nThe part.\n\n**Decisions:**\n\n1. Pick A or B.\n   - (a) A.\n   - (b) B.\n\n   **Recommendation (high):** (a).\n";
    withStory("2026-12-04-lead", text, (at, id) => {
      const r = decide(at, { target: id, n: 1, answer: { accept: true } }, "user", deps);
      assert.deepEqual(r, { ok: false, reason: `story \`${id}\` is not parked and has no Open decisions section` });
    });
  });

  it("an answer of a Scope decision that names `npm run backlog -- cut <id>` leaves that cut to run, its reason the title; another option, another class or a rerun leaves none", () => {
    const item = (n: number, title: string, klass: string): string =>
      `${n}. **${title}.** Why.\n   - (a) Keep it whole.\n   - (b) Cut the story with \`npm run backlog -- cut s1\`.\n\n   **Class:** blocking, ${klass}.\n   **Recommendation (high):** (b).\n`;
    const text = `---\nepic: e.md\n---\n\nThe part.\n\n## Open decisions\n\n${item(1, "Cut it here", "Scope")}\n${item(2, "Cut it later", "Scope")}\n${item(3, "Loosen the check", "Weaker checks")}`;
    withStory("2026-12-05-scope", text, (at, id) => {
      const next = (n: number, pick: string): unknown => {
        const r = decide(at, { target: id, n, answer: { pick } }, "user", deps);
        return r.ok ? r.next : r.reason;
      };
      assert.deepEqual([next(1, "b"), next(2, "a"), next(3, "b"), next(1, "b")], [['npm run backlog -- cut s1 "Cut it here"'], [], [], []]);
    });
  });
});
