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
import { ab } from "../ageben-marks.js";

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
      [ab("thugem"), "overlay content evidential:LIVE"],
      [ab("thevum"), "overlay content evidential:MEMORY"],
      [ab("haram"), "overlay content residue:RESIDUE"],
      [ab("wohevem"), "overlay content unpicked:UNPICKED"],
      // Published ordinary on a literal manner.
      [ab("hevul"), "ordinary content"],
      // List verb and join-relation overlays; the join-relation overlay beats the restrictor shape for han.
      [ab("van"), "listVerb joinMarker list_verb:includes"],
      [ab("gan"), "joinRelation joinMarker join_relation:including"],
      [ab("han"), "joinRelation joinMarker join_relation:including"],
      // A fence join marker is a join; darl is a stand-in; the stock join zuan is a join, not Everyone.
      [ab("zam"), "join joinMarker"],
      [ab("darl"), "standIn joinMarker"],
      [ab("zuan"), "join joinMarker"],
      // A /v/ word on -rn is a speech verb with one vowel or two; two vowels on -n is the list verb (stand-in-roles.md#speech-act-verbs).
      [ab("varn"), "standInNamed joinMarker"],
      [ab("vaorn"), "standInNamed joinMarker"],
      [ab("vaon"), "listVerb joinMarker list_verb:starts-with"],
      // A noun-letter word on -rn names its content with one vowel or two; two vowels on -n names a list; a two-vowel
      // series with no speech verb has no named word either.
      [ab("zarn"), "standInNamed joinMarker"],
      [ab("daorn"), "standInNamed joinMarker"],
      [ab("baorn"), "standInNamed joinMarker"],
      [ab("daon"), "join joinMarker"],
      [ab("doern"), "join joinMarker"],
      // Restrictors: the defined core hal, a last-first rank, and /w/.
      [ab("hal"), "restrictor joinMarker"],
      [ab("huol"), "restrictor joinMarker"],
      [ab("wuol"), "restrictor joinMarker"],
      ["g+3", "number number"],
      // Ability on a non-sake host compound, and the hostless ability overlay.
      [ab("vuyahaxol"), "ability x/ability"],
      [ab("hodam"), "ability content ability:ABIL"],
      // A greeting bid on a citation or a /y/ vocative, not ability.
      [ab("azozoxan"), "greeting x/ability"],
      [ab("yazozoxan"), "greeting x/ability"],
      // Sake on a sake host compound; a bare sake root is ordinary.
      [ab("thunathal"), "sake x/sake"],
      [ab("hodel"), "ordinary content"],
      // The between locative overlay remains; other place talk is ordinary on those roots.
      [ab("gedam"), "overlay content locative:between"],
      [ab("zubewul"), "ordinary content"],
      [ab("hegugem"), "ordinary content"],
      // Of-relation, likeness, exchange, proxy and stimulus overlays on /h/ and /ɡ/; ordinary pictures on other letters.
      [ab("gobom"), "overlay content of_relation:part-of"],
      [ab("hadam"), "overlay content of_relation:contents"],
      [ab("zobol"), "ordinary content"],
      [ab("hewem"), "overlay content likeness:like"],
      [ab("zewel"), "ordinary content"],
      [ab("heham"), "overlay content exchange:in-exchange-for"],
      [ab("geham"), "overlay content exchange:in-exchange-for"],
      [ab("zehal"), "ordinary content"],
      [ab("hanem"), "overlay content proxy:on-behalf-of"],
      [ab("zanel"), "ordinary content"],
      [ab("goyom"), "overlay content stimulus:stimulus"],
      [ab("zoyol"), "ordinary content"],
      // The hand root is ordinary without a means overlay; -m on a root with no abstract sense is an unknown word.
      [ab("zahebal"), "ordinary content"],
      [ab("hahebam"), "unknown content"],
      // A root plus -n under /z/ is an ordinary name, not a named bar.
      [ab("zewen"), "ordinary content"],
      [ab("d<english>l", ">l"), "unknown foreign"],
      [ab("al"), "ordinary hook"],
      // As-of ledger and bookmark overlays on /h/ /ɡ/ /w/ /th/, including resume.
      [ab("henam"), "overlay content clause_hinge:as-of.ledger"],
      [ab("thenar"), "overlay content clause_hinge:as-of.ledger"],
      [ab("gunom"), "overlay content clause_hinge:as-of.bookmark"],
      [ab("wunor"), "overlay content clause_hinge:as-of.bookmark"],
      // The because hinge's fault scale on /th/.
      [ab("thahul"), "overlay content clause_hinge:because.fault"],
      [ab("thahum"), "overlay content clause_hinge:because"],
      [ab("thahur"), "overlay content clause_hinge:because.share"],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, view(text)]),
      cases,
    );
  });

  it("reads an emotion tail on a sake root as sake, the same shape on another root as a viewpoint lateral, and DIR th e on an arrow root as landmark facing", () => {
    assert.deepEqual(
      [ab("guwathamel"), ab("gewezethamol"), ab("gazuhothel")].map((text) => classifyText(text).family),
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
      [ab("zam"), 'join "and (open)"'],
      // A dictionary compound beats an accidental published substring match.
      [ab("zebahehal"), 'ordinary "bedroom"'],
      [ab("zahuyayen"), 'ordinary "friend"'],
      // A listed hook compound, three-letter hook or two, and its citation, with no role letter.
      [ab("vowurolual"), ab('ordinary "exit" hook owurolual+ual listed', "owurolual", "ual")],
      [ab("vowurolul"), ab('ordinary "leave" hook owurolul+ul listed', "owurolul", "ul")],
      [ab("owurolul"), ab('ordinary "leave" hook owurolul+ul listed', "owurolul", "ul")],
      [ab("vowurol"), 'ordinary "walk"'],
      // Only a five-letter root fuses (hook-compounds.md#hook-compounds): `map` + l + `ul` stays unread, and `ehalo` + -l
      // spells `eha` + l + hook `ol` but only the five-letter root is in the lexicon.
      [ab(`v${onEnding(CLOSED.map, ENDING.concrete)}ul`), "unknown"],
      [onEnding(`z${CLOSED.hibiscus}`, ENDING.concrete), 'ordinary "hibiscus"'],
      // No hook compound on a left piece that is not a dictionary root; an unlisted left root still fuses a productive one.
      [onEnding(`z${vcv}lo`, ENDING.concrete), 'ordinary "bronze"'],
      [ab("veruvolul"), ab('ordinary "run-leave" hook eruvolul+ul unlisted', "eruvolul", "ul")],
      // The left word is one the dictionary has, so on `-m` the root needs an abstract sense: *walk* has none.
      [ab("vowuromul"), "unknown"],
      [ab("guoxowuromul"), "unknown"],
      [ab("vohahamul"), ab('ordinary "live-leave" hook ohahamul+ul unlisted', "ohahamul", "ul")],
      // An ordinary compound glosses both roots.
      [onEnding(`z${rootOf("sushi")}x${rootOf("coffee")}`, ENDING.named), 'ordinary "sushi · coffee"'],
    ];
    assert.deepEqual(
      cases.map(([text]) => [text, glossView(text)]),
      cases,
    );
    const citation = classifyText(ab("owurolul"));
    assert.equal(citation.pos, undefined);
    const fused = classifyText(ab("vowurolul"));
    assert.equal(fused.family.kind === "content" && fused.family.roots[0], CLOSED.walk);
  });
});

describe("lexiconContentRoots", () => {
  it("collects content and compound hosts; skips spans, numbers, foreign", () => {
    const emptyKnown = knownLexiconRoots(createClassifyTablesFromRows([], [], []));
    assert.deepEqual(lexiconContentRoots(parseWord(ab("zazozon"))), [CLOSED.swan]);
    assert.deepEqual(unknownLexiconContentRoots(parseWord(ab("zazozon")), emptyKnown, tables.inventory), [CLOSED.swan]);
    assert.deepEqual(lexiconContentRoots(parseWord("g+3")), []);
    assert.deepEqual(lexiconContentRoots(parseWord("d<sushi>")), []);
    assert.deepEqual(lexiconContentRoots(parseWord(ab("yal"))), []);
    assert.deepEqual(unknownLexiconContentRoots(parseWord(ab("zazozon")), knownLexiconRoots(tables), tables.inventory), []);
  });
});
