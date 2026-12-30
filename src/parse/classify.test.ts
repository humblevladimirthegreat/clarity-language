import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import {
  classify,
  createClassifyTables,
  createClassifyTablesFromRows,
  knownLexiconRoots,
  lexiconContentRoots,
  unknownLexiconContentRoots,
} from "./classify.js";
import { parseWord } from "../forms/word.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { memberText } from "../forms/set-jobs.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const publishedPath = join(rootDir, "data", "lexicon-published.csv");
const overlayPath = join(rootDir, "data", "lexicon-overlays.csv");
const compoundsPath = join(rootDir, "data", "lexicon-compounds.csv");

const tables = createClassifyTables(
  readFileSync(publishedPath, "utf8"),
  readFileSync(overlayPath, "utf8"),
  readFileSync(compoundsPath, "utf8"),
);

function classifyText(text: string) {
  return classify(parseWord(text), tables);
}

/** A word's reading, its family (an x word's kind) and its overlay's kind and gloss, where it has one. */
function view(text: string): string {
  const word = classifyText(text);
  const family = word.family.kind === "x" ? `x/${word.family.xFamily}` : word.family.kind;
  return [word.reading, family, ...(word.overlay ? [`${word.overlay.kind}:${word.overlay.gloss}`] : [])].join(" ");
}

/** A word's reading, its root gloss, and its hook compound (stem + hook) and whether the dictionary lists it, where it is one. */
function glossView(text: string): string {
  const word = classifyText(text);
  const hook = word.hookCompound ? [`hook ${word.hookCompound.stem}+${memberText("parser.HOOK_EXTRA_NOUN", word.hookCompound.hook)}`, word.dictionaryCompound ? "listed" : "unlisted"] : [];
  return [word.reading, ...(word.rootGloss?.concrete ? [`"${word.rootGloss.concrete}"`] : []), ...hook].join(" ");
}

describe("classify", () => {
  it("reads each word as its shape and the lexicon say", () => {
    const cases: [string, string][] = [
      // Overlay moods on published-shaped evidentials, residue, and the unpicked marker as an overlay of its own kind.
      ["thugem", "overlay content evidential:LIVE"],
      ["thevum", "overlay content evidential:MEMORY"],
      ["haram", "overlay content residue:RESIDUE"],
      ["wohevem", "overlay content unpicked:UNPICKED"],
      // Published ordinary on a literal manner.
      ["hevul", "ordinary content"],
      // List verb and join-relation overlays; the join-relation overlay beats the restrictor shape for han.
      ["van", "listVerb joinMarker list_verb:includes"],
      ["gan", "joinRelation joinMarker join_relation:including"],
      ["han", "joinRelation joinMarker join_relation:including"],
      // A fence join marker is a join; darl is a stand-in; the stock join zuan is a join, not Everyone.
      ["zam", "join joinMarker"],
      ["darl", "standIn joinMarker"],
      ["zuan", "join joinMarker"],
      // A /v/ word on -rn is a speech verb with one vowel or two; two vowels on -n is the list verb (stand-in-roles.md#speech-act-verbs).
      ["varn", "standInNamed joinMarker"],
      ["vaorn", "standInNamed joinMarker"],
      ["vaon", "listVerb joinMarker list_verb:starts-with"],
      // A noun-letter word on -rn names its content with one vowel or two; two vowels on -n names a list; a two-vowel
      // series with no speech verb has no named word either.
      ["zarn", "standInNamed joinMarker"],
      ["daorn", "standInNamed joinMarker"],
      ["baorn", "standInNamed joinMarker"],
      ["daon", "join joinMarker"],
      ["doern", "join joinMarker"],
      // Restrictors: the defined core hal, a last-first rank, and /w/.
      ["hal", "restrictor joinMarker"],
      ["huol", "restrictor joinMarker"],
      ["wuol", "restrictor joinMarker"],
      ["g+3", "number number"],
      // Ability on a non-sake host compound, and the hostless ability overlay.
      ["vuyahaxol", "ability x/ability"],
      ["hodam", "ability content ability:ABIL"],
      // A greeting bid on a citation or a /y/ vocative, not ability.
      ["azozoxan", "greeting x/ability"],
      ["yazozoxan", "greeting x/ability"],
      // Sake on a sake host compound; a bare sake root is ordinary.
      ["thunathal", "sake x/sake"],
      ["hodel", "ordinary content"],
      // The between locative overlay remains; other place talk is ordinary on those roots.
      ["gedam", "overlay content locative:between"],
      ["zubewul", "ordinary content"],
      ["hegugem", "ordinary content"],
      // Of-relation, likeness, exchange, proxy and stimulus overlays on /h/ and /ɡ/; ordinary pictures on other letters.
      ["gobom", "overlay content of_relation:part-of"],
      ["hadam", "overlay content of_relation:contents"],
      ["zobol", "ordinary content"],
      ["hewem", "overlay content likeness:like"],
      ["zewel", "ordinary content"],
      ["heham", "overlay content exchange:in-exchange-for"],
      ["geham", "overlay content exchange:in-exchange-for"],
      ["zehal", "ordinary content"],
      ["hanem", "overlay content proxy:on-behalf-of"],
      ["zanel", "ordinary content"],
      ["goyom", "overlay content stimulus:stimulus"],
      ["zoyol", "ordinary content"],
      // The hand root is ordinary without a means overlay; -m on a root with no abstract sense is an unknown word.
      ["zahebal", "ordinary content"],
      ["hahebam", "unknown content"],
      // A root plus -n under /z/ is an ordinary name, not a named bar.
      ["zewen", "ordinary content"],
      ["d<english>l", "unknown foreign"],
      ["al", "ordinary hook"],
      // As-of ledger and bookmark overlays on /h/ /ɡ/ /w/ /th/, including resume.
      ["henam", "overlay content clause_hinge:as-of.ledger"],
      ["thenar", "overlay content clause_hinge:as-of.ledger"],
      ["gunom", "overlay content clause_hinge:as-of.bookmark"],
      ["wunor", "overlay content clause_hinge:as-of.bookmark"],
      // The because hinge's fault scale on /th/.
      ["thahul", "overlay content clause_hinge:because.fault"],
      ["thahum", "overlay content clause_hinge:because"],
      ["thahur", "overlay content clause_hinge:because.share"],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, view(text)]),
      cases,
    );
  });

  it("reads an emotion tail on a sake root as sake, the same shape on another root as a viewpoint lateral, and DIR th e on an arrow root as landmark facing", () => {
    assert.deepEqual(
      ["guwathamel", "gewezethamol", "gazuhothel"].map((text) => classifyText(text).family),
      [
        { kind: "x", xFamily: "sake", leftRoots: ["uwa"], stanceVowel: "open", horizon: "abstract", locus: "front" },
        { kind: "x", xFamily: "lateral", leftRoots: ["eweze"], rightRoots: ["amo"] },
        { kind: "x", xFamily: "lateral", leftRoots: ["azuho"], rightRoots: [], landmark: true, reachVowel: "front" },
      ],
    );
  });

  it("glosses a dictionary compound as one kind, and fuses a hook compound only on a five-letter root", () => {
    const vcv = ["aba", "ebe", "obo", "ubu", "ada", "ede"].find((root) => !tables.published.has(root))!;
    const rootOf = (concrete: string) => [...tables.published.values()].find((r) => r.concrete === concrete)!.root;
    const cases: [string, string][] = [
      ["zam", 'join "and (open)"'],
      // A dictionary compound beats an accidental published substring match.
      ["zebahehal", 'ordinary "bedroom"'],
      ["zahuyayen", 'ordinary "friend"'],
      // A listed hook compound, three-letter hook or two, and its citation, with no role letter.
      ["vowurolual", 'ordinary "exit" hook owurolual+ual listed'],
      ["vowurolul", 'ordinary "leave" hook owurolul+ul listed'],
      ["owurolul", 'ordinary "leave" hook owurolul+ul listed'],
      ["vowurol", 'ordinary "walk"'],
      // Only a five-letter root fuses (hook-compounds.md#hook-compounds): `map` + l + `ul` stays unread, and `ehalo` + -l
      // spells `eha` + l + hook `ol` but only the five-letter root is in the lexicon.
      [`v${onEnding(CLOSED.map, ENDING.concrete)}ul`, "unknown"],
      [onEnding(`z${CLOSED.hibiscus}`, ENDING.concrete), 'ordinary "hibiscus"'],
      // No hook compound on a left piece that is not a dictionary root; an unlisted left root still fuses a productive one.
      [onEnding(`z${vcv}lo`, ENDING.concrete), 'ordinary "bronze"'],
      ["veruvolul", 'ordinary "run-leave" hook eruvolul+ul unlisted'],
      // The left word is one the dictionary has, so on `-m` the root needs an abstract sense: *walk* has none.
      ["vowuromul", "unknown"],
      ["guoxowuromul", "unknown"],
      ["vohahamul", 'ordinary "home-leave" hook ohahamul+ul unlisted'],
      // An ordinary compound glosses both roots.
      [onEnding(`z${rootOf("sushi")}x${rootOf("coffee")}`, ENDING.named), 'ordinary "sushi · coffee"'],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, glossView(text)]),
      cases,
    );
    const citation = classifyText("owurolul");
    assert.equal(citation.pos, undefined);
    const fused = classifyText("vowurolul");
    assert.equal(fused.family.kind === "content" && fused.family.roots[0], CLOSED.walk);
  });
});

describe("lexiconContentRoots", () => {
  it("collects content and compound hosts; skips spans, numbers, foreign", () => {
    const emptyKnown = knownLexiconRoots(createClassifyTablesFromRows([], [], []));
    assert.deepEqual(lexiconContentRoots(parseWord("zazozon")), [CLOSED.swan]);
    assert.deepEqual(unknownLexiconContentRoots(parseWord("zazozon"), emptyKnown, tables.inventory), [CLOSED.swan]);
    assert.deepEqual(lexiconContentRoots(parseWord("g+3")), []);
    assert.deepEqual(lexiconContentRoots(parseWord("d<sushi>")), []);
    assert.deepEqual(lexiconContentRoots(parseWord("yal")), []);
    assert.deepEqual(unknownLexiconContentRoots(parseWord("zazozon"), knownLexiconRoots(tables), tables.inventory), []);
  });
});
