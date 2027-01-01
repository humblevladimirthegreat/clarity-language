import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "./gloss-inverse.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { isAskingAct, type ClauseScope } from "./scope.js";
import { isGenitiveHookWord } from "./hook-jobs.js";
import { inventoryMovedBy } from "../forms/moved-inventory.js";
import { type FormInventory, formOfJob, movedFormInventory } from "../forms/inventory.js";
import type { LexWord } from "./types.js";
import { addReadingConstructions } from "./construction-trace.js";
import { classify } from "./classify.js";
import { parseWord } from "../forms/word.js";
import { wordParserFor } from "../forms/word-grammar.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { spellingMoves } from "../forms/spelling.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** Every root and closed form, plus the grammar docs' own words (numbers, sake words, holders). */
const index = bareGlossIndex(tables);

/** Scope records of a sentence written as morph gloss. */
function scopeOf(gloss: string): ClauseScope[] {
  const text = glossToAgeben(gloss, tables, index);
  return parse(text, tables).resolve?.scope ?? [];
}

/** `over>under` per order, with the first anchor. */
function orders(scope: ClauseScope): string[] {
  return scope.order.map((o) => `${o.over.family}>${o.under.family} ${o.anchors[0]}`);
}

describe("scope order (clause.md#which-covers-which)", () => {
  it("text order: the earlier of two whole-clause frames covers the later", () => {
    const [scope] = scopeOf("h-episode-event-ALLOW-said | [z-everything | g-dog] | v-walk | th-not");
    assert.deepEqual(scope!.frames.map((f) => f.family), ["say", "binder", "polarity"]);
    assert.deepEqual(orders(scope!), [
      "say>binder clause.md#which-covers-which",
      "say>polarity clause.md#which-covers-which",
      "binder>polarity clause.md#which-covers-which",
    ]);
  });

  it("a standalone join and a stance frame pair by text order, both ways (verb-and-stance-joins.md#stance-join-reach)", () => {
    const [before] = scopeOf(ab("th-MAY | z-Azozon | v-walk | th-not", "Azozon"));
    assert.deepEqual(orders(before!), ["stance>polarity clause.md#which-covers-which"]);
    const [after] = scopeOf(ab("th-not | z-Azozon | v-walk | th-MAY", "Azozon"));
    assert.deepEqual(orders(after!), ["polarity>stance clause.md#which-covers-which"]);
  });

  it("a standalone /th/ join of another series is a stance frame (verb-and-stance-joins.md#standalone-stance-joins)", () => {
    const [and] = scopeOf(ab("z-Azozon | v-walk | th-and", "Azozon"));
    assert.deepEqual(and!.frames.map((f) => `${f.key} ${f.family} ${f.word.raw}`), [ab("joinSeries:and:standalone stance thal", "thal")]);
    const [but] = scopeOf(ab("z-Azozon | v-walk | th-everything-but", "Azozon"));
    assert.deepEqual(but!.frames.map((f) => f.key), ["joinSeries:everythingBut:standalone"]);
  });

  it(ab("an asked standalone -r join is a blank and makes no frame (verb-and-stance-joins.md#standalone-stance-joins)", "-r"), () => {
    const [scope] = scopeOf(ab("y-question | th-why | z-Azozon | v-walk", "Azozon"));
    assert.deepEqual(scope!.frames.map((f) => f.key), ["edge:force"]);
  });

  it("a question word with no body is a bare question; another act or a body keeps the act edge (questions.md#question)", () => {
    const [bare] = scopeOf("y-question");
    assert.deepEqual(bare!.frames.map((f) => f.key), ["reading:bareQuestion"]);
    const [working] = scopeOf("y-working-question");
    assert.deepEqual(working!.frames.map((f) => f.key), ["reading:bareQuestion"]);
    const [stacked] = scopeOf("y-question | y-prohibition");
    assert.deepEqual(stacked!.frames.map((f) => f.key), ["reading:bareQuestion", "edge:force"]);
    const [doubled] = scopeOf("y-question | y-question");
    assert.deepEqual(doubled!.frames.map((f) => `${f.key} ${f.member ?? ""}`), ["reading:bareQuestion repeat", "edge:force repeat"]);
    const [asked] = scopeOf(ab("y-question | z-Azozon | v-walk", "Azozon"));
    assert.deepEqual(asked!.frames.map((f) => f.key), ["edge:force"]);
    // Before a polar word the act word is a check-back's, whatever the act (polar-inventory.md#check-backs).
    const [checkBack] = scopeOf("y-question | y-yes");
    assert.deepEqual(checkBack!.frames.map((f) => f.key), ["edge:force"]);
  });

  it("a standalone /th/ join and MAY pair by text order, both ways (the stance text-order rows)", () => {
    const words = (scope: ClauseScope) => scope.order.map((o) => `${o.over.word.raw}>${o.under.word.raw} ${o.anchors[0]}`);
    const [before] = scopeOf(ab("th-MAY | z-Azozon | v-walk | th-and", "Azozon"));
    assert.deepEqual(words(before!), [ab("thomam>thal clause.md#which-covers-which", "thomam", "thal")]);
    const [after] = scopeOf(ab("th-and | z-Azozon | v-walk | th-MAY", "Azozon"));
    assert.deepEqual(words(after!), [ab("thal>thomam clause.md#which-covers-which", "thal", "thomam")]);
  });

  it("a join right after a stance word is that word's list, not a frame", () => {
    const [scope] = scopeOf(ab("z-Azozon | v-walk | [th-MAY | th-not]", "Azozon"));
    assert.deepEqual(scope!.frames.map((f) => f.family), ["stance"]);
  });

  it("a sake word and an attitude stay outside the question (for-a-sake.md#whose-stake, feelings.md#speaker-attitude)", () => {
    const [sake] = scopeOf(ab("y-question | z-Azozon | v-walk | th-physical-met-for-a-while", "Azozon"));
    assert.deepEqual(orders(sake!), ["sake>force for-a-sake.md#whose-stake"]);
    const [attitude] = scopeOf(ab("y-question | th-hope | z-Azozon | v-walk", "Azozon"));
    assert.deepEqual(orders(attitude!), ["attitude>force feelings.md#speaker-attitude"]);
  });

  it("a question or a statement covers a *should*, and a command leaves it a remark (ought-for-a-sake.md, for-a-sake.md#whose-stake)", () => {
    const ought = "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake";
    for (const act of ["question", "statement"]) assert.deepEqual(orders(scopeOf(ab(`y-${act} | z-Azozon | v-walk | th-physical-ought-invited`, "Azozon"))[0]!), [`force>sake ${ought}`], act);
    for (const act of ["command", "prohibition"]) assert.deepEqual(orders(scopeOf(`y-${act} | v-walk | th-physical-ought-unasked`)[0]!), ["sake>force for-a-sake.md#whose-stake"], act);
    // Beside a remark it keeps text order, where a met sake commutes.
    assert.deepEqual(orders(scopeOf(ab("th-luck | z-Azozon | v-walk | th-physical-ought-invited", "Azozon"))[0]!), ["attitude>sake clause.md#which-covers-which"]);
    assert.deepEqual(orders(scopeOf(ab("th-luck | z-Azozon | v-walk | th-physical-met-for-a-while", "Azozon"))[0]!), []);
  });

  it("force covers a stance; MAY covers the hinge kept last", () => {
    const [scope] = scopeOf(ab("y-question | th-MAY | z-Azozon | v-walk | [th-if | bl-that-clause] . z-Alazun | v-tell", "Azozon", "Alazun"));
    assert.deepEqual(orders(scope!), [
      "force>stance want-and-decide.md#whose-intention",
      "force>hinge causation.md#if",
      "stance>hinge clause.md#which-covers-which",
    ]);
  });

  it("a channel and a binder follow text order: first the whole generalization, after it each case", () => {
    const [whole] = scopeOf("th-PATTERN.strong | [z-everything | g-cat] | v-sleep");
    assert.deepEqual(whole!.order.map((o) => `${o.over.family}>${o.under.family} ${o.anchors.join(" ")}`), ["stance>binder clause.md#which-covers-which usually-vs-must.md#general-claims"]);
    const [each] = scopeOf("[z-everything | g-cat] | v-sleep | th-LIVE.strong");
    assert.deepEqual(orders(each!), ["binder>stance clause.md#which-covers-which"]);
  });

  it(ab("a channel ending in -r (`thubor`) and a restrictor follow text order", "-r"), () => {
    const [whole] = scopeOf(ab("th-PATTERN.weak | z-Azozon | h-always | v-walk", "Azozon"));
    assert.deepEqual(orders(whole!), ["stance>occasion clause.md#which-covers-which"]);
  });

  it("FORMER covers a restrictor wherever it sits; RESIDUE follows text order", () => {
    const [former] = scopeOf(ab("z-Azozon | h-always | v-sing | h-FORMER", "Azozon"));
    assert.deepEqual(orders(former!), ["residue>occasion residue-and-former.md#former-climate"]);
    // Right before the restrictor FORMER ends its occasion run and keeps its frame (restrictors.md#only-when-never-hal).
    const [before] = scopeOf(ab("z-Azozon | h-FORMER | h-always | v-sing", "Azozon"));
    assert.deepEqual(orders(before!), ["residue>occasion residue-and-former.md#former-climate"]);
    const [residue] = scopeOf(ab("h-RESIDUE | z-Azozon | v-walk | h-always", "Azozon"));
    assert.deepEqual(orders(residue!), ["residue>occasion clause.md#which-covers-which"]);
  });

  it("a number word or a bare join-relation is no occasion and ends the run (restrictors.md#only-when-never-hal)", () => {
    const occasions = (gloss: string) => scopeOf(gloss)[0]!.frames.filter((f) => f.key === "lexReading:restrictor").map((f) => (f.occasions ?? []).map((w) => w.raw).join(" "));
    assert.deepEqual(["h-+-e-", "h---e-", "h-including", "h-rain | h---e-"].flatMap((before) => occasions(ab(`z-Azozon | v-walk | ${before} | h-always`, "Azozon"))), ["", "", "", ""]);
    assert.deepEqual(occasions(ab("z-Azozon | v-walk | h---e- | h-rain | h-only-when", "Azozon")), [ab("herulal")]);
  });

  it("a restrictor in a verb list's shared units takes the /h/ word the join shares as its occasion (restrictors.md#only-when-never-hal)", () => {
    const occasions = (scope: ClauseScope) => scope.frames.map((f) => `${f.key} ${f.word.raw}: ${(f.occasions ?? []).map((w) => w.raw).join(" ")}`);
    const [shared] = scopeOf(ab("z-Azozon | [v-walk | v-run | v-and | h-rain | h-only-when]", "Azozon"));
    assert.deepEqual(occasions(shared!), [`lexReading:restrictor ${onEnding("ha", ENDING.concrete)}: ${onEnding("herula", ENDING.concrete)}`]);
  });

  it("MAY right before a /th/ word cites the phasal rule", () => {
    const [scope] = scopeOf(ab("z-Alazun | th-MAY | th-not-yet | v-departure", "Alazun"));
    assert.deepEqual(scope!.order[0]!.anchors, ["clause.md#which-covers-which", "already-still-yet.md#stage-of-change"]);
  });

  it("a channel and MIRATIVE commute: no order recorded", () => {
    const [scope] = scopeOf(ab("th-CLUES | z-Azozon | v-walk | th-MIRATIVE", "Azozon"));
    assert.equal(scope!.frames.length, 2);
    assert.deepEqual(scope!.order, []);
    assert.deepEqual(scope!.unordered, []);
  });

  it("a holder covers its own stance by word shape and a standalone join by rule", () => {
    const [scope] = scopeOf(ab("z-Alazun | th-REPORTED-Azozon | v-departure | th-not", "Alazun", "Azozon"));
    assert.deepEqual(scope!.frames.map((f) => f.family), ["holder", "stance", "polarity"]);
    assert.deepEqual(
      scope!.order.map((o) => `${o.over.family}>${o.under.family} ${o.kind}`),
      ["holder>stance wordShape", "holder>polarity rule", "stance>polarity rule"],
    );
    assert.deepEqual(scope!.unordered, []);
  });

  it("a standalone join before the holder's stance is still the holder's (holder.md#what-the-holder-covers)", () => {
    const [scope] = scopeOf(ab("z-Azozon | v-walk | th-not | th-MEMORY-Azozon", "Azozon"));
    assert.deepEqual(orders(scope!), [
      "holder>polarity holder.md#what-the-holder-covers",
      "stance>polarity holder.md#what-the-holder-covers",
      "holder>stance holder.md#what-the-holder-covers",
    ]);
    assert.deepEqual(scope!.unordered, []);
  });

  it("each of two stacked act words is a frame; the first, the real act, covers the second (more-turn-words.md#stacked-acts)", () => {
    const [scope] = scopeOf("y-command | y-question | v-punch | d-box | z-listener");
    assert.deepEqual(scope!.frames.filter((f) => f.family === "force").map((f) => `${f.key} ${f.word.raw}`), [ab("edge:force yol", "yol"), ab("edge:force yel", "yel")]);
    const acts = scope!.order.filter((o) => o.under.family === "force");
    assert.deepEqual(acts.map((o) => `${o.over.word.raw}>${o.under.word.raw} ${o.anchors.join(" ")}`), [ab("yol>yel clause.md#which-covers-which more-turn-words.md#stacked-acts", "yol", "yel")]);
  });

  it("a doubled act word is two frames that commute (more-turn-words.md#doubled-act)", () => {
    const [scope] = scopeOf(ab("y-question | y-question | z-Azozon | v-walk | th-hope", "Azozon"));
    assert.deepEqual(scope!.frames.map((f) => `${f.family} ${f.member ?? ""}`), ["force repeat", "force repeat", "attitude openAttitude"]);
    assert.deepEqual(orders(scope!), ["attitude>force feelings.md#speaker-attitude", "attitude>force feelings.md#speaker-attitude"]);
    assert.deepEqual(scope!.unordered, []);
  });

  it("a phrase that brings in a new member orders by text against a binder (joins.md#everything-ua)", () => {
    const [each] = scopeOf("[[z-everything | g-dog] | z-tag.A] | [d-cat | d-tag.O] | v-see");
    assert.deepEqual(each!.frames.map((f) => f.key), ["joinSeries:everythingBut", "slot:newMember"]);
    assert.deepEqual(orders(each!), ["binder>binder clause.md#which-covers-which"]);
    assert.equal(each!.order[0]!.over.key, "joinSeries:everythingBut");
    const [one] = scopeOf("[d-cat | d-tag.O] | [[z-everything | g-dog] | z-tag.A] | v-see");
    assert.equal(one!.order[0]!.over.key, "slot:newMember");
  });

  it(ab("the kind itself (`zuan` + kind) binds nothing, as `zual` + kind does (universals-domains.md#kind-reference)"), () => {
    const frames = (text: string) => (parse(text, tables).resolve?.scope ?? []).flatMap((scope) => scope.frames.map((f) => f.key));
    assert.deepEqual(frames(ab("zuan gedozel gedozem.")), []);
    assert.deepEqual(frames(ab("zuan gogozel zwan gedozem.")), []);
    assert.deepEqual(frames(ab("zual gogozel vezuvel.")), ["joinSeries:everythingBut"]);
  });

  it(ab("a join word on -l or -m a hinge or a relation hosts binds as its list does in a role (joins.md#everything-ua)", "-l", "-m"), () => {
    const frames = (text: string) => (parse(text, tables).resolve?.scope ?? []).flatMap((scope) => scope.frames.map((f) => `${f.key} ${f.word.raw}`));
    assert.deepEqual(frames(ab("zazozon vowurol thahum blual.")), [ab("overlay:clause_hinge:stance thahum", "thahum"), ab("joinSeries:everythingBut blual", "blual")]);
    assert.deepEqual(frames(ab("zazozon herom blual gazurom vowurol.")), [ab("joinSeries:everythingBut blual", "blual")]);
    assert.deepEqual(frames(ab("zohahal gaen blual.")), [ab("slot:newMember zohahal", "zohahal"), ab("joinSeries:everythingBut blual", "blual")]);
    assert.deepEqual(frames(ab("zohahal gaen bluam.")), [ab("slot:newMember zohahal", "zohahal"), ab("joinSeries:everythingBut bluam", "bluam")]);
    assert.deepEqual(frames(ab("zazozon herom bluam vowurol.")), [ab("joinSeries:everythingBut bluam", "bluam")]);
    // *No K* binds hosted as in a role; `blul` with no kind is a denial, and no binder.
    assert.deepEqual(frames(ab("zohahal gaen blul gazurom.")), [ab("slot:newMember zohahal", "zohahal"), ab("joinSeries:not:kind blul", "blul")]);
    assert.deepEqual(frames(ab("zohahal gaen blul.")), [ab("slot:newMember zohahal", "zohahal")]);
    // So does the join that closes a hosted item list, in a binder series and on any ending, as in a role.
    assert.deepEqual(frames(ab("zohahal gaen blazozon blual.")), [ab("slot:newMember zohahal", "zohahal"), ab("joinSeries:everythingBut blual", "blual")]);
    assert.deepEqual(frames(ab("zazozon herom blohahal blual vowurol.")), [ab("joinSeries:everythingBut blual", "blual")]);
    assert.deepEqual(frames(ab("zazozon gewem blezahol buom.")), [ab("joinSeries:rankLess buom", "buom")]);
    assert.deepEqual(frames(ab("zazozon hewem blalazun blahelan bal vowurol.")), []);
    // An `a`-series join binds nothing, here as in a role.
    assert.deepEqual(frames(ab("zazozon vowurol hewem blal.")), []);
  });

  it("a count after a hosted join is the list's shared word, and no offset that asks a warrant (dated-channel.md#counting-from-now)", () => {
    assert.doesNotThrow(() => parse(ab("zazozon herom blual gragel vowurol."), tables));
    assert.throws(() => parse(ab("zazozon herom blugorum gragel vowurol."), tables), { rejection: "hingeOffsetWarrant" });
  });

  it("a named head brings in no new member; a plain `/b/` receiver and a hook's landmark do", () => {
    assert.deepEqual(scopeOf(ab("z-Azozon | v-walk", "Azozon")), []);
    assert.deepEqual(scopeOf(ab("[z-Azozon | z-dog | z-and] | v-walk", "Azozon")), []);
    const [receiver] = scopeOf(ab("z-Azozon | v-tell | b-dog", "Azozon"));
    assert.deepEqual(receiver!.frames.map((f) => f.key), ["slot:newMember"]);
    const [landmark] = scopeOf(ab("z-Azozon | v-sleep | [in | bl-house] | th-MAY", "Azozon"));
    assert.deepEqual(landmark!.frames.map((f) => f.key), ["slot:newMember", "overlay:may:stance"]);
    assert.deepEqual(orders(landmark!), ["binder>stance clause.md#which-covers-which"]);
  });

  it("a fill-ask blank asks and brings in no new member; two blanks make no pair (questions.md#fill-ask)", () => {
    const [both] = scopeOf("y-question | z-wh | d-wh | v-see");
    assert.deepEqual(both!.frames.map((f) => f.key), ["edge:force"]);
    assert.deepEqual(both!.unordered, []);
    const [landmark] = scopeOf("y-question | [in | bl-wh] | z-dog | v-sleep");
    assert.deepEqual(landmark!.frames.map((f) => `${f.key} ${f.word.raw}`), [ab("edge:force yel", "yel"), ab("slot:newMember zodozel", "zodozel")]);
  });

  it("a measure phrase gives an amount and brings in no new member; a counted noun does (measures-and-percent.md#units)", () => {
    // Only the subject *the cost* brings in a member; the unit with its amount does not.
    const [measure] = scopeOf("z-cost | [b-percentage-point | g-two] | v-rise");
    assert.deepEqual(measure!.frames.map((f) => `${f.key} ${f.word.pos}`), [`slot:newMember ${ROLE.subject}`]);
    const [counted] = scopeOf(ab("z-Azozon | v-tell | [b-dog | g-two]", "Azozon"));
    assert.deepEqual(counted!.frames.map((f) => f.key), ["slot:newMember"]);
  });

  it("the words inside a title are a name's wording and bring in no new member (proper-names.md#titled-phrases)", () => {
    assert.deepEqual(scopeOf("NAME[d-tea | instead | d-coffee]"), []);
  });

  it("each phrase that brings in a new member has one frame on its first word (joins.md#everything-ua)", () => {
    const glosses = [
      "z-something | v-walk",
      "[z-person | z-something] | v-walk",
      ab("[z-Azozon | z-Alazun | z-something] | v-walk", "Azozon", "Alazun"),
      "[z-dog | z-cat | z-and] | v-walk",
      "z-grace | v-walk",
      "z-peanut-x-butter | v-walk",
      "[z-cat-x | g-three] | v-walk",
      ab("z-Azozon | [v-see | v-eat | v-and | d-bird]", "Azozon"),
    ];
    for (const gloss of glosses) {
      const [scope] = scopeOf(gloss);
      assert.deepEqual(scope?.frames.map((f) => f.key), ["slot:newMember"], gloss);
    }
  });

  it(ab("a join in `-r` brings in a new member whatever its one vowel (joins.md#unspecified-member-r-phrase)", "-r"), () => {
    const members = (text: string) =>
      (parse(text, tables).resolve?.scope ?? []).flatMap((scope) => scope.frames.filter((f) => f.key === "slot:newMember").map((f) => f.word.raw));
    for (const join of [ab("dar"), ab("der"), ab("dor"), ab("dur")]) assert.deepEqual(members(ab(`zazozon ${join} vayebel.`)), [join], join);
    assert.deepEqual(members(ab("zazozon dedudal dogudal der vayebel.")), [ab("dedudal")]);
    assert.deepEqual(members(ab("zodozel zur vowurol.")), [ab("zodozel")]);
  });

  it("a numeric-prefixed noun is a content word and brings in a new member (numeric-derivation.md#numeric-derivation)", () => {
    for (const gloss of [ab("z-Azozon | d-three-x-speech | v-see", "Azozon"), ab("z-Azozon | d-quasi-x-speech | v-see", "Azozon")]) {
      const [scope] = scopeOf(gloss);
      assert.deepEqual(scope?.frames.map((f) => `${f.key} ${f.word.pos}`), [`slot:newMember ${ROLE.object}`], gloss);
    }
  });

  it("a call commutes with every frame in its clause (speech-moves.md#vocative)", () => {
    const [scope] = scopeOf(ab("y-Azozon | y-question | z-Azozon | v-walk | th-MAY", "Azozon"));
    assert.deepEqual(scope!.frames.map((f) => f.family), ["call", "force", "stance"]);
    assert.deepEqual(orders(scope!), ["force>stance want-and-decide.md#whose-intention"]);
  });

  it("two say words commute: each is a say on the one act (permission-consent.md#say-reach)", () => {
    const [scope] = scopeOf(ab("z-Azozon | v-walk | h-role-event-ALLOW-said | h-episode-event-FORBID-said", "Azozon"));
    assert.deepEqual(scope!.frames.map((f) => f.family), ["say", "say"]);
    assert.deepEqual(orders(scope!), []);
  });

  it(ab("a greeting has a greeting frame; a one-name answer after `yal` has none (word-endings.md#greeting)"), () => {
    // A greeting is a sentence its period ends; the gloss writes none for the last sentence.
    // A spelled line of two or more sentences already ends with its period (speech-moves.md#turn-y).
    const sentences = (gloss: string) => parse(glossToAgeben(gloss, tables, index).replace(/[^.]$/, "$&."), tables).resolve?.scope ?? [];
    const [greeting] = sentences(ab("Azozon", "Azozon"));
    assert.deepEqual(greeting!.frames.map((f) => f.key), ["reading:greeting"]);
    assert.deepEqual(sentences(ab("y-question | z-wh | v-walk . y-statement | Azozon", "Azozon")).map((s) => s.frames.map((f) => f.key)), [["edge:force"], ["edge:force"]]);
  });

  it("a citation with no period after it is a label, not a greeting (word-endings.md#greeting)", () => {
    const frames = (text: string) => (parse(text, tables).resolve?.scope ?? []).flatMap((s) => s.frames.map((f) => f.key));
    assert.deepEqual(frames(ab("azozon.")), ["reading:greeting"]);
    assert.deepEqual(frames(ab("azozon")), []);
    assert.deepEqual(frames(ab("alon golowon")), []);
    // A text of two sentences ends its last with a period, so a name after a sentence greets (speech-moves.md#turn-y).
    assert.throws(() => parse(ab("zazozon vowurol. azozon"), tables), /needs its period/);
    assert.deepEqual(frames(ab("zazozon vowurol. azozon.")), ["reading:greeting"]);
    // In a cite's words the cite's close ends the last sentence, so a quoted citation greets (`d[azozon]`).
    assert.deepEqual((parse(ab("azozon"), tables, { cite: true }).resolve?.scope ?? []).flatMap((s) => s.frames.map((f) => f.key)), ["reading:greeting"]);
    const out = new Set<string>();
    addReadingConstructions(parse(ab("azozon"), tables), tables, out);
    assert.equal(out.has("reading.greeting"), false);
    addReadingConstructions(parse(ab("azozon"), tables, { cite: true }), tables, out, true);
    assert.equal(out.has("reading.greeting"), true);
  });

  it("a bid on one's own name greets; under `/y/` it calls (conversation-length.md#conversation-length)", () => {
    // A bid greets in a turn its period ends; the gloss writes none for the last sentence.
    const [bid] = parse(`${glossToAgeben(ab("Alazun-ask", "Alazun"), tables, index)}.`, tables).resolve?.scope ?? [];
    assert.deepEqual(bid!.frames.map((f) => f.key), ["reading:greeting"]);
    // With no period after it, it is a label, as a citation is (word-endings.md#greeting); in a cite's words the close ends it.
    assert.deepEqual(scopeOf(ab("Alazun-ask", "Alazun")), []);
    assert.deepEqual((parse(glossToAgeben(ab("Alazun-ask", "Alazun"), tables, index), tables, { cite: true }).resolve?.scope ?? []).flatMap((s) => s.frames.map((f) => f.key)), ["reading:greeting"]);
    const [call] = scopeOf(ab("y-Alazun-minutes", "Alazun"));
    assert.deepEqual(call!.frames.map((f) => f.key), ["edge:vocative"]);
  });

  it("the construction trace tags a greeting, not a one-name answer after an act word (questions.md#fill-ask)", () => {
    const tagged = (gloss: string): boolean => {
      const out = new Set<string>();
      addReadingConstructions(parse(`${glossToAgeben(gloss, tables, index)}.`, tables), tables, out);
      return out.has("reading.greeting");
    };
    assert.equal(tagged(ab("Azozon", "Azozon")), true);
    assert.equal(tagged(ab("y-statement | Azozon", "Azozon")), false);
  });

  it("an island with two whole-clause frames of its own orders them in its own record (scope-islands.md#scope-islands)", () => {
    // The outer clause has no record of them.
    const scopes = scopeOf(ab("z-Azozon | SCOPE[h-possibility | h-already | [d-dog | g-red]] | v-see", "Azozon"));
    assert.deepEqual(scopes.map((s) => s.frames.map((f) => f.family)), [["phase", "binder"]]);
    assert.deepEqual(orders(scopes[0]!), ["phase>binder clause.md#which-covers-which"]);
  });

  it("a turn with no body has its own record, by utterance", () => {
    const [scope] = scopeOf(ab("y-Azozon | y-question", "Azozon"));
    assert.equal(scope!.bodiless, true);
    assert.equal(scope!.utteranceIndex, 0);
    assert.deepEqual(scope!.frames.map((f) => f.family), ["call", "force"]);
    assert.deepEqual(scope!.order, []);
  });

  it("a call frames only the bodies its own speaker says (sentence-linkers.md#past-a-period)", () => {
    const text = `${glossToAgeben(ab("y-Azozon | z-listener | v-walk", "Azozon"), tables, index)}. ${glossToAgeben(ab("z-Alazun | v-run", "Alazun"), tables, index)}.`;
    const calls = (speakers?: readonly string[]): number[] =>
      (parse(text, tables, speakers ? { speakers } : {}).resolve?.scope ?? []).map((s) => s.frames.filter((f) => f.family === "call").length);
    assert.deepEqual(calls(), [1, 1]);
    assert.deepEqual(calls(["A", "A"]), [1, 1]);
    assert.deepEqual(calls(["A", "B"]), [1]);
  });
});

describe("act and hook words are named by job in the given inventory (forms-from-rows.md#by-id)", () => {
  const inventory = tables.inventory;
  /** The word `raw` as `of` reads it. */
  const word = (raw: string, of: FormInventory = inventory): LexWord => classify(parseWord(raw, wordParserFor(of)), { ...tables, inventory: of });
  const question = formOfJob(inventory, "closed.turn", "question");
  const statement = formOfJob(inventory, "closed.turn", "statement");
  const reword = formOfJob(inventory, "closed.discourseHook", "rewordOpen");
  const add = formOfJob(inventory, "closed.discourseHook", "add");

  it("the question and *I wonder* words ask, whatever they are spelled", () => {
    assert.equal(isAskingAct(word(question)), true);
    assert.equal(isAskingAct(word(formOfJob(inventory, "closed.polar", "wonder"))), true);
    assert.equal(isAskingAct(word(statement)), false);
    assert.equal(isAskingAct(undefined), false);
    const traded = movedFormInventory(inventory, "closed.turn", spellingMoves([[question, statement], [statement, question]]), "traded");
    assert.equal(isAskingAct(word(statement, traded)), true);
    assert.equal(isAskingAct(word(question, traded)), false);
  });

  it("the genitive hook is the discourse hook of the job `rewordOpen`", () => {
    assert.equal(isGenitiveHookWord(word(reword)), true);
    assert.equal(isGenitiveHookWord(word(add)), false);
    const traded = inventoryMovedBy(inventory, new Map([["closed.discourseHook", spellingMoves([[reword, add], [add, reword]])]]), "traded");
    assert.equal(isGenitiveHookWord(word(add, traded)), true);
    assert.equal(isGenitiveHookWord(word(reword, traded)), false);
  });
});
