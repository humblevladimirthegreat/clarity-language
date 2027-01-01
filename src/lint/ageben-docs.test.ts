import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { createClassifyTablesFromRows, type ClassifyTables } from "../parse/classify.js";
import { emptyPosEnglish } from "../lexicon-search.js";
import { forEachMarkdownCodeToken } from "../retie/tokens.js";

import {
  classifyAgebenSpan,
  emptySpanStats,
  isActWordMention,
  lintAgebenSpans,
  unhostedJoins,
  wordSpanConstructions,
} from "./ageben-docs.js";
import {
  isAgebenLintCandidate, lintAgebenMarkdown,
  lintAgebenToken,
  peelLintChunk
} from "./ageben-words.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { parseWithTables } from "../parse/parse-core.js";
import { ab } from "../ageben-marks.js";

function tablesOf(opts?: {
  published?: Array<{ root: string; concrete?: string; abstract?: string }>;
}): ClassifyTables {
  return createClassifyTablesFromRows(
    (opts?.published ?? [{ root: "azawa", concrete: "dog" }]).map((row) => ({
      emoji: "",
      concrete: row.concrete ?? row.root,
      abstract: row.abstract ?? "",
      root: row.root,
      mnemonic: "",
      englishByPos: "",
      posEnglish: emptyPosEnglish(),
    })),
    [], [],
  );
}

describe("isAgebenLintCandidate", () => {
  it("skips fragments, slash PoS, teaching glosses, and placeholders", () => {
    assert.equal(isAgebenLintCandidate("/y/"), false);
    assert.equal(isAgebenLintCandidate("-r"), false);
    assert.equal(isAgebenLintCandidate("gl-"), false);
    assert.equal(isAgebenLintCandidate("e"), true);
    assert.equal(isAgebenLintCandidate("z-dog"), false);
    assert.equal(isAgebenLintCandidate("z-Azawan"), false);
    assert.equal(isAgebenLintCandidate("-e-xROOT"), false);
    assert.equal(isAgebenLintCandidate("…axul"), false);
    assert.equal(isAgebenLintCandidate("level"), false);
    assert.equal(isAgebenLintCandidate("x"), false);
    assert.equal(isAgebenLintCandidate("xa"), false);
    assert.equal(isAgebenLintCandidate("ax"), false);
    assert.equal(isAgebenLintCandidate("are"), false);
  });

  it("keeps full words, citations, numbers, and foreign payloads", () => {
    assert.equal(isAgebenLintCandidate(ab("zazawan")), true);
    assert.equal(isAgebenLintCandidate("azawa"), true);
    assert.equal(isAgebenLintCandidate("g+3"), true);
    assert.equal(isAgebenLintCandidate("d<sushi>"), true);
    assert.equal(isAgebenLintCandidate(ab("z<Sam>n", ">n")), true);
    assert.equal(isAgebenLintCandidate("x#e-"), true);
  });
});

describe("peelLintChunk", () => {
  it("peels sentence punct and wrapping parens, not writing-span brackets", () => {
    assert.deepEqual(peelLintChunk(ab("zazawan.")), { prefix: "", core: ab("zazawan"), suffix: "." });
    assert.deepEqual(peelLintChunk(ab("(hugem)")), { prefix: "(", core: ab("hugem"), suffix: ")" });
    assert.deepEqual(peelLintChunk("d[hi]"), { prefix: "", core: "d[hi]", suffix: "" });
    assert.deepEqual(peelLintChunk("d<sushi>"), { prefix: "", core: "d<sushi>", suffix: "" });
  });
});

describe("lintAgebenToken", () => {
  const tables = tablesOf({
    published: [
      { root: "azawa", concrete: "dog" },
      { root: "uzumu", concrete: "quiet", abstract: "volume" },
      { root: "egera", concrete: "ability" },
      { root: "ululo", concrete: "courage" },
    ],
  });

  it("accepts known content, numbers, revisers, joins, and foreign spans", () => {
    assert.equal(lintAgebenToken(ab("zazawan"), tables), null);
    assert.equal(lintAgebenToken(ab("uzumum"), tables), null);
    assert.equal(lintAgebenToken("azawa", tables), null);
    assert.equal(lintAgebenToken("g+3", tables), null);
    assert.equal(lintAgebenToken(ab("al"), tables), null);
    assert.equal(lintAgebenToken(ab("yal"), tables), null);
    assert.equal(lintAgebenToken("d<jam>", tables), null);
    assert.equal(lintAgebenToken("just", tables), null);
    assert.equal(lintAgebenToken("jal", tables)?.detail, "`j` is not a letter; write `y`");
    assert.equal(lintAgebenToken("d<sushi>", tables), null);
    assert.equal(lintAgebenToken("d[hi]", tables), null);
    assert.equal(lintAgebenToken("thegera", tables), null);
  });

  it("skips English in backticks and flags illegal Ageben shapes", () => {
    assert.equal(lintAgebenToken("e", tables), null);
    assert.equal(lintAgebenToken("ae", tables), null);
    assert.equal(lintAgebenToken("g+", tables), null);
    assert.equal(lintAgebenToken("and", tables), null);
    assert.equal(lintAgebenToken("would", tables), null);
    assert.equal(lintAgebenToken("dog", tables), null);
    assert.equal(lintAgebenToken("when", tables), null);
    const illegal = lintAgebenToken("zolovexrabal", tables);
    assert.equal(illegal?.kind, "parse");
  });

  it("flags unknown content roots and unknown bare roots", () => {
    for (const token of [ab("zububul"), "ububu", ab("zububun"), ab("zazawaxububun")]) {
      assert.equal(lintAgebenToken(token, tables)?.kind, "unknown-root", token);
    }
    assert.equal(lintAgebenToken(ab("zazawaxululon"), tables), null);
  });
});

describe("lintAgebenMarkdown", () => {
  const tables = tablesOf({
    published: [{ root: "azawa", concrete: "dog" }],
  });

  it("checks backticks and fences, not prose", () => {
    const text = [
      ab("human sees `zazawan` and `zububul`."),
      "",
      "```",
      "zolovexrabal",
      "```",
      "",
      ab("<!-- `zububun` -->", "zububun"),
      ab("see [x](zububun.md)", "zububun"),
    ].join("\n");
    const issues = lintAgebenMarkdown(text, tables);
    assert.deepEqual(
      issues.map((i) => `${i.kind}:${i.token}`),
      [ab("unknown-root:zububul"), "parse:zolovexrabal"],
    );
  });

  it("accepts a resume of a stem outside the lexicon only after its antecedent in the same block", () => {
    const tables = tablesOf({ published: [
        { root: "orugu", concrete: "pour" },
        { root: "azawa", concrete: "grace" },
        { root: "ululo", concrete: "wave" },
      ], });
    // `orugu` with its ending and a hook: the stem a resume repeats, which is no lexicon root.
    const stem = `v${onEnding("orugu", ENDING.concrete)}a`;
    const resume = onEnding(stem, ENDING.resume);
    const text = ab(`\`zazawan ${onEnding(stem, ENDING.concrete)}. zululon ${resume}.\` then \`${resume}\``, "`zazawan", ". zululon");
    const issues = lintAgebenMarkdown(text, tables);
    assert.deepEqual(
      issues.map((i) => `${i.kind}:${i.token}`),
      [`unknown-root:${resume}`],
    );
  });
});

describe("forEachMarkdownCodeToken", () => {
  it("visits inline and fenced tokens only", () => {
    const hits: string[] = [];
    forEachMarkdownCodeToken(ab("prose zazawan then `ululon`.\n```\ng+3\n```\n", "zazawan"), (t) => {
      hits.push(t.chunk);
    });
    assert.deepEqual(hits, [ab("ululon"), "g+3"]);
  });
});

describe("lintAgebenSpans", () => {
  const tables = tablesOf();

  it("parses whole sentences: a join before its conjuncts fails", () => {
    const text = ab("> `yol zazawan vul vazawal. yael.`\n>\n> y-question | z-Azawan | v-not | v-swan . y-yes\n");
    const issues = lintAgebenSpans(text, tables);
    assert.deepEqual(issues.map((i) => i.kind), ["sentence"]);
    assert.match(issues[0]!.detail, /closes its conjuncts/);
    assert.deepEqual(lintAgebenSpans(ab("`yol zazawan vazawal vul. yael.`"), tables), []);
  });

  it("parses multi-word phrases unless marked a fragment", () => {
    assert.equal(lintAgebenSpans(ab("`vowurol glorel`"), tables)[0]?.kind, "phrase");
    assert.deepEqual(lintAgebenSpans(ab("<!-- lint: fragment -->`vowurol glorel`"), tables), []);
    assert.equal(lintAgebenSpans("<!-- lint: skip -->`wo zo yo`", tables)[0]?.kind, "bad-marker");
  });

  it("checks a period-less run of act and polar words as words only, a mention of the run", () => {
    const used: string[] = [];
    const stats = emptySpanStats();
    assert.deepEqual(lintAgebenSpans(ab("`yal yel` `yel yul`"), tables, stats, (id) => used.push(id)), []);
    assert.equal(stats.phrase, 2);
    assert.ok(used.includes("token.force") && !used.some((id) => id.startsWith("sentence.")));
    assert.ok(isActWordMention(ab("yal yel"), tables));
    assert.ok(!isActWordMention(ab("yal yel."), tables));
    assert.ok(!isActWordMention(ab("yel zazawan vazawal"), tables));
    assert.ok(!isActWordMention(ab("yel"), tables));
  });

  it("traces fragments with context supplied around them", () => {
    const used = new Set<string>();
    assert.deepEqual(lintAgebenSpans(ab("<!-- lint: fragment -->`zam zal`"), tables, undefined, (id) => used.add(id)), []);
    assert.ok(used.has("join.and"));
    assert.equal(lintAgebenSpans(ab("<!-- lint: fragment -->`zul zul zo`"), tables)[0]?.kind, "fragment");
  });

  it("traces templates by filling their slots", () => {
    const trace = (span: string): Set<string> => {
      const used = new Set<string>();
      assert.deepEqual(lintAgebenSpans(span, tables, undefined, (id) => used.add(id)), []);
      return used;
    };
    const hook = trace(ab("`A am B`"));
    assert.ok(hook.has("hook.addOpen"));
    assert.ok(![...hook].some((id) => id.startsWith("hook.") && id !== "hook.addOpen"));
    assert.ok(trace("`#Nx…`").has("word.xFamily.numeric"));
    assert.ok(trace("`+e-mx…`").has("word.xFamily.numeric"));
    assert.equal(lintAgebenSpans("`d[…`", tables)[0]?.kind, "template");
    assert.equal(lintAgebenSpans("`zo zo …`", tables)[0]?.kind, "template");
    assert.equal(classifyAgebenSpan("ROOT"), "english");
  });

  it("fails spans that mix Ageben and other words without a class", () => {
    assert.equal(classifyAgebenSpan(ab("zazawan runs fast", "zazawan")), "unclassified");
    assert.equal(lintAgebenSpans("`zazawan runs fast`", tables)[0]?.kind, "unclassified");
    assert.equal(classifyAgebenSpan(ab("A am B")), "template");
    assert.equal(classifyAgebenSpan(ab("zazawan …")), "template");
    assert.equal(classifyAgebenSpan("fast"), "english");
  });

  it("requires an info string on fenced blocks and checks ageben fences", () => {
    assert.equal(lintAgebenSpans("```\nA HOOK B\n```\n", tables)[0]?.kind, "unmarked-fence");
    assert.deepEqual(lintAgebenSpans("```text\nA HOOK B\n```\n", tables), []);
    assert.equal(lintAgebenSpans(ab("```text\nzazawan vowurol\n```\n"), tables)[0]?.kind, "ageben-in-text-fence");
    assert.equal(lintAgebenSpans(ab("```ageben\nzul zazawan vazawal.\n```\n"), tables)[0]?.kind, "sentence");
  });

  it("checks HTML <code> spans and rejects unknown markers", () => {
    assert.equal(lintAgebenSpans(ab("<code>zul zazawan vazawal.</code>"), tables)[0]?.kind, "sentence");
    assert.equal(lintAgebenSpans(ab("<!-- lint: nope -->`zazawan`"), tables)[0]?.kind, "bad-marker");
  });

  it("traces a written <…> fence in <code> as a loan", () => {
    const ids: string[] = [];
    lintAgebenSpans(ab("<code>zazawan d&lt;kimchi&gt; veyol.</code>", "zazawan", "veyol"), tables, emptySpanStats(), (id) => ids.push(id));
    assert.ok(ids.includes("word.family.foreign"));
  });

  it("lets a Fix it wrong form fail to parse, and uses none of its constructions", async () => {
    const { houseTables, PRACTICE } = await import("./practice-fixtures.js");
    const md = PRACTICE.replace(ab("<!-- lint: error -->`zazawan dalazun vayebel.`"), ab("<!-- lint: error -->`zalazun dazawan.`"));
    const fix = md.indexOf(ab("`zalazun dazawan.`")) + 1;
    const stats = emptySpanStats();
    const used: number[] = [];
    assert.deepEqual(lintAgebenSpans(md, houseTables(), stats, (_id, index) => used.push(index)), []);
    assert.equal(stats["marked-error"], 1);
    assert.ok(!used.includes(fix));
  });

  it("rejects the error marker outside a Fix it prompt", async () => {
    const { houseTables, PRACTICE } = await import("./practice-fixtures.js");
    assert.equal(lintAgebenSpans(ab("<!-- lint: error -->`zazawan`"), tables)[0]?.kind, "bad-marker");
    const md = PRACTICE.replace(ab("**1.** `zalazun dahelan vayebel.`"), ab("**1.** <!-- lint: error -->`zalazun dahelan vayebel.`"));
    assert.equal(lintAgebenSpans(md, houseTables())[0]?.kind, "bad-marker");
    assert.equal(lintAgebenSpans(md.replace("### Practice", "### Translation practice"), houseTables())[0]?.kind, "bad-marker");
  });

  it("counts every span in exactly one class", () => {
    const stats = emptySpanStats();
    lintAgebenSpans(ab("`zazawan vazawal.` `zazawan` `fast` `A am B` <!-- lint: fragment -->`zul zazawan`"), tables, stats);
    assert.deepEqual(
      [stats.sentence, stats.word, stats.english, stats.template, stats["marked-fragment"]],
      [1, 1, 1, 1, 1],
    );
  });
});

describe("lintBareRoots", () => {
  it("flags a bare root missing from the lexicon, not a published one or a th seam", async () => {
    const { lintBareRoots } = await import("./ageben-docs.js");
    const tables = loadDefaultTables();
    // Spellings from the live lexicon, so a retie can't publish the unknown one.
    const known = CLOSED.swan;
    const unknown = ["ezuzo", "ububu", "ededu", "ogogo"].find((root) => !tables.published.has(root))!;
    const found = lintBareRoots(`Use \`${known}\`, \`tha\`, \`thoge\`, and \`${unknown}\` or \`th${unknown}\`.`, tables).map((i) => i.text);
    assert.deepEqual(found, [unknown, `th${unknown}`]);
  });
});

describe("unhostedJoins", () => {
  const tables = loadDefaultTables();
  const found = (text: string) => unhostedJoins(parseWithTables(text, tables)).map(({ host, join }) => `${host.raw} ${join.raw}`);

  it("flags a plain /b/ join with no items right after a host word", () => {
    assert.deepEqual(found(ab("yel hewem bar zazozon zalazun zal vowurol.")), [ab("hewem bar")]);
    assert.deepEqual(found(ab("zazozon vowurol huan bur.")), [ab("huan bur")]);
    assert.deepEqual(found(ab("yel hadurom bar zazozon varal.")), [ab("hadurom bar")]);
  });

  it("leaves hosted blanks, hooks, plain nouns, and joins that close items", () => {
    assert.deepEqual(found(ab("yel hewem blar zazozon vowurol.")), []);
    assert.deepEqual(found(ab("yel ol blar zazozon vowurol.")), []);
    assert.deepEqual(found(ab("zazozon hadurom balazun varal.")), []);
    assert.deepEqual(found(ab("zazozon vezuyol balazun thagom bol hral.")), []);
    assert.deepEqual(found(ab("yel bar zazozon hadurom varal.")), []);
  });
});

describe("wordSpanConstructions", () => {
  const tables = loadDefaultTables();

  it("gives a lone word its token id and every id the word carries, the set `parse.mjs --at` checks", () => {
    const ids = wordSpanConstructions("g+25%", tables);
    assert.ok(ids.some((id) => id.startsWith("token.")));
    assert.ok(ids.includes("number.percent"), ids.join(" "));
  });

  it("gives nothing for a word that does not parse or is not Ageben", () => {
    assert.deepEqual(wordSpanConstructions("fast", tables), []);
  });

  it("throws a crash in the parser instead of reading it as a word or span that does not parse", () => {
    const broken = new Proxy(tables, {
      get(target, prop, receiver) {
        if (prop === "published") throw new TypeError("broken tables");
        return Reflect.get(target, prop, receiver);
      },
    });
    assert.throws(() => wordSpanConstructions("g+25%", broken), /broken tables/);
    assert.throws(() => lintAgebenSpans(ab("`zazozon vayebel dogozel.`"), broken), /broken tables/);
  });
});
