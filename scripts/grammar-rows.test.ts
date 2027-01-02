import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { BADGE_END, BADGE_START } from "../src/grammar/trait-badge.js";
import { pageSections } from "../src/lint/learning-order.js";
import type { SectionsOf } from "../src/grammar/teaching.js";
import type { ConstructionRow, GrammarFile } from "../src/grammar/types.js";
import { NO_CITE } from "../src/grammar/render.js";
import { ArgError, badgeDrift, checkPasses, confirmAll, driftLines, lostBlocks, pageName, pagesNamed, parseArgs, partCites, run, unmetWitnesses } from "./grammar-rows.ts";
import { ab } from "../src/ageben-marks.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

type Run = { status: number | null; out: string; err: string };

/** The test's one spawn, for the wiring: the tool reads its arguments, runs, and exits 0. Node and the tsx loader, never npm, whose config warnings would land on stderr. */
let rendered: Promise<Run> | undefined;
function renderJoined(): Promise<Run> {
  rendered ??= new Promise((done, fail) => {
    const child = spawn(process.execPath, ["--import", "tsx", "scripts/grammar-rows.ts", "--render", "src/grammar/hooks/joined.ts"], { cwd: root });
    let out = "";
    let err = "";
    child.stdout.setEncoding("utf8").on("data", (d: string) => (out += d));
    child.stderr.setEncoding("utf8").on("data", (d: string) => (err += d));
    child.on("error", fail);
    child.on("close", (status) => done({ status, out, err }));
  });
  return rendered;
}

describe("grammar-rows --render", () => {
  it("prints a grammar file's rows, every anchor's block, and its word rules, a row's shape among them", async () => {
    const run = await renderJoined();
    assert.equal(run.status, 0, run.err);
    assert.match(run.out, /^grammar-rows --render src\/grammar\/hooks\/joined\.ts: \d+ row\(s\) in \d+ block\(s\)/);
    assert.match(run.out, /^hooked-joins\.md#hooked-joins$/m);
    assert.match(run.out, /^ {2}row word\.family\.hookCompound \|/m);
    assert.match(run.out, /^word rules: \d+$/m);
    // The shape's text is not pinned: only that the row prints one.
    assert.match(run.out, /^ {2}row reserved\.hookCompound\.threeLetterRoot \| word rule \|.*\n(?: {4}.*\n)*? {4}shape: \S/m);
  });

  describe("badgeDrift, on a page in memory", () => {
    const badge = (id: string, text: string) => ({ anchor: `p.md#${id}`, lines: [BADGE_START, text, BADGE_END] });
    const page = (alpha: string[], beta: string[]) => ["# P", "", "## Alpha", ...alpha, "", "Text.", "", "## Beta", ...beta, "", "More."].join("\n");
    const region = (text: string) => [BADGE_START, text, BADGE_END];

    it("is up to date when each badge's region is in place", () => {
      const md = page(region("*a*"), region("*b*"));
      assert.deepEqual(badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]), { markdown: md, unplaced: [], missing: [], stale: false });
    });

    it("names a missing badge, and the page is not stale", () => {
      const md = page(region("*a*"), []);
      assert.deepEqual(badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]), {
        markdown: page(region("*a*"), region("*b*")),
        unplaced: [],
        missing: ["p.md#beta"],
        stale: false,
      });
    });

    it("calls a region that differs stale, not missing", () => {
      const md = page(region("*old*"), region("*b*"));
      assert.deepEqual(badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]), { markdown: page(region("*a*"), region("*b*")), unplaced: [], missing: [], stale: true });
    });

    it("calls a region under a heading with no badge stale", () => {
      const md = page(region("*a*"), region("*b*"));
      assert.deepEqual(badgeDrift(md, md, [badge("alpha", "*a*")]), { markdown: page(region("*a*"), []), unplaced: [], missing: [], stale: true });
    });

  it("gives a missing badge and a stale page each their own line", () => {
      const md = page(region("*old*"), []);
      const drift = badgeDrift(md, md, [badge("alpha", "*a*"), badge("beta", "*b*")]);
      assert.deepEqual(driftLines("docs/grammar/p.md", drift), [
        "  docs/grammar/p.md: 1 trait badge(s) missing",
        "  docs/grammar/p.md: grammar-rows blocks or trait badges are stale",
      ]);
    });
  });

  it("names a block whose page is gone or that sits under no heading, never one with no cite or on a meta page", () => {
    const isMeta = (page: string) => page === "solver.md";
    const off = [{ anchor: NO_CITE }, { anchor: "solver.md#rows" }, { anchor: "gone.md#lost" }];
    assert.deepEqual(lostBlocks(off, ["clause.md#no-such-heading"], isMeta), ["gone.md#lost", "clause.md#no-such-heading"]);
  });

  it("names every stale section in one confirm line, once each", () => {
    const lines = [
      "docs/grammar/intermediate/as-of.md#as-of (src/grammar/as-of.ts): the rows changed since the stamp",
      "  confirm: npm run grammar-rows -- --confirm as-of.md#as-of",
      "docs/grammar/beginner/causation.md#if (src/grammar/if.ts): the rows changed since the stamp",
      "  confirm: npm run grammar-rows -- --confirm causation.md#if",
      "  confirm: npm run grammar-rows -- --confirm as-of.md#as-of",
    ];
    assert.equal(confirmAll(lines), "confirm (2): npm run grammar-rows -- --confirm as-of.md#as-of causation.md#if");
    assert.equal(confirmAll(["docs/grammar/p.md: not a stamp line, which only the tool writes: x"]), "");
  });

  it("names each cite that quotes part of a sentence, once", () => {
    const markdown = "# Page\n\n<a id=\"one\"></a>\n## One\n\nThe first rule holds. The second rule holds, but not here.\n";
    const sectionsOf: SectionsOf = (page) => (page === "fixture.md" ? { ...pageSections(page, markdown), markdown } : undefined);
    const row = (id: string, quote: string) => ({ id, cite: { anchor: "fixture.md#one", quote } }) as unknown as ConstructionRow;
    const file = (quote: string) => ({ file: "src/grammar/f.ts", constructions: [row("a", quote), row("b", quote)] }) as unknown as GrammarFile;
    const found = partCites([file("The second rule holds")], sectionsOf);
    assert.equal(found.length, 1);
    assert.match(found[0]!, /^src\/grammar\/f\.ts fixture\.md#one: "The second rule holds" is no whole sentence.*quote "The second rule holds, but not here\."/);
    assert.deepEqual(partCites([file("The first rule holds.")], sectionsOf), []);
  });

  it("refuses to write a grammar file", () => {
    assert.throws(() => run(["--render", "hooks/joined.ts", "--write"]), new ArgError("--render --write takes pages, not grammar files (hooks/joined.ts); name the pages their rows cite"));
  });
});

describe("grammar-rows arguments", () => {
  it("takes a name after --write as one more name of --render", () => {
    assert.deepEqual(parseArgs(["--render", "--write", "a.md", "b.md"]), { render: ["a.md", "b.md"], write: true });
  });

  it("takes --base only with --own-summaries, a report that --write does not go with", () => {
    assert.deepEqual(parseArgs(["--own-summaries", "a.md", "--base", "HEAD"]), { ownSummaries: ["a.md"], base: "HEAD" });
    assert.throws(() => parseArgs(["--own-summaries", "--write"]), ArgError);
    assert.throws(() => parseArgs(["--render", "--base", "HEAD"]), ArgError);
  });

  it("refuses a page path the page-name lookup does not reach", () => {
    assert.throws(
      () => pageName("cheat-sheets/word-reach.md"),
      new ArgError("cheat-sheets/word-reach.md is not a grammar stage page; give a page name (word-reach.md) or its path under docs/grammar/<band>/"),
    );
  });

  it("takes a stage page's path from the repo root or from docs/grammar/", () => {
    assert.deepEqual(["docs/grammar/intermediate/word-reach.md", "intermediate/word-reach.md", "word-reach.md"].map(pageName), ["word-reach.md", "word-reach.md", "word-reach.md"]);
  });
});

describe("grammar-rows --check --uncompared-ok", () => {
  it("is refused without --check", () => {
    assert.deepEqual(parseArgs(["--check", "--prose", "--uncompared-ok"]), { check: [], prose: [], uncomparedOk: true });
    assert.throws(() => parseArgs(["--prose", "--uncompared-ok"]), new ArgError("--uncompared-ok goes with --check"));
  });

  it("passes with claims that wait for a reader, and still fails on every other finding", () => {
    const waiting = { findings: 0, claims: 0, uncompared: 3, truths: 0 };
    assert.equal(checkPasses(waiting), false);
    assert.equal(checkPasses(waiting, true), true);
    for (const wrong of ["findings", "claims", "truths"]) assert.equal(checkPasses({ ...waiting, [wrong]: 1 }, true), false);
  });
});

describe("grammar-rows --claims --brief", () => {
  it("takes its targets as the names of --claims, on either side of the folder", () => {
    const read = { claims: ["topic.md#topic", "group:noun"], brief: "out" };
    assert.deepEqual(parseArgs(["--claims", "--brief", "out", "topic.md#topic", "group:noun"]), read);
    assert.deepEqual(parseArgs(["--claims", "topic.md#topic", "group:noun", "--brief", "out"]), read);
  });

  it("is refused without --claims, and for a target nothing is of", () => {
    assert.throws(() => parseArgs(["--brief", "out"]), new ArgError("--brief goes with --claims or with --confirm-claims"));
    assert.throws(() => run(["--claims", "--brief", "out", "group:noun", "group:none", "topic.md#none"]), new ArgError("--brief: no claimed sentence and no word group is of group:none, topic.md#none; name PAGE#ID or group:ID"));
  });
});

describe("grammar-rows --confirm-claims --brief", () => {
  it("takes a brief in place of names, and refuses a folder that holds none", () => {
    assert.deepEqual(parseArgs(["--confirm-claims", "--brief", "out"]), { confirmClaims: [], brief: "out" });
    assert.throws(() => parseArgs(["--confirm-claims", "topic.md", "--brief", "out"]), new ArgError("--confirm-claims takes names or --brief, not both"));
    assert.throws(() => parseArgs(["--claims", "--confirm-claims", "--brief", "out"]), new ArgError("--brief goes with --claims or with --confirm-claims"));
    assert.throws(() => run(["--confirm-claims", "--brief", "no-such-brief"]), /--brief: no-such-brief has no compared\.json/);
  });
});

describe("grammar-rows --claims PAGE#ID", () => {
  it("prints the sentences of that section alone, with no count and no log, and says when there are none", () => {
    const log = mock.method(console, "log", () => {});
    try {
      run(["--claims", "topic.md#topic", "topic.md#none"]);
      const [section, none, ...more] = log.mock.calls.map((call) => String(call.arguments[0]));
      const heads = section!.split("\n").filter((line) => !line.startsWith(" "));
      assert.ok(heads.length > 1);
      for (const line of heads) assert.match(line, /^topic\.md#topic(?: NO CLAIM)?$/);
      assert.match(section!, /^ {4}- \(src\/grammar\/topic\.ts\) /m);
      assert.match(none!, /^topic\.md#none: no sentence to list/);
      assert.deepEqual(more, []);
    } finally {
      log.mock.restore();
    }
    assert.throws(() => run(["--claims", "no-such.md#topic"]), new ArgError("not a grammar page: no-such.md"));
  });
});

describe("grammar-rows --claims --unclaimed", () => {
  it("goes with --claims and not with --brief", () => {
    assert.deepEqual(parseArgs(["--claims", "topic.md", "--unclaimed"]), { claims: ["topic.md"], unclaimed: true });
    for (const argv of [["--unclaimed"], ["--claims", "--unclaimed", "--brief", "out"]]) assert.throws(() => parseArgs(argv), new ArgError("--unclaimed goes with --claims, and not with --brief"));
  });
});

describe("grammar-rows summary flags", () => {
  it("reads --summaries and --form-triggers with or without names, and runs no --check beside them", () => {
    assert.deepEqual(parseArgs(["--summaries"]), { summaries: [] });
    assert.deepEqual(parseArgs(["--form-triggers", "advanced", "word-reach.md"]), { formTriggers: ["advanced", "word-reach.md"] });
    assert.deepEqual(parseArgs(["--claims", "beginner", "topic.md"]), { claims: ["beginner", "topic.md"] });
    assert.deepEqual(parseArgs(["--confirm-claims", "topic.md#topic", "group:noun"]), { confirmClaims: ["topic.md#topic", "group:noun"] });
  });

  it("gives a band name's stage pages and a page name's page, each once", () => {
    const advanced = pagesNamed(["advanced"]);
    assert.ok(advanced.length > 0 && !advanced.includes("word-reach.md"));
    assert.deepEqual(pagesNamed(["intermediate/word-reach.md", "word-reach.md"]), ["word-reach.md"]);
    assert.ok(pagesNamed(["intermediate", "word-reach.md"]).filter((p) => p === "word-reach.md").length === 1);
  });
});

describe("grammar-rows stamp flags", () => {
  it("reads --confirm's sections and --bare-confirms, and runs no --check beside them", () => {
    assert.deepEqual(parseArgs(["--confirm", "clause.md#subject", "clause.md#object"]), { confirm: ["clause.md#subject", "clause.md#object"] });
    assert.deepEqual(parseArgs(["--bare-confirms"]), { bareConfirms: true });
  });
});

describe("grammar-rows teaching flags", () => {
  it("reads --teaching and --mark-teaching with or without names, and runs no --check beside them", () => {
    assert.deepEqual(parseArgs(["--teaching", "beginner"]), { teaching: ["beginner"] });
    assert.deepEqual(parseArgs(["--mark-teaching"]), { markTeaching: [] });
  });

  it("--unmet goes with --mark-teaching, and marks a witness only where its row has no teaching witness yet", () => {
    assert.deepEqual(parseArgs(["--mark-teaching", "hooks/core.ts", "--unmet"]), { markTeaching: ["hooks/core.ts"], unmet: true });
    assert.throws(() => parseArgs(["--teaching", "--unmet"]), ArgError);
    const markdown = ab("# Fixture\n\n## Ends {#ends}\n\nOne rule.\n\n> `zazozon vowurol.`\n\n> `zugedal gan.`\n\n## Other {#other}\n\nTwo rules.\n\n> `zugedal vowurol.`\n");
    const sectionsOf: SectionsOf = (page) => (page === "fixture.md" ? { ...pageSections(page, markdown), markdown } : undefined);
    const row: ConstructionRow = {
      id: "sentenceEndMark",
      shape: "word",
      status: "allowed",
      cite: [{ anchor: "fixture.md#ends", quote: "One rule." }, { anchor: "fixture.md#other", quote: "Two rules." }],
      accept: [{ text: ab("zazozon vowurol."), teach: true }, ab("zugedal gan."), ab("zugedal vowurol.")],
      reject: [],
    };
    assert.deepEqual(unmetWitnesses(row, [row], sectionsOf), [ab("zugedal vowurol.")]);
    const met: ConstructionRow = { ...row, noTeaching: { "fixture.md#other": "states a rule with no sentence" } };
    assert.deepEqual(unmetWitnesses(met, [met], sectionsOf), []);
  });
});
