import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hashRowsOf, movedFromOf, movedFromSpan, pageKeyOfFile, pageMovesOf, withHashRows, type GrammarPage } from "./moved-from.js";

const page = (file: string, front: string, body = "# T\n"): GrammarPage => ({
  file,
  key: pageKeyOfFile(file),
  markdown: front ? `---\n${front}---\n\n${body}` : body,
});

const pages = [
  page(
    "beginner/joins.md",
    "band: beginner\nmovedFrom:\n  - from: /coordination.html\n    note: renamed\n  - from: /joins.html#intermediate\n  - from: /old.html#x\n    to: y\n",
  ),
  page("cheat-sheets/roles.md", "movedFrom:\n  - from: /cheat-sheets/roles-comparing.html\n"),
  page("intermediate/try.md", "band: intermediate\n"),
];

describe("pageKeyOfFile", () => {
  it("drops a band folder and keeps any other", () => {
    assert.equal(pageKeyOfFile("intermediate/try.md"), "try.md");
    assert.equal(pageKeyOfFile("cheat-sheets/roles.md"), "cheat-sheets/roles.md");
    assert.equal(pageKeyOfFile("purpose.md"), "purpose.md");
  });
});

describe("movedFrom entries", () => {
  it("reads hash rows from retired fragments", () => {
    assert.deepEqual(hashRowsOf(pages), [
      { page: "joins.md", hash: "intermediate", to: "joins.md" },
      { page: "old.md", hash: "x", to: "joins.md", toHash: "y" },
    ]);
  });
  it("reads public page moves from retired pages", () => {
    assert.deepEqual(pageMovesOf(pages), [
      { from: "/grammar/coordination.html", to: "/grammar/joins.html", note: "renamed" },
      { from: "/grammar/cheat-sheets/roles-comparing.html", to: "/grammar/cheat-sheets/roles.html" },
    ]);
  });
  it("throws on an entry with no from route", () => {
    assert.throws(() => movedFromOf("---\nmovedFrom:\n  - to: x\n---\n"), /from route/);
  });
});

describe("movedFromSpan", () => {
  it("spans the movedFrom block only", () => {
    const md = pages[0]!.markdown;
    const span = movedFromSpan(md)!;
    assert.ok(md.slice(span.start, span.end).startsWith("movedFrom:\n"));
    assert.ok(md.slice(span.start, span.end).endsWith("    to: y\n"));
    assert.equal(movedFromSpan(pages[2]!.markdown), undefined);
  });
});

describe("withHashRows", () => {
  it("rewrites only the pages whose rows change, keeping retired pages first", () => {
    const changed = withHashRows(pages, [
      { page: "joins.md", hash: "intermediate", to: "joins.md" },
      { page: "joins.md", hash: "lists", to: "try.md", toHash: "lists" },
    ]);
    assert.deepEqual(changed.map((p) => p.file), ["beginner/joins.md", "intermediate/try.md"]);
    assert.deepEqual(movedFromOf(changed[0]!.markdown), [
      { from: "/coordination.html", note: "renamed" },
      { from: "/joins.html#intermediate" },
    ]);
    assert.equal(changed[1]!.markdown, "---\nband: intermediate\nmovedFrom:\n  - from: /joins.html#lists\n    to: lists\n---\n\n# T\n");
  });
  it("adds a fence to a page with none", () => {
    const [out] = withHashRows([page("claritish/learn.md", "")], [{ page: "claritish/old.md", hash: "a", to: "claritish/learn.md" }]);
    assert.equal(out!.markdown, "---\nmovedFrom:\n  - from: /claritish/old.html#a\n---\n\n# T\n");
  });
  it("throws on a row that lands on no page", () => {
    assert.throws(() => withHashRows(pages, [{ page: "a.md", hash: "b", to: "gone.md" }]), /no grammar page gone\.md/);
  });
});
