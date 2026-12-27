/** Which sentences of a log are standing instructions, what each one says, and why one can't be read (docs/meta/plan-planner.md#standing). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Tagged } from "../interpret/actions.js";
import { buildLog, type Log } from "../interpret/log.js";
import type { Term } from "../interpret/types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { standingIn, withThings, type Filler, type Instruction, type Standing, type Word } from "./standing.js";
import type { Clause } from "./trial-copy.js";

const tables = loadDefaultTables();
const logOf = (...turns: string[]): Log => {
  const log = buildLog(turns.map((text, at) => ({ speaker: "a", at, text })), tables);
  assert.deepEqual(log.rejected, []);
  return log;
};

const NAMES: Tagged<string> = { open: "A", back: "O", front: "E", close: "U" };
const wordOf = (term: Term): string => ("head" in term ? term.head.raw : "word" in term ? term.word.raw : term.kind);
const verbOf = (key: string | undefined): string => (key === undefined ? "anything" : String((JSON.parse(key) as unknown[])[0]));
const placeOf = (place: Instruction["deed"]["places"][number]["place"]): string => ("role" in place ? place.role : "place");
const fillerOf = (by: Filler<Word>): string => ("tag" in by ? NAMES[by.tag]! : "one" in by ? wordOf(by.one.term) : by.kind === undefined ? "any" : "any of a kind");
const clauseOf = ({ says, of, so }: Clause): string => `${so ? "" : "not "}${says.sites.map((site, i) => `${site} ${"tag" in of[i]! ? NAMES[of[i].tag] : "?"}`).join(", ")}`;
/** One instruction as its act, its condition, and what each tag is. */
const shown = ({ requires, when, deed, condition }: Instruction): string[] => [
  `${requires ? "do" : "never"} ${verbOf(deed.verb)}${deed.places.map(({ place, by }) => ` ${placeOf(place)} ${fillerOf(by)}`).join(",")}`,
  `${when} ${condition.parts.map((p) => [...p.said.map(clauseOf), ...(p.deed ? [`act ${verbOf(p.deed.verb)}${p.deed.places.map(({ place, by }) => ` ${placeOf(place)} ${NAMES[by.tag]}`).join(",")}`] : [])].join(" / ")).join(" and ")}`,
  ...Object.entries(condition.named).map(([tag, { term }]) => `${NAMES[tag as keyof typeof NAMES]} is ${wordOf(term)}`),
  ...Object.keys(condition.kinds).map((tag) => `${NAMES[tag as keyof typeof NAMES]} is of a kind`),
];
const read = (...turns: string[]): Standing => standingIn(logOf(...turns));
const one = (text: string): string[] => {
  const { instructions, unread } = read(text);
  assert.deepEqual([instructions.length, unread], [1, []], text);
  return shown(instructions[0]!);
};
const whyOf = (text: string): string => {
  const { instructions, unread } = read(text);
  assert.deepEqual([instructions.length, unread.map((u) => u.text)], [0, [text]], text);
  return unread[0]!.why;
};

const TELL = "do ezuyo subject zezuyon, extraNoun bahelan";

describe("a standing instruction", () => {
  it("says what is to be done, and what has to come true: an act, a kind of thing, who gets it, or how things are", () => {
    const cases: [text: string, shown: string[]][] = [
      ["hwuvol zezuyon vezuyol bahelan thohem blarl zezuyon dumewel vewal.", ["do ezuyo subject A, extraNoun bahelan", "if subject A, object O / act ewa subject A, object O", "A is zezuyon", "O is of a kind"]],
      ["hwovol zezuyon vezuyol bahelan thohem blarl zar dar vewal bar.", [TELL, "if subject A, object O, extraNoun E / act ewa subject A, object O, extraNoun E"]],
      ["hwuvol zezuyon vezuyol bahelan thohem blarl zohel gowobam gul.", [TELL, "if not subject A", "A is of a kind"]],
      ["hwuvol zezuyon vezuyol bahelan thohem blarl zohel al blurahal.", [TELL, "if subject A, place O", "A is of a kind", "O is of a kind"]],
      ["hwuvol zezuyon vezuyol bahelan thohem blarl zar vavobol oel blurahal.", [TELL, "if act avobo subject A, place O", "O is of a kind"]],
      ["hwuvol zezuyon vezuyol bahelan thohem blarl zezuyon var.", ["do ezuyo subject A, extraNoun bahelan", "if act anything subject A", "A is zezuyon"]],
      ["hwuvol zezuyon vezuyol bahelan thohem blarl zar vewal xam zohel gowobam.", [TELL, "if subject A / act ewa subject A and subject O", "O is of a kind"]],
    ];
    assert.deepEqual(cases.map(([text]) => [text, one(text)]), cases);
  });

  it("puts the act before what comes true, or after it, and may forbid it", () => {
    const ENDS = ["zezuyon dumewel vewal.", " subject A, object O / act ewa subject A, object O"] as const;
    const first = (text: string): string[] => one(text).slice(0, 2);
    assert.deepEqual(first(`hwuvol zar vezuyol bahelan habam blarl ${ENDS[0]}`), ["do ezuyo extraNoun bahelan", `before${ENDS[1]}`]);
    assert.deepEqual(first(`hwuvol zar vezuyol bahelan halam blarl ${ENDS[0]}`), ["do ezuyo extraNoun bahelan", `after${ENDS[1]}`]);
    assert.deepEqual(first(`hwuvul zar vezuyol bahelan thohem blarl ${ENDS[0]}`), ["never ezuyo extraNoun bahelan", `if${ENDS[1]}`]);
    assert.deepEqual(first(`hwuvol zar bahelan vezuyol vul thohem blarl ${ENDS[0]}`), ["never ezuyo extraNoun bahelan", `if${ENDS[1]}`]);
    assert.deepEqual(first(`hwuvul zar var thohem blarl ${ENDS[0]}`), ["never anything", `if${ENDS[1]}`]);
    // An order that stands, and the same words without *always*, which are done once.
    assert.deepEqual(first(`yol vezuyol bahelan hual thohem blarl ${ENDS[0]}`), ["do ezuyo extraNoun bahelan", `if${ENDS[1]}`]);
    assert.deepEqual(read(`yol vezuyol bahelan thohem blarl ${ENDS[0]}`), { instructions: [], logIts: [], unread: [] });
  });

  it("names a thing of its condition by the noun that points back to it, whichever comes first", () => {
    const [LATER, FIRST] = ["hwuvol zezuyon vezuyol beyer thohem blarl zezuyon dumewel vewal beyel.", "hwuvol zezuyon vezuyol beyel thohem blarl zezuyon dumewel vewal beyer."].map(one);
    assert.deepEqual(LATER, ["do ezuyo subject A, extraNoun E", "if subject A, object O, extraNoun E / act ewa subject A, object O, extraNoun E", "A is zezuyon", "O is of a kind", "E is of a kind"]);
    assert.deepEqual(FIRST, LATER);
    assert.deepEqual(one("hwuvol zezuyon vezuyol beyel thohem blarl zezuyon vewal beyel.")[0], "do ezuyo subject A, extraNoun any of a kind");
    // What nothing in the instruction names is something known from before.
    assert.deepEqual(one("hwuvol zezuyon dumewer velobal thohem blarl zohel gowobam.")[0], "do eloba subject zezuyon, object dumewer");
  });

  it("is in force until it is taken back", () => {
    const [RULE, OTHER] = ["hwuvol zezuyon vezuyol bahelan thohem blarl zezuyon dumewel vewal.", "hwuvol zezuyon vezuyol bahelan thohem blarl zezuyon danal vewal."] as const;
    const texts = (...turns: string[]): string[] => read(...turns).instructions.map((i) => i.text);
    assert.deepEqual(texts(RULE, OTHER), [RULE.slice(0, -1), OTHER.slice(0, -1)]);
    assert.equal(texts(RULE, OTHER, `huvum ${RULE}`).length, 1);
    assert.deepEqual(texts(RULE, `huvum ${RULE}`), []);
    const TWO = "hwuvol zar vezuyol bahelan thohem blarl zar vewal xam zohel gowobam.";
    assert.deepEqual(texts(`zazozon vezuvel. ${TWO} zazozon vehohel.`), [TWO.slice(0, -1)]);
    const ORDER = "yol vezuyol bahelan hual thohem blarl zezuyon dumewel vewal.";
    assert.deepEqual([texts(ORDER).length, texts(ORDER, "yul vezuyol bahelan.").length], [1, 0]);
  });

  it("to write down what is done, and nowhere in particular, is one to log", () => {
    const logs = (text: string): [logIts: number, instructions: number] => [read(text).logIts.length, read(text).instructions.length];
    const EACH = "thohem blarl zezuyon var.";
    for (const text of [`hwuvol zezuyon varuyol ${EACH}`, `hwuvol zezuyon vegel ${EACH}`, `yol vogewem hual ${EACH}`, "hwuvol zezuyon vegel.", "yol vegel hual.", "yol vegel dewar hual thohem blarl zezuyon danal vewal."]) assert.deepEqual(logs(text), [1, 0], text);
    for (const text of [`hwuvol zezuyon varuyol al blobonol ${EACH}`, `hwuvol zezuyon dobonol varuyol ${EACH}`, `hwuvol zezuyon varuyol bobonol ${EACH}`, `hwuvul zezuyon varuyol ${EACH}`]) assert.deepEqual(logs(text), [0, 1], text);
    assert.equal(wordOf(read("hwuvol zalazun vegel.").logIts[0]!.doer!.term), "zalazun");
  });

  it("that can't be read is named with why", () => {
    const TOLD = "hwuvol zezuyon vezuyol bahelan";
    const cases: [text: string, why: string][] = [
      [`${TOLD} thohem blumewel.`, "its condition is a word, and no sentence"],
      [`${TOLD} thebem blarl zezuyon vezuvel.`, "its condition comes after «thebem», and only *if*, *before* and *after* are taken up"],
      [`${TOLD} herom blarl zezuyon vezuvel.`, "its condition comes after «herom», and only *if*, *before* and *after* are taken up"],
      [`${TOLD} thomam thohem blarl zezuyon vezuvel.`, "it also says «thomam»"],
      [`${TOLD} thohem blarl zalazun danal thebam vohurol.`, "it also says «thebam»"],
      [`${TOLD} thohem blarl zezuyon dual vewal.`, "it also says «dual»"],
      [`${TOLD} thohem blarl zezuyon dumewelx vewal.`, "«dumewelx» is neither one thing nor any one of a kind"],
      [`${TOLD} thohem blarl zul dumewel vohurol.`, "«zul» is neither one thing nor any one of a kind"],
      [`${TOLD} thohem blarl zar dar vewal bar xam zar vezuvel xam zar vehohel.`, "its condition is about more than 4 things"],
      [`${TOLD} thohem blarl zar dar vewal xom zar vezuvel.`, "the sentences of its condition are joined by another word than *and*"],
      [`${TOLD} xam zezuyon vehohel thohem blarl zezuyon vezuvel.`, "it joins several sentences, and what each of them asks for can't be told apart"],
      ["hwuvol zahal vezuyol bahelan thohem blarl zezuyon vezuvel.", "it asks somebody else for the act"],
      ["hwuvol zezuyon vahabel bahelan thohem blarl zezuyon vezuvel.", "«vahabel» has no reading"],
      ["hwuvol zezuyon var thohem blarl zezuyon vezuvel.", "it doesn't say what is to be done"],
      ["hwuvol zohel gowobam thohem blarl zezuyon vezuvel.", "what it asks for is no act"],
    ];
    assert.deepEqual(cases.map(([text]) => [text, whyOf(text)]), cases);
  });

  it("is told from what is no instruction: a plain rule, what is allowed, a question, a stored plan", () => {
    const texts = ["hwuvol zezuyon vezuyol bahelan.", "zezuyon dual vewal hwuvul.", "hwuvam zezuyon vezuyol bahelan thohem blarl zezuyon vezuvel.", "yem hwuvol zezuyon vezuyol bahelan thohem blarl zezuyon vezuvel.", "zezuyon vezuyol bahelan thohem blarl zezuyon vezuvel.", "yol vezuyol bahelan. yol xan dumewel vewal balazun."];
    for (const text of texts) assert.deepEqual(read(text), { instructions: [], logIts: [], unread: [] }, text);
  });

  it("gets things for the words that mean one each, or says which has none", async () => {
    const [instruction] = read("hwuvol zezuyon vezuyol bahelan thohem blarl zezuyon dumewel vewal.").instructions;
    const thingOf = (known: readonly string[]) => (w: Word) => Promise.resolve(known.includes(wordOf(w.term)) ? ({ type: "handle", application: "app", id: wordOf(w.term) } as const) : undefined);
    const found = await withThings(instruction!, thingOf(["zezuyon", "bahelan"]));
    assert.ok("deed" in found);
    assert.deepEqual([Object.keys(found.condition.named), found.deed.places.map((p) => ("one" in p.by ? p.by.one.type : "tag"))], [["open"], ["tag", "handle"]]);
    const none = await withThings(instruction!, thingOf(["zezuyon"]));
    assert.deepEqual("lost" in none ? none.lost.map((w) => wordOf(w.term)) : [], ["bahelan"]);
  });
});
