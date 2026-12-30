import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { classify } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { parseWord } from "../forms/word.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { collectExamples } from "./examples.js";
import { hitWord, matchesTerm, matchSequence, matchSequenceHits, parseTerm, SEQ_GAP } from "./query.js";

const tables = loadDefaultTables();
/** Three hooks, by job, for the terms that name one. */
const [AT, IN, USED_BY] = (["at", "in", "usedBy"] as const).map((job) => memberText("parser.HOOK_EXTRA_NOUN", job));

function sentence(text: string) {
  const [example] = collectExamples(`\`${text}\``, tables);
  assert.ok(example, `${text} should parse`);
  return example;
}

describe("parseTerm", () => {
  it("reads comma-separated conditions", () => {
    assert.deepEqual(
      parseTerm("role=v,ending!=r").map(({ key, value, negate }) => ({ key, value, negate })),
      [
        { key: "role", value: "v", negate: false },
        { key: "ending", value: "r", negate: true },
      ],
    );
  });
  it("keeps commas inside a regex", () => {
    assert.deepEqual(
      parseTerm("raw=z[a-z]{2,4}l,role=z").map(({ key, value }) => [key, value]),
      [
        ["raw", "z[a-z]{2,4}l"],
        ["role", "z"],
      ],
    );
  });
  it("rejects unknown keys and bad regexes", () => {
    assert.throws(() => parseTerm("colour=red"), /bad term/);
    assert.throws(() => parseTerm("raw=("), /bad regex/);
  });
});

describe("regex conditions", () => {
  const { words } = sentence("zazozon vowurol al blahaham om bluwen.");
  const raws = (term: string) => words.filter((w) => matchesTerm(w, parseTerm(term))).map((w) => w.word.raw);

  it("match the whole value", () => {
    assert.deepEqual(raws("raw=om"), ["om"]);
    assert.deepEqual(raws("raw=b.*m"), ["blahaham"]);
  });
  it("take alternations and classes on any key", () => {
    assert.deepEqual(raws(`family=hook,raw=${IN}|${USED_BY}`), [IN, USED_BY]);
    assert.deepEqual(raws("role=[zv]"), ["zazozon", "vowurol"]);
  });
  it("negate with !=", () => {
    assert.deepEqual(raws(`role=b,raw!=${onEnding(".*", ENDING.named)}`), ["blahaham"]);
  });
  it("match roots inside mid-word x compounds", () => {
    // Two roots picked from the lexicon, so the terms and the word move together in a retie.
    const [left, right] = [...tables.published.keys()].filter((root) => /^[aeou][^aeou][aeou][^aeou][aeou]$/.test(root));
    const [word] = sentence(onEnding(`z${left}x${right}`, ENDING.concrete)).words;
    assert.ok(matchesTerm(word!, parseTerm(`root=${right}`)));
    assert.ok(matchesTerm(word!, parseTerm(`family=compound,root=${left}`)));
  });
});

describe("example words", () => {
  it("lists words in surface order with their unit", () => {
    const { words } = sentence("zazozon vavobol oel bluwen.");
    assert.deepEqual(
      words.map((w) => [w.word.raw, w.unit]),
      [
        ["zazozon", "np"],
        ["vavobol", "vp"],
        ["oel", "hook"],
        ["bluwen", "np"],
      ],
    );
  });
  it("includes left-edge hooks", () => {
    const { words } = sentence("zalazun veruvol. er zazozon vowurol.");
    assert.ok(matchesTerm(words[2]!, parseTerm("family=hook,ending=r")));
  });
  it("matches adjacent sequences only", () => {
    const { words } = sentence("zalazun vezuyol thewom blazozon.");
    assert.deepEqual(matchSequence(words, [parseTerm("role=th"), parseTerm("role=b")]), [2]);
    assert.deepEqual(matchSequence(words, [parseTerm("role=v"), parseTerm("role=b")]), []);
  });
  it("lets ... match zero or more words", () => {
    const { words } = sentence("zalazun vezuyol thewom blazozon.");
    assert.deepEqual(matchSequence(words, [parseTerm("role=v"), SEQ_GAP, parseTerm("role=b")]), [1]);
    assert.deepEqual(matchSequence(words, [parseTerm("role=th"), SEQ_GAP, parseTerm("role=b")]), [2]);
    assert.deepEqual(matchSequence(words, [parseTerm("role=b"), SEQ_GAP, parseTerm("role=v")]), []);
    assert.deepEqual(
      matchSequenceHits(words, [parseTerm("role=z"), SEQ_GAP, parseTerm("role=b")]).map((hit) => hit.map((i) => words[i]!.word.raw)),
      [["zalazun", "blazozon"]],
    );
  });
});

describe("clause, frame, and overlayKind", () => {
  // A channel after an occasion word in the main clause; a binder only in the dependent.
  const main = "zazozon hual vowurol thubor.";
  const split = "zazozon veduyol thanam blarl zual gwozeduyol veduyol xam zazozon gwozeduyol.";
  it("numbers clauses in walk order and gives each word its innermost one", () => {
    const { words } = sentence(split);
    const clauseOf = (raw: string) => words.find((w) => w.word.raw === raw)!.clause;
    assert.equal(clauseOf("thanam"), 0);
    assert.ok(clauseOf("zual")! > 0);
    assert.notEqual(clauseOf("zual"), clauseOf("thanam"));
  });
  it("reads frame values from resolve.scope, family and family/member", () => {
    const { words } = sentence(main);
    const channel = words.find((w) => w.word.raw === "thubor")!;
    assert.deepEqual(channel.frames, ["stance", "stance/channel"]);
    assert.ok(matchesTerm(channel, parseTerm("frame=stance")));
    assert.ok(matchesTerm(channel, parseTerm("frame=stance/channel,overlayKind=evidential")));
    assert.ok(matchesTerm(words.find((w) => w.word.raw === "hual")!, parseTerm("frame=occasion")));
    assert.ok(!matchesTerm(words.find((w) => w.word.raw === "vowurol")!, parseTerm("frame=.*")));
  });
  it("--same-clause keeps a sequence inside one clause", () => {
    const terms = [parseTerm("frame=binder|occasion"), SEQ_GAP, parseTerm("overlayKind=evidential")];
    assert.equal(matchSequence(sentence(main).words, terms, true).length, 1);
    const reversed = [parseTerm("overlayKind=evidential"), SEQ_GAP, parseTerm("frame=binder")];
    assert.equal(matchSequence(sentence(split).words, reversed).length, 1);
    assert.equal(matchSequence(sentence(split).words, reversed, true).length, 0);
  });
});

describe("collectExamples", () => {
  it("reads a teaching stub with an ellipsis as the Ageben word", () => {
    assert.deepEqual(
      collectExamples("`el …`", tables).map((e) => e.words.map((w) => w.word.raw)),
      [["el"]],
    );
  });

  it("reads inline, <code>, and ageben fence spans, and skips fragments", () => {
    const inCode = "zalazun vowurol.";
    const md = [
      "Say `zazozon vowurol.` or",
      `<code>${inCode}</code>.`,
      "",
      "```ageben",
      "zazozon vezuvel.",
      "```",
      "",
      "<!-- lint: fragment --> `zazozon vowurol`",
      "",
      "```text",
      "zazozon vowurol.",
      "```",
    ].join("\n");
    assert.deepEqual(
      collectExamples(md, tables).map((e) => e.text),
      ["zazozon vowurol.", "zazozon vezuvel.", inCode],
    );
  });
});

describe("parse field keys", () => {
  const raws = (text: string, term: string) =>
    sentence(text)
      .words.filter((w) => matchesTerm(w, parseTerm(term)))
      .map((w) => w.word.raw);

  it("matches join series o, not a hook or polar yes", () => {
    const text = "zazozon zol vowurol al bluwen. yaol.";
    assert.deepEqual(raws(text, "family=joinMarker,series=o"), ["zol"]);
    assert.deepEqual(raws(text, `family=hook,form=${IN}|${USED_BY}`), [IN]);
    assert.deepEqual(raws(text, `family=joinMarker,role=y,series=${memberText("parser.JOIN_SERIES", "inOrder")}`), ["yaol"]);
  });

  it("matches hook form on a prefix", () => {
    assert.deepEqual(raws("guoxuvuvul", "form=uol"), ["guoxuvuvul"]);
  });

  it("treats writing and speech number markers as twins, not a digit re", () => {
    const text = "zanal grodol. zanal g#2. zanal grarel.";
    assert.deepEqual(raws(text, "marker=ro").sort(), ["g#2", "grodol"]);
    assert.deepEqual(raws(text, "marker=#").sort(), ["g#2", "grodol"]);
    assert.deepEqual(raws(text, "marker=ra"), ["grarel"]);
  });

  it("matches say answer and scope", () => {
    const text = "zazozon vowurol hwuvam. zazozon vowurol hwuvom.";
    assert.deepEqual(raws(text, "family=say,answer=a"), ["hwuvam"]);
    assert.deepEqual(raws(text, "family=say,answer=o"), ["hwuvom"]);
    assert.deepEqual(raws(text, "family=say,scope=u").sort(), ["hwuvam", "hwuvom"]);
  });

  it("matches ability and sake stance, not th reach", () => {
    assert.deepEqual(raws("vuzunoxol.", "xFamily=ability,stance=o"), ["vuzunoxol"]);
    const sake = `g${CLOSED.ballot}thal`;
    assert.deepEqual(raws(sake, "xFamily=sake,stance=a"), [sake]);
    const [scope] = sentence("gazozothul").words;
    assert.ok(scope);
    assert.equal(scope.word.family.kind === "x" && scope.word.family.xFamily, "scope");
    assert.ok(matchesTerm(scope, parseTerm("scope=u")));
    assert.ok(!matchesTerm(scope, parseTerm("stance=a")));
  });

  it("matches landmark facing as pair reach, not sake stance", () => {
    const facing = { word: classify(parseWord("gazuhothel"), tables), unit: "", position: 0 };
    assert.ok(matchesTerm(facing, parseTerm("xFamily=lateral,scope=e")));
    assert.ok(!matchesTerm(facing, parseTerm("stance=o")));
  });

  it("matches pointer vowel and role reach", () => {
    const [pointer] = sentence("dwuher").words;
    assert.ok(pointer);
    assert.ok(matchesTerm(pointer, parseTerm("xFamily=pointer,pointer=e")));
    assert.ok(matchesTerm(pointer, parseTerm("scope=u")));
  });

  it("matches restrictor reading, not a join", () => {
    const text = "zahelan vozuyel hanurul hol. zazozon zol vowurol.";
    assert.deepEqual(raws(text, "reading=restrictor"), ["hol"]);
    assert.deepEqual(raws(text, "reading=join,series=o"), ["zol"]);
  });

  it("projects hitWord fields including stored marker", () => {
    const [ordinal] = sentence("grodol").words;
    assert.deepEqual(hitWord(ordinal!), {
      raw: "grodol",
      role: "g",
      family: "number",
      series: null,
      form: null,
      marker: "#",
      xFamily: null,
      reading: "number",
      scope: null,
      answer: null,
      stance: null,
      pointer: null,
      locus: null,
      overlayKind: null,
      frame: [],
      reach: [],
      clause: -1,
      constructions: hitWord(ordinal!).constructions,
    });
    assert.ok(hitWord(ordinal!).constructions.includes("word.family.number"));
  });

  it("matches hooked-join form and a feeling urge", () => {
    assert.deepEqual(raws("zexual blohahal", `family=joinMarker,form=${AT}`), ["zexual"]);
    const locus = { word: classify(parseWord("wuwathuraer"), tables), unit: "", position: 0 };
    assert.ok(matchesTerm(locus, parseTerm(`xFamily=sake,locus=${memberText("form.vowelSeries", "openFront")}`)));
  });

  it("matches an in-clause hook's job", () => {
    assert.deepEqual(raws("zazozon vowurol al blohahal.", "job=extraNoun"), ["al"]);
    assert.deepEqual(raws("zazozon vezuyol bazozon al balazun.", "family=hook,job=clause"), ["al"]);
    assert.deepEqual(raws("zazozon vowurol al blohahal.", "role=b,job="), ["blohahal"]);
  });
});

describe("learner name slot", () => {
  it("parses SELF examples with the default learner root", () => {
    assert.deepEqual(
      collectExamples(`\`yem ${onEnding("zSELF", ENDING.named)} vehohel hwuvam.\``, tables).map((e) => e.text),
      ["yem zuwen vehohel hwuvam."],
    );
  });
});
