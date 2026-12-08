import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { atString, BLOCK_END, BLOCK_START, countString, failureString, NO_CITE, pageBlocks, partnerString, placeBlocks, renderBlocks, slotString, solveString, stripBlocks, templateString, wordRuleLines, type Inventory } from "./render.js";
import type { BindCondition, ConstructionRow, GrammarFile } from "./types.js";

const inventory: Inventory = {
  "overlay.joinRelation": [
    { member: "an", form: "gan", english: "including", job: "include" },
    { member: "an", form: "han", english: "including", job: "include" },
    { member: "un", form: "gun", english: "against", job: "against" },
  ],
};

const file: GrammarFile = {
  file: "src/grammar/fixture.ts",
  constructions: [
    {
      id: "token.fixture",
      shape: "word",
      slots: [{ letters: ["g", "h"], endings: ["n"], set: "overlay.joinRelation", root: "an" }],
      partner: { side: "after", need: "optional", adjacent: true, count: 1, slot: { letters: ["b"] } },
      reads: { class: "detail:relation", edge: "lexReading:joinRelation", job: "fromMember", named: false },
      prefer: { preferSlot: "detailsBefore" },
      solve: { takes: ["lexReading:joinRelation"], rules: [], noRule: true },
      status: "allowed",
      cite: { anchor: "fixture.md#ends", quote: "q" },
      accept: ["zugedal gan bluwedal.", "zugedal gan."],
      reject: [{ text: "zugedal gal bluwedal.", rejection: "blNoHost" }],
    },
    {
      id: "placement.fixture",
      shape: "placement",
      placement: {
        scope: "list",
        positions: [
          { name: "host", slot: { letters: ["h", "th"] }, min: 1, max: 1 },
          { name: "members", slot: { letters: ["b"] }, min: 0 },
          { name: "join", slot: { letters: ["b"], set: "parser.JOIN_SERIES" }, min: 1, max: 1 },
          { name: "body", rest: true, min: 0 },
        ],
      },
      status: "allowed",
      cite: { anchor: "other.md#elsewhere", quote: "q" },
      accept: ["zazozon han blalazun bal vowurol."],
      reject: [],
    },
  ],
  pairExceptions: [{ over: "holder", under: "sake", rules: "noRow", cite: { anchor: "fixture.md#ends" } }],
};

describe("grammar block render", () => {
  it("writes one block per anchor a row's first cite names, in first-row order, in the stable format", () => {
    const blocks = renderBlocks(file, inventory);
    assert.deepEqual(
      blocks.map((b) => [b.anchor, b.rows]),
      [
        ["fixture.md#ends", 2],
        ["other.md#elsewhere", 1],
      ],
    );
    assert.deepEqual(blocks[0]!.lines, [
      BLOCK_START,
      "rows: 2 (src/grammar/fixture.ts)",
      "form gan / han = including | job include | set overlay.joinRelation",
      "row token.fixture | word | allowed",
      "  slot: g|h root an {overlay.joinRelation} -n",
      "  partner: after b [optional, adjacent, max 1]",
      "  reads: detail:relation | edge lexReading:joinRelation | job from the word's row | -n / -ln marks no name",
      "  prefer: slot detailsBefore",
      "  solve: takes lexReading:joinRelation | no rule of its own",
      "  accept: zugedal gan bluwedal.",
      "  reject: zugedal gal bluwedal. (blNoHost)",
      "pair holder over sake: no solver row",
      BLOCK_END,
    ]);
    assert.deepEqual(blocks[1]!.lines, [
      BLOCK_START,
      "rows: 1 (src/grammar/fixture.ts)",
      "row placement.fixture | placement | allowed",
      "  template: [list] host:h|th members:b* join:(b {parser.JOIN_SERIES}) body:…*",
      "  accept: zazozon han blalazun bal vowurol.",
      BLOCK_END,
    ]);
  });

  it("writes a row's realizer gap, its kind and why", () => {
    const row = { ...file.constructions![0]!, prefer: { gap: { kind: "noRule" as const, why: "The realizer writes no rule for this key yet." } } };
    const lines = renderBlocks({ file: file.file, constructions: [row] }, inventory)[0]!.lines;
    assert.ok(lines.includes("  prefer: realizer gap noRule: The realizer writes no rule for this key yet."));
  });

  it("writes a solve list one line per entry, a function with what it takes, and no table cell", () => {
    const table = { row: 7, title: "A row", keys: "`unit:vp`", anchors: "`fixture.md#ends`", program: "Row 1" };
    const listed: GrammarFile = {
      file: "src/grammar/fixture.ts",
      constructions: [
        {
          id: "list.fixture",
          shape: "word",
          solve: [{ takes: ["x"], rules: [{ head: "holds(T)", body: ["on(Id)"], kind: "holds" }], table }, { fn: "excepted", takes: ["x", "y"], table: { ...table, row: 8 } }, { fn: "hinge" }],
          status: "allowed",
          cite: { anchor: "fixture.md#ends", quote: "q" },
          accept: [],
          reject: [],
        },
      ],
    };
    assert.deepEqual(renderBlocks(listed, inventory)[0]!.lines.slice(3, -1), ["  solve: takes x | holds(T) :- on(Id).", "  solve: fn excepted | takes x, y", "  solve: fn hinge"]);
    assert.equal(solveString({ takes: [], rules: [], noRule: true, withdraws: ["c"] }), "takes  | no rule of its own | withdraws c");
  });

  it("writes a row's bind as its kind and its state", () => {
    const row: ConstructionRow = { id: "tagBoundRebind", shape: "reach", rejection: "tagBoundRebind", status: "open", note: "n", cite: { anchor: "fixture.md#ends", quote: "q" }, accept: [], reject: [] };
    const lines = (bind: BindCondition) => renderBlocks({ file: "src/grammar/fixture.ts", constructions: [{ ...row, bind }] }, inventory)[0]!.lines;
    assert.ok(lines({ kind: "tag", state: "rebind" }).includes("  bind: tag rebind"));
    assert.ok(lines({ kind: "number" }).includes("  bind: number"));
  });

  it("writes a row's act-word condition: the act word, the word it is not, the inner one, and agreement", () => {
    const row: ConstructionRow = { id: "directiveMay", shape: "word", rejection: "directiveMay", slotsList: "rejected", slots: [{ letters: ["th"] }], status: "open", note: "n", cite: { anchor: "fixture.md#ends", quote: "q" }, accept: [], reject: [] };
    const lines = (whenAct: NonNullable<ConstructionRow["whenAct"]>) => renderBlocks({ file: "src/grammar/fixture.ts", constructions: [{ ...row, whenAct }] }, inventory)[0]!.lines;
    const act = { letters: ["y" as const], roots: ["a"] };
    assert.ok(lines({ act, notAct: { roots: ["e"] }, inner: { roots: ["o"] } }).includes(`  act: when act ${slotString(act)}, unless act ${slotString({ roots: ["e"] })}, inner ${slotString({ roots: ["o"] })}`));
    assert.ok(lines({ agree: "word" }).includes("  act: agree word"));
  });

  it("writes a slot and a template as one string each", () => {
    assert.equal(slotString({}), "*");
    assert.equal(slotString({ notKind: ["hook", "linker"] }), "not hook|linker");
    assert.equal(slotString({ letters: ["th"], set: "parser.HOLDER_HOST_KINDS", endings: ["l", "m", "r"], seam: "x" }), "th {parser.HOLDER_HOST_KINDS} -l|m|r +x");
    assert.equal(slotString({ letters: ["z"], roots: ["azo", "ulo"], endings: ["l"], plural: true }), "z root azo|ulo -l plural");
    assert.equal(slotString({ letters: ["d"], bracket: ["[", "("], plural: false }), "d span [|( !plural");
    assert.equal(slotString({ letters: ["x"], landmark: true, body: {} }), "x landmark body");
    assert.equal(slotString({ letters: ["th"], stanceVowel: ["a"], horizon: false }), "th stance a !horizon");
    assert.equal(slotString({ stanceVowel: 2 }), "stance 2 letters");
    assert.equal(slotString({ letters: ["th"], seam: "x", rightRoots: ["eye"], endings: ["n"], plural: true }), "th -n plural +x right eye");
    assert.equal(slotString({ leftRoots: ["uwe", "awa"], endings: ["n"] }), "-n left uwe|awa");
    assert.equal(slotString({ letters: ["b"], bl: true }), "b bl");
    assert.equal(slotString({ letters: ["th"], family: ["content"], reading: ["overlay"], overlayKind: ["plan", "want"] }), "th family content reading overlay overlay plan|want");
    assert.equal(slotString({ letters: ["th"], seam: "x", holderKind: ["evidential"] }), "th holder on evidential +x");
    assert.equal(slotString({ letters: ["h"], family: ["say"], answer: ["a", "o"] }), "h family say answer a|o");
    assert.equal(slotString({ letters: ["x"], family: ["content"], notSet: "parser.LINKER_ENGLISH" }), "x !{parser.LINKER_ENGLISH} family content");
    assert.equal(slotString({ letters: ["w"], endings: ["r"], body: { groupCount: { max: 0 }, tails: [] } }), "w -r body(tails none, groups ..0)");
    assert.equal(slotString({ endings: ["m"], pointerVowel: ["o"] }), "-m pointer o");
    assert.equal(slotString({ letters: ["h"], part: ["g", "w"] }), "h part g|w");
    assert.equal(slotString({ endings: ["l"], tagVowels: 2 }), "-l 2 tags");
    assert.equal(slotString({ tagVowels: 1 }), "1 tag");
    assert.equal(slotString({ unit: ["predicate"], hosts: false }), "unit predicate !hosts");
    assert.equal(slotString({ unit: ["h", "predicate"], hosts: true, letters: ["g"] }), "unit h|predicate hosts g");
    assert.equal(slotString({ body: { markers: ["ro"], digits: { min: 1 }, tails: [], value: { min: 2, max: 2 }, plain: false } }), "body(markers ro, digits 1.., tails none, value 2, !plain)");
    assert.equal(templateString({ scope: "clause", positions: [{ name: "act", slot: { letters: ["y"] }, min: 0, max: 2 }] }), "[clause] act:y{0,2}");
  });

  it("writes a position's skip and a when on a later unit", () => {
    const later = { side: "after" as const, need: "required" as const, adjacent: false, slot: { unit: ["vp" as const] } };
    assert.equal(atString(["clauseStart"], { clauseStart: { skip: [{ unit: ["h", "hook"] }, { kind: "hook", job: ["resume"] }], when: later } }), "clauseStart (when after unit vp [required, not adjacent]; skip unit h|hook | hook job resume)");
    assert.equal(atString(["afterVerb", "clauseEnd"], { afterVerb: { skip: [{ unit: ["hook"] }] } }), "afterVerb (skip unit hook), clauseEnd");
  });

  it("writes the template combinators densely", () => {
    const hook = { name: "hook", slot: { set: "closed.discourseHook" as const }, min: 1, max: 1 };
    const act = { name: "act", slot: { letters: ["y" as const] }, min: 1, max: 1 };
    const positions = [
      { choice: [hook, { group: [act, hook] }] },
      { optional: act },
      { repeat: hook },
      { repeat: act, min: 0, max: 2 },
      { item: hook, except: [{ endings: ["n"] }] },
    ];
    assert.equal(
      templateString({ scope: "sentence", positions }),
      "[sentence] (hook:{closed.discourseHook} | (act:y hook:{closed.discourseHook})) (act:y)? (hook:{closed.discourseHook})+ (act:y){0,2} (hook:{closed.discourseHook} - -n)",
    );
  });

  it("writes a word template's spellings, roots and bodies, with a body's digit and exponent", () => {
    const positions = [
      { name: "PoS", slot: { letters: ["z" as const, "g" as const] }, min: 0, max: 1 },
      { choice: [
        { name: "NUM", body: { markers: ["ra"], digit: { max: 0 }, exponent: { sign: "+" as const, value: { max: 0 } } }, min: 1, max: 1 },
        { name: "NUM", body: { markers: ["ro"], groupCount: { max: 0 }, exponent: {} }, min: 1, max: 1 },
        { name: "NUM", body: { exponent: { sign: "-" as const, value: { min: 3 }, digits: { min: 1, max: 2 } } }, min: 1, max: 1 },
      ] },
      { name: "seam", spell: ["x", "mx"], min: 1, max: 1 },
      { repeat: { group: [{ name: "ROOT", root: true as const, min: 1, max: 1 }, { name: "x", spell: ["x"], min: 1, max: 1 }] }, min: 0 },
      { name: "ROOT", root: true as const, min: 1, max: 1 },
      { name: "ending", spell: ["l"], min: 1, max: 1 },
    ];
    assert.equal(
      templateString({ scope: "word", positions }),
      "[word] PoS:z|g? (NUM:body(markers ra, digit ..0, exponent sign + value ..0) | NUM:body(markers ro, groups ..0, exponent) | NUM:body(exponent sign - value 3.. digits 1..2)) seam:x|mx ((ROOT:root x:x))* ROOT:root ending:l",
    );
  });

  it("writes a status row, a compare list, more than one cite, a trace id, a pair's or list and a parser set's English", () => {
    const shapes: GrammarFile = {
      file: "src/grammar/fixture.ts",
      constructions: [
        {
          id: "set.fixture",
          shape: "word",
          slots: [{ letters: ["th"], set: "parser.HOLDER_HOST_KINDS" }],
          eachMember: true,
          reads: { class: "detail:relation", attaches: "noun", to: "sentenceBefore" },
          compare: ["byReferent", "byRoot"],
          solve: { takes: ["x"], rules: [{ head: "holds(T)", body: ["on(Id)"], kind: "holds", trace: "widen" }] },
          status: "unruled",
          cite: [{ anchor: "fixture.md#ends", quote: "q" }, { anchor: "other.md#elsewhere", quote: "q" }],
          accept: [],
          reject: [],
        },
        { id: "closed.fixture", shape: "word", rejection: "blNoHost", status: "closed", decision: "ruled-out", accept: [], reject: ["zugedal gal bluwedal."] },
        {
          id: "open.fixture",
          shape: "word",
          rejection: "blNoHost",
          status: "open",
          note: "no reading yet",
          noSpelling: true,
          wordShape: { scope: "word", positions: [{ name: "NUM", body: { markers: ["ru"], groupCount: { max: 0 }, exponent: { sign: "-", value: { min: 3 } } }, min: 1, max: 1 }, { name: "seam", spell: ["x"], min: 1, max: 1 }] },
          accept: [],
          reject: [],
        },
        {
          id: "miss.fixture",
          shape: "word",
          rejection: "blNoHost",
          status: "open",
          note: "no reading yet",
          noSpelling: true,
          wordShape: { scope: "word", positions: [{ name: "PoS", slot: { letters: ["v"] }, min: 1, max: 1 }, { name: "ending", spell: ["l", "m"], min: 1, max: 1 }] },
          wordShapeMiss: true,
          accept: [],
          reject: [],
        },
      ],
      pairExceptions: [{ over: { anyOf: ["stance.may", "stance.channel"], seam: true }, under: "holder", rules: "data", cite: [{ anchor: "fixture.md#ends" }] }],
      memberEnglish: [{ set: "parser.HOLDER_HOST_KINDS", member: "may", form: "thebam", english: "maybe" }],
    };
    const blocks = renderBlocks(shapes, inventory);
    assert.deepEqual(blocks.map((b) => [b.anchor, b.rows]), [
      ["fixture.md#ends", 2],
      ["design-decisions.md#ruled-out", 1],
      [NO_CITE, 2],
    ]);
    assert.deepEqual(blocks[0]!.lines, [
      BLOCK_START,
      "rows: 2 (src/grammar/fixture.ts)",
      "form evidential = (no English: a parser set member) | no job | set parser.HOLDER_HOST_KINDS",
      "form thebam = maybe | no job | set parser.HOLDER_HOST_KINDS",
      "row set.fixture | word | unruled | each member of parser.HOLDER_HOST_KINDS",
      "  slot: th {parser.HOLDER_HOST_KINDS}",
      "  reads: detail:relation | attaches to the noun | to sentenceBefore",
      "  compare: byReferent then byRoot",
      "  solve: takes x | holds(T) :- on(Id). % trace widen",
      "  also cites: other.md#elsewhere",
      "pair stance.may|stance.channel (seam) over holder: data-driven",
      BLOCK_END,
    ]);
    assert.deepEqual(blocks[1]!.lines.slice(2, -1), ["row closed.fixture | word | closed | rejects blNoHost", "  decision: ruled-out", "  reject: zugedal gal bluwedal."]);
    assert.deepEqual(blocks[2]!.lines.slice(2, -1), [
      "row open.fixture | word | open | rejects blNoHost",
      "  shape: [word] NUM:body(markers ru, groups ..0, exponent sign - value 3..) seam:x",
      "  note: no reading yet",
      "  no spelling: the rule rejects a shape, so the row has no witness",
      "row miss.fixture | word | open | rejects blNoHost",
      "  shape: [word, lexicon miss] PoS:v ending:l|m",
      "  note: no reading yet",
      "  no spelling: the rule rejects a shape, so the row has no witness",
    ]);
  });

  it("writes a row's positions, scope, count, word kind, job and advice, under its site", () => {
    const positioned: GrammarFile = {
      file: "src/grammar/fixture.ts",
      constructions: [
        {
          id: "at.fixture",
          shape: "partner",
          rejection: "blNoHost",
          slots: [{ kind: "hook", vowels: ["ae", "oe"], endings: ["n"], job: ["discourse"], notBl: true }],
          partner: { side: "both", need: "forbidden", adjacent: false, scope: "clause", skip: ["w"], agree: "letter", slot: { kind: "act" } },
          at: ["afterJoin", "afterLinker"],
          atOnly: { afterJoin: { run: { max: 1 } }, afterLinker: { run: {}, when: { side: "after", need: "forbidden", adjacent: true, slot: { letters: ["b"] } } } },
          count: { slot: {}, max: 1, key: "perRole", scope: "unitList" },
          reads: { class: "link", to: "sentenceBefore", toByMember: { al: "topic" } },
          status: "open",
          note: "no reading yet",
          advice: "Write the plain hook.",
          site: "fixture.md#ends",
          accept: [],
          reject: ["aon zazozon vowurol."],
        },
        {
          id: "notAt.fixture",
          shape: "partner",
          rejection: "blNoHost",
          notAt: ["afterJoin"],
          count: { slot: { letters: ["h", "th"] }, min: 1, scope: "island" },
          status: "open",
          note: "no reading yet",
          site: "fixture.md#ends",
          accept: [],
          reject: ["aon zazozon vowurol."],
        },
      ],
    };
    const blocks = renderBlocks(positioned, inventory);
    assert.deepEqual(blocks.map((b) => [b.anchor, b.rows]), [["fixture.md#ends", 2]]);
    assert.deepEqual(blocks[0]!.lines.slice(2, -1), [
      "row at.fixture | partner | open | rejects blNoHost",
      "  slot: hook vowels ae|oe -n job discourse !bl",
      "  partner: both act [forbidden, not adjacent, skipping w, sides agree in letter] in clause",
      "  at: afterJoin (run max 1), afterLinker (run; when after b [forbidden, adjacent])",
      "  count: 0 to 1 of * perRole in unitList",
      "  reads: link | to sentenceBefore | to by member al:topic",
      "  note: no reading yet",
      "  advice: Write the plain hook.",
      "  reject: aon zazozon vowurol.",
      "row notAt.fixture | partner | open | rejects blNoHost",
      "  not at: afterJoin",
      "  count: 1 or more of h|th in island",
      "  note: no reading yet",
      "  reject: aon zazozon vowurol.",
    ]);
  });

  it("groups every file's blocks by the page their anchor names", () => {
    const byPage = pageBlocks([file], inventory);
    assert.deepEqual([...byPage].map(([page, bs]) => [page, bs.map((b) => b.anchor)]), [
      ["fixture.md", ["fixture.md#ends"]],
      ["other.md", ["other.md#elsewhere"]],
    ]);
  });

  it("puts a block after its heading's anchor line and summary, and replaces the old one", () => {
    const page = ["# Page", "", "## Ends {#ends}", '<a id="end-mark"></a>', "<!-- Agent summary: a period ends it. -->", "", "Text.", "", "## Other", "", "More."].join("\n");
    const blocks = renderBlocks(file, inventory);
    const mark = { ...blocks[0]!, anchor: "fixture.md#end-mark" };
    const lost = { ...blocks[1]!, anchor: "fixture.md#gone" };
    const { markdown, unplaced } = placeBlocks(page, [blocks[0]!, mark, lost]);
    const lines = markdown.split("\n");
    assert.deepEqual(lines.slice(0, 6), ["# Page", "", "## Ends {#ends}", '<a id="end-mark"></a>', "<!-- Agent summary: a period ends it. -->", BLOCK_START]);
    assert.equal(lines.filter((l) => l === BLOCK_START).length, 2, "an <a id> under the heading puts its block at the same place");
    assert.deepEqual(unplaced, ["fixture.md#gone"]);
    assert.equal(stripBlocks(markdown), page);
    assert.equal(placeBlocks(markdown, [blocks[0]!, mark]).markdown, markdown, "placing again changes nothing");
    assert.equal(placeBlocks(markdown, []).markdown, page, "no blocks: the old ones go");
  });
});

describe("grammar partner render", () => {
  it("writes the side the skip letters are passed over on, and each pair the rule does not hold for", () => {
    assert.equal(
      partnerString({ side: "both", need: "required", adjacent: true, skip: ["w"], skipSide: "before", agree: "letter", slot: {} }),
      "both * [required, adjacent, skipping w before only, sides agree in letter]",
    );
    const except = [{ host: { kind: "hook" as const, root: "u", endings: ["l" as const] }, partner: { kind: "standIn" as const, root: "a" } }];
    const text = partnerString({ side: "after", need: "forbidden", adjacent: true, slot: { kind: "standIn" }, except });
    assert.equal(text, `after ${slotString({ kind: "standIn" })} [forbidden, adjacent, except ${slotString(except[0]!.host)} + ${slotString(except[0]!.partner)}]`);
  });

  it("writes a hosted partner's amount, its grounds, an except pair's amount, and a body's sign", () => {
    const signed = { body: { sign: ["+" as const, "-" as const] } };
    assert.equal(slotString(signed), "body(sign +|-)");
    const text = partnerString({ side: "after", need: "forbidden", adjacent: true, slot: signed, amount: signed, grounds: false, except: [{ host: { letters: ["th"] }, partner: { body: {} }, amount: { body: {} } }] });
    assert.equal(text, `after body(sign +|-) [forbidden, adjacent, or amount body(sign +|-), no grounds, except ${slotString({ letters: ["th"] })} + body or amount body]`);
  });
});

describe("grammar count and failure render", () => {
  it("prints a count's when slot and a failed parse's pattern", () => {
    assert.equal(
      countString({ slot: { unit: ["np"] }, max: 1, scope: "clause", when: { unit: ["h"] } }),
      "0 to 1 of unit np in clause (when unit h)",
    );
    assert.equal(failureString({ at: ["Joiner"], before: [{ tokens: ["Np"] }, { tokens: ["Vp"], not: true, many: true }] }), "at Joiner after Np, !Vp…");
    assert.equal(failureString({ depth: "open" }), "depth open");
  });
});

describe("grammar word rule render", () => {
  it("prints a word rule's row line, its shape after a lexicon-miss scope, and its witnesses", () => {
    const wordShape = { scope: "word" as const, positions: [{ name: "PoS", slot: { letters: ["z" as const] }, min: 1, max: 1 }] };
    const lines = wordRuleLines({ id: "reserved.x.y", feature: "a feature", status: "closed", decision: "D-1", noWord: true, wordShape, wordShapeMiss: true, accept: ["a."], reject: ["b."] });
    assert.equal(lines[0], "row reserved.x.y | word rule | closed | gives no word");
    assert.ok(lines.includes(`  shape: ${templateString(wordShape).replace(/^\[word\]/, "[word, lexicon miss]")}`), lines.join("\n"));
    assert.ok(lines.includes("  accept: a.") && lines.includes("  reject: b."), lines.join("\n"));
  });
});
