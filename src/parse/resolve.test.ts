import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { visitResult } from "./ast-walk.js";
import type { AnaphorBind, LexWord } from "./types.js";
import { ROLE } from "../grammar/jobs.generated.js";

const tables = loadDefaultTables();

function parseText(text: string) {
  return parse(text, tables);
}

function resolveOf(text: string) {
  return parseText(text).resolve!;
}

/** Each anaphor as `kind pronoun→antecedent`. */
function bindsOf(text: string): string[] {
  return resolveOf(text).anaphors.map((a) => `${a.kind} ${a.pronoun.raw}→${a.antecedent?.raw}`);
}

/** Each ask's kind, gaps and inner blanks, by their spelling. */
function asksOf(text: string) {
  return resolveOf(text).asks.map((a) => ({ kind: a.kind, gaps: a.gaps.map((g) => g.raw), ...(a.inner && { inner: a.inner.map((g) => g.raw) }) }));
}

describe("resolve — content anaphors (pronouns.md#resume-r)", () => {
  it("binds zululor to ululo by whole stem", () => {
    assert.deepEqual(bindsOf("zululon vuwalal. zululor vayul."), ["content zululor→zululon"]);
  });

  it("pins a resume to one sense with -rl / -rm (resume-sense.md#resume-sense)", () => {
    const { anaphors } = resolveOf("zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel. zazozon dodozer vayebel.");
    assert.deepEqual(
      anaphors.map((bind) => bind.antecedent?.raw),
      ["dodozel", "dodozem", "dodozerm"],
    );
  });

  it("rejects a pin that finds no word of its sense after a name of its stem (resume-sense.md#resume-sense)", () => {
    // A name has no sense to pin: the pin is no sentence after the name alone, a resume of the name included; with a
    // word of its sense it binds that word, and with no name it is the one you both know.
    const marks = (text: string) => resolveOf(text).anaphors.map((bind) => [bind.pronoun.raw, bind.antecedent?.raw, bind.pinnedName]);
    assert.throws(() => resolveOf("zodozen vowurol. zodozerl vayebel."), /a name has no sense to pin/);
    assert.throws(() => resolveOf("zazozon vowurol. zazozor vehohel. zazozorm vayebel."), /a name has no sense to pin/);
    assert.deepEqual(marks("zazozon dodozel vayebel. zodozen vowurol. zodozerl vehohel."), [["zodozerl", "dodozel", undefined]]);
    assert.deepEqual(marks("zodozerm vayebel."), [["zodozerm", undefined, undefined]]);
  });

  it("binds a word of the resume's own kind first (resume-sense.md#english-words-for-the-same-one-again)", () => {
    const adverb = resolveOf("zazozon welazem gelazem. zalazun welazer gugowul.").anaphors.find((a) => a.pronoun.raw === "welazer");
    assert.equal(adverb?.antecedent?.raw, "welazem");
    const noun = resolveOf("zodozel vowurol. zazozon dodozel vayebel. zodozer veruvol.").anaphors.find((a) => a.pronoun.raw === "zodozer");
    assert.equal(noun?.antecedent?.raw, "dodozel");
  });

  it("recasts a word of another kind only when none of its own kind has the stem (resume-sense.md#resuming-in-a-different-role)", () => {
    const { anaphors } = resolveOf("zazozon vehohel. zalazun vazozor.");
    assert.equal(anaphors.find((a) => a.pronoun.raw === "vazozor")?.antecedent?.raw, "zazozon");
  });

  it("reads a pinned resume as the one both know when that sense never came up", () => {
    const { anaphors } = resolveOf("zodozel vuwalal. zodozerm vayul.");
    assert.equal(anaphors[0]?.antecedent, undefined);
  });

  it("never binds a short cut of the root", () => {
    // With no word of its own stem earlier, `zulur` is the one you both know, never Ululon.
    const { anaphors } = resolveOf("zululon vuwalal. zulur vayul.");
    assert.equal(anaphors.find((a) => a.pronoun.raw === "zulur")?.antecedent, undefined);
  });

  it("matches a compound only on its whole stem (bed is not bedroom)", () => {
    const part = resolveOf("zebahehal vowurol. zebaher vehohel.");
    assert.equal(part.anaphors[0]!.antecedent, undefined);
    const whole = resolveOf("zebahehal vowurol. zebahehar vehohel.");
    assert.equal(whole.anaphors[0]!.antecedent?.raw, "zebahehal");
  });

  it("matches a hook compound only on its whole stem (walk is not enter)", () => {
    assert.equal(resolveOf("zazozon vowurolal. zalazun vowuror.").anaphors[0]!.antecedent, undefined);
    assert.equal(resolveOf("zazozon vowurolal. zalazun vowurolar.").anaphors[0]!.antecedent?.raw, "vowurolal");
  });

  it("leaves an opening resume unresolved", () => {
    assert.deepEqual(bindsOf("zodogonor vuwalal."), ["content zodogonor→undefined"]);
  });

  it("binds an ability resume on its whole stem and keeps the ability (can-and-cant.md#ability)", () => {
    assert.deepEqual(bindsOf("zazozon vowuroxal. zugobon vowuroxar."), ["content vowuroxar→vowuroxal"]);
  });

  it("does not bind statement zar as a content anaphor", () => {
    const { anaphors, asks } = resolveOf("zar vuwalal.");
    assert.equal(anaphors.length, 0);
    assert.equal(asks[0]!.kind, "none");
  });
});

describe("resolve — role pointers (pronouns.md#role-pointers)", () => {
  function pointers(text: string): string[] {
    return resolveOf(text)
      .anaphors.filter((a) => a.kind === "pointer")
      .map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}`);
  }

  it("e: the latest predicate with that role filled", () => {
    assert.deepEqual(pointers("zazozon vowurol. zwuzer vehohel."), ["zwuzer→zazozon"]);
    assert.deepEqual(pointers("zazozon dalazun vayebel. zwuder veruvol."), ["zwuder→dalazun"]);
  });

  it("e on a core role skips predicates without that slot", () => {
    assert.deepEqual(pointers("zazozon dalazun vayebel. zazozon vowurol. zwuder veruvol."), ["zwuder→dalazun"]);
    assert.deepEqual(pointers("zazozon vezuyol darl. verulal. zwuzer vowurol."), ["zwuzer→zazozon"]);
  });

  it("a: the nearest earlier predicate with someone else in that role", () => {
    assert.deepEqual(pointers("zazozon vowurol. zalazun veruvol. zalazun vehohel. zwuzar vezuvel."), ["zwuzar→zazozon"]);
  });

  it("a compares referents, so a resumed name is the same person", () => {
    assert.throws(() => parseText("zazozon vowurol. zazozor vehohel. zwuzar vezuvel."), /needs an earlier predicate/);
  });

  it("o: this clause's predicate", () => {
    assert.deepEqual(pointers("zazozon vayebel dwuzor."), ["dwuzor→zazozon"]);
    // A question's own blank is there to point at: *themself* is whoever the answer is.
    assert.deepEqual(pointers("yel zar dwuzor vayebel."), ["dwuzor→zar"]);
    assert.throws(() => parseText("yel zar vowurol. zwuzer vezuvel."), /needs an earlier predicate/);
  });

  it("the extra party is a verb's unhosted /b/ or a /ɡ/ predicate's hosted /b/", () => {
    assert.deepEqual(pointers("zazozon balazun vezuyol darl. zwuber veruvol."), ["zwuber→balazun"]);
    assert.deepEqual(pointers("zazozon gawem blalazun. zwuber veruvol."), ["zwuber→blalazun"]);
  });

  it("a joined slot is one group", () => {
    assert.deepEqual(pointers("zazozon zalazun zal vowurol. zwuzerx vehohel."), ["zwuzerx→zal"]);
    assert.deepEqual(pointers("zazozon zalazun zol gamahum. zwuzerx veruvol."), ["zwuzerx→zol"]);
  });

  it("span interiors add no anchors", () => {
    assert.deepEqual(pointers("zazozon vowurol. d[zalazun veruvol] vayebel. zwuzer vehohel."), ["zwuzer→zazozon"]);
  });

  it("is no holder and no facing anchor: a seam resumes the person (viewpoint.md#a-side-of-a-facing-person)", () => {
    assert.throws(() => parseText("zazozon vowurol. zalazun theyemaxar vudurul."));
    assert.throws(() => parseText("zazozon vowurol. zalazun vehohel howuhethwuzer."));
    const lateral = resolveOf("zazozon vowurol. zalazun vehohel hewuhothazozor.").anaphors.find((a) => a.pronoun.raw === "hewuhothazozor");
    assert.equal(lateral?.antecedent?.raw, "zazozon");
  });

  it("-l: a new one of the participant's kind, never the same referent", () => {
    assert.deepEqual(pointers("zazozon dugedel vayebel. zalazun dwudel vayebel."), ["dwudel→dugedel"]);
    const { anaphors } = resolveOf("zazozon dugedel vayebel. zalazun dwudel vayebel. zodozel dwuder vayebel.");
    assert.equal(anaphors.find((a) => a.pronoun.raw === "dwuder")?.antecedent?.raw, "dwudel");
  });

  it("-m: the participant's part, not the participant", () => {
    assert.deepEqual(pointers("zazozon dalazun vabuvul. zwuzem genemum."), ["zwuzem→zazozon"]);
  });

  it("u: the latest predicate that left that role unsaid", () => {
    assert.deepEqual(pointers("dugedel vayebel. zwuzur veruvol."), ["zwuzur→vayebel"]);
    assert.deepEqual(pointers("dugedel vayebel. zwuzum genemum."), ["zwuzum→vayebel"]);
    assert.throws(() => parseText("zazozon vowurol. zwuzur vehohel."), /earlier predicate/);
  });

  it("namesPart: a pointer with no word in its part, or a state pointer, names a part of what it binds", () => {
    const named = (text: string, raw: string): true | undefined => resolveOf(text).anaphors.find((a) => a.pronoun.raw === raw)?.namesPart;
    // An unsaid participant, the event's own manner, and the state of the participant a `g` pointer binds.
    assert.equal(named("dugedel vayebel. zwuzur veruvol.", "zwuzur"), true);
    assert.equal(named("zazozon vowurol. dwuher vayebel.", "dwuher"), true);
    assert.equal(named("zazozon vowurol. dwuger vayebel.", "dwuger"), true);
    // A filler is the one the pointer names, and `v` names the event itself.
    assert.equal(named("zazozon vowurol. zwuzer vehohel.", "zwuzer"), undefined);
    assert.equal(named("zazozon vowurol hadurom. dwuher vayebel.", "dwuher"), undefined);
    assert.equal(named("zazozon vowurol. dwuver vayebel.", "dwuver"), undefined);
  });

  it("rejects a share with o or -x, a new one with u or on a special pronoun", () => {
    assert.throws(() => parseText("zazozon dalazun vabuvul. zwuzom genemum."), /never takes the self vowel/);
    assert.throws(() => parseText("zazozon dalazun vabuvul. zwuzemx genemum."), /takes no -x/);
    assert.throws(() => parseText("dugedel vayebel. zwuzul veruvol."), /unsaid pointer/);
    assert.throws(() => parseText("zuwen vowurol. zwuzel vehohel."), /name a role in the talk, not a kind/);
  });

  it("rejects pointers with no referent, on the wrong slot, or o on its own slot", () => {
    assert.throws(() => parseText("zwuzer vowurol."), /needs an earlier predicate/);
    assert.throws(() => parseText("zazozon vowurol. vwuzer."), /fills \/z\//);
    assert.throws(() => parseText("zwuzor vowurol."), /not the one it fills/);
  });
});

describe("resolve — content-rule pointers (role-parts.md#content-of-the-event)", () => {
  function pointers(text: string): string[] {
    return resolveOf(text)
      .anaphors.filter((a) => a.kind === "pointer")
      .map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}`);
  }

  it("h: a named manner, else the event's own", () => {
    assert.deepEqual(pointers("zazozon vowurol hadurom. dwuher vayebel."), ["dwuher→hadurom"]);
    assert.deepEqual(pointers("zazozon vowurol. dwuher vayebel."), ["dwuher→vowurol"]);
  });

  it("h skips restrictors, time hinges, and say words", () => {
    assert.deepEqual(pointers("zazozon vowurol hual. dwuher vayebel."), ["dwuher→vowurol"]);
    assert.deepEqual(pointers("zazozon vowurol hwuvam. dwuher vayebel."), ["dwuher→vowurol"]);
  });

  it("g: the undergoer's state, else the doer's", () => {
    assert.deepEqual(pointers("zazozon dalazun vabuvul. dwuger vayebel."), ["dwuger→dalazun"]);
    assert.deepEqual(pointers("zazozon vowurol. dwuger vayebel."), ["dwuger→zazozon"]);
  });

  it("v: the latest event; w: that event's extent", () => {
    assert.deepEqual(pointers("zazozon vowurol. dwuver vayebel."), ["dwuver→vowurol"]);
    assert.deepEqual(pointers("zazozon vowurol. dwuwer vayebel."), ["dwuwer→vowurol"]);
    assert.deepEqual(pointers("zazozon vowurol. zalazun veruvol. dwuvar vayebel."), ["dwuvar→vowurol"]);
  });

  it("x: the next sentence after a consequence linker", () => {
    assert.deepEqual(pointers("zazozon vabuvul. xahom zalazun vozumul. dwuxer vayebel."), ["dwuxer→vozumul"]);
  });

  it("y: the latest turn", () => {
    assert.deepEqual(pointers("yal zazozon vowurol. yal dwuyer vayebel."), ["dwuyer→yal"]);
  });

  it("y: every sentence is a turn, a statement with no act word too, standing as its predicate", () => {
    assert.deepEqual(pointers("zazozon vowurol. zahelan dwuyer vayebel."), ["dwuyer→vowurol"]);
    assert.deepEqual(pointers("yal zazozon vowurol. zahelan dwuyer vayebel."), ["dwuyer→yal"]);
    assert.deepEqual(pointers("zazozon vowurol. zahelan dwuyur vayebel."), ["dwuyur→vowurol"]);
    assert.deepEqual(pointers("zazozon vowurol. zahelan dwuyor vayebel."), ["dwuyor→vayebel"]);
  });

  it("y: the turn before the latest needs two earlier turns", () => {
    assert.throws(() => parseText("yol zazozon vowurol. zahelan dwuyar vayebel."), /dwuyar: a role pointer needs an earlier predicate/);
  });

  it("th: a named stance, else the event's own reason", () => {
    assert.deepEqual(pointers("zazozon vowurol thahum blarl zalazun veruvol. dwuther vayebel."), ["dwuther→thahum"]);
    assert.deepEqual(pointers("zazozon vowurol. dwuther vayebel."), ["dwuther→vowurol"]);
  });
});

describe("resolve — span and number anaphors", () => {
  it("has no span resume: a span is an ordinary noun for a role pointer (spans.md)", () => {
    assert.throws(() => parseText("d[odoze] vuwalal. d[=] vayul."));
    assert.deepEqual(bindsOf("zalazun d[odoze] vezuyol. zazozon dwuder vayebel."), ["pointer dwuder→d[odoze]"]);
  });

  it("binds digitful z=+3 to the prior scalar (numbers.md)", () => {
    assert.deepEqual(bindsOf("z+3 vuwalal. z=+3 vayul."), ["number z=+3→z+3"]);
  });

  it("a number resume repeats the digits of the number it points back to, written or spoken (number-markers.md#number-endings)", () => {
    // The latest earlier number with the same marker and the same body, past a nearer number with other digits.
    assert.deepEqual(bindsOf("zazozon d_7 vayebel. zahelan d_8 vayebel. zalazun d=_7 vayebel."), ["number d=_7→d_7"]);
    assert.deepEqual(bindsOf("zazozon d+12 vayebel. zalazun drabador vayebel."), ["number drabador→d+12"]);
    assert.deepEqual(bindsOf("zazozon d+1e3 vayebel. zalazun drawageyabar vayebel."), ["number drawageyabar→d+1e3"]);
    assert.deepEqual(bindsOf("zazozon d_b12 vayebel. zalazun d=_b12 vayebel."), ["number d=_b12→d_b12"]);
    // Other digits, or the same digits under another marker, find nothing: `numberResumeUnbound` (invalid-forms.test.ts).
  });

  it("digitless z=+ is not a resume; under question it is a fill-ask (digitless-exponents.md#a-number-with-no-digits)", () => {
    const statement = resolveOf("z+3 vuwalal. z=+ vayul.");
    assert.equal(statement.anaphors.some((a) => a.kind === "number"), false);
    assert.deepEqual(asksOf("yel zogozelx g=+ vayul."), [{ kind: "fillAsk", gaps: ["g=+"] }]);
  });

  it("a range hook in -r under a question is a fill-ask blank (open-ranges.md#named-ranges)", () => {
    assert.deepEqual(asksOf("yel dorelx gragel oer grazal zazozon varal."), [{ kind: "fillAsk", gaps: ["oer"] }]);
    assert.deepEqual(resolveOf("yel zazozon aor zahelan varuyol.").asks[0]?.gaps.map((gap) => gap.raw), ["aor"]);
    assert.equal(resolveOf("yel zazozon oel zahelan varuyol.").asks[0]?.kind, "yesNo");
    assert.equal(resolveOf("zazozon oer zahelan vezuvel.").asks[0]?.kind, "none");
  });

  it("asks by the outer of two stacked act words (more-turn-words.md#stacked-acts)", () => {
    assert.equal(resolveOf("yel yal zar vabuvul dubogal.").asks[0]?.kind, "fillAsk");
    assert.equal(resolveOf("yal yel zar vegemal.").asks[0]?.kind, "rhetorical");
    assert.equal(resolveOf("yol yel vabuvul dubogal zawan.").asks[0]?.kind, "rhetorical");
    assert.equal(resolveOf("yul yol dubogal vabuvul.").asks[0]?.kind, "none");
  });
});

describe("resolve — tag pronouns (tag-pronouns.md#naming-with-a-tag)", () => {
  function tags(text: string): string[] {
    return resolveOf(text)
      .anaphors.filter((a) => a.kind === "tag")
      .map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}`);
  }

  it("names the phrase right before it, and recalls it in any role", () => {
    assert.deepEqual(tags("zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol."), [
      "zwal→zodozel",
      "dwol→dugedel",
      "dwar→zodozel",
      "zwar→zodozel",
    ]);
  });

  it("rides on the package, so a tagged phrase is one item and one filler", () => {
    const unit = parseText("zodozel gamahum zwal vowurol.").utterances[0]!.bodies[0]!.clause.units[0]!;
    const items = unit.kind === "np" ? unit.coord.parts[0]!.items : [];
    assert.deepEqual(items.map((item) => (item.kind === "package" ? item.package.tag?.raw : item.kind)), ["zwal"]);
  });

  it("introduces a new referent with no phrase before it", () => {
    assert.deepEqual(tags("zwal bwol vezuyol. zwor dugedel vozedal."), ["zwor→bwol"]);
  });

  it("tags each item of a list, and a tag listed first is new", () => {
    assert.deepEqual(tags("zodozel zwal zogozel zwol zam vowurol. zwor veruvol."), ["zwal→zodozel", "zwol→zogozel", "zwor→zogozel"]);
    assert.deepEqual(tags("zwal zodozel zam vowurol. zwar veruvol."), ["zwar→zwal"]);
  });

  it("names the item before it in a hosted list, where a `bl-` tag is a new item wherever it stands (locative-relations.md#locative-relations)", () => {
    // The tag after the list is the outer phrase's (`zodozel`), not an item's.
    assert.deepEqual(tags("zodozel gedam blurahal gelazem bwol blogozel bwel bal zwal vowurol. zwor gonumul. zwer gamahum."), [
      "bwol→blurahal",
      "bwel→blogozel",
      "zwal→zodozel",
      "zwor→blurahal",
      "zwer→blogozel",
    ]);
    assert.deepEqual(tags("zazozon hedam blurahal bwol blwel bal vowurol. zwor gelazem. zwer gamahum."), ["bwol→blurahal", "zwor→blurahal", "zwer→blwel"]);
    assert.deepEqual(tags("zohel gedam blwol blwel bal. zwor gelazem."), ["zwor→blwol"]);
    assert.deepEqual(tags("zazozon vowurol al blurahal bwol blogozel bwel bal. zwer gelazem."), ["bwol→blurahal", "bwel→blogozel", "zwer→blogozel"]);
  });

  it("names a lone landmark or a hosted list's group, which a later recall stands for in any role", () => {
    const cases: [string, string[]][] = [
      ["zohel gorel blohahal bwol vowurol. zwor gelazem.", ["bwol→blohahal", "zwor→blohahal"]],
      ["zazozon vowurol thahum blodozel gelazem bwol. zahelan dwor vayebel.", ["bwol→blodozel", "dwor→blodozel"]],
      ["zazozon vowurol hewem blodozel gorel blogozel bwol. zwor gelazem.", ["bwol→blodozel", "zwor→blodozel"]],
      ["zohel gedam blodozel bwel blogozel bal bwol vowurol. zwor gelazem. zwer gelazem.", ["bwel→blodozel", "bwol→bal", "zwor→bal", "zwer→blodozel"]],
      ["zohel gorel blual gogozel bwol vowurol.", ["bwol→blual"]],
      ["zazozon vowurol hewem blodozel gelazem gamahum gal bwol. zwor gelazem.", ["bwol→blodozel", "zwor→blodozel"]],
      // A recall right after a landmark is the clause's own word.
      ["zahelan zwal vowurol. zohel gorel blohahal bwar vowurol.", ["zwal→zahelan", "bwar→zahelan"]],
      ["zahelan vowurol beyel bwon. zohel gorel blohahal bwon vowurol.", ["bwon→beyel", "bwon→beyel"]],
    ];
    for (const [text, expected] of cases) assert.deepEqual(tags(text), expected, text);
  });

  it("binds each member after a `zual` / `zuam` / `zul` fence, to the end of the sentence and through its stand-ins (universals-domains.md#bound-tags)", () => {
    const bound = resolveOf("zual gogozel zwal vezuvel thohem blarl zwar guzemel.").anaphors.filter((a) => a.kind === "tag");
    assert.deepEqual(bound.map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}${a.each ? " each" : ""}`), ["zwal→zual each", "zwar→zual"]);
    assert.deepEqual(tags("zul gogozel zwal vezuvel thohem blarl zwar guzemel."), ["zwal→zul", "zwar→zul"]);
    // A sentence-final stand-in points to the next sentence, which is still inside the reach.
    assert.deepEqual(tags("zual gogozel zwal vezuvel thohem blarl. zwar guzemel."), ["zwal→zual", "zwar→zual"]);
    assert.deepEqual(tags("zual gogozel zwal vezuvel thohem blarl. zwar guzemel darl. zwar vowurol."), ["zwal→zual", "zwar→zual", "zwar→zual"]);
    // A stand-in earlier in the written sentence takes the rest of that sentence as its content, so the reach covers it and stops there.
    assert.deepEqual(tags("zazozon vowurol. zual gogozel zwal thohem blarl vezuvel zwar guzemel."), ["zwal→zual", "zwar→zual"]);
    assert.throws(() => parseText("zual gogozel zwal thohem blarl vezuvel. zwar guzemel."), /expires at the end of that sentence/);
    // A stand-in that ends the dependent carries the reach one sentence further; one that points back (-rth) carries nothing.
    assert.deepEqual(tags("zual gogozel zwal vezuvel thohem blarl zwar vanam darl. zwar guzemel."), ["zwal→zual", "zwar→zual", "zwar→zual"]);
    assert.throws(() => parseText("zual gogozel zwal vanam darth. zwar guzemel."), /expires at the end of that sentence/);
    // After an ordinary list, a tag still names the group and lasts.
    assert.deepEqual(resolveOf("zodozel zogozel zam zwal vowurol. zwar veruvol.").anaphors.filter((a) => a.kind === "tag").map((a) => a.each), [undefined, undefined]);
  });

  it("restores the earlier holder when a bound reach ends, and expires tags assigned inside it", () => {
    assert.deepEqual(tags("zodozel zwal vowurol. zual gogozel zwal vezuvel. zwar guzemel."), ["zwal→zodozel", "zwal→zual", "zwar→zodozel"]);
    assert.deepEqual(tags("zazozon dodozel dwol vayebel. zual gogozel zwal dogozel dwol vayebel. dwor vezuvel."), ["dwol→dodozel", "zwal→zual", "dwol→dogozel", "dwor→dodozel"]);
    // With no earlier holder the tag is free again: a bare `zwan` has nothing to recall.
    assert.throws(() => parseText("zual gogozel zwal vezuvel. zwan vowurol."), /expires at the end of that sentence/);
  });

  it("a bare -n only recalls, as -r does; a -n assigns only after a phrase (tag-pronouns.md#naming-with-a-tag)", () => {
    assert.deepEqual(tags("zeyel zwan vowurol. zwanx vehohel. zwan dodozel vayebel. zwar veruvol."), ["zwan→zeyel", "zwanx→zeyel", "zwan→zeyel", "zwar→zeyel"]);
    assert.deepEqual(tags("zeyel zwan deyel dwon vezuyol. zwaon vowurol. zwanx veruvol."), ["zwan→zeyel", "dwon→deyel", "zwaon→zeyel", "zwanx→zeyel"]);
    // Over a -l holder too, as `zwar` (D-70 retired).
    assert.deepEqual(tags("zodozel zwal vowurol. zwan vayebel."), ["zwal→zodozel", "zwan→zodozel"]);
    for (const text of ["zwan vowurol.", "zwanx vowurol.", "zwaon vowurol.", "zeyel zwan vowurol. zwaon veruvol."]) {
      assert.throws(() => parseText(text), /needs that tag assigned/, text);
    }
  });

  it("a bare `zwalx` brings in some new ones as A (tag-pronouns.md#naming-with-a-tag)", () => {
    assert.deepEqual(tags("zwalx vowurol. zwar veruvol."), ["zwar→zwalx"]);
  });

  it("tags a whole group after a closed fence", () => {
    assert.deepEqual(tags("zodozel zogozel zam zwal vowurol. zwar veruvol."), ["zwal→zam", "zwar→zam"]);
    const share = resolveOf("zodozel zogozel zam zwal vowurol. zazozon dwam vayebel.").anaphors.find((a) => a.pronoun.raw === "dwam");
    assert.equal(share?.antecedent?.raw, "zam");
  });

  it("tags a role pointer, which then stays put", () => {
    assert.deepEqual(tags("zazozon vowurol. zwuzer zwal veruvol. zalazun vowurol. zwar vehohel."), ["zwal→zwuzer", "zwar→zwuzer"]);
  });

  it("recalls two tags at once with a stacked vowel, and shares their parts in one event", () => {
    const { anaphors } = resolveOf("zodozel zwal zogozel zwol zam vowurol. zwaor veruvol. zazozon dwaom vayebel.");
    const pair = anaphors.find((a) => a.pronoun.raw === "zwaor");
    assert.deepEqual(pair?.antecedents?.map((word) => word.raw), ["zodozel", "zogozel"]);
    const share = anaphors.find((a) => a.pronoun.raw === "dwaom");
    // The pair recall is each one's part in the run, the latest event both took part in.
    assert.deepEqual(share?.antecedents?.map((word) => word.raw), ["zwaor", "zwaor"]);
    const one = resolveOf("zodozel zwal zogozel zwol zam vowurol. zwaor veruvol. zazozon dwam vayebel.").anaphors.find((a) => a.pronoun.raw === "dwam");
    assert.equal(one?.antecedent?.raw, "zwaor");
    // With no pair event since, the share still finds the event each took part in.
    const walk = resolveOf("zodozel zwal zogozel zwol zam vowurol. zazozon dwaom vayebel.").anaphors.find((a) => a.pronoun.raw === "dwaom");
    assert.deepEqual(walk?.antecedents?.map((word) => word.raw), ["zodozel", "zogozel"]);
    assert.deepEqual(tags("zwal bwol vezuyol. zwaorx veruvol."), ["zwaorx→zwal"]);
    assert.throws(() => parseText("zazozon zwal vowurol. zalazun zwol veruvol. zahelan dwaom vayebel."), /tag -r, -m or a bare -n/);
  });

  it("retro-tags a resume, and a newer assignment takes the tag over", () => {
    assert.deepEqual(tags("zodozel vowurol. dodozer dwol zazozon vayebel. zwor veruvol."), ["dwol→dodozer", "zwor→dodozer"]);
    assert.deepEqual(tags("zodozel zwal vowurol. zogozel zwal veruvol. zwar vehohel."), ["zwal→zodozel", "zwal→zogozel", "zwar→zogozel"]);
  });

  it("shares A's part in the latest earlier event A took part in, in whatever role", () => {
    const { anaphors } = resolveOf("zazozon zwal dalazun vabuvul. zahelan dwam vayebel.");
    const share = anaphors.find((a) => a.pronoun.raw === "dwam");
    assert.deepEqual([share?.antecedent?.raw, share?.part], ["zazozon", ROLE.subject]);
    const object = resolveOf("zazozon zwal vowurol. zalazun dwar vabuvul. zahelan dwam vayebel.").anaphors.find((a) => a.pronoun.raw === "dwam");
    assert.deepEqual([object?.antecedent?.raw, object?.part], ["dwar", ROLE.object]);
  });

  it("keeps a tag through a topic change, and drops it after a goodbye", () => {
    assert.deepEqual(tags("zazozon zwal vowurol. xodozel zodozen vayebel. zwar veruvol."), ["zwal→zazozon", "zwar→zazozon"]);
    assert.deepEqual(tags("zazozon zwal vowurol. xavedam zodozel veruvol. zwar vehohel."), ["zwal→zazozon", "zwar→zazozon"]);
    assert.throws(() => parseText("azozon. alazun. zazozon zwal vowurol. azozon. alazun. zahelan vowurol. zwar vehohel."), /tag -r, -m or a bare -n/);
  });

  it("rejects a recall or share with no assignment", () => {
    assert.throws(() => parseText("zwar vowurol."), /tag -r, -m or a bare -n/);
    assert.throws(() => parseText("zazozon dwam vayebel."), /tag -r, -m or a bare -n/);
  });
});

describe("resolve — topic (topic.md#topic)", () => {
  function topics(text: string): string[] {
    return resolveOf(text)
      .anaphors.filter((a) => a.kind === "topic")
      .map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}`);
  }
  function pointers(text: string): string[] {
    return resolveOf(text)
      .anaphors.filter((a) => a.kind === "pointer")
      .map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}`);
  }

  it("keeps one topic pronoun in every role", () => {
    const text = "xazozon zalen dalazun vayebel. zalazur dalen vezuyol. zalen veruvol.";
    assert.deepEqual(topics(text), ["zalen→xazozon", "dalen→xazozon", "zalen→xazozon"]);
  });

  it("takes a role compound as the topic, and returns to it by whole stem", () => {
    assert.deepEqual(topics("xwuzeduyol zazozon dalen vayebel. zalen veruvol."), ["dalen→xwuzeduyol", "zalen→xwuzeduyol"]);
    assert.deepEqual(topics("xwuzeduyol. xazozon. xwuzeduyor. zalen veruvol."), ["zalen→xwuzeduyor"]);
  });

  it("takes any compound as the topic", () => {
    assert.deepEqual(topics("xuwedaxubudal zazozon dalen vayebel. zalen veruvol."), ["dalen→xuwedaxubudal", "zalen→xuwedaxubudal"]);
    assert.deepEqual(topics("xazozoxalazun. zalen veruvol."), ["zalen→xazozoxalazun"]);
  });

  it("takes a kind as the topic", () => {
    assert.deepEqual(topics("xodozel zazozon dalen vayebel. zalen veruvol."), ["dalen→xodozel", "zalen→xodozel"]);
  });

  it("is not set by being named first, being the subject, or as for", () => {
    assert.throws(() => parseText("zazozon vowurol. zalen vehohel."), /topic pronoun/);
    assert.throws(() => parseText("hehugom blazozon zalazun vowurol. zalen vehohel."), /topic pronoun/);
  });

  it("holds through as for and a join, and a return restores it after a side topic", () => {
    assert.deepEqual(topics("xazozon zalen vowurol. hehugom blalazun zodozel veruvol. zalen vehohel."), ["zalen→xazozon", "zalen→xazozon"]);
    assert.deepEqual(topics("xazozon zalen vowurol. xavedam zodozel veruvol. er xazozor zalen vehohel."), ["zalen→xazozon", "zalen→xazozor"]);
  });

  it("is cleared by next and by the way, and by a goodbye", () => {
    assert.throws(() => parseText("xazozon zalen vowurol. xavedam zodozel veruvol. zalen vehohel."), /topic pronoun/);
    assert.throws(() => parseText("xazozon zalen vowurol. xevewom zodozel veruvol. zalen vehohel."), /topic pronoun/);
    assert.throws(() => parseText("azozon. alazun. xazozon zalen vowurol. azozon. alazun. zalen vehohel."), /topic pronoun/);
  });

  it("keeps the role pointers across a topic change (pronouns.md#role-pointers)", () => {
    assert.deepEqual(pointers("zazozon vowurol. xalazun zwuzer vehohel."), ["zwuzer→zazozon"]);
    assert.deepEqual(pointers("zazozon vowurol. xazozor zalazun veruvol. zwuzer vehohel."), ["zwuzer→zalazun"]);
    // A return to the current topic clears nothing either.
    assert.deepEqual(pointers("xazozon zalazun vowurol. xazozor zwuzer vehohel."), ["zwuzer→zalazun"]);
  });

  it("ends the role pointers and the resumes at a goodbye (pronouns.md#resume-r, pronouns.md#role-pointers)", () => {
    assert.throws(() => parseText("alazuxan. zazozon vowurol. yaol alazuxun. zwuzer vehohel."), /role pointer/);
    const resume = (text: string) => resolveOf(text).anaphors.find((a) => a.pronoun.raw === "zazozor");
    assert.equal(resume("alazuxan. zazozon vowurol. zazozor vehohel. yaol alazuxun.")?.antecedent?.raw, "zazozon");
    // After the goodbye nothing earlier matches, so the resume is the Azozon you both know.
    assert.equal(resume("alazuxan. zazozon vowurol. yaol alazuxun. zazozor vehohel.")?.antecedent, undefined);
  });

  it("takes a second greeting from one name as goodbye; the last of two sentences takes its period (word-endings.md#greeting, speech-moves.md#turn-y)", () => {
    assert.deepEqual(resolveOf("azozon. azozon.").goodbyes, [{ utteranceIndex: 0, bodyIndex: 1 }]);
    assert.throws(() => resolveOf("azozon. azozon"), /needs its period/);
    // In a cite's words the cite's close ends the last sentence.
    assert.deepEqual(parse("azozon. azozon", tables, { cite: true }).resolve?.goodbyes, [{ utteranceIndex: 0, bodyIndex: 1 }]);
  });

  it("keeps a quote's words out of a resume's and a pointer's reach", () => {
    assert.equal(resolveOf("zalazun vezuyol d[zodozel vowurol]. zodozer vehohel.").anaphors.find((a) => a.pronoun.raw === "zodozer")?.antecedent, undefined);
    assert.deepEqual(pointers("zalazun vezuyol d[zazozon vowurol]. zwuzer vehohel."), ["zwuzer→zalazun"]);
  });

  it("lets a return to a linker stand as that linker again", () => {
    const text = "xazozon zalazun vowurol. xahom zahelan vowurol. xahor zwuzer vehohel.";
    assert.deepEqual(pointers(text), ["zwuzer→zahelan"]);
    // It sets no topic, however many times it is resumed, and leaves an earlier topic as it was.
    assert.throws(() => parseText("zazozon vowurol. xahom zahelan vowurol. xahor zalen vehohel."), /topic pronoun/);
    assert.throws(() => parseText("zazozon vowurol. xahom zahelan vowurol. xahor zodozel vowurol. xahor zalen vehohel."), /topic pronoun/);
    assert.throws(() => parseText("xevewom zazozon vowurol. xevewor zodozel vowurol. xevewor zalen vehohel."), /topic pronoun/);
    assert.deepEqual(topics("xazozon zalazun vowurol. xahom zahelan vowurol. xahor zodozel vowurol. xahor zalen vehohel."), ["zalen→xazozon"]);
  });

  it("sets the topic on a return to a word of any kind", () => {
    // A verb, an adjective, a `/w/` word and an adverb: each return makes that thing the topic, as a noun's does.
    assert.deepEqual(topics("zazozon vemowul. xemowur zalen gelazem."), ["zalen→xemowur"]);
    assert.deepEqual(topics("zarowel gerulol. xerulor zalen gelazem."), ["zalen→xerulor"]);
    assert.deepEqual(topics("zarowel welazem gerulol. xelazer zalen gelazem."), ["zalen→xelazer"]);
    assert.deepEqual(topics("zalazun hewem blazozon vemowul. xewer zalen gelazem."), ["zalen→xewer"]);
    // It replaces an earlier topic, a role pointer reaches across it, and a later return brings the earlier topic back.
    assert.deepEqual(topics("xazozon zalen vemowul. zalazun vabuvul. xemowur zalen vozumul."), ["zalen→xazozon", "zalen→xemowur"]);
    assert.deepEqual(pointers("xazozon zalazun vemowul. xemowur zwuzer vozumul."), ["zwuzer→zalazun"]);
    assert.deepEqual(topics("zazozon vemowul. xemowur zalen gelazem. xazozor zalen vozumul."), ["zalen→xemowur", "zalen→xazozor"]);
  });

  it("leaves a written quote's interior out of the topic and the tags", () => {
    assert.deepEqual(topics("xalazun zalazun vezuyol d[xazozon zalen zodozel vowurol]. zalen vehohel."), ["zalen→xalazun"]);
    assert.throws(() => parseText("zalazun vezuyol d[zazozon zwal vowurol]. zwar vehohel."), /tag -r, -m or a bare -n/);
  });

  it("takes -x on the topic pronoun, but never on the generic one", () => {
    assert.deepEqual(topics("x@<Sam> zalen vowurol."), ["zalen→x@<Sam>"]);
    assert.deepEqual(topics("x<odoze> zalen gamezem."), ["zalen→x<odoze>"]);
    assert.deepEqual(topics("x@[onuren alazun] zalen vozuyel."), ["zalen→x@[onuren alazun]"]);
    assert.throws(() => parseText("zeyenx vowurol."), /generic pronoun/);
  });
});

describe("resolve — role anaphors (roles.md)", () => {
  it("binds a role compound to the prior verb it names, in its part: zwuzozowor the conflict's doer, zwubozuyer the tell's recipient", () => {
    const roles = (text: string) => resolveOf(text).anaphors.map((a) => `${a.kind} ${a.pronoun.raw} ${a.part}→${a.antecedent?.raw}`);
    assert.deepEqual(roles("zar dugobon vozowol. zwuzozowor varunul."), ["role zwuzozowor subject→vozowol"]);
    assert.deepEqual(roles("zazozon vozuyel. zwubozuyer varunul."), ["role zwubozuyer extraNoun→vozuyel"]);
  });
});

describe("resolve — yes/no vs fill-ask (questions.md)", () => {
  it("classifies yol zugobon vuwalal. as yes/no", () => {
    assert.deepEqual(asksOf("yel zugobon vuwalal."), [{ kind: "yesNo", gaps: [] }]);
  });

  it("classifies yol zar vuwalal. as fill-ask", () => {
    assert.deepEqual(asksOf("yel zar vuwalal."), [{ kind: "fillAsk", gaps: ["zar"] }]);
    assert.deepEqual(resolveOf("yel zar vuwalal.").anaphors, []);
  });

  it("orders fill-all gaps zar … dar", () => {
    assert.deepEqual(asksOf("yel zar veyol dar."), [{ kind: "fillAsk", gaps: ["zar", "dar"] }]);
  });

  it("gives a blank in a dorl dependent to the dependent, and one in a darl dependent to yol", () => {
    assert.deepEqual(asksOf("yel zawan vanal derl zar vowurol."), [{ kind: "yesNo", gaps: [], inner: ["zar"] }]);
    assert.deepEqual(asksOf("yel zawan vevemel darl zar vowurol."), [{ kind: "fillAsk", gaps: ["zar"] }]);
    assert.deepEqual(asksOf("yel zar vanal derl zar vowurol."), [{ kind: "fillAsk", gaps: ["zar"], inner: ["zar"] }]);
  });

  it("gives a blank in a derl dependent to the dependent under a statement too (fill-ask-roles.md#blank-in-dependent)", () => {
    assert.deepEqual(asksOf("zazozon vanam derl zar vowurol."), [{ kind: "none", gaps: [], inner: ["zar"] }]);
    assert.deepEqual(asksOf("zazozon vanam darl zar vowurol."), [{ kind: "none", gaps: [] }]);
  });

  it("ends a derl dependent with its sentence, so a word of the next one is no blank of it", () => {
    assert.deepEqual(asksOf("zazozon vanam derl zar vowurol. zalazun vozuyel har."), [{ kind: "none", gaps: [], inner: ["zar"] }]);
    assert.deepEqual(asksOf("zazozon vanam derl zar vowurol. zar vozuyel."), [{ kind: "none", gaps: [], inner: ["zar"] }]);
  });

  it("gives a digitless number blank in a derl dependent to the dependent, as zar (fill-ask-roles.md#blank-in-dependent)", () => {
    assert.deepEqual(asksOf("yel zawan vanam derl drar zazozon vayebel."), [{ kind: "yesNo", gaps: [], inner: ["drar"] }]);
    assert.deepEqual(asksOf("yel zawan vanam derl dogozelx grar zazozon vayebel."), [{ kind: "yesNo", gaps: [], inner: ["grar"] }]);
    assert.deepEqual(asksOf("zalazun vanam derl drar zazozon vayebel."), [{ kind: "none", gaps: [], inner: ["drar"] }]);
  });
});

describe("resolve — SHARED (comparatives.md / numbers.md)", () => {
  it("reads a SHARED word's role from the join: rank a scale, ae an equative, set a a distribute; two numbers make a scale, not a range", () => {
    const rows: [string, string[]][] = [
      ["zazozon zululon zol gomoldam.", ["scale zol gomoldam"]],
      ["zululon zazozon zol hohevem vuwalal.", ["scale zol hohevem"]],
      ["zazozon zululon zoel gomoldam.", ["equative zoel gomoldam"]],
      ["zudaval zogozel zal gomoldam.", ["distribute zal gomoldam"]],
      ["z+3 z+5 zaol gumedul.", ["scale zaol gumedul"]],
      ["z+3 z+5 zol gumedul.", ["scale zol gumedul"]],
      ["z+3 z+5 zol", []],
    ];
    const sharedOf = (text: string) => resolveOf(text).shared.map((s) => `${s.role} ${s.join.raw} ${s.shared.word.raw}`);
    assert.deepEqual(
      rows.map(([text]) => sharedOf(text)),
      rows.map(([, read]) => read),
    );
  });
});

describe("resolve — hooked-join point-back (hooked-joins.md#hooked-joins-point-back)", () => {
  const landmarkOf = (text: string) => resolveOf(text).anaphors.find((bind) => bind.kind === "landmark")?.antecedent?.raw;

  it("takes the latest landmark: a hook's /b/, a hosted bl- word, or a hooked join's", () => {
    assert.equal(landmarkOf("zazozon vehohel el blohahal. zerxual vezuvel."), "blohahal");
    assert.equal(landmarkOf("zazozon vehohel el blohahal. zexual bluzahal vezuvel. zarxar vowurol."), "bluzahal");
    assert.equal(landmarkOf("zazozon vowurol halam blozulul. zerxual vezuvel."), "blozulul");
  });

  it("in-clause-hooks.md#hook-resume: a stacked point-back takes its own hook's landmark first, then the latest, none after a goodbye or as a range", () => {
    const pointBackOf = (text: string) => (resolveOf(text).pointBacks ?? []).map(({ hook, landmark }) => `${hook.raw} ${landmark.raw}`);
    for (const [own, back] of [["oel", "oer"], ["ual", "uar"], ["uol", "uor"]] as const) {
      assert.deepEqual(pointBackOf(`zazozon vowurol ${own} blohahal. zalazun vehohel el bluzahal. zahelan vowurol ${back}.`), [`${back} blohahal`]);
      assert.deepEqual(pointBackOf(`zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zahelan vowurol ${back}.`), [`${back} bluzahal`]);
      assert.deepEqual(pointBackOf(`azozon. zazozon vowurol ${own} blohahal. azozon. zahelan vowurol ${back}.`), []);
      assert.deepEqual(pointBackOf(`zazozon vowurol ${own} blohahal. zalazun ${back} zahelan vowurol.`), []);
      assert.equal(landmarkOf(`zazozon vowurol ${own} blohahal. z${back}xual vezuvel.`), "blohahal");
      assert.throws(() => parseText(`z${back}xual vezuvel.`), /needs a landmark in play/);
    }
  });

  it("on /h/, takes only a time landmark", () => {
    assert.equal(landmarkOf("zazozon vowurol halam blozulul. zalazun vehohel el blohahal. zawan vebal hurxal."), "blozulul");
    assert.equal(landmarkOf("zazozon vowurol huxal blovulul. zawan vebal hurxal."), "blovulul");
  });

  it("on /h/, takes a free hook's blarl under a time reading, and no noun a free hook takes", () => {
    for (const hook of ["ul", "el", "al"]) assert.equal(landmarkOf(`zazozon vowurol ${hook} blarl zalazun vezuvel. zahelan hurxal vowurol.`), "blarl");
    assert.throws(() => parseText("zazozon vowurol ul blohahal. zahelan hurxal vowurol."), /needs a landmark in play/);
  });

  it("a goodbye takes the landmarks out of play, until a new one is named", () => {
    assert.throws(() => parseText("azozon. zazozon vehohel el blohahal. azozon. zerxual vezuvel."), /needs a landmark in play/);
    assert.throws(() => parseText("azozon. zazozon vowurol halam blozulul. azozon. zawan vebal hurxal."), /needs a landmark in play/);
    assert.equal(landmarkOf("azozon. zazozon vehohel el blohahal. azozon. zalazun vehohel el bluzahal. zerxual vezuvel."), "bluzahal");
  });
});

describe("resolve — as-of resume (as-of.md#as-of)", () => {
  const snapshotsOf = (text: string) => resolveOf(text).anaphors.filter((bind) => bind.kind === "asOf").map((bind) => `${bind.pronoun.raw}→${bind.antecedent?.raw}`);

  it("takes the snapshot of the latest pair of its letter, in any later sentence", () => {
    assert.deepEqual(snapshotsOf("zalazun henam bl_#22,7 vudurul. xazozon henar vowurol."), ["henar→bl_#22,7"]);
    assert.deepEqual(snapshotsOf("zalazun haram henam bl_#22,7 vudurul. zazozon vowurol. zahelan haram henar vehohel."), ["henar→bl_#22,7"]);
    // Either word, ledger or bookmark: the resume's own word says whether it claims the snapshot.
    assert.deepEqual(snapshotsOf("zalazun hunom bl_#22,7 vudurul. xazozon henar vowurol."), ["henar→bl_#22,7"]);
    assert.deepEqual(snapshotsOf("zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel."), ["genar→bl_#22,7"]);
    assert.deepEqual(snapshotsOf("zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum."), ["wenar→b_#22,7"]);
    assert.deepEqual(snapshotsOf("zalazun thunom bl_#23,7 thomam vudurul. xazozon thunor thomam vowurol."), ["thunor→bl_#23,7"]);
  });

  it("takes a new pair of its letter in place of the old one, and leaves another letter's pair alone", () => {
    assert.deepEqual(snapshotsOf("zalazun henam bl_#22,7 vudurul. zazozon henam bl_#23,7 vowurol. zahelan henar vehohel."), ["henar→bl_#23,7"]);
    assert.deepEqual(snapshotsOf("zalazun henam bl_#22,7 vudurul. zazozon thenam bl_#23,7 thomam vowurol. zahelan henar vehohel."), ["henar→bl_#22,7"]);
  });

  it("reads the pair outside an aside", () => {
    assert.deepEqual(snapshotsOf("zalazun henam bl_#22,7 vudurul th(zazozon henar vowurol)."), []);
    const { asides } = resolveOf("zalazun henam bl_#22,7 vudurul th(zazozon henar vowurol).");
    assert.equal([...(asides?.values() ?? [])][0]?.asOf.get(ROLE.adverb)?.snapshot?.raw, "bl_#22,7");
  });

  it("is not a sentence with no earlier pair of its letter, or after a goodbye", () => {
    assert.throws(() => parseText("zazozon henar vowurol."), /as-of resume/);
    assert.throws(() => parseText("zalazun henam bl_#22,7 vudurul. xazozon thenar thomam vowurol."), /as-of resume/);
    assert.throws(() => parseText("azozon. alazun. zalazun henam bl_#22,7 vudurul. azozon. alazun. zazozon henar vowurol."), /as-of resume/);
  });

  it("is still read in the sentence a goodbye is said with, and ends at the move after it, as the landmarks do", () => {
    assert.deepEqual(snapshotsOf("alazuxan. zalazun henam bl_#22,7 vudurul. alazuxan zazozon henar vowurol."), ["henar→bl_#22,7"]);
    assert.throws(() => parseText("alazuxan. zalazun henam bl_#22,7 vudurul. alazuxan zazozon vowurol. zahelan henar vehohel."), /as-of resume/);
  });
});

describe("resolve — fill answers (questions.md#fill-ask)", () => {
  const answersOf = (text: string) => (resolveOf(text).answers ?? []).map((a) => `${a.form}:${a.blanks.map((b) => b.raw).join(",")}`);

  it("ties a bare citation to one noun blank", () => {
    assert.deepEqual(answersOf("yel zar vowurol. yal azozon."), ["citation:zar"]);
    assert.deepEqual(answersOf("yel dar zazozon vayebel. yal odozel."), ["citation:dar"]);
    assert.deepEqual(answersOf("yel zazozon vowurol bar. alazun."), ["citation:bar"]);
    // A citation is a noun: it fills no adjective blank, and a `bl-` blank after a hook is answered with its hook.
    assert.deepEqual(answersOf("yel gar zodozel. azozon."), []);
    assert.deepEqual(answersOf("yel zodozel om blar vowurol. alazun."), []);
  });

  it("ties a short reply that keeps the blanks' letters (fill-ask-jobs.md#short-replies)", () => {
    assert.deepEqual(answersOf("yel zar vowurol. yal zazozon zahelan zal."), ["sameRole:zar"]);
    assert.deepEqual(answersOf("yel dar zazozon vayebel. yal dodozel."), ["sameRole:dar"]);
    assert.deepEqual(answersOf("yel zar dar vayebel. yal zazozon dodozel."), ["sameRole:zar,dar"]);
    // Two phrases a same-role word relates fill the blank's role together (same-role-words.md).
    assert.deepEqual(answersOf("yel zar vowurol. yal zazozon ewem zahelan."), ["sameRole:zar"]);
    // Any blank letter, past a polar word; after a `var` blank, a lone verb.
    assert.deepEqual(answersOf("yel har zahelan vowurol. hanurul."), ["sameRole:har"]);
    // A `/w/` reply fills a `/w/` blank, so it grades the blank's host though the clause has two gradable words.
    assert.deepEqual(answersOf("yel zazozon war guzemel gelazem vowurol. wal."), ["sameRole:war"]);
    assert.deepEqual(answersOf("yel har zahelan vowurol. yuol. hanurul."), ["sameRole:har"]);
    assert.deepEqual(answersOf("yel zazozon vowurol bar. balazun."), ["sameRole:bar"]);
    assert.deepEqual(answersOf("yel var zazozon. vowurol."), ["sameRole:var"]);
    // A reply that is no blank answer fills nothing.
    assert.deepEqual(answersOf("yel har zahelan vowurol. thomam."), []);
  });

  it("ties nothing when the letters do not match the blanks, and rejects a short reply of another letter", () => {
    assert.deepEqual(answersOf("yel zar dar vayebel. yal azozon."), []);
    assert.throws(() => answersOf("yel dar zazozon vayebel. yal zodozel."), /keeps the blank's letter/);
    assert.deepEqual(answersOf("yel zar vowurol. yal zazozon vowurol."), []);
  });

  it("ties a number, or a counted noun, to a number blank (digitless-exponents.md#how-many)", () => {
    assert.deepEqual(answersOf("yel dogozelx grar zazozon vayebel. yal ragel."), ["citation:grar"]);
    assert.deepEqual(answersOf("yel dogozelx grar zazozon vayebel. yal ogozelx gragel."), ["citation:grar"]);
    assert.deepEqual(answersOf("yel dogozelx grar zazozon vayebel. yal alazun."), []);
    assert.deepEqual(answersOf("yel dar zazozon varal. yal ragel."), []);
  });

  it("ties a reply to a range blank: the ends' role, or a number (ranges.md, open-ranges.md#named-ranges)", () => {
    assert.deepEqual(answersOf("yel zazozon aor zahelan varuyol. yal alazun."), ["citation:aor"]);
    assert.deepEqual(answersOf("yel zazozon aor zahelan varuyol. yal zalazun."), ["sameRole:aor"]);
    assert.throws(() => answersOf("yel zazozon aor zahelan varuyol. yal dalazun."), /keeps the blank's letter/);
    assert.deepEqual(answersOf("yel dorelx gragel oer grazal zazozon varal. yal ragel."), ["citation:oer"]);
    assert.deepEqual(answersOf("yel dorelx gragel oer grazal zazozon varal. yal orelx gragel."), ["citation:oer"]);
    assert.deepEqual(answersOf("yel zragel oer zrazal vezuvel. yal ragel."), ["citation:oer"]);
  });
});

describe("resolve — asides (spans.md#asides-th)", () => {
  /** The outer text's anaphors, and the aside's own, read with the context noted where the aside sits. */
  function asideOf(text: string) {
    const outer = parseText(text);
    let aside: LexWord | undefined;
    visitResult(outer, { word: (word) => void (word.family.kind === "writingSpan" && word.family.bracket === "(" && (aside ??= word)) });
    assert.ok(aside && aside.family.kind === "writingSpan");
    const payload = aside.family.payload;
    const inner = parse(payload, tables, { aside: outer.resolve!.asides!.get(aside)! });
    const show = (binds: AnaphorBind[]) => binds.map((bind) => `${bind.pronoun.raw}→${bind.antecedent?.raw ?? "-"}`);
    return { outer: show(outer.resolve!.anaphors), inner: show(inner.resolve!.anaphors) };
  }

  it("points a resume in an aside back to the outer sentence and the sentences before it", () => {
    assert.deepEqual(asideOf("zazozon g(zazozor vowurol) vozuyel.").inner, ["zazozor→zazozon"]);
    assert.deepEqual(asideOf("zazozon vowurol. zalazun vezuvel th(zazozor vehohel).").inner, ["zazozor→zazozon"]);
  });

  it("lets the topic and a tag into an aside (quote-contents.md#topic-quotes)", () => {
    assert.deepEqual(asideOf("x@<Sam> zalen vowurol th(zalen vezuvel).").inner, ["zalen→x@<Sam>"]);
    assert.deepEqual(asideOf("zodogal zwal vowurol th(zwar vezuvel).").inner, ["zwar→zodogal"]);
  });

  it("keeps a bound reach out of an aside (the aside row's boundTag cell blocks)", () => {
    assert.throws(() => asideOf("zual gogozel zwal vezuvel th(zwar guzemel)."), /expires at the end of that sentence/);
  });

  it("points a hooked join's point-back in an aside to a landmark outside it (hooked-joins.md#hooked-joins-point-back)", () => {
    assert.deepEqual(asideOf("zazozon vehohel el blohahal th(zerxual vezuvel).").inner, ["zerxual→blohahal"]);
    assert.deepEqual(asideOf("zazozon vehohel el blohahal. zalazun vowurol th(zerxual vezuvel).").inner, ["zerxual→blohahal"]);
  });

  it("lets nothing out of an aside", () => {
    assert.deepEqual(asideOf("zazozon vowurol th(zalazun vezuvel). zalazur vehohel.").outer, ["zalazur→-"]);
    assert.throws(() => parseText("zazozon vowurol th(zalazun vehohel el blohahal). zerxual vezuvel."), /needs a landmark in play/);
  });
});
