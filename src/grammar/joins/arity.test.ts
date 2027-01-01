// The arity grid (arity.ts): each cell names a join series and appears once per ending and item count.
import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { isMemberJob, memberText } from "../../forms/set-jobs.js";
import { pageRelPath } from "../../../docs/grammar/.vitepress/lib/reading-order.js";
import { readRequired } from "../../fs-required.js";
import { pageSections } from "../../lint/learning-order.js";
import { REPO_ROOT } from "../../repo-paths.js";
import { citeProblem } from "../cites.js";
import type { ArityCell } from "../claim-types.js";
import { onEnding } from "../../forms/word-endings.js";
import { ENDING } from "../../grammar/jobs.generated.js";
import { JOIN_ARITY } from "./arity.js";
import { ab } from "../../ageben-marks.js";

const sectionsOf = (page: string) => {
  const markdown = readRequired(join(REPO_ROOT, "docs/grammar", pageRelPath(page)));
  return { ...pageSections(page, markdown), markdown };
};

describe("JOIN_ARITY", () => {
  it("names only join series, each vowel × ending × item count once", () => {
    const seen = new Set<string>();
    for (const c of JOIN_ARITY) {
      assert.ok(isMemberJob("parser.JOIN_SERIES", c.series), `${c.series} is not a join series`);
      const key = `${c.series} ${c.ending}/${c.items}`;
      assert.ok(!seen.has(key), `${key} twice`);
      seen.add(key);
    }
  });

  it("cites the sentence that teaches each fixed phrase, and quotes what the page holds", () => {
    const cells: readonly ArityCell[] = JOIN_ARITY;
    for (const c of cells) {
      if (c.idiom) assert.ok(c.cite, `${c.series} ${c.ending}/${c.items} is a fixed phrase with no cite`);
      if (!c.cite) continue;
      for (const anchor of [c.cite.anchor, ...(c.cite.exceptionTo ? [c.cite.exceptionTo] : [])]) assert.equal(citeProblem({ anchor }, sectionsOf), undefined);
      assert.equal(citeProblem(c.cite, sectionsOf), undefined);
    }
  });

  it(ab("puts the -r ending on one-vowel joins only", "-r"), () => {
    for (const c of JOIN_ARITY) if (c.ending === "resume") assert.equal(memberText("parser.JOIN_SERIES", c.series).length, 1, onEnding(`z${memberText("parser.JOIN_SERIES", c.series)}`, ENDING.resume));
  });
});
