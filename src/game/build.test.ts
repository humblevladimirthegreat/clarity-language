import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { buildGateData, readPage, ruleFromFix } from "./build.js";
import type { RecastRule } from "./recast.js";
import { memberText } from "../forms/set-jobs.js";
import { asSpelling } from "../forms/spelling.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

// Made-up roots: only the word shape matters here.
const fix = (wrong: string, right: string) => ruleFromFix(wrong, right, "why", "page.md#fix", "kind");

describe("ruleFromFix", () => {
  it("reads a role-letter, ending, word or front slip, and skips one that is not one edit", () => {
    const rule = (kind: RecastRule["kind"], from: string, to: string): RecastRule => ({ kind, from, to, errorKind: "kind", source: "page.md#fix", why: "why" });
    const letters = (ending: "concrete" | "abstract"): string => memberText("parser.WORD_ENDING_CONSTRUCTIONS", ending);
    const table: [string, string, ReturnType<typeof fix>][] = [
      [ab("zababal vowowol el dababal."), ab("zababal vowowol el blababal."), rule("prefix", "d", "bl")],
      [ab("ababal"), ab("ababam"), rule("ending", letters(ENDING.concrete), letters(ENDING.abstract))],
      [ab("zababal yol vowowol."), ab("zababal yul vowowol."), rule("word", ab("yol"), ab("yul"))],
      [ab("zababal vowowol yel."), ab("yel zababal vowowol."), rule("front", "y", "")],
      [ab("zababal vowowol."), ab("zababal dububul vowowol."), undefined],
    ];
    for (const [wrong, right, want] of table) assert.deepEqual(fix(wrong, right), want, wrong);
  });
});

describe("buildGateData", () => {
  const tables = loadDefaultTables();
  const nowhere = "no-such-page.md#no-such-section";

  it("throws on a missing path page", () => {
    assert.throws(() => readPage("no-such-page.md"), /no-such-page\.md/);
  });

  it("throws on a construction anchor that does not resolve", () => {
    const [key, row] = [...tables.overlays][0]!;
    const overlays = new Map([...tables.overlays, [`${key}-x`, { ...row, senseForm: asSpelling(`${row.senseForm}x`), anchor: nowhere }]]);
    assert.throws(() => buildGateData({ ...tables, overlays }), /construction overlay\..*no-such-page\.md#no-such-section/);
  });

  it("throws on a core root whose anchor does not resolve", () => {
    const [, row] = [...tables.published].find(([, r]) => r.core)!;
    const published = new Map([...tables.published, ["zzz", { ...row, root: "zzz", core: nowhere }]]);
    assert.throws(() => buildGateData({ ...tables, published }), /core root zzz: anchor no-such-page\.md#no-such-section/);
  });
});
