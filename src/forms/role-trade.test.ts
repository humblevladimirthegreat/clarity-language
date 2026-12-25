// test-process: own
/**
 * A trade of two role letters committed to the tree (form-tables.md#code-table): `subject` and `object` of
 * `form.roleLetter` trade spellings in the form table itself, and in the role column of the lexicon that a retie
 * respells with it, before anything reads them, so the default inventory is the traded one, as after a committed trade,
 * and the word parser is built from it, as `npm run generate:word` would write it. Every reading, row key and
 * classification key stays as it was: a word's role is its job, and only its spelling moved. A role letter inside a
 * word (the part of `zwuder`, the say word `hwuzom`) moves too; a label inside a gloss does not. The file runs in a
 * process of its own, since the trade is the process's default.
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ROLE_LETTER_FORMS } from "../grammar/forms/role-letter.js";


// The trade, before any module that reads the form tables is loaded: each import below runs after it.
const members: { job: string; form: string }[] = ROLE_LETTER_FORMS.members;
const subject = members.find((member) => member.job === "subject")!;
const object = members.find((member) => member.job === "object")!;
/** The two letters as the tree spells them, the subject's first. */
const [SUBJECT, OBJECT] = [subject.form, object.form];
[subject.form, object.form] = [object.form, subject.form];

const { defaultFormInventory } = await import("./inventory.js");
const { createClassifyTables } = await import("../parse/classify.js");
const { builtWordParser } = await import("./word-grammar.js");
const { ROLE } = await import("../grammar/jobs.generated.js");
const { memberOfText, memberText } = await import("./set-jobs.js");
const { parseWithTables } = await import("../parse/parse-core.js");
const { morphGlossLine } = await import("../parse/morph-gloss.js");
const { readText } = await import("../interpret/read.js");
const { formatReadings } = await import("../interpret/cli.js");
const { constructionKey } = await import("../interpret/classes.js");
const { readData } = await import("../repo-paths.js");
const { visitResult } = await import("../parse/ast-walk.js");
const { buildGlossIndex, glossToAgeben } = await import("../parse/gloss-inverse.js");
const { ConstructionError } = await import("../parse/enforce.js");
const { chipsFor } = await import("../parse/inspect.js");
const { written } = await import("./test-spelling.js");

/** lexicon-published.csv with its `english_by_pos` cells' role letters (`z:job`) spelled as the trade spells them. */
const published = readData("lexicon-published.csv").replace(new RegExp(`(?<=[,"; .])[${SUBJECT}${OBJECT}](?=:[a-z])`, "g"), (code) => (code === SUBJECT ? OBJECT : SUBJECT));
const overlays = readData("lexicon-overlays.csv");
assert.doesNotMatch(overlays, new RegExp(`^[a-z]*,[${SUBJECT}${OBJECT}],`, "m"), "no overlay row sits on a traded letter, so the overlays need no respelling");

const inventory = defaultFormInventory();
const tables = createClassifyTables(published, overlays, readData("lexicon-compounds.csv"), inventory, builtWordParser(inventory));

/** The construction ids a role letter can reach: the noun and join tokens, and what names a role, a part or a reading. */
const ROLE_IDS = /^sentence\..*\.(Z|D|JoinZ|JoinD|Odo|WritingSpan)$|^(role|pointer|resolve|join|standIn|overlay|number|reading|span)\.|^word\.(xFamily|family\.say|plural|hookedJoin)/;

/** What a text gives: each word's role by job, its morph gloss, its construction ids and their classification keys, and its readings. */
function valuesOf(text: string) {
  const parsed = parseWithTables(text, tables, { constructions: true });
  const roles: string[] = [];
  const push = (word: { pos?: string | undefined }) => void roles.push(word.pos ?? "none");
  visitResult(parsed, { word: push, join: push });
  const ids = parsed.constructions!.filter((id) => ROLE_IDS.test(id));
  return {
    roles: roles.join(" "),
    gloss: morphGlossLine(text, tables, { strict: true, parsed }),
    ids: ids.join(" "),
    keys: [...new Set(ids.flatMap((id) => constructionKey(id, []) ?? []))].sort().join(" "),
    readings: formatReadings(readText(text, tables)).map((line) => line.trim()),
  };
}

/** The rejection a text's parse throws, or undefined when it parses. */
function rejectionOf(text: string): string | undefined {
  try {
    parseWithTables(text, tables);
  } catch (error) {
    if (error instanceof ConstructionError) return error.rejection;
    throw error;
  }
  return undefined;
}

/** A reading line as the tree spells its words, each alone: most stand in quotes or parentheses. */
const asSpelled = (line: string): string => line.replace(/[a-z]+/g, (word) => written(word));

// Each traded text, and what its untraded spelling gives on the tree as it stands (`zahelan vayebel dobozel.` for the
// first), its readings and gloss fronts spelled as the trade spells them.
const CASES = [
  {
    text: "dahelan vayebel zobozel.",
    roles: "subject verb object",
    gloss: "d-Ahelan | v-see | z-parrot",
    ids: "sentence.npPackage.D sentence.npPackage.Z",
    keys: "unit:np",
    readings: ["t:0.0", 'frame binder slot:newMember "zobozel" hosted zobozel', "claim verb vayebel | d dahelan (named) | z zobozel"],
  },
  {
    text: "dagayul vayebel zerl dalazun vebumol.",
    roles: "subject verb object object subject verb",
    gloss: "d-guard | v-see | z-whether-clause | d-Alazun | v-peek",
    ids: "sentence.npPackage.Odo sentence.npPackage.Z standIn.whether",
    keys: "lexReading:standIn slot:dependent unit:np",
    readings: ["t:0.0", 'frame binder slot:newMember "dagayul" hosted dagayul', "claim verb vayebel | d dagayul | z clause t:0.0/d", 'link standIn lexReading:standIn "zerl" -> t:0.0/d', "t:0.0/d", "claim verb vebumol | d dalazun (named)"],
  },
  {
    text: "yem duwen vumewel zogobal. yaem.",
    roles: "act subject verb object act",
    gloss: "y-soft-question | d-speaker | v-find | z-coat . y-sure-soft",
    ids: "sentence.npPackage.D sentence.npPackage.Z",
    keys: "unit:np",
    readings: ["t:0.0", 'frame force edge:force "yem"', 'frame binder slot:newMember "zogobal" hosted zogobal', "order edge:force > slot:newMember (rule)", "claim verb vumewel | d speaker duwen | z zogobal", 'link speaker slot:speaker "duwen"', "t:1.0", "claim verb -", 'link polar edge:polar "yaem" -> t:0.0'],
  },
  {
    text: "glonumul glelazem dodozel vowurol.",
    roles: "adjective adjective subject verb",
    gloss: "[gl-angry | gl-big | d-dog] | v-walk",
    ids: "sentence.npPackage.Z",
    keys: "unit:np",
    readings: ["t:0.0", 'frame binder slot:newMember "dodozel" hosted dodozel {adjective slot:adj glonumul; adjective slot:adj glelazem}', "claim verb vowurol | d dodozel {adjective slot:adj glonumul; adjective slot:adj glelazem}"],
  },
  {
    text: "dazozon guzemel vezuvel thevum.",
    roles: "subject adjective verb stance",
    gloss: "[d-Azozon | g-sleepy] | v-sleep | th-MEMORY",
    ids: "overlay.memory.stance sentence.npPackage.Z",
    keys: "unit:np",
    readings: ["t:0.0", 'frame stance overlay:evidential:stance "thevum" member channel', "claim verb vezuvel | d dazozon (named) {adjective slot:adj guzemel}"],
  },
  {
    text: "dalazun zedodal gobulol velobal. dahelan zar gedodar gubulel vayebel.",
    roles: "subject object adjective verb subject object adjective adjective verb",
    gloss: "d-Alazun | [z-teapot | g-blue] | v-carry . d-Ahelan | [z-something | g-←teapot | g-black] | v-see",
    ids: "join.and resolve.content.bound sentence.npJoinClose.JoinD sentence.npPackage.D sentence.npPackage.Z",
    keys: "anaphor:content joinSeries:and unit:np wordFamily:joinMarker",
    readings: ["t:0.0", 'frame binder slot:newMember "zedodal" hosted zedodal {adjective slot:adj gobulol}', "claim verb velobal | d dalazun (named) | z zedodal {adjective slot:adj gobulol}", "t:0.1", 'frame binder slot:newMember "zar" hosted list zar() shared distribute adjective slot:adj gedodar shared distribute adjective slot:adj gubulel', "claim verb vayebel | d dahelan (named) | z list zar() shared distribute adjective slot:adj gedodar shared distribute adjective slot:adj gubulel", 'link shared shared:distribute "zar"', 'link shared shared:distribute "zar"'],
  },
  {
    text: "dazozon dalazun dal zogozel zodozel zal vayebel.",
    roles: "subject subject subject object object object verb",
    gloss: "[d-Azozon | d-Alazun | d-and] | [z-cat | z-dog | z-and] | v-see",
    ids: "join.and sentence.npJoinClose.JoinD sentence.npJoinClose.JoinZ sentence.npPackage.D sentence.npPackage.Z",
    keys: "joinSeries:and unit:np wordFamily:joinMarker",
    readings: ["t:0.0", 'frame binder slot:newMember "zogozel" hosted list zal(zogozel, zodozel)', "claim verb vayebel | d list dal(dazozon (named), dalazun (named)) | z list zal(zogozel, zodozel)"],
  },
  {
    text: "dazozon zodelx thagom zol gral vozedal.",
    roles: "subject object stance object adjective verb",
    gloss: "d-Azozon | [z-strawberry-x | th-plan-itinerary | z-rank/more | g-amount] | v-eat",
    ids: "join.rankMore number.digitless number.marker.scalarPos overlay.planItinerary.stance reading.amountScale sentence.npJoinClose.JoinD sentence.npPackage.D sentence.npPackage.Z word.plural.object",
    keys: "joinSeries:rankMore reading:amountScale unit:np word:plural wordFamily:joinMarker wordFamily:number",
    readings: ["t:0.0", 'claim verb vozedal | d dazozon (named) | z list zol(zodelx (indefinite group), thagom (bar slot:bar "thagom")) shared scale adjective lexReading:number gral', 'link shared shared:scale "zol"'],
  },
  {
    text: "dedudal hwuzam dol gral.",
    roles: "subject adverb subject adjective",
    gloss: "[d-tea | h-episode-patient-ALLOW-said | d-rank/more | g-amount]",
    ids: "join.rankMore number.digitless number.marker.scalarPos reading.amountScale sentence.npJoinClose.JoinZ sentence.npPackage.Z word.family.say",
    keys: "joinSeries:rankMore reading:amountScale unit:np wordFamily:joinMarker wordFamily:number wordFamily:say",
    readings: ["t:0.0", 'claim verb - | d list dol(dedudal, hwuzam (bar slot:bar "hwuzam")) shared scale adjective lexReading:number gral', 'link shared shared:scale "dol"'],
  },
  {
    text: "dubobal hodaxol dol gral.",
    roles: "subject adverb subject adjective",
    gloss: "[d-job | h-ABIL-unable-temporary | d-rank/more | g-amount]",
    ids: "join.rankMore number.digitless number.marker.scalarPos overlay.ability.adverb reading.amountScale sentence.npJoinClose.JoinZ sentence.npPackage.Z word.xFamily.ability",
    keys: "joinSeries:rankMore reading:amountScale unit:np wordFamily:joinMarker wordFamily:number xFamily:ability",
    readings: ["t:0.0", 'claim verb - | d list dol(dubobal, hodaxol (bar slot:bar "hodaxol")) shared scale adjective lexReading:number gral', 'link shared shared:scale "dol"'],
  },
  {
    text: "yel zar dalazun vumewel. zagol.",
    roles: "act object subject verb object",
    gloss: "y-question | z-wh | d-Alazun | v-find . z-map",
    ids: "join.and reading.blankAnswer sentence.npJoinClose.JoinD sentence.npPackage.D sentence.npPackage.Z",
    keys: "joinSeries:and reading:blankAnswer unit:np wordFamily:joinMarker",
    readings: ["t:0.0", 'frame force edge:force "yel"', "claim verb vumewel | d dalazun (named) | z blank zar", "t:1.0", 'frame binder slot:newMember "zagol" hosted zagol', "claim verb vumewel | d dalazun (named) | z zagol", 'link answer answer:answer "zar" -> t:0.0'],
  },
  {
    text: "yel dar vumewel zar.",
    roles: "act subject verb object",
    gloss: "y-question | d-wh | v-find | z-wh",
    ids: "join.and sentence.npJoinClose.JoinD sentence.npJoinClose.JoinZ",
    keys: "joinSeries:and wordFamily:joinMarker",
    readings: ["t:0.0", 'frame force edge:force "yel"', "claim verb vumewel | d blank dar | z blank zar"],
  },
  {
    text: "dazozon vayebel zarl dahelan vehohel.",
    roles: "subject verb object object subject verb",
    gloss: "d-Azozon | v-see | z-that-clause | d-Ahelan | v-sit",
    ids: "sentence.npPackage.Odo sentence.npPackage.Z standIn.that",
    keys: "lexReading:standIn slot:dependent unit:np",
    readings: ["t:0.0", "claim verb vayebel | d dazozon (named) | z clause t:0.0/d", 'link standIn lexReading:standIn "zarl" -> t:0.0/d', "t:0.0/d", "claim verb vehohel | d dahelan (named)"],
  },
  {
    text: "dazozon zowudal vududal. dwuderx vehohel.",
    roles: "subject object verb subject verb",
    gloss: "d-Azozon | z-wine | v-drink . d-←episode-agent.same-x | v-sit",
    ids: "pointer.part.subject pointer.scope.close pointer.vowel.front resolve.pointer.bound sentence.npPackage.D sentence.npPackage.Z word.plural.subject word.xFamily.pointer",
    keys: "anaphor:pointer unit:np word:plural xFamily:pointer",
    readings: ["t:0.0", 'frame binder slot:newMember "zowudal" hosted zowudal', "claim verb vududal | d dazozon (named) | z zowudal", "t:0.1", "claim verb vehohel | d pronoun dwuderx -> dazozon (named)", 'link anaphor anaphor:pointer "dwuderx"'],
  },
  {
    text: "dazozon zodozel vayebel. dahelan zwuzel vayebel.",
    roles: "subject object verb subject object verb",
    gloss: "d-Azozon | z-dog | v-see . d-Ahelan | z-←episode-patient.same.new | v-see",
    ids: "pointer.new pointer.part.object pointer.scope.close pointer.vowel.front resolve.pointer.bound sentence.npPackage.D sentence.npPackage.Z word.xFamily.pointer",
    keys: "anaphor:pointer unit:np xFamily:pointer",
    readings: ["t:0.0", 'frame binder slot:newMember "zodozel" hosted zodozel', "claim verb vayebel | d dazozon (named) | z zodozel", "t:0.1", 'frame binder slot:newMember "zwuzel" hosted pronoun zwuzel -> zodozel', "claim verb vayebel | d dahelan (named) | z pronoun zwuzel -> zodozel", 'link anaphor anaphor:pointer "zwuzel"'],
  },
  {
    text: "dazozon zogozel vayebel. dwudayeber veruvol.",
    roles: "subject object verb subject verb",
    gloss: "d-Azozon | z-cat | v-see . d-←episode-agent-see | v-run",
    ids: "resolve.role.bound role.instance role.part.subject role.scope.close sentence.npPackage.D sentence.npPackage.Z word.xFamily.role",
    keys: "anaphor:role unit:np xFamily:role",
    readings: ["t:0.0", 'frame binder slot:newMember "zogozel" hosted zogozel', "claim verb vayebel | d dazozon (named) | z zogozel", "t:0.1", "claim verb veruvol | d pronoun dwudayeber -> vayebel", 'link anaphor anaphor:role "dwudayeber"'],
  },
  {
    text: "dazozon zwuzabuvul vayebel.",
    roles: "subject object verb",
    gloss: "d-Azozon | z-episode-patient-punch | v-see",
    ids: "role.part.object role.scope.close sentence.npPackage.D sentence.npPackage.Z word.xFamily.role",
    keys: "unit:np xFamily:role",
    readings: ["t:0.0", "claim verb vayebel | d dazozon (named) | z zwuzabuvul"],
  },
  {
    text: "dazozon zalazun vayebel hwuzam.",
    roles: "subject object verb adverb",
    gloss: "d-Azozon | z-Alazun | v-see | h-episode-patient-ALLOW-said",
    ids: "sentence.npPackage.D sentence.npPackage.Z word.family.say",
    keys: "unit:np wordFamily:say",
    readings: ["t:0.0", 'frame say wordFamily:say "hwuzam"', "claim verb vayebel | d dazozon (named) | z zalazun (named)"],
  },
  {
    text: "duwen vowurol hwudom.",
    roles: "subject verb adverb",
    gloss: "d-speaker | v-walk | h-episode-agent-REQUIRE-said",
    ids: "sentence.npPackage.Z word.family.say",
    keys: "unit:np wordFamily:say",
    readings: ["t:0.0", 'frame say wordFamily:say "hwudom"', "claim verb vowurol | d speaker duwen", 'link speaker slot:speaker "duwen"'],
  },
  {
    text: "dexual blohahal vezuvel.",
    roles: "subject extraNoun verb",
    gloss: "[d-at-x-everything | bl-house] | v-sleep",
    ids: "join.everythingBut sentence.npJoinClose.JoinZ word.hookedJoin",
    keys: "joinSeries:everythingBut word:hookedJoin wordFamily:joinMarker",
    readings: ["t:0.0", 'frame binder joinSeries:everythingBut "dexual" hosted list dexual() {bound word:hookedJoin dexual blohahal of blohahal}', "claim verb vezuvel | d list dexual() {bound word:hookedJoin dexual blohahal of blohahal}"],
  },
  {
    text: "zoxar bluwen vuzuvem.",
    roles: "object extraNoun verb",
    gloss: "[z-for-x-something | bl-speaker] | v-exist",
    ids: "join.and reading.existence sentence.npJoinClose.JoinD word.hookedJoin",
    keys: "joinSeries:and reading:existence word:hookedJoin wordFamily:joinMarker",
    readings: ["t:0.0", "claim verb vuzuvem | z list zoxar() {bound word:hookedJoin zoxar bluwen of speaker bluwen}", 'link speaker slot:speaker "bluwen"'],
  },
  {
    text: "dazozon z[yel dalazun vowurol] vezuyol.",
    roles: "subject object verb",
    gloss: "d-Azozon | z-CITE[y-question | d-Alazun | v-walk] | v-tell",
    ids: "sentence.npPackage.WritingSpan sentence.npPackage.Z",
    keys: "unit:np wordFamily:writingSpan",
    readings: ["t:0.0", 'frame quote unit:writingSpan "z[yel dalazun vowurol]" hosted quote z[yel dalazun vowurol] [t:0.0/q1:0.0] content [t:0.0/q1:0.0]', "claim verb vezuyol | d dazozon (named) | z quote z[yel dalazun vowurol] [t:0.0/q1:0.0]", "t:0.0/q1:0.0", 'frame force edge:force "yel"', "claim verb vowurol | d dalazun (named)"],
  },
  {
    text: "dalazun z@_hz vayebel.",
    roles: "subject object verb",
    gloss: "d-Alazun | z-_hz.named | v-see",
    ids: "number.code number.marker.label number.writingMark.@ sentence.npPackage.D sentence.npPackage.Z",
    keys: "unit:np wordFamily:number",
    readings: ["t:0.0", "claim verb vayebel | d dalazun (named) | z number z@_hz"],
  },
  {
    text: "dazozon zragexezuyol vayebel.",
    roles: "subject object verb",
    gloss: "d-Azozon | z-three-x-speech | v-see",
    ids: "number.marker.scalarPos sentence.npPackage.D sentence.npPackage.Z word.xFamily.numeric",
    keys: "unit:np wordFamily:number xFamily:numeric",
    readings: ["t:0.0", 'frame binder slot:newMember "zragexezuyol" hosted zragexezuyol', "claim verb vayebel | d dazozon (named) | z zragexezuyol"],
  },
  {
    text: "dalazun gadamul. dalazur vudurul.",
    roles: "subject adjective subject verb",
    gloss: "d-Alazun | g-tired . d-←Alazun | v-departure",
    ids: "resolve.content.bound sentence.npPackage.Z",
    keys: "anaphor:content unit:np",
    readings: ["t:0.0", "claim verb - | d dalazun (named) | pred gadamul {adjective slot:adj gadamul}", "t:0.1", "claim verb vudurul | d pronoun dalazur -> dalazun (named)", 'link anaphor anaphor:content "dalazur"'],
  },
  {
    text: "zogozel dodozel vayebel.",
    roles: "object subject verb",
    gloss: "z-cat | d-dog | v-see",
    ids: "sentence.npPackage.D sentence.npPackage.Z",
    keys: "unit:np",
    readings: ["t:0.0", 'frame binder slot:newMember "zogozel" hosted zogozel', 'frame binder slot:newMember "dodozel" hosted dodozel', "order slot:newMember > slot:newMember (rule)", "claim verb vayebel | d dodozel | z zogozel"],
  },
].map((one) => ({ ...one, text: written(one.text), gloss: written(one.gloss), readings: one.readings.map(asSpelled) }));

// A traded text a row rejects, and the rejection its untraded spelling (`zazozon zalazun vowurol.`) gets.
const REJECTED = [
  { text: "dazozon dalazun vowurol.", rejection: "joinlessRun" },
  { text: "zwuzel dazozon vayebel.", rejection: "pointerUnbound" },
].map((one) => ({ ...one, text: written(one.text) }));

// Texts whose gloss reads back to them: a name and a kind, a role pointer, a role compound, a say word, a hooked join, a
// dependent, and joins under both letters.
const ROUND_TRIPS = [
  "dahelan vayebel zobozel.",
  "dazozon zowudal vududal. dwuderx vehohel.",
  "dazozon zwuzabuvul vayebel.",
  "duwen vowurol hwudom.",
  "dexual blohahal vezuvel.",
  "dagayul vayebel zerl dalazun vebumol.",
  "dazozon dalazun dal zogozel zodozel zal vayebel.",
].map((text) => written(text));

describe("a trade of z and d committed to the tree", () => {
  it("spells subject as d and object as z, and reads each spelling back as its job", () => {
    assert.deepEqual([memberText("form.roleLetter", ROLE.subject), memberText("form.roleLetter", ROLE.object)], ["d", "z"]);
    assert.deepEqual([memberOfText("form.roleLetter", "d"), memberOfText("form.roleLetter", "z")], [ROLE.subject, ROLE.object]);
  });

  for (const { text, ...expected } of CASES) {
    it(`reads ${text} as its untraded spelling reads, each word with its traded spelling's job`, () => {
      assert.deepEqual(valuesOf(text), expected);
    });
  }

  for (const { text, rejection } of REJECTED) {
    it(`rejects ${text} as its untraded spelling is rejected`, () => {
      assert.equal(rejectionOf(text), rejection);
    });
  }

  const index = buildGlossIndex(tables);
  for (const text of ROUND_TRIPS) {
    it(`glosses ${text} and reads the gloss back to it`, () => {
      const gloss = morphGlossLine(text, tables, { strict: true });
      // A one-sentence gloss reads back with no closing period.
      assert.equal(glossToAgeben(gloss, tables, index).replace(/\.$/, ""), text.replace(/\.$/, ""));
    });
  }

  it("shows the traded letter on the inspect card of a subject", () => {
    const parsed = parseWithTables(written("dahelan vowurol."), tables);
    const cards: string[][] = [];
    visitResult(parsed, { word: (word) => void cards.push(chipsFor(word)) });
    assert.equal(cards[0]![0], "/d/");
  });
});
