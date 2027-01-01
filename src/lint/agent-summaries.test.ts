import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { lintAgebenMarkdown } from "./ageben-words.js";
import {
  formSetAside,
  headingSummaries,
  lintAgentSummaries,
  summaryBodiesOnly,
  summaryFormMisses,
  summaryPageKind,
  teachingHeadings,
} from "./agent-summaries.js";
import { grammarHeadings } from "./grammar-anchors.js";
import { BLOCK_END, BLOCK_START } from "../grammar/render.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { GRAMMAR_DIR } from "../repo-paths.js";
import { ab } from "../ageben-marks.js";

/** The concrete ending as a page writes it, bare. */
const CONCRETE = onEnding("-", ENDING.concrete);
const S = (text: string) => `<!-- Agent summary: ${text} -->`;

const stagePage = [
  "# Can {#can}",
  "",
  "### Ability {#ability}",
  S("`xa` = can."),
  "Say `xa`.",
  "#### Can be",
  "",
  "### Fallback {#fallback}",
  '<a id="old-fallback"></a>',
  "",
  S("`oda` when there is no verb."),
  "Use `oda`.",
  "### Practice {#practice}",
  "",
  "#### Fix it",
  "",
].join("\n");

describe("summaryPageKind", () => {
  it("sorts grammar pages", () => {
    assert.equal(summaryPageKind("beginner/clause.md"), "stage");
    assert.equal(summaryPageKind("say-tense.md"), "recipe");
    assert.equal(summaryPageKind("english.md"), "recipe");
    assert.equal(summaryPageKind("claritish/could-be.md"), "lesson");
    assert.equal(summaryPageKind("claritish/index.md"), undefined);
    assert.equal(summaryPageKind("claritish/cheat-sheet.md"), undefined);
    assert.equal(summaryPageKind("terminology.md"), undefined);
  });
});

describe("headingSummaries", () => {
  it("finds a summary directly under a heading, past blank and <a id> lines", () => {
    const got = headingSummaries(stagePage).map((a) => [a.heading.title, a.text]);
    assert.deepEqual(got, [
      ["Can", undefined],
      ["Ability", "`xa` = can."],
      ["Can be", undefined],
      ["Fallback", "`oda` when there is no verb."],
      ["Practice", undefined],
      ["Fix it", undefined],
    ]);
  });
});

describe("teachingHeadings", () => {
  it("stage: H3s outside Practice and See also", () => {
    assert.deepEqual(teachingHeadings("stage", grammarHeadings(stagePage)).map((h) => h.title), ["Ability", "Fallback"]);
  });
  it("recipe: H3s, and H2s with no H3 under them, outside Practice", () => {
    const md = ["# R", "## Area", "### Job", "#### Detail", "## Lone area", "#### Note", "## Practice", "### Block"].join("\n");
    assert.deepEqual(teachingHeadings("recipe", grammarHeadings(md)).map((h) => h.title), ["Job", "Lone area"]);
  });
  it("lesson: H2s except The gap, Examples and Practice", () => {
    const md = ["# L", "## The gap", "## The forms", "### Table", "## Examples", "## Practice"].join("\n");
    assert.deepEqual(teachingHeadings("lesson", grammarHeadings(md)).map((h) => h.title), ["The forms"]);
  });
});

describe("lintAgentSummaries", () => {
  it("passes a covered stage page", () => {
    assert.deepEqual(lintAgentSummaries("beginner/can.md", stagePage), []);
  });
  it("needs every teaching heading once the page has one summary", () => {
    const md = stagePage.replace(S("`oda` when there is no verb."), "");
    assert.deepEqual(
      lintAgentSummaries("beginner/can.md", md).map((f) => [f.line + 1, f.kind]),
      [[8, "coverage"]],
    );
  });
  it("needs summaries on a page with none when its kind is required, as every stage page is", () => {
    const md = "# P\n\n### A\n\ntext\n";
    assert.deepEqual(
      lintAgentSummaries("beginner/p.md", md).map((f) => f.kind),
      ["coverage"],
    );
    assert.deepEqual(lintAgentSummaries("beginner/p.md", md, new Set()), []);
  });
  it("rejects a summary under Practice or a heading inside it", () => {
    const md = ["# P", "### Practice", S("drill."), "#### Fix it", S("fix.")].join("\n");
    assert.deepEqual(
      lintAgentSummaries("terminology.md", md).map((f) => [f.line + 1, f.kind]),
      [
        [3, "placement"],
        [5, "placement"],
      ],
    );
  });
  it("rejects a second summary, one not under a heading, and a malformed one", () => {
    const md = ["<!-- read-by", "x -->", S("before the H1."), "# P", S("one."), S("two."), "", "text", "<!-- agent summary: loose -->"].join("\n");
    assert.deepEqual(
      lintAgentSummaries("terminology.md", md).map((f) => [f.line + 1, f.kind]),
      [
        [3, "placement"],
        [6, "placement"],
        [9, "format"],
      ],
    );
  });
  it("holds a recipe page, whose summaries are written by hand, to the format, the placement, the coverage and the forms", () => {
    const md = ["# R", "### Say A", S(ab("`xom`.")), "", "Use `oda`.", "### Say B", "", "Text.", S("loose."), "### Say C", "<!-- agent summary: small -->", "", "Prose."].join("\n");
    assert.deepEqual(
      lintAgentSummaries("say-things.md", md).map((f) => `${f.kind} ${f.line + 1}`).sort(),
      ["coverage 10", "coverage 6", "form 3", "format 11", "placement 9"],
    );
  });
  it("fails a summary form its section does not hold, on any page", () => {
    const md = stagePage.replace("Use `oda`.", "Use the fallback.");
    const findings = lintAgentSummaries("beginner/can.md", md);
    assert.deepEqual(
      findings.map((f) => [f.line + 1, f.kind]),
      [[11, "form"]],
    );
    assert.match(findings[0]!.detail, /`oda`/);
    assert.deepEqual(
      lintAgentSummaries("terminology.md", ["# P", "### A", S(ab("`xom`.")), "", "Prose."].join("\n")).map((f) => [f.line + 1, f.kind]),
      [[3, "form"]],
    );
  });
  it("fails a labelled memory cue on a stage page, and passes a summary with none", () => {
    const withText = (text: string) => stagePage.replace("`xa` = can.", text);
    for (const text of ["`xa` = can. Cue: `xa` ≈ add.", "`xa` = can (cue: a key).", "Cues: `xa` ≈ add.", "Memory aid: a key."]) {
      assert.deepEqual(lintAgentSummaries("beginner/can.md", withText(text)).map((f) => [f.line + 1, f.kind]), [[4, "cue"]], text);
    }
    assert.deepEqual(lintAgentSummaries("beginner/can.md", withText("`xa` ≈ *can*, as a rule.")), []);
    assert.deepEqual(lintAgentSummaries("terminology.md", ["# P", "### A", S("Cue = a table column.")].join("\n")), []);
  });
  it("ignores fenced examples", () => {
    const md = ["# P", "", "```md", "### MAY", S("x."), "```"].join("\n");
    assert.deepEqual(lintAgentSummaries("terminology.md", md), []);
  });
  it("covers every Claritish lesson today", () => {
    const md = readFileSync(join(GRAMMAR_DIR, "claritish", "could-be.md"), "utf8");
    assert.deepEqual(lintAgentSummaries("claritish/could-be.md", md), []);
    assert.ok(headingSummaries(md).filter((a) => a.text).length >= 3);
  });
});

describe("summaryBodiesOnly", () => {
  it("keeps only summary bodies, at their offsets, so the Ageben checks see their spans", () => {
    const md = ["# P", "### A", S("`xa` and `abababa`."), "Prose `zzzq`."].join("\n");
    const bodies = summaryBodiesOnly(md);
    assert.equal(bodies.length, md.length);
    assert.equal(bodies.split("\n")[3]!.trim(), "");
    const tokens = lintAgebenMarkdown(bodies, loadDefaultTables()).map((i) => i.token);
    assert.deepEqual(tokens, ["abababa"]);
  });
});

describe("summaryFormMisses", () => {
  const misses = (lines: string[]) => summaryFormMisses(lines.join("\n")).map((m) => [m.line + 1, m.form]);

  it("passes a form its section holds, whitespace-normalised", () => {
    assert.deepEqual(misses(["# P", "### A", S(ab("`zazozon  vezuyol.` = Azozon is here.", "Azozon")), "", ab("Say `zazozon", "zazozon"), ab("vezuyol.` here.", "vezuyol")]), []);
  });
  it("reports a form its section does not hold, at the summary's line", () => {
    assert.deepEqual(misses(["# P", "### A", S(ab("`xam` and `xom`.")), "", ab("Only `xam`."), "### B", ab("`xom` is here, too late.")]), [[3, ab("xom")]]);
  });
  it("finds a form held only by the row block", () => {
    const block = [BLOCK_START, "rows: 1 (src/grammar/x.ts)", ab("form thahul = because.fault", "thahul"), BLOCK_END];
    assert.deepEqual(misses(["# P", "### A", S(ab("`thahul` = fault.")), ...block, "", "Prose."]), []);
  });
  it("counts a form only as a whole word, not inside a longer one", () => {
    assert.deepEqual(misses(["# P", "### A", S(ab("`ua`, `#2`, `gral`.")), "", ab("Say `hual`, `#2xROOT` and `gralx`.")]), [[3, "ua"], [3, "#2"], [3, ab("gral")]]);
    assert.deepEqual(misses(["# P", "### A", S("`ua`, `#2xROOT`, `bl-`."), "", "Write `ua` or **`#2xROOT`**.", "> z-dog | bl-house"]), []);
  });
  it("counts a form of letters alone only in the section's code, not as an English word", () => {
    // The English word, which a form of the tree may be spelled as.
    const on = "on";
    const gorel = onEnding("gore", ENDING.concrete);
    assert.deepEqual(misses(["# P", "### A", S(`\`${on}\` and \`a\`.`), "", `Sit ${on} a chair.`]), [[3, on], [3, "a"]]);
    assert.deepEqual(misses(["# P", "### A", S(`\`${on}\` and \`${gorel}\`.`), "", ab(`Say \`${on}\`, then <code>zagayul ${gorel} bl@&lt;Sam&gt;.</code>`, "zagayul")]), []);
    const block = [BLOCK_START, ab("form hual = always", "hual"), BLOCK_END];
    assert.deepEqual(misses(["# P", "### A", S(ab("`grammar` and `hual`.")), ...block, "", "Prose."]), [[3, "grammar"]]);
  });
  it("takes a bare ending as shown by a word of the code that ends in it, not by an English word", () => {
    assert.deepEqual(misses(["# P", "### A", S(ab("`-l` and `-m`.", "-l", "-m")), "", ab("A small vowel-like item with `zodozel`, from `zomal`.")]), [[3, "-m"]]);
  });
  it("finds a form in a subsection under the summary's heading", () => {
    assert.deepEqual(misses(["# P", "### A", S("`xamu`."), "", "#### Deeper", "", "Say `xamu`."]), []);
  });
  it("does not look in fenced code", () => {
    assert.deepEqual(misses(["# P", "### A", S("`xamu`."), "", "```text", "xamu", "```"]), [[3, "xamu"]]);
  });
  it("sets aside letter notation, patterns with …, and spans read as English", () => {
    assert.deepEqual(misses(["# P", "### A", S(ab("`/th/` then `/h/ /w/`; `al …`; `ROOT`, `vowel`.")), "", "Prose."]), []);
    assert.equal(formSetAside("/th/"), "letter-notation");
    assert.equal(formSetAside(ab("thevemem … thahum blarl …")), "ellipsis");
    assert.equal(formSetAside("ROOT"), "not-ageben");
    assert.equal(formSetAside("vowel"), "not-ageben");
  });
  it("counts a bare ending, a template and a code name as forms", () => {
    assert.deepEqual(misses(["# P", "### A", S(`\`${CONCRETE}\`, \`+NxROOT\`, \`unpickedHost\`.`), "", "Prose."]), [
      [3, CONCRETE],
      [3, "+NxROOT"],
      [3, "unpickedHost"],
    ]);
  });
});

describe("headingSummaries — tags", () => {
  it("reads a tagged span in a summary as the untagged one", () => {
    const got = headingSummaries("### Ability {#ability}\n<!-- Agent summary: `xa`{data-form=none} = can. -->\n").map((a) => a.text);
    assert.deepEqual(got, ["`xa` = can."]);
  });
});
