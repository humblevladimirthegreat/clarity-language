import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";

import type { HashRedirect } from "../../docs/grammar/.vitepress/lib/hash-redirect.js";
import { loadHashRows, movedFromOf } from "../../src/lint/moved-from.js";
import { applyHashMoves, planHashMoves, writeMovedPages } from "./hash-rows.ts";
import { applyMaps } from "./link-rewrite.ts";
import { emptiedPageSteps, moveHeadings } from "./move-heading.ts";

const FROM = `---
band: intermediate
---

# Rank joins {#rank-joins}

### Rank joins {#rank}

See [respectively](#respectively).

### Respectively {#respectively}

<a id="respectively-table"></a>

Back to [rank](#rank).

#### Nested {#resp-nested}

Detail.

### Fence nesting {#fence-nesting}

Fences.

### Practice {#intermediate-practice}

Drill.
`;

const INTO = `---
band: intermediate
---

# List structure {#list-structure}

### Shared after the join {#shared}

Shared. See [respectively](rank-joins.md#respectively).

### Practice {#intermediate-practice}

Drill.
`;

const base = { fromPage: "rank-joins.md", fromMarkdown: FROM, intoPage: "list-structure.md", intoMarkdown: INTO };

describe("moveHeadings", () => {
  const result = moveHeadings({ ...base, ids: ["respectively"], placement: { end: true } });

  it("cuts the H3 with its H4s and <a id>s, and lands it before Practice", () => {
    assert.doesNotMatch(result.from, /### Respectively/);
    assert.match(result.from, /### Fence nesting \{#fence-nesting\}/);
    assert.match(result.from, /### Practice \{#intermediate-practice\}/);
    const at = result.into.indexOf("### Respectively {#respectively}");
    assert.ok(at > result.into.indexOf("### Shared after the join"));
    assert.ok(at < result.into.indexOf("### Practice"));
    assert.match(result.into, /<a id="respectively-table"><\/a>/);
    assert.match(result.into, /#### Nested \{#resp-nested\}/);
    assert.deepEqual(result.movedIds, ["respectively", "resp-nested", "respectively-table"]);
  });

  it("rewrites same-page links on both sides", () => {
    assert.match(result.from, /See \[respectively\]\(list-structure\.md#respectively\)/);
    assert.match(result.into, /Back to \[rank\]\(rank-joins\.md#rank\)/);
    assert.match(result.into, /See \[respectively\]\(#respectively\)/);
  });

  it("maps every moved id for the repo-wide rewrite", () => {
    assert.equal(result.linkMap.get("rank-joins.md#respectively"), "list-structure.md#respectively");
    assert.equal(result.linkMap.get("rank-joins.md#resp-nested"), "list-structure.md#resp-nested");
    assert.equal(result.linkMap.get("rank-joins.md#fence-nesting"), undefined);
  });

  it("places clusters with --after and --before, in source order", () => {
    const after = moveHeadings({ ...base, ids: ["fence-nesting", "respectively"], placement: { after: "shared" } });
    const resp = after.into.indexOf("### Respectively");
    const fence = after.into.indexOf("### Fence nesting");
    assert.ok(after.into.indexOf("### Shared") < resp && resp < fence && fence < after.into.indexOf("### Practice"));
    const before = moveHeadings({ ...base, ids: ["fence-nesting"], placement: { before: "shared" } });
    assert.ok(before.into.indexOf("### Fence nesting") < before.into.indexOf("### Shared"));
  });

  it("refuses headings without {#id}, and prints the slug to add", () => {
    const bare = FROM.replace("### Fence nesting {#fence-nesting}", "### Fence nesting");
    assert.throws(
      () => moveHeadings({ ...base, fromMarkdown: bare, ids: ["fence-nesting"], placement: { end: true } }),
      /"Fence nesting" needs \{#fence-nesting\}/,
    );
  });

  it("refuses Practice, H4s, id clashes, and emptying the source", () => {
    const one = { ...base, placement: { end: true } as const };
    assert.throws(() => moveHeadings({ ...one, ids: ["intermediate-practice"] }), /Practice heading/);
    assert.throws(() => moveHeadings({ ...one, ids: ["resp-nested"] }), /is H4/);
    assert.throws(
      () => moveHeadings({ ...one, intoMarkdown: INTO.replace("{#shared}", "{#respectively}"), ids: ["respectively"] }),
      /already has #respectively/,
    );
    assert.throws(() => moveHeadings({ ...one, ids: ["rank", "respectively", "fence-nesting"] }), /no taught H3 left/);
    assert.throws(() => moveHeadings({ ...base, ids: ["rank"], placement: { after: "intermediate-practice" } }), /not a taught H3/);
  });
});

describe("applyHashMoves", () => {
  const rows: HashRedirect[] = [
    { page: "joins.md", hash: "intermediate", to: "rank-joins.md" },
    { page: "old.md", hash: "respectively", to: "rank-joins.md" },
    { page: "other.md", hash: "x", to: "rank-joins.md", toHash: "respectively" },
    { page: "list-structure.md", hash: "fence-nesting", to: "rank-joins.md", toHash: "fence-nesting" },
  ];

  it("adds a hash-keeping row and repoints rows that land on the moved id", () => {
    const { rows: out } = applyHashMoves(rows, [
      { from: "rank-joins.md", id: "respectively", into: "list-structure.md", toId: "respectively" },
    ]);
    assert.deepEqual(out, [
      { page: "joins.md", hash: "intermediate", to: "rank-joins.md" },
      { page: "old.md", hash: "respectively", to: "list-structure.md", toHash: "respectively" },
      { page: "other.md", hash: "x", to: "list-structure.md", toHash: "respectively" },
      { page: "list-structure.md", hash: "fence-nesting", to: "rank-joins.md", toHash: "fence-nesting" },
      { page: "rank-joins.md", hash: "respectively", to: "list-structure.md", toHash: "respectively" },
    ]);
  });

  it("drops a row whose old fragment is live again, and never duplicates a row", () => {
    const { rows: out } = applyHashMoves(rows, [
      { from: "rank-joins.md", id: "fence-nesting", into: "list-structure.md", toId: "fence-nesting" },
    ]);
    assert.equal(out.filter((r) => r.page === "list-structure.md").length, 0);
    const again = applyHashMoves(out, [
      { from: "rank-joins.md", id: "fence-nesting", into: "set-joins.md", toId: "fence-nesting" },
    ]).rows;
    assert.deepEqual(
      again.filter((r) => r.page === "rank-joins.md"),
      [{ page: "rank-joins.md", hash: "fence-nesting", to: "set-joins.md", toHash: "fence-nesting" }],
    );
  });

  it("records a renamed id on the same page", () => {
    const { rows: out } = applyHashMoves([], [
      { from: "sentence-linkers.md", id: "old-periods", into: "sentence-linkers.md", toId: "past-a-period" },
    ]);
    assert.deepEqual(out, [{ page: "sentence-linkers.md", hash: "old-periods", to: "sentence-linkers.md", toHash: "past-a-period" }]);
    assert.throws(() => applyHashMoves([], [{ from: "a.md", id: "x", into: "a.md", toId: "x" }]), /onto itself/);
  });
});

/**
 * A fixture repo under a temp dir: `docs/grammar/` with the given pages, and each registry file a mover once wrote
 * as a decoy (keyed by its path under the fixture root), which a write must leave as it is.
 */
function fixtureRepo(pages: Record<string, string>): { root: string; dir: string; decoys: Map<string, string> } {
  const root = mkdtempSync(join(tmpdir(), "move-heading-"));
  const dir = join(root, "docs", "grammar");
  const decoys = new Map([
    ["docs/grammar/.vitepress/lib/hash-redirect.ts", "export const hashRedirects = []\n"],
    ["docs/grammar/.vitepress/lib/reading-order.json", '{\n  "intermediateUnits": []\n}\n'],
    ["docs/meta/procedures/drill-generation.md", "# Drill generation\n"],
  ]);
  const files = [...Object.entries(pages).map(([file, text]) => [`docs/grammar/${file}`, text] as const), ...decoys];
  for (const [file, text] of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  return { root, dir, decoys };
}

describe("move-heading --write (planHashMoves, writeMovedPages)", () => {
  const RANK = FROM.replace("band: intermediate\n", "band: intermediate\nmovedFrom:\n  - from: /joins.html#rank\n    to: rank\n");
  const OTHER = "---\nband: beginner\nmovedFrom:\n  - from: /older.html#respectively\n    to: respectively\n---\n\n# Other {#other}\n";
  let fixture: ReturnType<typeof fixtureRepo>;
  before(() => {
    fixture = fixtureRepo({ "intermediate/rank-joins.md": RANK, "intermediate/list-structure.md": INTO, "beginner/other.md": OTHER });
  });
  after(() => rmSync(fixture.root, { recursive: true, force: true }));
  const read = (file: string) => readFileSync(join(fixture.dir, file), "utf8");

  it("writes the two pages and the moved id as movedFrom on the target, and no registry file", () => {
    const result = moveHeadings({ ...base, fromMarkdown: RANK, ids: ["respectively"], placement: { end: true } });
    assert.equal(result.emptied, false);
    const moves = [{ from: "rank-joins.md", id: "respectively", into: "list-structure.md", toId: "respectively" }];
    const hash = planHashMoves(moves, fixture.dir);
    assert.deepEqual(hash.notes, ["add rank-joins.md#respectively → list-structure.md#respectively"]);
    const pages = [
      { file: "intermediate/rank-joins.md", markdown: result.from },
      { file: "intermediate/list-structure.md", markdown: result.into },
    ];
    assert.deepEqual(writeMovedPages(pages, hash.rows, fixture.dir), ["intermediate/rank-joins.md", "intermediate/list-structure.md"]);
    const into = read("intermediate/list-structure.md");
    assert.match(into, /^---\nband: intermediate\nmovedFrom:\n {2}- from: \/rank-joins\.html#respectively\n {4}to: respectively\n---\n/);
    assert.match(into, /### Respectively \{#respectively\}/);
    const from = read("intermediate/rank-joins.md");
    assert.deepEqual(movedFromOf(from), [{ from: "/joins.html#rank", to: "rank" }]);
    assert.doesNotMatch(from, /### Respectively/);
    assert.equal(read("beginner/other.md"), OTHER);
    for (const [file, text] of fixture.decoys) assert.equal(readFileSync(join(fixture.root, file), "utf8"), text, file);
    assert.deepEqual(loadHashRows(fixture.dir), [
      { page: "older.md", hash: "respectively", to: "other.md", toHash: "respectively" },
      { page: "rank-joins.md", hash: "respectively", to: "list-structure.md", toHash: "respectively" },
      { page: "joins.md", hash: "rank", to: "rank-joins.md", toHash: "rank" },
    ]);
  });

  it("--emptying moves a page's last taught H3s, rewrites its links and writes their hash rows", () => {
    const own = fixtureRepo({ "intermediate/rank-joins.md": FROM, "intermediate/list-structure.md": INTO });
    try {
      const ids = ["rank", "respectively", "fence-nesting"];
      assert.throws(() => moveHeadings({ ...base, ids, placement: { end: true } }), /no taught H3 left/);
      const result = moveHeadings({ ...base, ids, placement: { end: true }, emptying: true });
      assert.doesNotMatch(result.from, /^### (?!Practice)/m);
      assert.equal(result.emptied, true);
      const steps = emptiedPageSteps("rank-joins.md", "list-structure.md");
      assert.match(steps[0]!, /`- from: \/rank-joins\.html` to the `movedFrom` of list-structure\.md/);
      for (const want of [/reading-order\.json.*git rm/, /`judged`.*page-refs -- rank-joins/, /level review: drop rank-joins's item/, /test-doc-reads -- --write/]) {
        assert.ok(steps.some((s) => want.test(s)), String(want));
      }
      assert.match(result.into, /### Rank joins \{#rank\}[^]*### Fence nesting \{#fence-nesting\}[^]*### Practice/);
      assert.equal(result.linkMap.get("rank-joins.md#fence-nesting"), "list-structure.md#fence-nesting");
      const hash = planHashMoves(result.movedIds.map((id) => ({ from: "rank-joins.md", id, into: "list-structure.md", toId: id })), own.dir);
      const pages = [
        { file: "intermediate/rank-joins.md", markdown: result.from },
        { file: "intermediate/list-structure.md", markdown: result.into },
      ];
      writeMovedPages(pages, hash.rows, own.dir);
      assert.deepEqual(
        movedFromOf(readFileSync(join(own.dir, "intermediate/list-structure.md"), "utf8")).map((r) => r.to),
        ["rank", "respectively", "resp-nested", "respectively-table", "fence-nesting"],
      );
    } finally {
      rmSync(own.root, { recursive: true, force: true });
    }
  });

  it("--record-only moves an older row that landed on the moved id onto the page it now lands on", () => {
    const moves = [{ from: "list-structure.md", id: "respectively", into: "other.md", toId: "moved-again" }];
    const hash = planHashMoves(moves, fixture.dir);
    assert.deepEqual(writeMovedPages([], hash.rows, fixture.dir), ["beginner/other.md", "intermediate/list-structure.md"]);
    assert.deepEqual(movedFromOf(read("intermediate/list-structure.md")), []);
    assert.doesNotMatch(read("intermediate/list-structure.md"), /movedFrom/);
    assert.deepEqual(movedFromOf(read("beginner/other.md")), [
      { from: "/older.html#respectively", to: "respectively" },
      { from: "/rank-joins.html#respectively", to: "moved-again" },
      { from: "/list-structure.html#respectively", to: "moved-again" },
    ]);
    for (const [file, text] of fixture.decoys) assert.equal(readFileSync(join(fixture.root, file), "utf8"), text, file);
  });
});

describe("applyMaps (repo link rewrite)", () => {
  const map = new Map([["rank-joins.md#respectively", "list-structure.md#respectively"]]);

  it("rewrites relative, rooted and bare refs", () => {
    const md = "[a](rank-joins.md#respectively) [b](/rank-joins#respectively) [c](./rank-joins.html#respectively) `rank-joins.md#respectively`";
    const { text, changes } = applyMaps(md, "/repo/docs/grammar/beginner/x.md", map);
    assert.equal(
      text,
      "[a](list-structure.md#respectively) [b](/list-structure#respectively) [c](./list-structure.html#respectively) `list-structure.md#respectively`",
    );
    assert.equal(changes.length, 4);
    const csv = applyMaps('row,"rank-joins.md#respectively"', "/repo/data/lexicon-overlays.csv", map);
    assert.equal(csv.text, 'row,"list-structure.md#respectively"');
  });
});
