import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isGreeting, itemVerbs } from "./ast-walk.js";
import { parse, SentenceParseError } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { ROLE } from "../grammar/jobs.generated.js";
import type { Unit } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

function parseText(text: string) {
  return parse(text, tables);
}

/** The units of the first sentence's clause. */
function firstUnits(text: string) {
  return parseText(text).utterances[0]!.bodies[0]!.clause.units;
}

describe("parse — clause.md beginner", () => {
  it(ab("parses zazozon vowurol.", "zazozon vowurol"), () => {
    assert.deepEqual(parseText(ab("zazozon vowurol.")).utterances.map((u) => u.bodies.map((b) => b.clause.units.map((unit) => unit.kind))), [[["np", "vp"]]]);
  });

  it(ab("parses zenahal gobovol. as classification predicate", "zenahal gobovol"), () => {
    assert.deepEqual(firstUnits(ab("zezedel gobulol.")).map((u) => u.kind), ["np", "predicate"]);
  });

  it(ab("parses citation greeting azozon.", "azozon"), () => {
    assert.deepEqual(parseText(ab("azozon.")).utterances.map((u) => u.bodies.map((b) => b.clause.units.map((unit) => unit.kind))), [[["np"]]]);
  });

  it("parses a citation turn after a question or prohibition word: a guess or echo, and *not X!* (questions.md#fill-ask)", () => {
    for (const [text, act] of [
      [ab("yel zar vowurol. yel azozon."), ab("yel")],
      [ab("zalazun veruvol. yem alazun."), ab("yem")],
      [ab("yel zar vowurol. yul azozon."), ab("yul")],
    ] as const) {
      const turn = parseText(text).utterances.at(-1)!;
      assert.deepEqual([turn.left.force?.raw, turn.bodies[0]!.fragment], [act, true], text);
    }
  });

  it("parses a citation turn after a call, a reply addressed to that person (questions.md#fill-ask)", () => {
    for (const text of [ab("yalazun azozon."), ab("yel zar vowurol. yalazun azozon.")]) {
      const turn = parseText(text).utterances.at(-1)!;
      assert.deepEqual([turn.left.vocatives.map((w) => w.raw), turn.left.force, turn.bodies[0]!.fragment], [[ab("yalazun")], undefined, true], text);
    }
  });

  it(ab("parses greeting bid azozoxan. as vocative-shaped left edge", "azozoxan"), () => {
    const result = parseText(ab("azozoxan."));
    assert.equal(result.utterances[0]!.left.vocatives[0]?.raw, ab("azozoxan"));
    assert.equal(result.utterances[0]!.bodies.length, 0);
  });

  it(ab("reads /y/ -l / -m as an interjection and -n as a vocative", "-l", "-m", "-n"), () => {
    const left = parseText(ab("yalazun yemel zalazun vowurol.")).utterances[0]!.left;
    assert.deepEqual(left.vocatives.map((w) => w.raw), [ab("yalazun")]);
    assert.deepEqual(left.interjections.map((w) => w.raw), [ab("yemel")]);
    assert.deepEqual(parseText(ab("yemem.")).utterances[0]!.left.interjections.map((w) => w.raw), [ab("yemem")]);
  });

  it("parses unhosted /b/ recipient plus verb", () => {
    assert.deepEqual(firstUnits(ab("zazozon balazun vezuyol.")).map((u) => (u.kind === "np" ? `np:${u.coord.level}` : u.kind)), [`np:${ROLE.subject}`, `np:${ROLE.extraNoun}`, "vp"]);
  });

  it(ab("omits yal when recoverable", "yal"), () => {
    assert.equal(parseText(ab("zazozon vowurol.")).utterances[0]!.left.impliedForce, "statement");
  });

  it(ab("parses yol question", "yol"), () => {
    assert.equal(parseText(ab("yel zuwen vowurol.")).utterances[0]!.left.force?.raw, ab("yel"));
  });

  it("parses a confirming check-back as second utterance", () => {
    assert.equal(parseText(ab("zazozon vowurol. yaol.")).utterances[1]!.left.polars[0]?.raw, ab("yaol"));
  });

  it(ab("parses yel command with a period", "yel"), () => {
    const result = parseText(ab("yol vuyahal."));
    assert.equal(result.utterances[0]!.left.force?.raw, ab("yol"));
    assert.equal(result.utterances[0]!.bodies[0]!.punct, "period");
  });

  it("parses polar plus body", () => {
    const turn = parseText(ab("zalazun veruvol. yaol zuwen vowurol.")).utterances.at(-1)!;
    assert.equal(turn.left.polars[0]?.raw, ab("yaol"));
    assert.equal(turn.bodies[0]!.clause.units.length, 2);
  });
});

describe("parse — same-role words (same-role-words.md)", () => {
  const unitsOf = (text: string) => parseText(text).utterances[0]!.bodies[0]!.clause.units;
  const shape = (text: string) =>
    unitsOf(text).map((unit) => (unit.kind === "hook" ? `hook:${unit.word.reading}` : unit.kind === "np" ? `np:${unit.coord.level}` : unit.kind));

  it("reads a listed citation between two phrases of one role as a same-role hook", () => {
    assert.deepEqual(shape(ab("zazozon abam zahelan vowurol.")), [`np:${ROLE.subject}`, "hook:sameRole", `np:${ROLE.subject}`, "vp"]);
    assert.deepEqual(shape(ab("zazozon vowurol erom vazuvol.")), [`np:${ROLE.subject}`, "vp", "hook:sameRole", "vp"]);
  });

  it("reads a fronted pair as the word and its blank, with A after it", () => {
    assert.deepEqual(shape(ab("yel abam zar zazozon vowurol.")), ["hook:sameRole", `np:${ROLE.subject}`, `np:${ROLE.subject}`, "vp"]);
    assert.deepEqual(shape(ab("yel zar abam zazozon vowurol.")), [`np:${ROLE.subject}`, "hook:sameRole", `np:${ROLE.subject}`, "vp"]);
  });

  it("keeps a lone listed citation a fragment with its ordinary reading", () => {
    const body = parseText(ab("abal.")).utterances[0]!.bodies[0]!;
    const unit = body.clause.units[0]!;
    const item = unit.kind === "np" ? unit.coord.parts[0]!.items[0] : undefined;
    assert.deepEqual([body.fragment, item?.kind === "package" ? item.package.head.reading : item?.kind], [true, "ordinary"]);
  });
});

describe("parse — multipart names (proper-names.md#multipart-names)", () => {
  const onlyPackage = (text: string) => {
    const unit = parseText(text).utterances[0]!.bodies[0]!.clause.units;
    assert.equal(unit.length, 1);
    const first = unit[0]!;
    const item = first.kind === "np" ? first.coord.parts[0]!.items[0] : undefined;
    return item?.kind === "package" ? item.package : undefined;
  };

  it(ab("keeps a family name on a named citation (alon golowon)", "alon golowon"), () => {
    assert.deepEqual(onlyPackage(ab("alon golowon"))?.adjs.map((a) => a.word.raw), [ab("golowon")]);
    assert.ok(isGreeting(parseText(ab("alon golowon.")).utterances[0]!.bodies[0]!.clause));
    assert.ok(isGreeting(parseText(ab("glolowon alon.")).utterances[0]!.bodies[0]!.clause));
    assert.ok(!isGreeting(parseText(ab("alon gobulol.")).utterances[0]!.bodies[0]!.clause));
  });

  it(ab("reads zalon golowon. as predication", "zalon golowon"), () => {
    const units = parseText(ab("zalon golowon.")).utterances[0]!.bodies[0]!.clause.units;
    assert.deepEqual(units.map((u) => u.kind), ["np", "predicate"]);
  });

  it("puts /ɡ/ after a call on the call", () => {
    const left = parseText(ab("yalon golowon.")).utterances[0]!.left;
    assert.deepEqual(left.vocativeAdjs?.[0]?.adjs.map((a) => a.word.raw), [ab("golowon")]);
    assert.equal(parseText(ab("yalon golowon.")).utterances[0]!.bodies.length, 0);
    const gl = parseText(ab("glolowon yalon.")).utterances[0]!.left;
    assert.equal(gl.vocativeAdjs?.[0]?.glAdjs[0]?.word.raw, ab("glolowon"));
    assert.equal(parseText(ab("yalazun gobulol.")).utterances[0]!.left.vocativeAdjs?.[0]?.adjs[0]?.word.raw, ab("gobulol"));
  });

  it("puts the length bid on the given name; /ɡ/ + x + vowel stays ability", () => {
    const left = parseText(ab("aloxon golowon.")).utterances[0]!.left;
    assert.equal(left.vocatives[0]?.reading, "greeting");
    assert.equal(left.vocativeAdjs?.[0]?.adjs[0]?.word.raw, ab("golowon"));
    assert.equal(onlyPackage(ab("alon golowoxon."))?.adjs[0]?.word.reading, "ability");
  });

  it("a plain /b/ after the family name receives; a bl- word there is hosted", () => {
    const hosted = onlyPackageAdjs(ab("zalon golowon blalazun vezuyol."));
    assert.equal(hosted?.hosted?.bound.raw, ab("blalazun"));
    assert.equal(onlyPackageAdjs(ab("zalon golowon balazun vezuyol."))?.hosted, undefined);
    const units = parseText(ab("zalon golowon vezuyol balazun.")).utterances[0]!.bodies[0]!.clause.units;
    assert.deepEqual(units.map((u) => u.kind), ["np", "vp", "np"]);
  });

  it("spans.md#pos: a span is a bl- word's body, right after its host", () => {
    const label = (text: string) => {
      const unit = parseText(text).utterances[0]!.bodies[0]!.clause.units[1];
      return unit?.kind === "predicate" ? unit.adj.hosted?.bound.raw : unit?.kind;
    };
    assert.equal(label(ab("zazozon gorel bl@<Sam>.")), "bl@<Sam>");
    assert.equal(label(ab("zanaxageran gorel bl<loans>.")), "bl<loans>");
    // A span of several words is one word, as it is under a plain role letter.
    assert.equal(label(ab("zazozon gorel bl@<Sam Smith>.")), "bl@<Sam Smith>");
    assert.equal(label(ab("zazozon gorel bl[zalazun vezuvel].")), ab("bl[zalazun vezuvel]", "zalazun vezuvel"));
    const h = parseText(ab("zazozon vowurol. zanaxageran hewem bl<loans>.")).utterances[0]!.bodies[1]!.clause.units[1];
    assert.equal(h?.kind === ROLE.adverb ? h.unit.hosted?.bound.raw : h?.kind, "bl<loans>");
    // With no host before it, a span on bl- is rejected as a bl- word is.
    assert.throws(() => parseText(ab("zazozon vowurol bl@<Sam>.")), /needs one there/);
  });

  function onlyPackageAdjs(text: string) {
    const unit = parseText(text).utterances[0]!.bodies[0]!.clause.units[0]!;
    const item = unit.kind === "np" ? unit.coord.parts[0]!.items[0] : undefined;
    return item?.kind === "package" ? item.package.adjs[0] : undefined;
  }
});

describe("parse — describing a call or reaction (more-turn-words.md#describe-turn-word)", () => {
  const left = (text: string) => parseText(text).utterances[0]!.left;

  it("puts /ɡ/ after a reaction on the reaction", () => {
    assert.deepEqual(left(ab("yemel gelazem.")).interjectionMods?.[0]?.adjs.map((a) => a.word.raw), [ab("gelazem")]);
    assert.equal(parseText(ab("yemel gelazem.")).utterances[0]!.bodies.length, 0);
  });

  it("leans a gl- adjective, with its /w/ and hosted /b/, on the call or reaction after it", () => {
    assert.equal(left(ab("glelazem yemel.")).interjectionMods?.[0]?.glAdjs[0]?.word.raw, ab("glelazem"));
    assert.equal(left(ab("glorel blazozon yemel.")).interjectionMods?.[0]?.glAdjs[0]?.hosted?.bound.raw, ab("blazozon"));
    const call = left(ab("welazem glolamam yeyenx.")).vocativeAdjs?.[0]?.glAdjs[0];
    assert.deepEqual([call?.modifiers.map((m) => m.raw), call?.word.raw], [[ab("welazem")], ab("glolamam")]);
  });

  it("grades a reaction with /w/ right before it, and keeps /w/ + hook a discourse hook", () => {
    assert.deepEqual(left(ab("welazem yemem.")).interjectionMods?.[0]?.w?.map((w) => w.raw), [ab("welazem")]);
    const hook = parseText(ab("zalazun veruvol. welazem al zazozon vowurol.")).utterances.at(-1)!.left;
    assert.deepEqual([hook.hook?.raw, hook.hookModifiers?.map((w) => w.raw)], [ab("al"), [ab("welazem")]]);
  });

  it("leaves a /ɡ/ after an act word or a period in the body", () => {
    assert.deepEqual(parseText(ab("yalazun yol guyulom.")).utterances[0]!.bodies[0]!.clause.units.map((u) => u.kind), ["predicate"]);
    // An interjection closed by a period is its own move; the body after it is its own utterance (sentence-linkers.md#past-a-period).
    const [utt, next] = parseText(ab("yemel. zodozel gelazem.")).utterances;
    assert.equal(utt!.left.interjectionMods, undefined);
    assert.deepEqual(utt!.bodies, []);
    assert.equal(next!.bodies[0]!.clause.units.at(-1)!.kind, "predicate");
  });

  it("rejects /w/ on a call and describing words on a number cheer or span", () => {
    for (const text of [ab("welazem yalazun."), ab("welazem yrawagel."), ab("yrawagel gelazem."), ab("y<Amen> gelazem.")]) {
      assert.throws(() => parseText(text), /more-turn-words\.md#describe-turn-word/, text);
    }
  });
});

describe("parse — joins.md", () => {
  it(ab("parses zenahal zogorol zam.", "zenahal zogorol zam"), () => {
    const unit = firstUnits(ab("zezedel zogozel zam"))[0]!;
    assert.deepEqual(unit.kind === "np" ? unit.coord.parts.map((p) => [p.items.map((i) => i.kind), p.join?.raw]) : unit.kind, [[["package", "package"], ab("zam")]]);
  });

  it(ab("rejects frame echo zual zonedul zuhorel zual", "zual zonedul zuhorel zual"), () => {
    assert.throws(() => parseText(ab("zual zonedul zuhorel zual.")), SentenceParseError);
  });

  it("parses join scope island", () => {
    const unit = firstUnits(ab("zazozon { zenewuweyenel zal } zam"))[0]!;
    assert.deepEqual(unit.kind === "np" ? unit.coord.parts.map((p) => [p.items.map((i) => i.kind), p.join?.raw]) : unit.kind, [[["package", "island"], ab("zam")]]);
  });

  it("rejects empty scope islands", () => {
    assert.throws(() => parseText(ab("{ } zazozon vowurol.")), /scope island needs words/);
    assert.throws(() => parseText(ab("zazozon { } zam.")), /scope island needs words/);
  });

  it("parses nested left-associative VP joins", () => {
    const unit = firstUnits(ab("vowurol vezuvel vel veruvol val."))[0]!;
    assert.deepEqual(unit.kind === "vp" ? unit.coord.parts.map((p) => [p.items.length, p.join?.raw]) : unit.kind, [
      [2, ab("vel")],
      [1, ab("val")],
    ]);
  });
});

describe("parse — stand-in dependents", () => {
  it(ab("the sentence after a noun-letter -rn word is its content (stand-in-roles.md#speech-act-verbs)", "-rn"), () => {
    for (const [text, word, units] of [
      [ab("gamahum zarn zazozon vowurol."), ab("zarn"), 2],
      [ab("gagugom zarn zalazun vehohel."), ab("zarn"), 2],
      [ab("zazozon vayebel darn zahelan vehohel."), ab("darn"), 2],
      [ab("zazozon vezuyol barn zalazun vehohel."), ab("barn"), 2],
      [ab("zazozon vayebel daorn zahelan vehohel."), ab("daorn"), 2],
      [ab("gagugom zuorn zalazun vehohel."), ab("zuorn"), 2],
      [ab("zazozon vezuyol baern zalazun vehohel."), ab("baern"), 2],
      // An instruction needs no subject, as after `dorl`.
      [ab("zazozon vayebel dorn vehohel."), ab("dorn"), 1],
      [ab("zazozon vayebel duern vehohel."), ab("duern"), 1],
    ] as const) {
      const dependent = parseText(text).utterances[0]!.bodies[0]!.clause.dependent;
      assert.deepEqual([dependent?.orodo.raw, dependent?.orodo.reading, dependent?.clause.units.length], [word, "standInNamed", units], text);
    }
  });

  it(ab("a noun-letter -rn word with no sentence after it is a plain noun", "-rn"), () => {
    for (const text of [
      ab("zazozon vayebel darn."),
      ab("zarn gamahum."),
      ab("zazozon darn vayebel."),
      ab("zazozon vayebel darn thomam."),
      // In a list, and as a hosted `/b/`.
      ab("zarn zodozel zam vowurol."),
      ab("zazozon vowurol thahum blarn."),
    ]) {
      assert.equal(parseText(text).utterances[0]!.bodies[0]!.clause.dependent, undefined, text);
    }
    // A statement needs its subject, so a verb alone is no content for `darn`.
    assert.throws(() => parseText(ab("zazozon vayebel darn vehohel.")), /joins\.md#right-close/);
  });

  it("the sentence after a speech-act verb starts right after the verb, on any word (stand-in-roles.md#speech-act-verbs)", () => {
    for (const [text, verb, units, mainUnits] of [
      [ab("zazozon varn zalazun vehohel."), ab("varn"), 2, 2],
      // With no `/z/`, and opening on an `/h/` or a `/d/` word, as a sentence after `darl` may.
      [ab("zazozon varn varal balazun."), ab("varn"), 2, 2],
      [ab("zazozon vorn vehohel."), ab("vorn"), 1, 2],
      [ab("zazozon varn hual zalazun vehohel."), ab("varn"), 3, 2],
      [ab("zazozon varn dodozel zalazun vayebel."), ab("varn"), 3, 2],
      // The person told goes before the verb.
      [ab("zazozon balazun varn zalazun vehohel."), ab("varn"), 2, 3],
      // One speech-act verb in another's sentence.
      [ab("zazozon varn vaorn zalazun vehohel."), ab("varn"), 1, 2],
    ] as const) {
      const clause = parseText(text).utterances[0]!.bodies[0]!.clause;
      assert.deepEqual([clause.dependent?.orodo.raw, clause.dependent?.orodo.reading, clause.dependent?.clause.units.length, clause.units.length], [verb, "standIn", units, mainUnits], text);
    }
    const nested = parseText(ab("zazozon varn vaorn zalazun vehohel.")).utterances[0]!.bodies[0]!.clause.dependent!.clause.dependent;
    assert.deepEqual([nested?.orodo.raw, nested?.clause.units.length], [ab("vaorn"), 2]);
    // Before another stand-in the verb is a plain verb, and the sentence is that stand-in's.
    for (const [text, standIn] of [[ab("zazozon varn darl zalazun vehohel."), ab("darl")], [ab("zazozon varn thahum blarl zalazun vehohel."), ab("blarl")]] as const) {
      assert.equal(parseText(text).utterances[0]!.bodies[0]!.clause.dependent?.orodo.raw, standIn, text);
    }
  });

  it("a speech-act verb after an earlier stand-in opens its sentence inside that stand-in's (stand-in-roles.md#speech-act-verbs)", () => {
    const dependent = parseText(ab("zazozon vayebel darl zalazun varn zahelan vehohel.")).utterances[0]!.bodies[0]!.clause.dependent!;
    assert.deepEqual([dependent.orodo.raw, dependent.clause.units.length], [ab("darl"), 2]);
    const nested = dependent.clause.dependent;
    assert.deepEqual([nested?.orodo.raw, nested?.orodo.reading, nested?.clause.units.length], [ab("varn"), "standIn", 2]);
  });

  it("a speech-act verb with no sentence after it, or on a verb list, keeps the words after it", () => {
    for (const text of [
      ab("zazozon vaorn darth."),
      ab("zazozon varn balazun."),
      ab("zazozon varn hual."),
      // A subject after other words, with no verb, is the verb's own, and so is the next clause or sentence.
      ab("varn hual zalazun."),
      ab("zazozon varn balazun xal zahelan vehohel."),
      ab("zazozon varn balazun. zahelan vehohel."),
      // A `/v/` join closes the verbs as a list.
      ab("zazozon varn vowurol val."),
      ab("zazozon vowurol varn val."),
      ab("zazozon varn dodozel vayebel val."),
    ]) {
      assert.equal(parseText(text).utterances[0]!.bodies[0]!.clause.dependent, undefined, text);
    }
  });

  it("a speech-act verb's sentence is its `/d/`, and the person told goes before the verb", () => {
    // A second `/d/` beside the verb, noun or stand-in, as beside `darl` (joins.md#right-close).
    assert.throws(() => parseText(ab("zazozon dodozel varn zalazun vehohel.")), ab(/dodozel … varn: .*joins\.md#right-close/, "dodozel", "varn"));
    assert.throws(() => parseText(ab("zazozon darth vaorn zalazun vehohel.")), ab(/darth … vaorn: .*joins\.md#right-close/, "darth", "vaorn"));
    // A `/b/` right after the verb: the rejection names the form with the `/b/` before it.
    for (const text of [ab("zazozon varn balazun zalazun vehohel."), ab("zazozon varn balazun varal.")]) {
      assert.throws(() => parseText(text), ab(/varn balazun: .*`zazozon balazun varn zalazun vehohel\.`.*stand-in-roles\.md#speech-act-verbs/, "varn balazun"), text);
    }
    // A `/b/` stand-in there would take the sentence the verb takes: refused the same way, whichever stand-in it is.
    const standIns = [
      [ab("zazozon varn barl zalazun vehohel."), ab("varn barl")],
      [ab("zazozon vorn borm zalazun vehohel."), ab("vorn borm")],
      [ab("zazozon varn barn zalazun vehohel."), ab("varn barn")],
    ] as const;
    for (const [text, said] of standIns) {
      assert.throws(() => parseText(text), (e: Error) => e.message.includes(`${said}: `) && e.message.includes("stand-in-roles.md#speech-act-verbs"), text);
    }
    // `barth` takes no sentence after it, so it stands there as any `/b/` does where the verb takes none.
    assert.doesNotThrow(() => parseText(ab("zazozon varn barth.")));
    // Later in the sentence a `/b/` is the sentence's own.
    assert.equal(parseText(ab("zazozon varn hual balazun varal.")).utterances[0]!.bodies[0]!.clause.dependent?.clause.units.length, 3);
  });

  it(ab("parses theram barl dependent", "theram barl"), () => {
    const dependent = parseText(ab("zazozon guzemel thahum blarl zalazun vowurol.")).utterances[0]!.bodies[0]!.clause.dependent;
    assert.deepEqual([dependent?.orodo.raw, dependent?.clause.units.length], [ab("blarl"), 2]);
  });

  it(ab("parses an evidence clause: an inferred, pattern or deduced channel hosts barl", "barl"), () => {
    for (const text of [
      ab("zohel vehohel theyom blarl zazozon vowurol."),
      ab("zohel vehohel thubol blarl zazozon vowurol."),
      ab("zohel vehohel thanam blarl zazozon vowurol."),
    ]) {
      const dependent = parseText(text).utterances[0]!.bodies[0]!.clause.dependent;
      assert.deepEqual([dependent?.orodo.raw, dependent?.clause.units.length], [ab("blarl"), 2], text);
    }
  });

  it("parses deduction: premises joined in the grounds, or under a hinge (evidentiality.md#deduction)", () => {
    const asserted = parseText(ab("zazozon vowurol thanal blarl zalazun vezuvel xam zalazun veruvol.")).utterances[0]!.bodies[0]!.clause;
    assert.equal(asserted.dependent?.orodo.raw, ab("blarl"));
    const valid = parseText(ab("zazozon vowurol thanam thohem blarl zalazun vezuvel.")).utterances[0]!.bodies[0]!.clause;
    assert.equal(valid.dependent?.orodo.raw, ab("blarl"));
  });

  it(ab("parses like (hewem) hosting barl: the model of the likeness is an event", "hewem", "barl"), () => {
    const clause = parseText(ab("zawulol vavobol hewem blarl zahebal vavobol.")).utterances[0]!.bodies[0]!.clause;
    assert.equal(clause.dependent?.orodo.raw, ab("blarl"));
    assert.throws(() => parseText(ab("zawulol vavobol hewem blurl zahebal vavobol.")));
  });

  it("keeps clause joins after a stand-in inside its dependent", () => {
    const clause = parseText(ab("zazozon vanam derl zalazun vowurol xel zahelan veruvol.")).utterances[0]!.bodies[0]!.clause;
    assert.equal(clause.units.some((unit) => unit.kind === "clauseCoord"), false);
    const dep = clause.dependent;
    const coord = dep?.clause.units[0];
    assert.deepEqual([dep?.orodo.raw, coord?.kind === "clauseCoord" ? coord.coord.links.map((link) => link.join.raw) : coord?.kind], [ab("derl"), [ab("xel")]]);
    const nested = parseText(ab("zazozon vozuyel thahum blarl zalazun vowurol thahum blarl zahelan vezuvel xal zazozon veruvol.")).utterances[0]!.bodies[0]!.clause;
    // Each new dependent belongs to the clause just before it (nested-dependents.md#nested-dependents), so the join
    // lands in the innermost one.
    assert.equal(nested.dependent?.clause.dependent?.clause.units[0]?.kind, "clauseCoord");
  });

  it(ab("parses barl after a channel's offset as its grounds, not a recipient", "barl"), () => {
    const clause = parseText(ab("zohel galewul thubol blral blarl zalazun vudurul.")).utterances[0]!.bodies[0]!.clause;
    const host = clause.units.find((unit) => unit.kind === ROLE.adverb);
    assert.deepEqual(host?.kind === ROLE.adverb ? [host.unit.hosted?.bound.raw, host.unit.hosted?.grounds?.raw] : host?.kind, [ab("blral"), ab("blarl")]);
    assert.equal(clause.dependent?.orodo.raw, ab("blarl"));
  });

  it(ab("parses thovam blarl purpose dependent", "thovam blarl"), () => {
    const dependent = parseText(ab("zuwen vowurol thovam blarl zalazun vehohel.")).utterances[0]!.bodies[0]!.clause.dependent;
    assert.deepEqual([dependent?.orodo.raw, dependent?.clause.units.length], [ab("blarl"), 2]);
  });

  it(ab("parses darl object with matrix verb before the opener", "darl"), () => {
    const clause = parseText(ab("zazozon balazun vezuyol darl zezedel veruvol.")).utterances[0]!.bodies[0]!.clause;
    assert.equal(clause.units.some((u) => u.kind === "vp"), true);
    assert.deepEqual([clause.dependent?.orodo.raw, clause.dependent?.clause.units.length], [ab("darl"), 2]);
  });
});

describe("parse — comparatives manner scale", () => {
  it(ab("attaches /h/ immediately after zol as SHARED, then the verb", "zol"), () => {
    const units = firstUnits(ab("zalazun zazozon zol hahunom vowurol."));
    assert.deepEqual(units.map((u) => u.kind), ["np", "vp"]);
    const part = units[0]!.kind === "np" ? units[0]!.coord.parts[0] : undefined;
    assert.deepEqual([part?.join?.raw, part?.shared.map((s) => ("raw" in s ? s.raw : `${s.word.pos} ${s.word.raw}`))], [ab("zol"), [ab(`${ROLE.adverb} hahunom`)]]);
  });
});

describe("parse — spans", () => {
  it("fills a role slot with a written span as one noun head", () => {
    const units = parseText(ab("zazozon vezuyol d[azozon].")).utterances[0]!.bodies[0]!.clause.units;
    const span = units.find((u) => u.kind === "np" && u.coord.level === ROLE.object);
    const item = span?.kind === "np" ? span.coord.parts[0]!.items[0] : undefined;
    assert.equal(item?.kind === "package" ? item.package.head.raw : item?.kind, ab("d[azozon]", "azozon"));
  });
});

describe("parse — SVO slots", () => {
  it(ab("parses zar damegun vozulal as subject, object, verb (roles.md)", "zar damegun vozulal"), () => {
    const units = firstUnits(ab("zar duwen vozulal."));
    const shape = units.map((u) => (u.kind === "np" ? [u.coord.level, u.coord.parts.map((p) => [p.join?.raw, p.items.map((i) => (i.kind === "package" ? i.package.head.raw : i.kind))])] : u.kind));
    assert.deepEqual(shape, [[ROLE.subject, [[ab("zar"), []]]], [ROLE.object, [[undefined, [ab("duwen")]]]], "vp"]);
  });
});

describe("parse — hosted /w/ before /b/", () => {
  it("parses likeness with /w/ left of host, then /b/", () => {
    const result = parseText(ab("zazozon welazem hewem bladozal vowurol."));
    const units = result.utterances[0]!.bodies[0]!.clause.units;
    const h = units.find((u) => u.kind === ROLE.adverb);
    assert.deepEqual(h?.kind === ROLE.adverb ? [h.unit.modifiers.map((m) => m.raw), h.unit.hosted?.bound.raw] : h?.kind, [[ab("welazem")], ab("bladozal")]);
  });

  it("parses extra-noun hook with restrictor /w/ left of the hook", () => {
    const result = parseText(ab("zodozel vezuvel wal al blohahal."));
    const units = result.utterances[0]!.bodies[0]!.clause.units;
    const hook = units.find((u) => u.kind === "hook");
    assert.equal(hook?.kind === "hook" ? hook.modifiers[0]?.raw : hook?.kind, ab("wal"));
  });
});

describe("parse — /ɡ/ join fences", () => {
  const adjectiveCoordOf = (text: string) => {
    const units = parseText(text).utterances[0]!.bodies[0]!.clause.units;
    const unit = units.find((u) => u.kind === "adjectiveCoord");
    assert.ok(unit?.kind === "adjectiveCoord", text);
    return unit.coord.parts.map((part) => ({
      items: part.items.map((item) => (item.kind === "adj" ? item.adj.word.raw : "{")),
      join: part.join?.raw,
      shared: part.shared.map((s) => ("raw" in s ? s.raw : s.word.raw)),
    }));
  };

  it(ab("keeps a predicative /ɡ/ join as one list (zazozon godozel gul)", "zazozon godozel gul"), () => {
    assert.deepEqual(adjectiveCoordOf(ab("zazozon godozel gul.")), [{ items: [ab("godozel")], join: ab("gul"), shared: [] }]);
  });

  it("splits a verbless clause's /ɡ/ list off its noun in a dependent and before one (predication.md#property-is-adj)", () => {
    const listIn = (units: Unit[] | undefined) => units?.flatMap((u) => (u.kind === "adjectiveCoord" ? u.coord.parts.map((part) => part.join?.raw) : []));
    const inside = parseText(ab("zazozon vowurol thebem blarl zalazun gelazem gul.")).utterances[0]!.bodies[0]!.clause;
    assert.deepEqual(listIn(inside.dependent?.clause.units), [ab("gul")]);
    assert.deepEqual(adjectiveCoordOf(ab("zazozon gohovam gul thebem blarl zalazun vowurol.")), [{ items: [ab("gohovam")], join: ab("gul"), shared: [] }]);
  });

  it(ab("starts a new /ɡ/ part after a closed /ɡ/ join (g+3 g+5 gal godurom)", "g+3 g+5 gal godurom"), () => {
    assert.deepEqual(adjectiveCoordOf(ab("g+3 g+5 gal godurom")), [
      { items: ["g+3", "g+5"], join: ab("gal"), shared: [] },
      { items: [ab("godurom")], join: undefined, shared: [] },
    ]);
  });

  it("keeps an attributive list with an island on the noun", () => {
    const units = parseText(ab("zodozel gerulol { gamezem gul } gelazem gal vowurol.")).utterances[0]!.bodies[0]!.clause.units;
    const np = units[0]!;
    assert.ok(np.kind === "np");
    const item = np.coord.parts[0]!.items[0]!;
    assert.ok(item.kind === "package");
    assert.deepEqual(
      item.package.adjCoord?.parts.map((part) => [part.items.map((i) => (i.kind === "adj" ? i.adj.word.raw : "{")), part.join?.raw]),
      [[[ab("gerulol"), "{", ab("gelazem")], ab("gal")]],
    );
    assert.deepEqual(item.package.adjs.map((a) => a.word.raw), [ab("gerulol"), ab("gamezem"), ab("gelazem")]);
  });
});

describe("parse — illegal fences", () => {
  it(ab("rejects left fence zam zenahal zogorol", "zam zenahal zogorol"), () => {
    assert.throws(() => parseText(ab("zam zezedel zogozel.")), SentenceParseError);
  });

  it(ab("nests A zam B zal as [[A zam] B zal]", "zam", "zal"), () => {
    const result = parseText(ab("zezedel zam zogozel zal vowurol."));
    const np = result.utterances[0]!.bodies[0]!.clause.units[0]!;
    assert.ok(np.kind === "np");
    assert.deepEqual(
      np.coord.parts.map((part) => [part.items.length, part.join?.raw]),
      [
        [1, ab("zam")],
        [1, ab("zal")],
      ],
    );
  });

  it("attaches an adjective after a hosted pair to the extra noun", () => {
    const result = parseText(ab("zodozel gorel blazozon gobulol vowurol."));
    const np = result.utterances[0]!.bodies[0]!.clause.units[0]!;
    const item = np.kind === "np" ? np.coord.parts[0]!.items[0] : undefined;
    const adjs = item?.kind === "package" ? item.package.adjs : [];
    assert.deepEqual(adjs.map((a) => [a.hosted?.bound.raw, a.hosted?.adjs?.map((b) => b.word.raw)]), [[ab("blazozon"), [ab("gobulol")]]]);
  });

  it("attaches a number word after a hosted /b/ on /th/ as its amount (signed offset)", () => {
    const result = parseText(ab("zazozon thevum blugorum g-3 vowurol."));
    const unit = result.utterances[0]!.bodies[0]!.clause.units[1]!;
    assert.deepEqual(unit.kind === ROLE.adverb ? [unit.unit.hosted?.bound.raw, unit.unit.hosted?.amount?.raw] : unit.kind, [ab("blugorum"), "g-3"]);
  });
});

describe("parse — as-of hinges", () => {
  it("parses hosted ledger plus date /b/", () => {
    const result = parseText(ab("zalazun haram henam bl_#22,7 vudurum.", "zalazun haram henam", "vudurum"));
    const h = result.utterances[0]!.bodies[0]!.clause.units.find((u) => u.kind === ROLE.adverb && u.unit.word.raw === ab("henam"));
    assert.deepEqual(h?.kind === ROLE.adverb ? [h.unit.word.overlay?.gloss, h.unit.hosted?.bound.raw] : h?.kind, ["as-of.ledger", "bl_#22,7"]);
  });

  it("parses stance as-of on /th/ beside a clause as-of on /h/", () => {
    const units = parseText(ab("zalazun thenam bl_#22,7 thomam henam bl_#22,7 vudurul.", "zalazun thenam", "thomam henam", "vudurul")).utterances[0]!.bodies[0]!.clause.units;
    const th = units.find((u) => u.kind === ROLE.adverb && u.unit.word.raw === ab("thenam"));
    assert.deepEqual(th?.kind === ROLE.adverb ? [th.unit.word.overlay?.gloss, th.unit.hosted?.bound.raw] : th?.kind, ["as-of.ledger", "bl_#22,7"]);
  });

  it("parses a fault hinge hosting a stand-in, stacked after only-if", () => {
    parseText(ab("zazozon vowurol thebem thahul blarl zalazun vezuyol."));
    parseText(ab("zonal wawethumel goyom blalazun thomam thahul blarl zalazun vezuyol."));
  });

  it("parses as-of resume without /b/", () => {
    const result = parseText(ab("zalazun henam bl_#22,7 vudurul. zazozon henar vowurol.", "zalazun henam", "vudurul. zazozon henar vowurol"));
    const h = result.utterances[0]!.bodies[1]!.clause.units.find((u) => u.kind === ROLE.adverb);
    assert.deepEqual(h?.kind === ROLE.adverb ? [h.unit.word.raw, h.unit.hosted] : h?.kind, [ab("henar"), undefined]);
  });

  it("rejects as-of resume plus /b/", () => {
    assert.throws(() => parseText(ab("zazozon henar bl_#22,7 vowurol.", "zazozon henar", "vowurol")), SentenceParseError);
  });

  it("rejects as-of introduce without /b/", () => {
    assert.throws(() => parseText(ab("zazozon henam vowurol.")), SentenceParseError);
  });

  it("parses /ɡ/ ledger on a noun", () => {
    const pred = firstUnits(ab("zaral genam bl_#22,7.", "zaral genam")).find((u) => u.kind === "predicate");
    assert.deepEqual(pred?.kind === "predicate" ? [pred.adj.word.raw, pred.adj.hosted?.bound.raw] : pred?.kind, [ab("genam"), "bl_#22,7"]);
  });

  it("parses /w/ as-of before a shared adjective", () => {
    const result = parseText(ab("zazozon zalazun zol wenam b_#22,7 gamahum."));
    const np = result.utterances[0]!.bodies[0]!.clause.units[0];
    const shared = np?.kind === "np" ? np.coord.parts[0]!.shared[0] : undefined;
    assert.deepEqual(shared && "asOf" in shared ? [shared.asOf?.word.raw, shared.asOf?.bound?.raw, shared.word.raw] : shared, [ab("wenam"), "b_#22,7", ab("gamahum")]);
  });

  it("parses a /w/ likeness pair before an adjective, its model a bl- word", () => {
    const np = firstUnits(ab("zodozel wewem blohahal gelazem vowurol."))[0];
    const item = np?.kind === "np" ? np.coord.parts[0]!.items[0] : undefined;
    const g = item?.kind === "package" ? item.package.adjs[0] : undefined;
    assert.deepEqual([g?.word.raw, g?.likeness?.word.raw, g?.likeness?.word.overlay?.gloss, g?.likeness?.bound?.raw, g?.asOf], [ab("gelazem"), ab("wewem"), "like", ab("blohahal"), undefined]);
    // `wewel` is reserved: a closed degree match has no reading (row `likenessDegreeClosed`).
    assert.throws(() => parseText(ab("zodozel wewel blohahal gelazem vowurol.")));
    // With nothing graded after the pair, the `/w/` word has no adjective to grade.
    assert.throws(() => parseText(ab("zodozel wewem blohahal vowurol.")));
  });

  it(ab("parses bookmark as-of plus barl dependent", "barl"), () => {
    const result = parseText(ab("zohel galewum haram theyom bl+ hunom blarl zalazun vudurum.", "zohel galewum haram theyom", "hunom blarl zalazun vudurum"));
    const clause = result.utterances[0]!.bodies[0]!.clause;
    const h = clause.units.find((u) => u.kind === ROLE.adverb && u.unit.word.raw === ab("hunom"));
    assert.deepEqual([h?.kind === ROLE.adverb ? h.unit.hosted?.bound.raw : h?.kind, clause.dependent?.orodo.raw], [ab("blarl"), ab("blarl")]);
  });

  it("parses channel plus residue plus as-of", () => {
    const result = parseText(ab("zalazun thevum haram henam bl_#22,7 vudurum.", "zalazun thevum haram henam", "vudurum"));
    const hs = result.utterances[0]!.bodies[0]!.clause.units.flatMap((u) => (u.kind === ROLE.adverb ? [u.unit.word.raw] : []));
    assert.deepEqual(hs, [ab("thevum"), ab("haram"), ab("henam")]);
  });

  it("rejects two as-of /h/ hosts in one clause", () => {
    assert.throws(
      () => parseText(ab("zazozon henam bl_#22,7 hunom bl_#23,7 vowurol.", "zazozon henam", "hunom", "vowurol")),
      SentenceParseError,
    );
  });

  it("parses event-noun /b/ on as-of", () => {
    const result = parseText(ab("zaral haram henam bludurum"));
    const h = result.utterances[0]!.bodies[0]!.clause.units.find((u) => u.kind === ROLE.adverb && u.unit.word.raw === ab("henam"));
    assert.equal(h?.kind === ROLE.adverb ? h.unit.hosted?.bound.raw : h?.kind, ab("bludurum"));
  });

  it("parses extra-noun resume in as-of /b/", () => {
    const result = parseText(ab("zalazun vowurol el bl_#22,7. xalazun haram henam bl=_#22,7 vudurum.", "zalazun vowurol el", "xalazun haram henam", "vudurum"));
    const second = result.utterances[0]!.bodies[1]!.clause.units.find((u) => u.kind === ROLE.adverb && u.unit.word.raw === ab("henam"));
    assert.equal(second?.kind === ROLE.adverb ? second.unit.hosted?.bound.raw : second?.kind, "bl=_#22,7");
  });

  it("parses /w/ as-of resume immediately before the adjective", () => {
    const result = parseText(ab("zazozon zalazun zol wenam b_#22,7 gamahum. zazozon zalazun zol wenar gamahum."));
    const np = result.utterances[0]!.bodies[1]!.clause.units[0];
    const shared = np?.kind === "np" ? np.coord.parts[0]!.shared[0] : undefined;
    assert.deepEqual(shared && "asOf" in shared ? [shared.asOf?.word.raw, shared.asOf?.bound] : shared, [ab("wenar"), undefined]);
  });
});

describe("parse — stage 4 resolve", () => {
  it(ab("marks a join -r under yol as a fill-ask blank, and a join -l as no blank", "-r", "yol", "-l"), () => {
    for (const text of [ab("yel ol blar zayan vozedal."), ab("yel var zayan."), ab("yel har zayan vozedal."), ab("yel zarx vowurol.")]) {
      const ask = parseText(text).resolve?.asks[0];
      assert.equal(ask?.kind, "fillAsk", text);
      assert.equal(ask?.gaps.length, 1, text);
    }
    assert.equal(parseText(ab("yel zal vowurol.")).resolve?.asks[0]?.kind, "yesNo");
  });
});

describe("parse — spans.md written fences and closes", () => {
  it("puts a written span in its PoS slot, not only an NP head", () => {
    for (const text of [ab("zazozon vowurol th(hugowul)."), ab("yul zalazun v[vezohul]."), ab("zalazun vezuyol th(zazozon vozuyel).")]) {
      assert.doesNotThrow(() => parseText(text), text);
    }
  });

  it("keeps the editorial and close-all marks inside the written span", () => {
    for (const text of [ab("zalazun d[abezum#] vezuyol."), ab("zalazun d[abezum#|] vezuyol.")]) {
      assert.doesNotThrow(() => parseText(text), text);
    }
  });
});

describe("parse — pronouns.md resume with no earlier match", () => {
  it("reads an opening resume as the one you both know, a name resume included", () => {
    for (const text of [ab("zalazun vayebel donor."), ab("zoher vowurol."), ab("zodozer vowurol."), ab("zebahehar vowurol."), ab("zalazun vowurolar."), ab("zabubur vowurol.")]) {
      assert.doesNotThrow(() => parseText(text), text);
    }
  });
});

describe("parse — comparatives.md bars", () => {
  const fence = (text: string) => {
    const unit = parseText(text).utterances[0]!.bodies[0]!.clause.units[0]!;
    return unit.kind === "np" ? unit.coord.parts[0]! : undefined;
  };
  const barOf = (text: string) => {
    const item = fence(text)!.items.find((i) => i.kind === ab("bar"));
    return item?.kind === ab("bar") ? item.bar : undefined;
  };

  it("takes one /th/ stance word before a rank join as the fence's bar", () => {
    for (const [text, raw] of [
      [ab("zazozon thubom zol guzemel."), ab("thubom")],
      [ab("zazozon thagom zol bral vavurol."), ab("thagom")],
      [ab("zanal thalom zuol garolem."), ab("thalom")],
      [ab("zedudal thudatham zoel gral."), ab("thudatham")],
      [ab("zanal thugem zuom garolem."), ab("thugem")],
      [ab("zalazun hodaxal zoel hadurom vowurol."), ab("hodaxal")],
      [ab("zohahal hwuvol zoel gabobem."), ab("hwuvol")],
      [ab("zanal theguyom zol gagebem."), ab("theguyom")],
      [ab("zazozon thabemalazun zol guzemel."), ab("thabemalazun")],
    ] as const) {
      assert.equal(barOf(text)?.word.raw, raw, text);
    }
    const units = parseText(ab("zazozon dodelx thagom dol gral vozedal.")).utterances[0]!.bodies[0]!.clause.units;
    const object = units.find((u) => u.kind === "np" && u.coord.level === ROLE.object);
    assert.deepEqual(object?.kind === "np" ? object.coord.parts.map((p) => p.items.map((i) => (i.kind === ab("bar") ? i.bar.word.raw : i.kind))) : object?.kind, [["package", ab("thagom")]]);
  });

  it("takes a holder word right before a PLAN or WANT bar as that bar's holder, not a second bar", () => {
    for (const [text, holder, bar] of [
      [ab("zanal theyomalazun thalom zuol garolem."), ab("theyomalazun"), ab("thalom")],
      [ab("zazozon theyomalazun thagom zol bral vavurol."), ab("theyomalazun"), ab("thagom")],
    ] as const) {
      const items = fence(text)!.items.map((i) => (i.kind === ab("bar") ? `${i.holder?.word.raw} ${i.bar.word.raw}` : i.kind));
      assert.deepEqual(items, ["package", `${holder} ${bar}`], text);
    }
    // On the clause the holder word is no part of the fence, and a seam on the bar itself needs no second word.
    for (const text of [ab("zanal thalom zuol garolem theyomalazun."), ab("zazozon thabemalazun zol guzemel.")]) {
      const item = fence(text)!.items[1]!;
      assert.equal(item.kind === ab("bar") ? item.holder : item.kind, undefined, text);
    }
    // Any other order or bar is still a second bar.
    for (const text of [
      ab("zanal thalom theyomalazun zuol garolem."),
      ab("zazozon theyomalazun thubom zol guzemel."),
      ab("zanal theyomalazun theyomazozon thalom zuol garolem."),
      ab("zanal zalazun theyomalazun thalom zuol garolem."),
    ]) {
      assert.throws(() => parseText(text), /a rank fence ranks one item against one bar/, text);
    }
  });

  it("keeps a bar's hosted /b/ and dated offset inside the fence", () => {
    assert.equal(barOf(ab("zanal thebam blalazun zuol gagebem."))?.hosted?.bound.raw, ab("blalazun"));
    const dated = barOf(ab("zazozon thevum blazurom grubal zol guzemel."));
    assert.deepEqual([dated?.hosted?.bound.raw, dated?.hosted?.amount?.raw], [ab("blazurom"), ab("grubal")]);
  });

  it("ranks a closed universal fence against the bar after it", () => {
    for (const text of [ab("zuam gwuzadamul thubom zol hral vabezum."), ab("zuan gwuzadamul thubom zol hral vabezum."), ab("zual gogozel thubom zol guzemel.")]) {
      const units = parseText(text).utterances[0]!.bodies[0]!.clause.units;
      const np = units[0]!;
      const [fence, ranked] = np.kind === "np" ? np.coord.parts : [];
      const series = fence?.join?.family.kind === "joinMarker" && fence.join.family.series;
      assert.deepEqual([series, ranked?.items.map((i) => (i.kind === ab("bar") ? i.bar.word.raw : i.kind)), units.some((u) => u.kind === ROLE.adverb)], ["everythingBut", [ab("thubom")], false], text);
    }
    // Only the `ua` fences rank as one item; `zul` + kind keeps the bar out. `thubom` then floats, and the list runs
    // past it (join-limits.md#constraints), so the empty `zul` fence opens a list, as without `thubom` (joins.md#right-close).
    assert.throws(() => parseText(ab("zul gogozel thubom zol guzemel")), ab(/leftFence|zul: a join word closes its conjuncts/, "zul"));
    assert.throws(() => parseText(ab("zul gogozel zol guzemel")), ab(/leftFence|zul: a join word closes its conjuncts/, "zul"));
  });

  it("reads an adjective after a bar's hosted /b/ as describing that noun, inside the fence", () => {
    const bar = barOf(ab("zazozon thubom blwozeluyolx guzemel zol gozuyel."));
    assert.deepEqual([bar?.hosted?.bound.raw, bar?.hosted?.adjs?.map((a) => a.word.raw)], [ab("blwozeluyolx"), [ab("guzemel")]]);
    // On the clause too, an adjective after a `/th/` host's `/b/` describes that noun (longer-chains.md#complex-chaining).
    const units = parseText(ab("zazozon thebam blalazun guzemel vowurol.")).utterances[0]!.bodies[0]!.clause.units;
    assert.deepEqual(units.flatMap((u) => (u.kind === ROLE.adverb ? [u.unit.hosted?.adjs?.map((a) => a.word.raw)] : [])), [[ab("guzemel")]]);
  });

  it("keeps the ranked item's hook + /b/ before its bar inside the fence", () => {
    const part = fence(ab("zanal om bluwen thagom zol garolem."))!;
    assert.deepEqual(part.items.map((i) => i.kind), ["package", ab("bar")]);
    assert.equal(part.items[0]!.kind === "package" && part.items[0]!.package.adjs[0]?.hosted?.bound.raw, ab("bluwen"));
  });

  it("reads a stance word outside the fence on the claim", () => {
    const units = parseText(ab("zazozon zol guzemel thubom.")).utterances[0]!.bodies[0]!.clause.units;
    assert.deepEqual(units.map((u) => u.kind), ["np", ROLE.adverb]);
    assert.ok(units[0]!.kind === "np" && units[0]!.coord.parts[0]!.items.every((i) => i.kind === "package"));
  });

  it(ab("ends the sentence at a bar's barl: the next words are the grounds", "barl"), () => {
    const clause = parseText(ab("zazozon theyom blarl zol guzemel zalazun vozumul.")).utterances[0]!.bodies[0]!.clause;
    assert.equal(clause.units.length, 1);
    assert.deepEqual(clause.dependent?.clause.units.map((u) => u.kind), ["np", "vp"]);
  });
});

describe("parse — spans.md /y/ spans", () => {
  it("reads a written /y/ span by its @ mark: named calls, unnamed reacts", () => {
    assert.deepEqual(parseText(ab("y@<Sam> yel zazozon vowurol.")).utterances[0]!.left.vocatives.map((w) => w.raw), ["y@<Sam>"]);
    assert.deepEqual(parseText(ab("y<Amen> zazozon vowurol.")).utterances[0]!.left.interjections.map((w) => w.raw), ["y<Amen>"]);
  });

  it("takes a sentence linker after a written /y/ span", () => {
    assert.equal(parseText(ab("zalazun veruvol. y@<Sam> xezem zazozon vowurol.")).utterances.at(-1)!.bodies[0]!.linker?.raw, ab("xezem"));
  });

  it("puts a written /y/ cite at the left edge too", () => {
    assert.deepEqual(parseText(ab("y[azozon] yel zalazun vowurol.")).utterances[0]!.left.interjections.map((w) => w.raw), [ab("y[azozon]", "azozon")]);
  });

  it("sets the topic with an /x/ cite or opaque span", () => {
    assert.equal(parseText(ab("x@<Sam> zalen vowurol.")).utterances[0]!.bodies[0]!.linker?.raw, "x@<Sam>");
    assert.equal(parseText(ab("x<kimchi> zalen gamezem.")).utterances[0]!.bodies[0]!.linker?.raw, "x<kimchi>");
    assert.equal(parseText(ab("x@[onuren alazun] zalen vozuyel.")).utterances[0]!.bodies[0]!.linker?.raw, ab("x@[onuren alazun]", "onuren alazun"));
  });
});

describe("parse — spans.md mention marker", () => {
  it("reads a gl- word right before a span as the mention marker", () => {
    const units = parseText(ab("glegol z<kimchi> gamezem.")).utterances[0]!.bodies[0]!.clause.units;
    const np = units[0]!;
    const item = np.kind === "np" ? np.coord.parts[0]!.items[0] : undefined;
    const marker = item?.kind === "package" ? item.package.glAdjs[0]?.word : undefined;
    assert.deepEqual([marker?.reading, marker?.overlay?.gloss], ["mention", "MENTION"]);
  });

  it(ab("reads -n as the name-string marker", "-n"), () => {
    const np = parseText(ab("glegon d<Hamlet> vegugum.")).utterances[0]!.bodies[0]!.clause.units.find((u) => u.kind === "np" && u.coord.level === ROLE.object)!;
    const item = np.kind === "np" ? np.coord.parts[0]!.items[0] : undefined;
    assert.equal(item?.kind === "package" ? item.package.glAdjs[0]?.word.overlay?.gloss : item?.kind, "NAME.MENTION");
  });

  it("puts the marker before a topic span", () => {
    const body = parseText(ab("glegol x<kimchi> zalen gamezem.")).utterances[0]!.bodies[0]!;
    assert.deepEqual([body.topicMarker?.raw, body.linker?.raw], [ab("glegol"), "x<kimchi>"]);
  });

  it("lets a marked topic span be the whole sentence", () => {
    const body = parseText(ab("glegol x<kimchi>.")).utterances[0]!.bodies[0]!;
    assert.deepEqual([body.topicMarker?.raw, body.linker?.raw], [ab("glegol"), "x<kimchi>"]);
  });

  it("keeps the same spelling an ordinary adjective anywhere else", () => {
    const word = parseText(ab("glegol zodozel vowurol.")).utterances[0]!.bodies[0]!.clause.units[0]!;
    const item = word.kind === "np" ? word.coord.parts[0]!.items[0] : undefined;
    assert.equal(item?.kind === "package" ? item.package.glAdjs[0]?.word.reading : item?.kind, "ordinary");
  });
});

describe(ab("parse — contrary to a stance (uom + /th/)", "uom"), () => {
  const zoneOf = (text: string) => {
    const units = parseText(text).utterances[0]!.bodies[0]!.clause.units;
    const hook = units.find((unit) => unit.kind === "hook");
    assert.ok(hook && hook.kind === "hook", text);
    return { hook, units };
  };

  it("holds the stance as the hook's zone, not a stance on the claim", () => {
    for (const text of [
      ab("zazozon vowurol uom thagom."),
      ab("zazozon vowurol uom thogem."),
      ab("zazozon vowurol uom thalom."),
      ab("zazozon vowurol uom thebam."),
      ab("zazozon vowurol uom theguyom."),
      ab("zazozon vowurol uom thebamalazun."),
    ]) {
      const { hook, units } = zoneOf(text);
      assert.deepEqual([hook.job, hook.zone?.word.pos, units.some((unit) => unit.kind === ROLE.adverb)], ["zone", ROLE.stance, false], text);
    }
    for (const text of [ab("zazozon vowurol uom hwuvul."), ab("zazozon vowurol uom hwuvol.")]) {
      const { hook, units } = zoneOf(text);
      assert.deepEqual([hook.job, hook.zone?.word.family.kind, units.some((unit) => unit.kind === ROLE.adverb)], ["zone", "say", false], text);
    }
  });

  it("holds WANT, PLAN or DECISION after a holder as part of the zone", () => {
    for (const held of [ab("thalom"), ab("thagom"), ab("thogem")]) {
      const { hook, units } = zoneOf(ab(`zazozon vowurol uom theyomazozon ${held}.`));
      assert.deepEqual([hook.zone?.word.raw, hook.heldIntention?.raw, units.some((unit) => unit.kind === ROLE.adverb)], [ab("theyomazozon"), held, false], held);
    }
  });

  it("keeps the stance's hosted /b/ inside the zone", () => {
    const { hook } = zoneOf(ab("zazozon vezuyol uom hwuvom blalazun."));
    assert.deepEqual([hook.zone?.word.raw, hook.zone?.hosted?.bound.raw], [ab("hwuvom"), ab("blalazun")]);
  });

  it("takes the zone at the left edge too", () => {
    const result = parseText(ab("uom hwuvul zazozon vowurol."));
    assert.equal(result.utterances[0]!.left.hook, undefined);
    const { hook } = zoneOf(ab("uom hwuvul zazozon vowurol."));
    assert.equal(hook.zone?.word.raw, ab("hwuvul"));
  });

  it("leaves a stance elsewhere in the clause on the claim", () => {
    const { hook, units } = zoneOf(ab("zazozon vowurol uom hwuvul hwuvam."));
    assert.equal(hook.zone?.word.raw, ab("hwuvul"));
    const claim = units.filter((unit) => unit.kind === ROLE.adverb);
    assert.deepEqual(claim.map((unit) => unit.kind === ROLE.adverb && unit.unit.word.raw), [ab("hwuvam")]);
  });

  it(ab("keeps uom + /b/ as an extra noun", "uom"), () => {
    const { hook } = zoneOf(ab("zazozon vowurol uom blerulal."));
    assert.deepEqual([hook.job, hook.zone], ["extraNoun", undefined]);
  });
});

describe("parse — whose plan or decision (holder)", () => {
  const hUnits = (text: string) =>
    parseText(text).utterances[0]!.bodies[0]!.clause.units.flatMap((unit) => (unit.kind === ROLE.adverb ? [unit.unit] : []));

  it("gives someone else's PLAN or DECISION through a holder, not a /b/", () => {
    for (const mood of [ab("thagom"), ab("thogem")]) {
      const [holder, word] = hUnits(ab(`zazozon theyomalazun ${mood} vowurol.`));
      assert.deepEqual([holder?.word.raw, word?.word.raw, word?.hosted], [ab("theyomalazun"), mood, undefined], mood);
    }
  });

  it("keeps PLAN's /b/ for a later offset", () => {
    const [plan] = hUnits(ab("zazozon thagom blral vowurol."));
    assert.equal(plan?.hosted?.bound.raw, ab("blral"));
  });
});

describe("negation scope at a fence or a hinge", () => {
  it(ab("reads zual + kind + zul as not every K (universals-domains.md#not-every)", "zual", "zul"), () => {
    const units = parseText(ab("zual gogozel zul vezuvel.")).utterances[0]!.bodies[0]!.clause.units;
    const np = units[0]!;
    assert.deepEqual(np.kind === "np" ? np.coord.parts.map((part) => [part.join?.raw, part.shared.map((s) => ("raw" in s ? s.raw : s.word.raw))]) : np.kind, [
      [ab("zual"), [ab("gogozel")]],
      [ab("zul"), []],
    ]);
  });

  it(ab("keeps a stance join before barl in the main sentence and barl on the hinge", "barl"), () => {
    const clause = parseText(ab("zazozon veduyol thanam thohem thul blarl zazozon gwozeduyol.")).utterances[0]!.bodies[0]!.clause;
    const hs = clause.units.flatMap((u) => (u.kind === ROLE.adverb ? [u.unit] : []));
    assert.deepEqual(hs.map((h) => h.word.raw), [ab("thanam"), ab("thohem"), ab("thul")]);
    assert.deepEqual([hs[1]!.hosted?.bound.raw, hs[1]!.hosted?.afterJoin], [ab("blarl"), true]);
    assert.equal(clause.dependent?.orodo.raw, ab("blarl"));
  });

  it(ab("leaves barl off a hinge that already has its /b/", "barl"), () => {
    const clause = parseText(ab("zazozon vowurol thahum blerulal thul barl zalazun veruvol.")).utterances[0]!.bodies[0]!.clause;
    const hinge = clause.units.find((u) => u.kind === ROLE.adverb && u.unit.word.raw === ab("thahum"));
    assert.equal(hinge?.kind === ROLE.adverb && hinge.unit.hosted?.bound.raw, ab("blerulal"));
  });
});

describe("parse — one tree per sentence (syntactic-unambiguity batch 5a)", () => {
  const units = (text: string) => parseText(text).utterances[0]!.bodies[0]!.clause.units;

  it("reads a fronted hook as glue unless a /b/ word comes right after it", () => {
    assert.equal(parseText(ab("zalazun veruvol. al zazozon vowurol.")).utterances.at(-1)!.left.hook?.raw, ab("al"));
    const since = parseText(ab("ul blarl zalazun vezuvel")).utterances[0]!;
    assert.equal(since.left.hook, undefined);
    const [hook] = since.bodies[0]!.clause.units;
    assert.deepEqual([hook?.kind === "hook" ? hook.job : hook?.kind, since.bodies[0]!.clause.dependent?.orodo.raw], ["extraNoun", ab("blarl")]);
  });

  it("reads a hook right after a written act word as the discourse hook", () => {
    const utterance = parseText(ab("zalazun veruvol. yal al zazozon vowurol.")).utterances.at(-1)!;
    assert.equal(utterance.left.hook?.raw, ab("al"));
    assert.notEqual(utterance.bodies[0]!.clause.units[0]!.kind, "hook");
  });

  it("fills a hosted /b/ slot with the list that starts right after the host", () => {
    const [, , h] = units(ab("zalazun vehohel hedam bledavol blezahol bal."));
    const boundJoin = h?.kind === ROLE.adverb ? h.unit.hosted?.boundJoin : undefined;
    assert.deepEqual([boundJoin?.members.map((m) => m.word.raw), boundJoin?.join.raw], [[ab("blezahol")], ab("bal")]);
  });

  it("puts words between joined verbs on the later verb, and words before the first verb on the clause", () => {
    const list = units(ab("zazozon vowurol dahelan vayebel val."));
    assert.deepEqual(list.map((u) => (u.kind === "vp" ? u.coord.parts.map((p) => p.itemUnits?.flatMap((x) => itemVerbs(x.verb).map((verb) => verb.raw))) : u.kind)), ["np", [[ab("vayebel")]]]);
    assert.deepEqual(units(ab("zazozon dalazun vanumol vul.")).map((u) => u.kind), ["np", "np", "vp"]);
  });

  it("puts an island that holds a verb in the verb list around it, with the words before it", () => {
    const items = (text: string) =>
      units(text).map((u) => (u.kind === "vp" ? u.coord.parts.map((p) => [p.items.map((item) => ("island" in item ? itemVerbs(item).map((verb) => verb.raw) : item.raw)), p.join?.raw]) : u.kind));
    assert.deepEqual(
      [ab("zazozon vowurol { vehohel val } vam."), ab("zazozon { hogugem vehohel } vowurol val."), ab("zazozon vowurol veruvol { hogugem vehohel } vezuvel val."), ab("zazozon vowurol veruvol val { hogugem vehohel } vel.")].map(items),
      [
        ["np", [[[ab("vowurol"), [ab("vehohel")]], ab("vam")]]],
        ["np", [[[[ab("vehohel")], ab("vowurol")], ab("val")]]],
        ["np", [[[ab("vowurol"), ab("veruvol"), [ab("vehohel")], ab("vezuvel")], ab("val")]]],
        ["np", [[[ab("vowurol"), ab("veruvol")], ab("val")], [[[ab("vehohel")]], ab("vel")]]],
      ],
    );
    const list = units(ab("zazozon vowurol dahelan { hogugem vayebel } bazozon vezuyol val."));
    assert.deepEqual(list.map((u) => (u.kind === "vp" ? u.coord.parts[0]!.itemUnits?.map((x) => [itemVerbs(x.verb)[0]!.raw, x.units.map((unit) => unit.kind)]) : u.kind)), ["np", [[ab("vayebel"), ["np"]], [ab("vezuyol"), ["np"]]]]);
  });

  it("shares an /h/ after a verb join, but not a /th/ stance", () => {
    const shared = units(ab("zazozon vowurol veruvol val hahunom."))[1]!;
    assert.deepEqual(shared.kind === "vp" ? shared.coord.parts[0]!.shared.map((s) => s.word.raw) : shared.kind, [ab("hahunom")]);
    assert.deepEqual(units(ab("zalazun vudurul vul thewom blazozon.")).map((u) => u.kind), ["np", "vp", ROLE.adverb]);
  });

  it(ab("gives barl after a stance join to the hinge", "barl"), () => {
    const clause = parseText(ab("zazozon vowurol thahum thul blarl zalazun veruvol.")).utterances[0]!.bodies[0]!.clause;
    assert.equal(clause.dependent?.orodo.raw, ab("blarl"));
    assert.ok(!clause.units.some((u) => u.kind === "np" && u.coord.level === ROLE.extraNoun));
  });

  it("ranks a closed ua fence as one item only right after its join", () => {
    // Right after a closed `ua` fence, the bar starts a part of its own that ranks the whole fence.
    const [fence] = units(ab("zuam gwuzadamul thubom zol hral vabezum."));
    assert.deepEqual(fence?.kind === "np" ? fence.coord.parts.map((p) => p.items.map((i) => i.kind)) : fence?.kind, [[], [ab("bar")]]);
  });
});

describe("parse — one tree per sentence (syntactic-unambiguity batch 5b)", () => {
  const units = (text: string) => parseText(text).utterances[0]!.bodies[0]!.clause.units;

  it("gives a hook and its /b/ right before a join word to the last item", () => {
    const [z] = units(ab("zodozel om blazozor zal vowurol."));
    assert.deepEqual(z?.kind === "np" ? z.coord.parts.map((p) => p.items.map((i) => i.kind === "package" && i.package.adjs.map((a) => a.word.raw))) : z?.kind, [[[ab("om")]]]);
  });

  it(ab("ends the main clause at a stand-in, so a stance join after barl opens the grounds", "barl"), () => {
    const clause = parseText(ab("zazozon vowurol thahum blarl thul zalazun veruvol.")).utterances[0]!.bodies[0]!.clause;
    assert.deepEqual(clause.units.map((u) => u.kind), ["np", "vp", ROLE.adverb]);
    assert.deepEqual(clause.dependent?.clause.units.map((u) => u.kind), [ROLE.adverb, "np", "vp"]);
  });

  it("leans a gl- adjective on the noun past the adjectives that describe its /b/", () => {
    assert.deepEqual(units(ab("glorel blazozon gorel zodozel balazun vowurol.")).slice(0, 2).map((u) => (u.kind === "np" ? u.coord.level : u.kind)), [ROLE.subject, ROLE.extraNoun]);
  });

  it("leans each of several gl- adjectives on the noun or call after them all", () => {
    const [z] = units(ab("glonumul glelazem zodozel vowurol."));
    const item = z?.kind === "np" ? z.coord.parts[0]?.items[0] : undefined;
    assert.deepEqual(item?.kind === "package" && item.package.glAdjs.map((a) => a.word.raw), [ab("glonumul"), ab("glelazem")]);
    const call = parseText(ab("glonumul glelazem yalon.")).utterances[0]!.left.vocativeAdjs?.[0];
    assert.deepEqual(call?.glAdjs.map((a) => a.word.raw), [ab("glonumul"), ab("glelazem")]);
  });

  it("takes a check-back as a turn with no body", () => {
    const tag = parseText(ab("zalazun veruvol. yel yaol.")).utterances.at(-1)!;
    assert.deepEqual(tag.left.polars.map((p) => p.raw), [ab("yaol")]);
    assert.equal(tag.bodies.length, 0);
  });

  it("rejects a linker, a discourse hook or a polar word with no sentence right before it, in a quote's words too", () => {
    const rejectionOf = (text: string, options: Parameters<typeof parse>[2] = {}): string | undefined => {
      try {
        parse(text, tables, options);
        return undefined;
      } catch (error) {
        if (!(error instanceof SentenceParseError)) throw error;
        return (error as { rejection?: string }).rejection;
      }
    };
    // A quote's words are a text of their own (`ParseOptions.cite`), so their first sentence has none before it.
    for (const text of [ab("yaol."), ab("xezem zazozon vehohel."), ab("om zazozon vehohel.")]) {
      assert.equal(rejectionOf(text), "linkerNoSentence", text);
      assert.equal(rejectionOf(text, { cite: true }), "linkerNoSentence", text);
      // A line said into a conversation, after a sentence the text does not hold (`ParseOptions.afterSentence`).
      assert.equal(rejectionOf(text, { afterSentence: true }), undefined, text);
    }
    // A phrase (no end mark) is no sentence, so it is not checked, in a quote or out of one.
    for (const text of [ab("yaol"), ab("xezem zazozon vehohel")]) assert.equal(rejectionOf(text, { cite: true }), undefined, text);
    // `afterSentence` stands for one sentence before the text, not for one after a goodbye in it.
    assert.equal(rejectionOf(ab("azozon. azozon. yaol."), { afterSentence: true }), "linkerNoSentence");
  });

  it("checks a word again where its place changes what it may be, and rejects a wrong word every time", () => {
    // A `bl-` hooked join is a hook's landmark, and has no slot after a verb, whichever place the parser meets first.
    for (let pass = 0; pass < 2; pass++) {
      assert.doesNotThrow(() => parseText(ab("zodozel vezuvel al blaexar bledohel.")));
      assert.throws(() => parseText(ab("zodozel vezuvel blaexar bledohel.")), /hookedJoinSlot|hooked join/);
    }
  });

  it("still takes a clearing linker alone", () => {
    assert.equal(parseText(ab("zalazun veruvol. xevewom.")).utterances.at(-1)!.bodies.at(-1)!.linker?.raw, ab("xevewom"));
  });
});
