import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  findingsFor,
  fingerprint,
  pageIndexOf,
  pageStartsWith,
  PAGE_CONTENT_PX,
  type SheetLayout,
} from "./cheat-sheet-print.ts";
import { ab } from "../ageben-marks.js";

describe("fingerprint", () => {
  it("drops permalink junk and case", () => {
    assert.equal(fingerprint("Role letters ​"), fingerprint("role letters"));
  });
});

describe("pageStartsWith", () => {
  it("accepts the slice at the top of the page, not a heading that only appears later", () => {
    const cases: Array<[string, string, boolean]> = [
      ["Consonants cheat sheet How consonants are reused", "Consonants cheat sheet", true],
      // The PDF skips the H1: the lead paragraph starts the page.
      ["How consonants are reused. Sounds, names, and digit", "How consonants are reused", true],
      ["Consonants cheat sheet Role letters Endings Root-tail kinds", "Root-tail kinds", false],
    ];
    for (const [page, first, want] of cases) assert.equal(pageStartsWith(page, first), want, first);
  });
});

describe("pageIndexOf", () => {
  it("finds a unique later-page heading", () => {
    const pages = ["consonants cheat sheet role letters", "root-tail kinds a root's last consonant"];
    assert.equal(pageIndexOf(pages, "Root-tail kinds"), 1);
  });

  it("prefers the page of a unique last row when the first row repeats", () => {
    const pages = [
      ab("hooks zexual blohehal everyone at the house", "zexual blohehal"),
      ab("handy phrases ul barl since", "ul barl"),
      ab("hooked joins zexual blohehal everyone at the house hurxal never since then", "zexual blohehal", "hurxal"),
    ];
    assert.equal(pageIndexOf(pages, ab("zexual blohehal everyone at the house", "zexual blohehal"), 2), 2);
  });
});

describe("findingsFor", () => {
  const base = (): SheetLayout => ({
    id: "consonants",
    slices: [
      {
        first: "Consonants cheat sheet",
        firsts: ["Consonants cheat sheet", "How consonants are reused"],
        last: "associates or a group",
        heading: "consonants-cheat-sheet",
        heightPx: 800,
      },
    ],
    tables: [
      {
        firstRow: "Letter Job Stage",
        lastRow: "x continue glue this sentence",
        heading: "role-letters",
        heightPx: 200,
      },
    ],
    pdfPages: [{ text: "Consonants cheat sheet How consonants Role letters Letter Job Stage associates or a group", leftoverPt: 120 }],
    pageContentPx: PAGE_CONTENT_PX,
  });

  it("is clean when one slice fills one PDF page", () => {
    assert.deepEqual(findingsFor(base()), []);
  });

  it("flags an extra PDF page with no marker", () => {
    const sheet = base();
    sheet.pdfPages.push({ text: "Root-tail kinds z creatures", leftoverPt: 400 });
    const kinds = findingsFor(sheet).map((f) => f.kind);
    assert.ok(kinds.includes("unexpected-break"));
  });

  it("flags a table whose rows land on two pages", () => {
    const sheet = base();
    sheet.slices = [
      { first: "Consonants cheat sheet", firsts: ["Consonants cheat sheet"], last: "Letter Job Stage", heading: "h1", heightPx: 900 },
      { first: "x continue", firsts: ["x continue"], last: "associates or a group", heading: "other-jobs", heightPx: 200 },
    ];
    sheet.pdfPages = [
      { text: "Consonants cheat sheet Letter Job Stage z subject", leftoverPt: 10 },
      { text: "x continue associates or a group", leftoverPt: 500 },
    ];
    sheet.tables = [
      {
        firstRow: "Letter Job Stage z subject",
        lastRow: "x continue associates",
        heading: "role-letters",
        heightPx: 400,
      },
    ];
    const kinds = findingsFor(sheet).map((f) => f.kind);
    assert.ok(kinds.includes("split-table") || kinds.includes("table-too-tall"));
  });
});
