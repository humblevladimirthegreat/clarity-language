// Tests token-report-meta-reads.ts on small transcripts built here and analysed, over a temp checkout root.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";

import { bashPrints, metaReadLines, metaReads, procedureCall } from "./token-report-meta-reads.ts";
import type { MetaReadOptions } from "./token-report-meta-reads.ts";
import { analyse } from "./token-report-parse.ts";
import type { Analysis, Transcript } from "./token-report-parse.ts";

type Call = { name: string; input: Record<string, unknown>; result: string | undefined; error?: boolean };

/** A result of `tok` estimated tokens. */
const text = (tok: number): string => "x".repeat(tok * 3.6);
const stamp = (second: number): string => new Date(Date.UTC(2026, 0, 1, 10, 0, second)).toISOString();

/** A transcript of one API call per tool call (each weighing 150) and a closing text, so that every result is carried. */
function transcript(calls: Call[], over: Partial<Transcript> = {}): Transcript {
  const lines: object[] = [];
  calls.forEach((c, i) => {
    lines.push({ type: "assistant", timestamp: stamp(2 * i), message: { id: `m${i + 1}`, usage: { input_tokens: 100, output_tokens: 10 }, content: [{ type: "tool_use", id: `t${i + 1}`, name: c.name, input: c.input }] } });
    lines.push({ type: "user", timestamp: stamp(2 * i + 1), message: { content: [{ type: "tool_result", tool_use_id: `t${i + 1}`, ...(c.error ? { is_error: true } : {}), content: c.result ?? text(100) }] } });
  });
  lines.push({ type: "assistant", timestamp: stamp(2 * calls.length), message: { id: `m${calls.length + 1}`, usage: { input_tokens: 100, output_tokens: 10 }, content: [{ type: "text", text: "done" }] } });
  return { session: "aaaa1111", sub: false, lines: lines.map((o) => JSON.stringify(o)), start: stamp(0), id: "", desc: "", type: "", parent: null, depth: 0, ...over };
}

const read = (file_path: string, input: Record<string, unknown> = {}, result?: string): Call => ({ name: "Read", input: { file_path, ...input }, result });
const bash = (command: string, result?: string): Call => ({ name: "Bash", input: { command }, result });
/** A subagent's transcript of the given type. */
const sub = (type: string, calls: Call[]): Analysis => analyse(transcript(calls, { sub: true, id: `id-${type}`, type }));
const close = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9;
/** The fixture's folder of the runner's pages and its one page, which the bare name `proc` resolves to. */
const PROCEDURES = ["runner", "docs"].join("/");
const PROC = `${PROCEDURES}/proc.md`;

describe("token-report-meta-reads", () => {
  let root = "";
  let opts: MetaReadOptions = { typeOf: () => "", mainRoot: "" };
  before(() => {
    root = mkdtempSync(join(tmpdir(), "meta-reads-"));
    mkdirSync(join(root, "docs", "meta"), { recursive: true });
    writeFileSync(join(root, "docs", "meta", "a.md"), "line\n".repeat(20));
    mkdirSync(join(root, PROCEDURES), { recursive: true });
    writeFileSync(join(root, PROC), "line\n".repeat(20));
    opts = { typeOf: (a) => (a.sub ? a.type : "conductor"), mainRoot: root };
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  describe("metaReads", () => {
    it("gives one page read whole, in a range and through Bash one row of 3 calls", () => {
      const a = analyse(transcript([read(join(root, "docs/meta/a.md"), {}, text(1000)), read(join(root, "docs/meta/a.md"), { offset: 5, limit: 10 }, text(100)), bash(`cd ${root} && cat docs/meta/a.md`, text(10))]));
      const [type, ...others] = metaReads([a], opts);
      assert.deepEqual([others, type!.type, type!.transcripts, type!.cost, type!.pages.length], [[], "conductor", 1, 4 * 150, 1]);
      const row = type!.pages[0]!;
      assert.deepEqual({ page: row.page, calls: row.calls, whole: row.whole, range: row.range, sections: row.sections, outline: row.outline, tok: row.tok }, { page: "docs/meta/a.md", calls: 3, whole: 2, range: 1, sections: 0, outline: 0, tok: 1110 });
      // Of four API calls, the first result is carried by two later ones, the second by one, the third by none.
      const inputs = a.toolCalls.map((c) => Math.ceil(JSON.stringify(c.input).length / 3.6));
      assert.ok(close(row.carry, inputs[0]! * 2.2 + 1000 * 2.1 + inputs[1]! * 2.1 + 100 * 2 + inputs[2]! * 2));
      assert.ok(close(type!.metaCarry, row.carry));
      assert.ok(close(type!.share, row.carry / 600));
    });

    it("lands a path under a run or unit worktree on the plain path's row", () => {
      const a = analyse(transcript([read(join(root, "docs/meta/a.md")), read(join(root, ".claude/worktrees/run-1/docs/meta/a.md")), read(join(root, "tmp/worktrees/run-1.M1/docs/meta/a.md")), bash(`cd ${root}/tmp/worktrees/run-1.M1 && cat ./docs/meta/a.md`), bash(`sed -n '1,5p' ${root}/.claude/worktrees/run-1/docs/meta/a.md`)]));
      const pages = metaReads([a], opts)[0]!.pages;
      assert.deepEqual(pages.map((p) => [p.page, p.calls, p.whole, p.range]), [["docs/meta/a.md", 5, 4, 1]]);
    });

    it("lists the three places and no page outside them", () => {
      const a = analyse(transcript([read(join(root, "docs/grammar/verbs.md")), read(join(root, "docs/backlog/meta-docs-by-task.md")), bash("cat docs/grammar/verbs.md scripts/a.ts"), read("/home/node/docs/meta/a.md"), read(join(root, "AGENTS.md")), read(join(root, ".claude/agents/worker.md")), read(join(root, "runner/docs/b.md"))]));
      const pages = metaReads([a], opts)[0]!.pages;
      assert.deepEqual(pages.map((p) => p.page).sort(), [".claude/agents/worker.md", "AGENTS.md", "runner/docs/b.md"]);
    });

    it("counts a Read from line 1 with a limit of the page's line count or more as whole", () => {
      const page = join(root, "docs/meta/a.md");
      const kinds = (input: Record<string, unknown>) => {
        const row = metaReads([analyse(transcript([read(page, input)]))], opts)[0]!.pages[0]!;
        return [row.whole, row.range];
      };
      assert.deepEqual(kinds({ limit: 20 }), [1, 0]);
      assert.deepEqual(kinds({ offset: 1, limit: 2000 }), [1, 0]);
      assert.deepEqual(kinds({ offset: 1 }), [1, 0]);
      assert.deepEqual(kinds({ limit: 19 }), [0, 1]);
      assert.deepEqual(kinds({ offset: 2, limit: 2000 }), [0, 1]);
      // A page that is not under the main root has no line count, so a limit never covers it.
      const gone = metaReads([analyse(transcript([read(join(root, "docs/meta/gone.md"), { limit: 5000 })]))], opts)[0]!.pages[0]!;
      assert.deepEqual([gone.whole, gone.range], [0, 1]);
    });

    it("gives sed -n, head, tail, git show and outline each their kind", () => {
      const kind = (command: string) => {
        const row = metaReads([analyse(transcript([bash(command)]))], opts)[0]!.pages[0];
        return row ? [row.page, row.whole, row.range, row.outline] : null;
      };
      assert.deepEqual(kind("sed -n '1,40p' docs/meta/a.md"), ["docs/meta/a.md", 0, 1, 0]);
      assert.deepEqual(kind("head -n 30 docs/meta/a.md"), ["docs/meta/a.md", 0, 1, 0]);
      assert.deepEqual(kind("tail -5 AGENTS.md"), ["AGENTS.md", 0, 1, 0]);
      assert.deepEqual(kind("git show HEAD~2:docs/meta/a.md | wc -l"), ["docs/meta/a.md", 1, 0, 0]);
      assert.deepEqual(kind("npm run -s outline -- docs/meta/a.md --summaries"), ["docs/meta/a.md", 0, 0, 1]);
      assert.deepEqual(kind("npm run outline -- AGENTS.md 2>&1 | tail -30"), ["AGENTS.md", 0, 0, 1]);
      assert.deepEqual(kind("cat docs/meta/a.md | head -5"), ["docs/meta/a.md", 1, 0, 0]);
      assert.equal(kind("cat > docs/meta/a.md"), null);
      assert.equal(kind("echo x >> AGENTS.md; git show HEAD; sed -i 's/a/b/' docs/meta/a.md; grep -n x AGENTS.md"), null);
      assert.equal(kind("cat > tmp/scratch/brief.md <<'EOF'\nnever edit AGENTS.md here\nEOF"), null);
      assert.deepEqual(bashPrints("cd /wt\ncat a.md \\\n  b.md\nhead c.md", root), [{ file: "a.md", kind: "whole" }, { file: "b.md", kind: "whole" }, { file: "c.md", kind: "range" }]);
    });

    it("counts a resolver call: a page alone as an outline, tasks or ids as sections of each page named", () => {
      const rows = (command: string) => metaReads([analyse(transcript([bash(command)]))], opts)[0]!.pages.map((p) => [p.page, p.calls, p.whole, p.range, p.sections, p.outline]);
      assert.deepEqual(rows("npm run -s procedure -- a"), [["docs/meta/a.md", 1, 0, 0, 0, 1]]);
      assert.deepEqual(rows("npm run procedure -- proc 2>&1 | tail -20"), [[PROC, 1, 0, 0, 0, 1]]);
      assert.deepEqual(rows("npm run -s procedure -- proc write-story set-priority"), [[PROC, 1, 0, 0, 1, 0]]);
      assert.deepEqual(rows(`cd ${root} && npm run -s procedure -- ./docs/meta/a.md write-story | head -80`), [["docs/meta/a.md", 1, 0, 0, 1, 0]]);
      assert.deepEqual(rows("npm run -s procedure -- a#one proc#two a#three"), [["docs/meta/a.md", 1, 0, 0, 1, 0], [PROC, 1, 0, 0, 1, 0]]);
      // A name with no page under procedures/ is a page of docs/meta/, as the resolver reads it.
      assert.deepEqual(rows("npm run -s procedure -- gone#one"), [["docs/meta/gone.md", 1, 0, 0, 1, 0]]);
      assert.deepEqual(rows("npm run -s procedure -- --edits docs/meta/a.md --runs backlog"), []);
      assert.deepEqual(rows("npm run -s procedure -- --help"), []);
      assert.deepEqual(rows("npm run -s procedure"), []);
      assert.deepEqual(rows("npm run -s procedure -- a#"), []);
      assert.deepEqual(bashPrints("npm run -s procedure -- a#one a#two proc#x; npm run -s procedure -- proc", root), [{ file: "docs/meta/a.md", kind: "sections" }, { file: PROC, kind: "sections" }, { file: PROC, kind: "outline" }]);
    });

    it("reads the resolver's --no-core with tasks, and a redirect, as a call; --no-core elsewhere, --edits and --runs as none", () => {
      assert.deepEqual(procedureCall(["npm", "run", "-s", "procedure", "--", "proc", "land-story", "--no-core"]), { kind: "tasks", page: "proc", tasks: ["land-story"], noCore: true });
      assert.deepEqual(procedureCall(["npm", "run", "procedure", "--", "proc", "a"]), { kind: "tasks", page: "proc", tasks: ["a"], noCore: false });
      assert.equal(procedureCall(["npm", "run", "procedure", "--", "proc", "--no-core"]), null);
      assert.equal(procedureCall(["npm", "run", "procedure", "--", "--no-core", "proc#x"]), null);
      assert.equal(procedureCall(["npm", "run", "procedure", "--", "proc", "a", "--edits", "x.md"]), null);
      assert.equal(procedureCall(["npm", "run", "procedure", "--", "--runs", "backlog"]), null);
      assert.deepEqual(bashPrints("npm run -s procedure -- proc land-story --no-core 2>&1 | head -60", root), [{ file: PROC, kind: "sections" }]);
      assert.deepEqual(bashPrints("npm run -s procedure -- proc a --no-core >tmp/out.txt 2>/dev/null", root), [{ file: PROC, kind: "sections" }]);
    });

    it("names a call that prints a page more than once by its fullest print: whole, range, sections, outline", () => {
      const row = (command: string) => {
        const p = metaReads([analyse(transcript([bash(command)]))], opts)[0]!.pages[0]!;
        return [p.calls, p.whole, p.range, p.sections, p.outline];
      };
      assert.deepEqual(row("npm run -s outline -- docs/meta/a.md; npm run -s procedure -- a write-story"), [1, 0, 0, 1, 0]);
      assert.deepEqual(row("npm run -s procedure -- a#one; sed -n '1,9p' docs/meta/a.md"), [1, 0, 1, 0, 0]);
      assert.deepEqual(row("npm run -s procedure -- a; npm run -s procedure -- a#one"), [1, 0, 0, 1, 0]);
    });

    it("counts a Bash call that prints two meta pages once for each, splitting its tokens and carry", () => {
      const a = analyse(transcript([bash("cat docs/meta/a.md AGENTS.md src/x.ts; sed -n 1,5p docs/meta/a.md", text(500))]));
      const type = metaReads([a], opts)[0]!;
      assert.deepEqual(type.pages.map((p) => [p.page, p.calls, p.whole, p.range, p.tok]), [["AGENTS.md", 1, 1, 0, 250], ["docs/meta/a.md", 1, 1, 0, 250]]);
      assert.ok(close(type.pages[0]!.carry, a.toolCalls[0]!.carry / 2));
      assert.ok(close(type.metaCarry, a.toolCalls[0]!.carry));
    });

    it("skips a call whose result was an error", () => {
      const a = analyse(transcript([{ ...read(join(root, "docs/meta/gone.md")), error: true }, { ...bash("cat AGENTS.md"), error: true }, read(join(root, "docs/meta/a.md"))]));
      assert.deepEqual(metaReads([a], opts)[0]!.pages.map((p) => [p.page, p.calls]), [["docs/meta/a.md", 1]]);
    });

    it("gives each agent type its own transcripts, cost and share, largest meta carry first", () => {
      const worker = [sub("worker", [read(join(root, "docs/meta/a.md"), {}, text(200))]), sub("worker", [bash("npm test")])];
      const reviewer = sub("reviewer", [read(join(root, "AGENTS.md"), {}, text(900)), read(join(root, "docs/meta/a.md"), {}, text(50))]);
      const main = analyse(transcript([bash("git status")]));
      const types = metaReads([...worker, main, reviewer], opts);
      assert.deepEqual(types.map((t) => [t.type, t.transcripts, t.cost, t.pages.map((p) => p.page)]), [
        ["reviewer", 1, 450, ["AGENTS.md", "docs/meta/a.md"]],
        ["worker", 2, 600, ["docs/meta/a.md"]],
        ["conductor", 1, 300, []],
      ]);
      assert.ok(close(types[0]!.share, (reviewer.toolCalls[0]!.carry + reviewer.toolCalls[1]!.carry) / 450));
      assert.ok(close(types[1]!.share, worker[0]!.toolCalls[0]!.carry / 600));
      assert.equal(types[2]!.share, 0);
    });
  });

  describe("metaReadLines", () => {
    it("prints the shares table, each type's pages, the largest pages and what is counted", () => {
      const worker = sub("worker", [read(join(root, "docs/meta/a.md"), {}, text(20_000)), bash("sed -n 1,9p docs/meta/a.md", text(1000))]);
      const reviewer = sub("reviewer", [read(join(root, "AGENTS.md"), {}, text(60_000)), read(join(root, "docs/meta/a.md"), { limit: 5 }, text(4000))]);
      const main = analyse(transcript([bash("git status")]));
      const lines = metaReadLines([worker, main, reviewer], opts);
      const cells = (line: string) => line.trim().split(/\s+/);
      assert.equal(lines[0], "\n## Meta reads by agent type: transcripts, weighted cost, meta carry, share of the cost");
      assert.deepEqual(lines.slice(1, 5).map((l) => cells(l).slice(0, 2)), [["reviewer", "1"], ["worker", "1"], ["conductor", "1"], ["total", "3"]]);
      assert.deepEqual(cells(lines[3]!), ["conductor", "1", "0k", "0k", "0.0%"]);
      assert.match(cells(lines[1]!)[4]!, /^\d+\.\d%$/);
      assert.equal(cells(lines[4]!)[2], "1k");
      assert.equal(lines[5], "  reviewer: page, calls, whole, range, sections, outline, result tokens, carry");
      assert.deepEqual(lines.slice(6, 8).map((l) => cells(l).slice(0, 7)), [["AGENTS.md", "1", "1", "0", "0", "0", "60k"], ["docs/meta/a.md", "1", "0", "1", "0", "0", "4k"]]);
      assert.equal(lines[8], "  worker: page, calls, whole, range, sections, outline, result tokens, carry");
      assert.deepEqual(cells(lines[9]!).slice(0, 7), ["docs/meta/a.md", "2", "1", "1", "0", "0", "21k"]);
      assert.equal(lines[10], "  largest meta pages over all types: carry, result tokens, calls, page, read by");
      assert.deepEqual(lines.slice(11, 13).map((l) => cells(l).slice(1)), [["60k", "1", "AGENTS.md", "reviewer"], ["25k", "3", "docs/meta/a.md", "worker,", "reviewer"]]);
      assert.match(lines[13]!, /^ {2}counted: tool reads only .*AGENTS\.md as every session loads it.*system prompt/);
      assert.equal(lines.length, 14);
      assert.ok(!lines.some((l) => l.includes("conductor:")), "a type with no meta read has no page table");
    });

    it("prints the first `top` pages of a type and one line for the rest, and the ten largest pages", () => {
      const calls = Array.from({ length: 12 }, (_, i) => read(join(root, `docs/meta/p${String(i).padStart(2, "0")}.md`), {}, text(1000 * (12 - i))));
      const worker = sub("worker", calls);
      const lines = metaReadLines([worker], opts);
      const at = lines.indexOf("  worker: page, calls, whole, range, sections, outline, result tokens, carry");
      assert.deepEqual(lines.slice(at + 1, at + 11).map((l) => l.trim().split(/\s+/)[0]), Array.from({ length: 10 }, (_, i) => `docs/meta/p${String(i).padStart(2, "0")}.md`));
      const restCarry = worker.toolCalls[10]!.carry + worker.toolCalls[11]!.carry;
      assert.equal(lines[at + 11], `    and 2 more pages: carry ${Math.round(restCarry / 1000)}k`);
      const largest = lines.indexOf("  largest meta pages over all types: carry, result tokens, calls, page, read by");
      assert.equal(largest, at + 12);
      assert.equal(lines.length - largest - 2, 10);

      const three = metaReadLines([worker], { ...opts, top: 3 });
      const at3 = three.indexOf("  worker: page, calls, whole, range, sections, outline, result tokens, carry");
      assert.match(three[at3 + 4]!, /^ {4}and 9 more pages: carry \d+k$/);
    });

    it("prints a total and no page when nothing was read", () => {
      const lines = metaReadLines([], opts);
      assert.deepEqual(lines.slice(1, 4).map((l) => l.trim().split(/\s+/)), [["total", "0", "0k", "0k", "0.0%"], ["largest", "meta", "pages", "over", "all", "types:", "carry,", "result", "tokens,", "calls,", "page,", "read", "by"], ["none"]]);
    });
  });
});
