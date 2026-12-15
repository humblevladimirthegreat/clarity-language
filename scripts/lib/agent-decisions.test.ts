import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { REPO_ROOT } from "../../src/repo-paths.ts";
import {
  AGENT_DECISIONS_HEADER,
  type AgentDecision,
  decisionLines,
  decisionRow,
  nextDecisionId,
  parseDecisions,
  refinementSummary,
  revertFollowUp,
  reviewGroups,
  withFollowUp,
  withReview,
} from "./agent-decisions.ts";
import { AGENT_DECISIONS_LEDGER } from "./plan-paths.ts";

const row = (...cells: string[]) => cells.join("\t");
/** A well-formed line of story `s`, number `n`, with `over` replacing cells by name. */
function line(s: string, n: number, over: Partial<Record<"date" | "epic" | "class" | "topic" | "confidence" | "marks" | "commits" | "reviewed" | "verdict" | "note", string>> = {}): string {
  const c = { date: "2026-12-15", epic: "decisions.md", class: "review-later", topic: `topic ${n}`, confidence: "medium", marks: "-", commits: "-", reviewed: "-", verdict: "-", note: "-", ...over };
  return row(`${s}-${n}`, c.date, s, c.epic, c.class, c.topic, `decision ${n}.`, c.confidence, c.marks, c.commits, c.reviewed, c.verdict, c.note);
}
const problemsOf = (...lines: string[]) => parseDecisions(lines.join("\n")).problems.map((p) => `${p.line} ${p.message}`);
const noHash = () => null;

describe("agent decisions ledger", () => {
  it("the ledger in the repo parses with no problem", () => {
    const { problems } = parseDecisions(readFileSync(join(REPO_ROOT, AGENT_DECISIONS_LEDGER), "utf8"));
    assert.deepEqual(problems.map((p) => `${AGENT_DECISIONS_LEDGER}:${p.line} ${p.message}`), []);
  });

  it("parses a line and skips comments, blanks and a line a union merge doubled", () => {
    const one = line("a-story", 1, { marks: "flagged,load-bearing", commits: "abc1234; a-story: decide x (agent, medium)" });
    const { decisions, problems } = parseDecisions([...AGENT_DECISIONS_HEADER, one, "", one].join("\n"));
    assert.deepEqual(problems, []);
    assert.equal(decisions.length, 1);
    const d = decisions[0]!;
    assert.deepEqual([d.line, d.epic, d.marks, d.commits, d.reviewed, d.verdict, d.note], [4, "decisions.md", ["flagged", "load-bearing"], ["abc1234", "a-story: decide x (agent, medium)"], null, null, null]);
    const { line: _, ...cells } = d;
    assert.equal(decisionRow(cells), one);
  });

  it("each line has every cell, none empty", () => {
    assert.deepEqual(problemsOf(row("a-1", "2026-12-15", "a"), line("a", 2, { note: "" })), [
      "1 3 cells, not 13 (id, date, story, epic, class, topic, decision, confidence, marks, commits, reviewed, verdict, note)",
      "2 empty cell note: write `-` for none",
    ]);
  });

  it("ids are unique and read <story>-<n>", () => {
    assert.deepEqual(problemsOf(line("a", 1), line("a", 1, { topic: "other" }), row("b-x", ...line("b", 1).split("\t").slice(1))), [
      '2 id "a-1" is on line 1 too',
      '3 id "b-x" is not <story>-<n> (b-1, b-2, …)',
    ]);
  });

  it("story is a well-formed story id, with or without a story file", () => {
    assert.deepEqual(problemsOf(line("executable-grammar-tables", 1)), []);
    assert.match(problemsOf(row("A_b-1", "2026-12-15", "A_b", "-", "review-later", "t", "d.", "high", "-", "-", "-", "-", "-"))[0]!, /^1 story "A_b" is not a story id/);
  });

  it("confidence, class, marks and verdict hold allowed values", () => {
    assert.deepEqual(
      problemsOf(
        line("a", 1, { confidence: "sure" }),
        line("a", 2, { class: "blocking" }),
        line("a", 3, { marks: "tentative" }),
        line("a", 4, { marks: "flagged,flagged" }),
        line("a", 5, { reviewed: "2026-12-15 user", verdict: "maybe" }),
      ).map((p) => p.split(":")[0]!.split(" ").slice(0, 2).join(" ")),
      ["1 confidence", "2 class", "3 marks", "4 marks", "5 verdict"],
    );
  });

  it("checks the date, the epic, the commits and the review cells", () => {
    assert.deepEqual(
      problemsOf(
        line("a", 1, { date: "15 Dec" }),
        line("a", 2, { epic: "decisions" }),
        line("a", 3, { commits: "abc1234;" }),
        line("a", 4, { reviewed: "2026-12-15", verdict: "ok" }),
        line("a", 5, { reviewed: "2026-12-15 user" }),
        line("a", 6, { note: "looks fine" }),
      ).map((p) => p.split(" ").slice(0, 2).join(" ")),
      ["1 date", "2 epic", "3 commits", "4 reviewed", "5 reviewed", "6 a"],
    );
  });

  it("numbers a story's next line past its highest", () => {
    const { decisions } = parseDecisions([line("a", 1), line("a", 3), line("ab", 7)].join("\n"));
    assert.equal(nextDecisionId(decisions, "a"), "a-4");
    assert.equal(nextDecisionId(decisions, "c"), "c-1");
  });

  it("groups the review by story, flagged first, then low, medium, high confidence", () => {
    const { decisions } = parseDecisions(
      [
        line("calm", 1, { confidence: "high" }),
        line("calm", 2, { confidence: "low" }),
        line("busy", 1, { confidence: "high" }),
        line("busy", 2, { confidence: "high", marks: "flagged" }),
        line("busy", 3, { confidence: "medium", reviewed: "2026-12-15 user", verdict: "ok" }),
      ].join("\n"),
    );
    const ids = (all: boolean) => reviewGroups(decisions, all).map((g) => `${g.story}: ${g.decisions.map((d) => d.id).join(" ")}`);
    assert.deepEqual(ids(false), ["busy: busy-2 busy-1", "calm: calm-2 calm-1"]);
    assert.deepEqual(ids(true), ["busy: busy-2 busy-1 busy-3", "calm: calm-2 calm-1"]);
  });

  it("shows a subject with the hash it resolves to", () => {
    const d = parseDecisions(line("a", 1, { marks: "flagged", commits: "abc1234; a: decide b (agent, low); a C2: gone" })).decisions[0]!;
    const hashOf = (s: string) => (s === "a: decide b (agent, low)" ? "def5678" : null);
    assert.deepEqual(decisionLines(d, hashOf), [
      "a-1 [flagged] medium, review-later, 2026-12-15: topic 1",
      "    decision 1.",
      "    commits: abc1234; a: decide b (agent, low) (def5678); a C2: gone (no commit with this subject here)",
    ]);
  });

  it("fills a line's review cells and keeps every other byte", () => {
    const text = [...AGENT_DECISIONS_HEADER, line("a", 1), line("a", 2), ""].join("\n");
    const r = withReview(text, { id: "a-2", verdict: "revert", by: "user", date: "2026-12-16", note: "breaks the rows" });
    assert.ok(typeof r !== "string");
    assert.equal(r.text, [...AGENT_DECISIONS_HEADER, line("a", 1), line("a", 2, { reviewed: "2026-12-16 user", verdict: "revert", note: "breaks the rows" }), ""].join("\n"));
    assert.equal(r.decision.verdict, "revert");
    assert.match(withReview(r.text, { id: "a-2", verdict: "ok", by: "user", date: "2026-12-16", note: null }) as string, /was reviewed on 2026-12-16 by user \(revert\)/);
    assert.match(withReview(text, { id: "a-9", verdict: "ok", by: "user", date: "2026-12-16", note: null }) as string, /has no line `a-9`/);
    assert.match(withReview(text, { id: "a-1", verdict: "ok", by: "user", date: "2026-12-16", note: "a\tb" }) as string, /tab/);
  });

  it("writes a revert's follow-up as the last item", () => {
    const d: AgentDecision = { ...parseDecisions(line("a", 1, { commits: "a: decide b (agent, medium)" })).decisions[0]!, note: "wrong default" };
    const item = revertFollowUp(d, "2026-12-16", () => "def5678");
    assert.equal(item, "- 2026-12-16 (review of `a-1`): revert the agent decision *topic 1* of `a`: decision 1. Its commits: a: decide b (agent, medium) (def5678). The reviewer's note: wrong default.");
    assert.equal(withFollowUp("# F\n\n## Items\n\n- one\n\n", item), `# F\n\n## Items\n\n- one\n${item}\n\n`);
    assert.equal(withFollowUp("## Items\n\n- one\n## Next\n", "- two"), "## Items\n\n- one\n- two\n## Next\n");
    assert.throws(() => withFollowUp("# F\n", item), /no `## Items`/);
    assert.match(revertFollowUp({ ...d, commits: [], note: null }, "2026-12-16", noHash), /decision 1\. Its line names no commit\.$/);
  });

  it("counts the unreviewed lines and lists those an agent reviewed", () => {
    const { decisions } = parseDecisions([line("a", 1), line("a", 2, { reviewed: "2026-12-15 agent", verdict: "ok" }), line("a", 3, { reviewed: "2026-12-15 user", verdict: "ok" })].join("\n"));
    const s = refinementSummary(decisions);
    assert.deepEqual([s.unreviewed, s.byAgent.map((d) => d.id)], [1, ["a-2"]]);
  });
});
