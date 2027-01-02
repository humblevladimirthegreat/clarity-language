import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";
import { visitResult } from "./ast-walk.js";
import type { AnaphorBind, LexWord } from "./types.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { ab } from "../ageben-marks.js";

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
  it(ab("binds zululor to ululo by whole stem", "zululor"), () => {
    assert.deepEqual(bindsOf(ab("zululon vuwalal. zululor vayul.")), [ab("content zululor→zululon", "zululor", "zululon")]);
  });

  it(ab("pins a resume to one sense with -rl / -rm (resume-sense.md#resume-sense)", "-rl", "-rm"), () => {
    const { anaphors } = resolveOf(ab("zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel. zazozon dodozer vayebel."));
    assert.deepEqual(
      anaphors.map((bind) => bind.antecedent?.raw),
      [ab("dodozel"), ab("dodozem"), ab("dodozerm")],
    );
  });

  it("rejects a pin that finds no word of its sense after a name of its stem (resume-sense.md#resume-sense)", () => {
    // A name has no sense to pin: the pin is no sentence after the name alone, a resume of the name included; with a
    // word of its sense it binds that word, and with no name it is the one you both know.
    const marks = (text: string) => resolveOf(text).anaphors.map((bind) => [bind.pronoun.raw, bind.antecedent?.raw, bind.pinnedName]);
    assert.throws(() => resolveOf(ab("zodozen vowurol. zodozerl vayebel.")), /a name has no sense to pin/);
    assert.throws(() => resolveOf(ab("zazozon vowurol. zazozor vehohel. zazozorm vayebel.")), /a name has no sense to pin/);
    assert.deepEqual(marks(ab("zazozon dodozel vayebel. zodozen vowurol. zodozerl vehohel.")), [[ab("zodozerl"), ab("dodozel"), undefined]]);
    assert.deepEqual(marks(ab("zodozerm vayebel.")), [[ab("zodozerm"), undefined, undefined]]);
  });

  it("binds a word of the resume's own kind first (resume-sense.md#english-words-for-the-same-one-again)", () => {
    const adverb = resolveOf(ab("zazozon welazem gelazem. zalazun welazer gugowul.")).anaphors.find((a) => a.pronoun.raw === ab("welazer"));
    assert.equal(adverb?.antecedent?.raw, ab("welazem"));
    const noun = resolveOf(ab("zodozel vowurol. zazozon dodozel vayebel. zodozer veruvol.")).anaphors.find((a) => a.pronoun.raw === ab("zodozer"));
    assert.equal(noun?.antecedent?.raw, ab("dodozel"));
  });

  it("recasts a word of another kind only when none of its own kind has the stem (resume-sense.md#resuming-in-a-different-role)", () => {
    const { anaphors } = resolveOf(ab("zazozon vehohel. zalazun vazozor."));
    assert.equal(anaphors.find((a) => a.pronoun.raw === ab("vazozor"))?.antecedent?.raw, ab("zazozon"));
  });

  it("reads a pinned resume as the one both know when that sense never came up", () => {
    const { anaphors } = resolveOf(ab("zodozel vuwalal. zodozerm vayul."));
    assert.equal(anaphors[0]?.antecedent, undefined);
  });

  it("never binds a short cut of the root", () => {
    // With no word of its own stem earlier, `zulur` is the one you both know, never Ululon.
    const { anaphors } = resolveOf(ab("zululon vuwalal. zulur vayul."));
    assert.equal(anaphors.find((a) => a.pronoun.raw === ab("zulur"))?.antecedent, undefined);
  });

  it("matches a compound only on its whole stem (bed is not bedroom)", () => {
    const part = resolveOf(ab("zebahehal vowurol. zebaher vehohel."));
    assert.equal(part.anaphors[0]!.antecedent, undefined);
    const whole = resolveOf(ab("zebahehal vowurol. zebahehar vehohel."));
    assert.equal(whole.anaphors[0]!.antecedent?.raw, ab("zebahehal"));
  });

  it("matches a hook compound only on its whole stem (walk is not enter)", () => {
    assert.equal(resolveOf(ab("zazozon vowurolal. zalazun vowuror.")).anaphors[0]!.antecedent, undefined);
    assert.equal(resolveOf(ab("zazozon vowurolal. zalazun vowurolar.")).anaphors[0]!.antecedent?.raw, ab("vowurolal"));
  });

  it("leaves an opening resume unresolved", () => {
    assert.deepEqual(bindsOf(ab("zodogonor vuwalal.")), [ab("content zodogonor→undefined", "zodogonor")]);
  });

  it("binds an ability resume on its whole stem and keeps the ability (can-and-cant.md#ability)", () => {
    assert.deepEqual(bindsOf(ab("zazozon vowuroxal. zugobon vowuroxar.")), [ab("content vowuroxar→vowuroxal", "vowuroxar", "vowuroxal")]);
  });

  it(ab("does not bind statement zar as a content anaphor", "zar"), () => {
    const { anaphors, asks } = resolveOf(ab("zar vuwalal."));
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
    assert.deepEqual(pointers(ab("zazozon vowurol. zwuzer vehohel.")), [ab("zwuzer→zazozon")]);
    assert.deepEqual(pointers(ab("zazozon dalazun vayebel. zwuder veruvol.")), [ab("zwuder→dalazun")]);
  });

  it("e on a core role skips predicates without that slot", () => {
    assert.deepEqual(pointers(ab("zazozon dalazun vayebel. zazozon vowurol. zwuder veruvol.")), [ab("zwuder→dalazun")]);
    assert.deepEqual(pointers(ab("zazozon vezuyol darl. verulal. zwuzer vowurol.")), [ab("zwuzer→zazozon")]);
  });

  it("a: the nearest earlier predicate with someone else in that role", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol. zalazun veruvol. zalazun vehohel. zwuzar vezuvel.")), [ab("zwuzar→zazozon")]);
  });

  it("a compares referents, so a resumed name is the same person", () => {
    assert.throws(() => parseText(ab("zazozon vowurol. zazozor vehohel. zwuzar vezuvel.")), /needs an earlier predicate/);
  });

  it("o: this clause's predicate", () => {
    assert.deepEqual(pointers(ab("zazozon vayebel dwuzor.")), [ab("dwuzor→zazozon")]);
    // A question's own blank is there to point at: *themself* is whoever the answer is.
    assert.deepEqual(pointers(ab("yel zar dwuzor vayebel.")), [ab("dwuzor→zar")]);
    assert.throws(() => parseText(ab("yel zar vowurol. zwuzer vezuvel.")), /needs an earlier predicate/);
  });

  it("the extra party is a verb's unhosted /b/ or a /ɡ/ predicate's hosted /b/", () => {
    assert.deepEqual(pointers(ab("zazozon balazun vezuyol darl. zwuber veruvol.")), [ab("zwuber→balazun")]);
    assert.deepEqual(pointers(ab("zazozon gawem blalazun. zwuber veruvol.")), [ab("zwuber→blalazun")]);
  });

  it("a joined slot is one group", () => {
    assert.deepEqual(pointers(ab("zazozon zalazun zal vowurol. zwuzerx vehohel.")), [ab("zwuzerx→zal")]);
    assert.deepEqual(pointers(ab("zazozon zalazun zol gamahum. zwuzerx veruvol.")), [ab("zwuzerx→zol")]);
  });

  it("span interiors add no anchors", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol. d[zalazun veruvol] vayebel. zwuzer vehohel.")), [ab("zwuzer→zazozon")]);
  });

  it("is no holder and no facing anchor: a seam resumes the person (viewpoint.md#a-side-of-a-facing-person)", () => {
    assert.throws(() => parseText(ab("zazozon vowurol. zalazun theyemaxar vudurul.")));
    assert.throws(() => parseText(ab("zazozon vowurol. zalazun vehohel howuhethwuzer.")));
    const lateral = resolveOf(ab("zazozon vowurol. zalazun vehohel hewuhothazozor.")).anaphors.find((a) => a.pronoun.raw === ab("hewuhothazozor"));
    assert.equal(lateral?.antecedent?.raw, ab("zazozon"));
  });

  it(ab("-l: a new one of the participant's kind, never the same referent", "-l"), () => {
    assert.deepEqual(pointers(ab("zazozon dugedel vayebel. zalazun dwudel vayebel.")), [ab("dwudel→dugedel")]);
    const { anaphors } = resolveOf(ab("zazozon dugedel vayebel. zalazun dwudel vayebel. zodozel dwuder vayebel."));
    assert.equal(anaphors.find((a) => a.pronoun.raw === ab("dwuder"))?.antecedent?.raw, ab("dwudel"));
  });

  it(ab("-m: the participant's part, not the participant", "-m"), () => {
    assert.deepEqual(pointers(ab("zazozon dalazun vabuvul. zwuzem genemum.")), [ab("zwuzem→zazozon")]);
  });

  it("u: the latest predicate that left that role unsaid", () => {
    assert.deepEqual(pointers(ab("dugedel vayebel. zwuzur veruvol.")), [ab("zwuzur→vayebel")]);
    assert.deepEqual(pointers(ab("dugedel vayebel. zwuzum genemum.")), [ab("zwuzum→vayebel")]);
    assert.throws(() => parseText(ab("zazozon vowurol. zwuzur vehohel.")), /earlier predicate/);
  });

  it("namesPart: a pointer with no word in its part, or a state pointer, names a part of what it binds", () => {
    const named = (text: string, raw: string): true | undefined => resolveOf(text).anaphors.find((a) => a.pronoun.raw === raw)?.namesPart;
    // An unsaid participant, the event's own manner, and the state of the participant a `g` pointer binds.
    assert.equal(named(ab("dugedel vayebel. zwuzur veruvol."), ab("zwuzur")), true);
    assert.equal(named(ab("zazozon vowurol. dwuher vayebel."), ab("dwuher")), true);
    assert.equal(named(ab("zazozon vowurol. dwuger vayebel."), ab("dwuger")), true);
    // A filler is the one the pointer names, and `v` names the event itself.
    assert.equal(named(ab("zazozon vowurol. zwuzer vehohel."), ab("zwuzer")), undefined);
    assert.equal(named(ab("zazozon vowurol hadurom. dwuher vayebel."), ab("dwuher")), undefined);
    assert.equal(named(ab("zazozon vowurol. dwuver vayebel."), ab("dwuver")), undefined);
  });

  it("rejects a share with o or -x, a new one with u or on a special pronoun", () => {
    assert.throws(() => parseText(ab("zazozon dalazun vabuvul. zwuzom genemum.")), /never takes the self vowel/);
    assert.throws(() => parseText(ab("zazozon dalazun vabuvul. zwuzemx genemum.")), /takes no -x/);
    assert.throws(() => parseText(ab("dugedel vayebel. zwuzul veruvol.")), /unsaid pointer/);
    assert.throws(() => parseText(ab("zuwen vowurol. zwuzel vehohel.")), /name a role in the talk, not a kind/);
  });

  it("rejects pointers with no referent, on the wrong slot, or o on its own slot", () => {
    assert.throws(() => parseText(ab("zwuzer vowurol.")), /needs an earlier predicate/);
    assert.throws(() => parseText(ab("zazozon vowurol. vwuzer.")), /fills \/z\//);
    assert.throws(() => parseText(ab("zwuzor vowurol.")), /not the one it fills/);
  });
});

describe("resolve — content-rule pointers (role-parts.md#content-of-the-event)", () => {
  function pointers(text: string): string[] {
    return resolveOf(text)
      .anaphors.filter((a) => a.kind === "pointer")
      .map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}`);
  }

  it("h: a named manner, else the event's own", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol hadurom. dwuher vayebel.")), [ab("dwuher→hadurom")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. dwuher vayebel.")), [ab("dwuher→vowurol")]);
  });

  it("h skips restrictors, time hinges, and say words", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol hual. dwuher vayebel.")), [ab("dwuher→vowurol")]);
    assert.deepEqual(pointers(ab("zazozon vowurol hwuvam. dwuher vayebel.")), [ab("dwuher→vowurol")]);
  });

  it("g: the undergoer's state, else the doer's", () => {
    assert.deepEqual(pointers(ab("zazozon dalazun vabuvul. dwuger vayebel.")), [ab("dwuger→dalazun")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. dwuger vayebel.")), [ab("dwuger→zazozon")]);
  });

  it("v: the latest event; w: that event's extent", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol. dwuver vayebel.")), [ab("dwuver→vowurol")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. dwuwer vayebel.")), [ab("dwuwer→vowurol")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. zalazun veruvol. dwuvar vayebel.")), [ab("dwuvar→vowurol")]);
  });

  it("x: the next sentence after a consequence linker", () => {
    assert.deepEqual(pointers(ab("zazozon vabuvul. xahom zalazun vozumul. dwuxer vayebel.")), [ab("dwuxer→vozumul")]);
  });

  it("y: the latest turn", () => {
    assert.deepEqual(pointers(ab("yal zazozon vowurol. yal dwuyer vayebel.")), [ab("dwuyer→yal")]);
  });

  it("y: every sentence is a turn, a statement with no act word too, standing as its predicate", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol. zahelan dwuyer vayebel.")), [ab("dwuyer→vowurol")]);
    assert.deepEqual(pointers(ab("yal zazozon vowurol. zahelan dwuyer vayebel.")), [ab("dwuyer→yal")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. zahelan dwuyur vayebel.")), [ab("dwuyur→vowurol")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. zahelan dwuyor vayebel.")), [ab("dwuyor→vayebel")]);
  });

  it("y: the turn before the latest needs two earlier turns", () => {
    assert.throws(() => parseText(ab("yol zazozon vowurol. zahelan dwuyar vayebel.")), ab(/dwuyar: a role pointer needs an earlier predicate/, "dwuyar"));
  });

  it("th: a named stance, else the event's own reason", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol thahum blarl zalazun veruvol. dwuther vayebel.")), [ab("dwuther→thahum")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. dwuther vayebel.")), [ab("dwuther→vowurol")]);
  });
});

describe("resolve — span and number anaphors", () => {
  it("has no span resume: a span is an ordinary noun for a role pointer (spans.md)", () => {
    assert.throws(() => parseText(ab("d[odoze] vuwalal. d[=] vayul.")));
    assert.deepEqual(bindsOf(ab("zalazun d[odoze] vezuyol. zazozon dwuder vayebel.")), [ab("pointer dwuder→d[odoze]", "dwuder")]);
  });

  it("binds digitful z=+3 to the prior scalar (numbers.md)", () => {
    assert.deepEqual(bindsOf(ab("z+3 vuwalal. z=+3 vayul.")), ["number z=+3→z+3"]);
  });

  it("a number resume repeats the digits of the number it points back to, written or spoken (number-markers.md#number-endings)", () => {
    // The latest earlier number with the same marker and the same body, past a nearer number with other digits.
    assert.deepEqual(bindsOf(ab("zazozon d_7 vayebel. zahelan d_8 vayebel. zalazun d=_7 vayebel.")), ["number d=_7→d_7"]);
    assert.deepEqual(bindsOf(ab("zazozon d+12 vayebel. zalazun drabador vayebel.")), [ab("number drabador→d+12", "drabador")]);
    assert.deepEqual(bindsOf(ab("zazozon d+1e3 vayebel. zalazun drawageyabar vayebel.")), [ab("number drawageyabar→d+1e3", "drawageyabar")]);
    assert.deepEqual(bindsOf(ab("zazozon d_b12 vayebel. zalazun d=_b12 vayebel.")), ["number d=_b12→d_b12"]);
    // Other digits, or the same digits under another marker, find nothing: `numberResumeUnbound` (invalid-forms.test.ts).
  });

  it("digitless z=+ is not a resume; under question it is a fill-ask (digitless-exponents.md#a-number-with-no-digits)", () => {
    const statement = resolveOf(ab("z+3 vuwalal. z=+ vayul."));
    assert.equal(statement.anaphors.some((a) => a.kind === "number"), false);
    assert.deepEqual(asksOf(ab("yel zogozelx g=+ vayul.")), [{ kind: "fillAsk", gaps: ["g=+"] }]);
  });

  it(ab("a range hook in -r under a question is a fill-ask blank (open-ranges.md#named-ranges)", "-r"), () => {
    assert.deepEqual(asksOf(ab("yel dorelx gragel oer grazal zazozon varal.")), [{ kind: "fillAsk", gaps: [ab("oer")] }]);
    assert.deepEqual(resolveOf(ab("yel zazozon aor zahelan varuyol.")).asks[0]?.gaps.map((gap) => gap.raw), [ab("aor")]);
    assert.equal(resolveOf(ab("yel zazozon oel zahelan varuyol.")).asks[0]?.kind, "yesNo");
    assert.equal(resolveOf(ab("zazozon oer zahelan vezuvel.")).asks[0]?.kind, "none");
  });

  it("asks by the outer of two stacked act words (more-turn-words.md#stacked-acts)", () => {
    assert.equal(resolveOf(ab("yel yal zar vabuvul dubogal.")).asks[0]?.kind, "fillAsk");
    assert.equal(resolveOf(ab("yal yel zar vegemal.")).asks[0]?.kind, "rhetorical");
    assert.equal(resolveOf(ab("yol yel vabuvul dubogal zawan.")).asks[0]?.kind, "rhetorical");
    assert.equal(resolveOf(ab("yul yol dubogal vabuvul.")).asks[0]?.kind, "none");
  });
});

describe("resolve — tag pronouns (tag-pronouns.md#naming-with-a-tag)", () => {
  function tags(text: string): string[] {
    return resolveOf(text)
      .anaphors.filter((a) => a.kind === "tag")
      .map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}`);
  }

  it("names the phrase right before it, and recalls it in any role", () => {
    assert.deepEqual(tags(ab("zodozel zwal dugedel dwol vayebel. zogozel dwar vayebel. zwar vowurol.")), [
      ab("zwal→zodozel"),
      ab("dwol→dugedel"),
      ab("dwar→zodozel"),
      ab("zwar→zodozel"),
    ]);
  });

  it("rides on the package, so a tagged phrase is one item and one filler", () => {
    const unit = parseText(ab("zodozel gamahum zwal vowurol.")).utterances[0]!.bodies[0]!.clause.units[0]!;
    const items = unit.kind === "np" ? unit.coord.parts[0]!.items : [];
    assert.deepEqual(items.map((item) => (item.kind === "package" ? item.package.tag?.raw : item.kind)), [ab("zwal")]);
  });

  it("introduces a new referent with no phrase before it", () => {
    assert.deepEqual(tags(ab("zwal bwol vezuyol. zwor dugedel vozedal.")), [ab("zwor→bwol")]);
  });

  it("tags each item of a list, and a tag listed first is new", () => {
    assert.deepEqual(tags(ab("zodozel zwal zogozel zwol zam vowurol. zwor veruvol.")), [ab("zwal→zodozel"), ab("zwol→zogozel"), ab("zwor→zogozel")]);
    assert.deepEqual(tags(ab("zwal zodozel zam vowurol. zwar veruvol.")), [ab("zwar→zwal")]);
  });

  it("names the item before it in a hosted list, where a `bl-` tag is a new item wherever it stands (locative-relations.md#locative-relations)", () => {
    // The tag after the list is the outer phrase's (`zodozel`), not an item's.
    assert.deepEqual(tags(ab("zodozel gedam blurahal gelazem bwol blogozel bwel bal zwal vowurol. zwor gonumul. zwer gamahum.")), [
      ab("bwol→blurahal"),
      ab("bwel→blogozel"),
      ab("zwal→zodozel"),
      ab("zwor→blurahal"),
      ab("zwer→blogozel"),
    ]);
    assert.deepEqual(tags(ab("zazozon hedam blurahal bwol blwel bal vowurol. zwor gelazem. zwer gamahum.")), [ab("bwol→blurahal"), ab("zwor→blurahal"), ab("zwer→blwel")]);
    assert.deepEqual(tags(ab("zohel gedam blwol blwel bal. zwor gelazem.")), [ab("zwor→blwol")]);
    assert.deepEqual(tags(ab("zazozon vowurol al blurahal bwol blogozel bwel bal. zwer gelazem.")), [ab("bwol→blurahal"), ab("bwel→blogozel"), ab("zwer→blogozel")]);
  });

  it("names a lone landmark or a hosted list's group, which a later recall stands for in any role", () => {
    const cases: [string, string[]][] = [
      [ab("zohel gorel blohahal bwol vowurol. zwor gelazem."), [ab("bwol→blohahal"), ab("zwor→blohahal")]],
      [ab("zazozon vowurol thahum blodozel gelazem bwol. zahelan dwor vayebel."), [ab("bwol→blodozel"), ab("dwor→blodozel")]],
      [ab("zazozon vowurol hewem blodozel gorel blogozel bwol. zwor gelazem."), [ab("bwol→blodozel"), ab("zwor→blodozel")]],
      [ab("zohel gedam blodozel bwel blogozel bal bwol vowurol. zwor gelazem. zwer gelazem."), [ab("bwel→blodozel"), ab("bwol→bal"), ab("zwor→bal"), ab("zwer→blodozel")]],
      [ab("zohel gorel blual gogozel bwol vowurol."), [ab("bwol→blual")]],
      [ab("zazozon vowurol hewem blodozel gelazem gamahum gal bwol. zwor gelazem."), [ab("bwol→blodozel"), ab("zwor→blodozel")]],
      // A recall right after a landmark is the clause's own word.
      [ab("zahelan zwal vowurol. zohel gorel blohahal bwar vowurol."), [ab("zwal→zahelan"), ab("bwar→zahelan")]],
      [ab("zahelan vowurol beyel bwon. zohel gorel blohahal bwon vowurol."), [ab("bwon→beyel"), ab("bwon→beyel")]],
    ];
    for (const [text, expected] of cases) assert.deepEqual(tags(text), expected, text);
  });

  it(ab("binds each member after a `zual` / `zuam` / `zul` fence, to the end of the sentence and through its stand-ins (universals-domains.md#bound-tags)"), () => {
    const bound = resolveOf(ab("zual gogozel zwal vezuvel thohem blarl zwar guzemel.")).anaphors.filter((a) => a.kind === "tag");
    assert.deepEqual(bound.map((a) => `${a.pronoun.raw}→${a.antecedent?.raw}${a.each ? " each" : ""}`), [ab("zwal→zual each", "zwal", "zual"), ab("zwar→zual")]);
    assert.deepEqual(tags(ab("zul gogozel zwal vezuvel thohem blarl zwar guzemel.")), [ab("zwal→zul"), ab("zwar→zul")]);
    // A sentence-final stand-in points to the next sentence, which is still inside the reach.
    assert.deepEqual(tags(ab("zual gogozel zwal vezuvel thohem blarl. zwar guzemel.")), [ab("zwal→zual"), ab("zwar→zual")]);
    assert.deepEqual(tags(ab("zual gogozel zwal vezuvel thohem blarl. zwar guzemel darl. zwar vowurol.")), [ab("zwal→zual"), ab("zwar→zual"), ab("zwar→zual")]);
    // A stand-in earlier in the written sentence takes the rest of that sentence as its content, so the reach covers it and stops there.
    assert.deepEqual(tags(ab("zazozon vowurol. zual gogozel zwal thohem blarl vezuvel zwar guzemel.")), [ab("zwal→zual"), ab("zwar→zual")]);
    assert.throws(() => parseText(ab("zual gogozel zwal thohem blarl vezuvel. zwar guzemel.")), /expires at the end of that sentence/);
    // A stand-in that ends the dependent carries the reach one sentence further; one that points back (-rth) carries nothing.
    assert.deepEqual(tags(ab("zual gogozel zwal vezuvel thohem blarl zwar vanam darl. zwar guzemel.")), [ab("zwal→zual"), ab("zwar→zual"), ab("zwar→zual")]);
    assert.throws(() => parseText(ab("zual gogozel zwal vanam darth. zwar guzemel.")), /expires at the end of that sentence/);
    // After an ordinary list, a tag still names the group and lasts.
    assert.deepEqual(resolveOf(ab("zodozel zogozel zam zwal vowurol. zwar veruvol.")).anaphors.filter((a) => a.kind === "tag").map((a) => a.each), [undefined, undefined]);
  });

  it("restores the earlier holder when a bound reach ends, and expires tags assigned inside it", () => {
    assert.deepEqual(tags(ab("zodozel zwal vowurol. zual gogozel zwal vezuvel. zwar guzemel.")), [ab("zwal→zodozel"), ab("zwal→zual"), ab("zwar→zodozel")]);
    assert.deepEqual(tags(ab("zazozon dodozel dwol vayebel. zual gogozel zwal dogozel dwol vayebel. dwor vezuvel.")), [ab("dwol→dodozel"), ab("zwal→zual"), ab("dwol→dogozel"), ab("dwor→dodozel")]);
    // With no earlier holder the tag is free again: a bare `zwan` has nothing to recall.
    assert.throws(() => parseText(ab("zual gogozel zwal vezuvel. zwan vowurol.")), /expires at the end of that sentence/);
  });

  it(ab("a bare -n only recalls, as -r does; a -n assigns only after a phrase (tag-pronouns.md#naming-with-a-tag)", "-n", "-r"), () => {
    assert.deepEqual(tags(ab("zeyel zwan vowurol. zwanx vehohel. zwan dodozel vayebel. zwar veruvol.")), [ab("zwan→zeyel"), ab("zwanx→zeyel"), ab("zwan→zeyel"), ab("zwar→zeyel")]);
    assert.deepEqual(tags(ab("zeyel zwan deyel dwon vezuyol. zwaon vowurol. zwanx veruvol.")), [ab("zwan→zeyel"), ab("dwon→deyel"), ab("zwaon→zeyel"), ab("zwanx→zeyel")]);
    // Over a -l holder too, as `zwar` (D-70 retired).
    assert.deepEqual(tags(ab("zodozel zwal vowurol. zwan vayebel.")), [ab("zwal→zodozel"), ab("zwan→zodozel")]);
    for (const text of [ab("zwan vowurol."), ab("zwanx vowurol."), ab("zwaon vowurol."), ab("zeyel zwan vowurol. zwaon veruvol.")]) {
      assert.throws(() => parseText(text), /needs that tag assigned/, text);
    }
  });

  it(ab("a bare `zwalx` brings in some new ones as A (tag-pronouns.md#naming-with-a-tag)"), () => {
    assert.deepEqual(tags(ab("zwalx vowurol. zwar veruvol.")), [ab("zwar→zwalx")]);
  });

  it("tags a whole group after a closed fence", () => {
    assert.deepEqual(tags(ab("zodozel zogozel zam zwal vowurol. zwar veruvol.")), [ab("zwal→zam"), ab("zwar→zam")]);
    const share = resolveOf(ab("zodozel zogozel zam zwal vowurol. zazozon dwam vayebel.")).anaphors.find((a) => a.pronoun.raw === ab("dwam"));
    assert.equal(share?.antecedent?.raw, ab("zam"));
  });

  it("tags a role pointer, which then stays put", () => {
    assert.deepEqual(tags(ab("zazozon vowurol. zwuzer zwal veruvol. zalazun vowurol. zwar vehohel.")), [ab("zwal→zwuzer"), ab("zwar→zwuzer")]);
  });

  it("recalls two tags at once with a stacked vowel, and shares their parts in one event", () => {
    const { anaphors } = resolveOf(ab("zodozel zwal zogozel zwol zam vowurol. zwaor veruvol. zazozon dwaom vayebel."));
    const pair = anaphors.find((a) => a.pronoun.raw === ab("zwaor"));
    assert.deepEqual(pair?.antecedents?.map((word) => word.raw), [ab("zodozel"), ab("zogozel")]);
    const share = anaphors.find((a) => a.pronoun.raw === ab("dwaom"));
    // The pair recall is each one's part in the run, the latest event both took part in.
    assert.deepEqual(share?.antecedents?.map((word) => word.raw), [ab("zwaor"), ab("zwaor")]);
    const one = resolveOf(ab("zodozel zwal zogozel zwol zam vowurol. zwaor veruvol. zazozon dwam vayebel.")).anaphors.find((a) => a.pronoun.raw === ab("dwam"));
    assert.equal(one?.antecedent?.raw, ab("zwaor"));
    // With no pair event since, the share still finds the event each took part in.
    const walk = resolveOf(ab("zodozel zwal zogozel zwol zam vowurol. zazozon dwaom vayebel.")).anaphors.find((a) => a.pronoun.raw === ab("dwaom"));
    assert.deepEqual(walk?.antecedents?.map((word) => word.raw), [ab("zodozel"), ab("zogozel")]);
    assert.deepEqual(tags(ab("zwal bwol vezuyol. zwaorx veruvol.")), [ab("zwaorx→zwal")]);
    assert.throws(() => parseText(ab("zazozon zwal vowurol. zalazun zwol veruvol. zahelan dwaom vayebel.")), ab(/tag -r, -m or a bare -n/, "-r, -m", "-n"));
  });

  it("retro-tags a resume, and a newer assignment takes the tag over", () => {
    assert.deepEqual(tags(ab("zodozel vowurol. dodozer dwol zazozon vayebel. zwor veruvol.")), [ab("dwol→dodozer"), ab("zwor→dodozer")]);
    assert.deepEqual(tags(ab("zodozel zwal vowurol. zogozel zwal veruvol. zwar vehohel.")), [ab("zwal→zodozel"), ab("zwal→zogozel"), ab("zwar→zogozel")]);
  });

  it("shares A's part in the latest earlier event A took part in, in whatever role", () => {
    const { anaphors } = resolveOf(ab("zazozon zwal dalazun vabuvul. zahelan dwam vayebel."));
    const share = anaphors.find((a) => a.pronoun.raw === ab("dwam"));
    assert.deepEqual([share?.antecedent?.raw, share?.part], [ab("zazozon"), ROLE.subject]);
    const object = resolveOf(ab("zazozon zwal vowurol. zalazun dwar vabuvul. zahelan dwam vayebel.")).anaphors.find((a) => a.pronoun.raw === ab("dwam"));
    assert.deepEqual([object?.antecedent?.raw, object?.part], [ab("dwar"), ROLE.object]);
  });

  it("keeps a tag through a topic change, and drops it after a goodbye", () => {
    assert.deepEqual(tags(ab("zazozon zwal vowurol. xodozel zodozen vayebel. zwar veruvol.")), [ab("zwal→zazozon"), ab("zwar→zazozon")]);
    assert.deepEqual(tags(ab("zazozon zwal vowurol. xavedam zodozel veruvol. zwar vehohel.")), [ab("zwal→zazozon"), ab("zwar→zazozon")]);
    assert.throws(() => parseText(ab("azozon. alazun. zazozon zwal vowurol. azozon. alazun. zahelan vowurol. zwar vehohel.")), ab(/tag -r, -m or a bare -n/, "-r, -m", "-n"));
  });

  it("rejects a recall or share with no assignment", () => {
    assert.throws(() => parseText(ab("zwar vowurol.")), ab(/tag -r, -m or a bare -n/, "-r, -m", "-n"));
    assert.throws(() => parseText(ab("zazozon dwam vayebel.")), ab(/tag -r, -m or a bare -n/, "-r, -m", "-n"));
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
    const text = ab("xazozon zalen dalazun vayebel. zalazur dalen vezuyol. zalen veruvol.");
    assert.deepEqual(topics(text), [ab("zalen→xazozon"), ab("dalen→xazozon"), ab("zalen→xazozon")]);
  });

  it("takes a role compound as the topic, and returns to it by whole stem", () => {
    assert.deepEqual(topics(ab("xwuzeduyol zazozon dalen vayebel. zalen veruvol.")), [ab("dalen→xwuzeduyol"), ab("zalen→xwuzeduyol")]);
    assert.deepEqual(topics(ab("xwuzeduyol. xazozon. xwuzeduyor. zalen veruvol.")), [ab("zalen→xwuzeduyor")]);
  });

  it("takes any compound as the topic", () => {
    assert.deepEqual(topics(ab("xuwedaxubudal zazozon dalen vayebel. zalen veruvol.")), [ab("dalen→xuwedaxubudal"), ab("zalen→xuwedaxubudal")]);
    assert.deepEqual(topics(ab("xazozoxalazun. zalen veruvol.")), [ab("zalen→xazozoxalazun")]);
  });

  it("takes a kind as the topic", () => {
    assert.deepEqual(topics(ab("xodozel zazozon dalen vayebel. zalen veruvol.")), [ab("dalen→xodozel"), ab("zalen→xodozel")]);
  });

  it("is not set by being named first, being the subject, or as for", () => {
    assert.throws(() => parseText(ab("zazozon vowurol. zalen vehohel.")), /topic pronoun/);
    assert.throws(() => parseText(ab("hehugom blazozon zalazun vowurol. zalen vehohel.")), /topic pronoun/);
  });

  it("holds through as for and a join, and a return restores it after a side topic", () => {
    assert.deepEqual(topics(ab("xazozon zalen vowurol. hehugom blalazun zodozel veruvol. zalen vehohel.")), [ab("zalen→xazozon"), ab("zalen→xazozon")]);
    assert.deepEqual(topics(ab("xazozon zalen vowurol. xavedam zodozel veruvol. er xazozor zalen vehohel.")), [ab("zalen→xazozon"), ab("zalen→xazozor")]);
  });

  it("is cleared by next and by the way, and by a goodbye", () => {
    assert.throws(() => parseText(ab("xazozon zalen vowurol. xavedam zodozel veruvol. zalen vehohel.")), /topic pronoun/);
    assert.throws(() => parseText(ab("xazozon zalen vowurol. xevewom zodozel veruvol. zalen vehohel.")), /topic pronoun/);
    assert.throws(() => parseText(ab("azozon. alazun. xazozon zalen vowurol. azozon. alazun. zalen vehohel.")), /topic pronoun/);
  });

  it("keeps the role pointers across a topic change (pronouns.md#role-pointers)", () => {
    assert.deepEqual(pointers(ab("zazozon vowurol. xalazun zwuzer vehohel.")), [ab("zwuzer→zazozon")]);
    assert.deepEqual(pointers(ab("zazozon vowurol. xazozor zalazun veruvol. zwuzer vehohel.")), [ab("zwuzer→zalazun")]);
    // A return to the current topic clears nothing either.
    assert.deepEqual(pointers(ab("xazozon zalazun vowurol. xazozor zwuzer vehohel.")), [ab("zwuzer→zalazun")]);
  });

  it("ends the role pointers and the resumes at a goodbye (pronouns.md#resume-r, pronouns.md#role-pointers)", () => {
    assert.throws(() => parseText(ab("alazuxan. zazozon vowurol. yaol alazuxun. zwuzer vehohel.")), /role pointer/);
    const resume = (text: string) => resolveOf(text).anaphors.find((a) => a.pronoun.raw === ab("zazozor"));
    assert.equal(resume(ab("alazuxan. zazozon vowurol. zazozor vehohel. yaol alazuxun."))?.antecedent?.raw, ab("zazozon"));
    // After the goodbye nothing earlier matches, so the resume is the Azozon you both know.
    assert.equal(resume(ab("alazuxan. zazozon vowurol. yaol alazuxun. zazozor vehohel."))?.antecedent, undefined);
  });

  it("takes a second greeting from one name as goodbye; the last of two sentences takes its period (word-endings.md#greeting, speech-moves.md#turn-y)", () => {
    assert.deepEqual(resolveOf(ab("azozon. azozon.")).goodbyes, [{ utteranceIndex: 0, bodyIndex: 1 }]);
    assert.throws(() => resolveOf(ab("azozon. azozon")), /needs its period/);
    // In a cite's words the cite's close ends the last sentence.
    assert.deepEqual(parse(ab("azozon. azozon"), tables, { cite: true }).resolve?.goodbyes, [{ utteranceIndex: 0, bodyIndex: 1 }]);
  });

  it("keeps a quote's words out of a resume's and a pointer's reach", () => {
    assert.equal(resolveOf(ab("zalazun vezuyol d[zodozel vowurol]. zodozer vehohel.")).anaphors.find((a) => a.pronoun.raw === ab("zodozer"))?.antecedent, undefined);
    assert.deepEqual(pointers(ab("zalazun vezuyol d[zazozon vowurol]. zwuzer vehohel.")), [ab("zwuzer→zalazun")]);
  });

  it("lets a return to a linker stand as that linker again", () => {
    const text = ab("xazozon zalazun vowurol. xahom zahelan vowurol. xahor zwuzer vehohel.");
    assert.deepEqual(pointers(text), [ab("zwuzer→zahelan")]);
    // It sets no topic, however many times it is resumed, and leaves an earlier topic as it was.
    assert.throws(() => parseText(ab("zazozon vowurol. xahom zahelan vowurol. xahor zalen vehohel.")), /topic pronoun/);
    assert.throws(() => parseText(ab("zazozon vowurol. xahom zahelan vowurol. xahor zodozel vowurol. xahor zalen vehohel.")), /topic pronoun/);
    assert.throws(() => parseText(ab("xevewom zazozon vowurol. xevewor zodozel vowurol. xevewor zalen vehohel.")), /topic pronoun/);
    assert.deepEqual(topics(ab("xazozon zalazun vowurol. xahom zahelan vowurol. xahor zodozel vowurol. xahor zalen vehohel.")), [ab("zalen→xazozon")]);
  });

  it("sets the topic on a return to a word of any kind", () => {
    // A verb, an adjective, a `/w/` word and an adverb: each return makes that thing the topic, as a noun's does.
    assert.deepEqual(topics(ab("zazozon vemowul. xemowur zalen gelazem.")), [ab("zalen→xemowur")]);
    assert.deepEqual(topics(ab("zarowel gerulol. xerulor zalen gelazem.")), [ab("zalen→xerulor")]);
    assert.deepEqual(topics(ab("zarowel welazem gerulol. xelazer zalen gelazem.")), [ab("zalen→xelazer")]);
    assert.deepEqual(topics(ab("zalazun hewem blazozon vemowul. xewer zalen gelazem.")), [ab("zalen→xewer")]);
    // It replaces an earlier topic, a role pointer reaches across it, and a later return brings the earlier topic back.
    assert.deepEqual(topics(ab("xazozon zalen vemowul. zalazun vabuvul. xemowur zalen vozumul.")), [ab("zalen→xazozon"), ab("zalen→xemowur")]);
    assert.deepEqual(pointers(ab("xazozon zalazun vemowul. xemowur zwuzer vozumul.")), [ab("zwuzer→zalazun")]);
    assert.deepEqual(topics(ab("zazozon vemowul. xemowur zalen gelazem. xazozor zalen vozumul.")), [ab("zalen→xemowur"), ab("zalen→xazozor")]);
  });

  it("leaves a written quote's interior out of the topic and the tags", () => {
    assert.deepEqual(topics(ab("xalazun zalazun vezuyol d[xazozon zalen zodozel vowurol]. zalen vehohel.")), [ab("zalen→xalazun")]);
    assert.throws(() => parseText(ab("zalazun vezuyol d[zazozon zwal vowurol]. zwar vehohel.")), ab(/tag -r, -m or a bare -n/, "-r, -m", "-n"));
  });

  it("takes -x on the topic pronoun, but never on the generic one", () => {
    assert.deepEqual(topics(ab("x@<Sam> zalen vowurol.")), [ab("zalen→x@<Sam>", "zalen")]);
    assert.deepEqual(topics(ab("x<odoze> zalen gamezem.")), [ab("zalen→x<odoze>", "zalen")]);
    assert.deepEqual(topics(ab("x@[onuren alazun] zalen vozuyel.")), [ab("zalen→x@[onuren alazun]", "zalen", "onuren alazun")]);
    assert.throws(() => parseText(ab("zeyenx vowurol.")), /generic pronoun/);
  });
});

describe("resolve — role anaphors (roles.md)", () => {
  it(ab("binds a role compound to the prior verb it names, in its part: zwuzozowor the conflict's doer, zwubozuyer the tell's recipient", "zwuzozowor", "zwubozuyer"), () => {
    const roles = (text: string) => resolveOf(text).anaphors.map((a) => `${a.kind} ${a.pronoun.raw} ${a.part}→${a.antecedent?.raw}`);
    assert.deepEqual(roles(ab("zar dugobon vozowol. zwuzozowor varunul.")), [ab("role zwuzozowor subject→vozowol", "zwuzozowor", "vozowol")]);
    assert.deepEqual(roles(ab("zazozon vozuyel. zwubozuyer varunul.")), [ab("role zwubozuyer extraNoun→vozuyel", "zwubozuyer", "vozuyel")]);
  });
});

describe("resolve — yes/no vs fill-ask (questions.md)", () => {
  it(ab("classifies yol zugobon vuwalal. as yes/no", "yol zugobon vuwalal"), () => {
    assert.deepEqual(asksOf(ab("yel zugobon vuwalal.")), [{ kind: "yesNo", gaps: [] }]);
  });

  it(ab("classifies yol zar vuwalal. as fill-ask", "yol zar vuwalal"), () => {
    assert.deepEqual(asksOf(ab("yel zar vuwalal.")), [{ kind: "fillAsk", gaps: [ab("zar")] }]);
    assert.deepEqual(resolveOf(ab("yel zar vuwalal.")).anaphors, []);
  });

  it(ab("orders fill-all gaps zar … dar", "zar", "dar"), () => {
    assert.deepEqual(asksOf(ab("yel zar veyol dar.")), [{ kind: "fillAsk", gaps: [ab("zar"), ab("dar")] }]);
  });

  it(ab("takes har for the when blank, and not after barely (special-values.md#special-number-as-verb-and-adverb)", "har"), () => {
    assert.deepEqual(asksOf(ab("yel zazozon vowurol har.")), [{ kind: "fillAsk", gaps: [ab("har")] }]);
    assert.deepEqual(asksOf(ab("yel zazozon vowurol wamezem har.")), [{ kind: "fillAsk", gaps: [ab("har")] }]);
    assert.deepEqual(asksOf(ab("yel zazozon vowurol wrawul har.")), [{ kind: "yesNo", gaps: [] }]);
    assert.deepEqual(asksOf(ab("yel zar vowurol wrawul har.")), [{ kind: "fillAsk", gaps: [ab("zar")] }]);
  });

  it(ab("gives a blank in a dorl dependent to the dependent, and one in a darl dependent to yol", "dorl", "darl", "yol"), () => {
    assert.deepEqual(asksOf(ab("yel zawan vanal derl zar vowurol.")), [{ kind: "yesNo", gaps: [], inner: [ab("zar")] }]);
    assert.deepEqual(asksOf(ab("yel zawan vevemel darl zar vowurol.")), [{ kind: "fillAsk", gaps: [ab("zar")] }]);
    assert.deepEqual(asksOf(ab("yel zar vanal derl zar vowurol.")), [{ kind: "fillAsk", gaps: [ab("zar")], inner: [ab("zar")] }]);
  });

  it(ab("gives a blank in a derl dependent to the dependent under a statement too (fill-ask-roles.md#blank-in-dependent)", "derl"), () => {
    assert.deepEqual(asksOf(ab("zazozon vanam derl zar vowurol.")), [{ kind: "none", gaps: [], inner: [ab("zar")] }]);
    assert.deepEqual(asksOf(ab("zazozon vanam darl zar vowurol.")), [{ kind: "none", gaps: [] }]);
  });

  it(ab("ends a derl dependent with its sentence, so a word of the next one is no blank of it", "derl"), () => {
    assert.deepEqual(asksOf(ab("zazozon vanam derl zar vowurol. zalazun vozuyel har.")), [{ kind: "none", gaps: [], inner: [ab("zar")] }]);
    assert.deepEqual(asksOf(ab("zazozon vanam derl zar vowurol. zar vozuyel.")), [{ kind: "none", gaps: [], inner: [ab("zar")] }]);
  });

  it(ab("gives a digitless number blank in a derl dependent to the dependent, as zar (fill-ask-roles.md#blank-in-dependent)", "derl", "zar"), () => {
    assert.deepEqual(asksOf(ab("yel zawan vanam derl drar zazozon vayebel.")), [{ kind: "yesNo", gaps: [], inner: [ab("drar")] }]);
    assert.deepEqual(asksOf(ab("yel zawan vanam derl dogozelx grar zazozon vayebel.")), [{ kind: "yesNo", gaps: [], inner: [ab("grar")] }]);
    assert.deepEqual(asksOf(ab("zalazun vanam derl drar zazozon vayebel.")), [{ kind: "none", gaps: [], inner: [ab("drar")] }]);
  });
});

describe("resolve — SHARED (comparatives.md / numbers.md)", () => {
  it("reads a SHARED word's role from the join: rank a scale, ae an equative, set a a distribute; two numbers make a scale, not a range", () => {
    const rows: [string, string[]][] = [
      [ab("zazozon zululon zol gomoldam."), [ab("scale zol gomoldam", "zol gomoldam")]],
      [ab("zululon zazozon zol hohevem vuwalal."), [ab("scale zol hohevem", "zol hohevem")]],
      [ab("zazozon zululon zoel gomoldam."), [ab("equative zoel gomoldam", "zoel gomoldam")]],
      [ab("zudaval zogozel zal gomoldam."), [ab("distribute zal gomoldam", "zal gomoldam")]],
      [ab("z+3 z+5 zaol gumedul."), [ab("scale zaol gumedul", "zaol gumedul")]],
      [ab("z+3 z+5 zol gumedul."), [ab("scale zol gumedul", "zol gumedul")]],
      [ab("z+3 z+5 zol"), []],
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
    assert.equal(landmarkOf(ab("zazozon vehohel el blohahal. zerxual vezuvel.")), ab("blohahal"));
    assert.equal(landmarkOf(ab("zazozon vehohel el blohahal. zexual bluzahal vezuvel. zarxar vowurol.")), ab("bluzahal"));
    assert.equal(landmarkOf(ab("zazozon vowurol halam blozulul. zerxual vezuvel.")), ab("blozulul"));
  });

  it("in-clause-hooks.md#hook-resume: a stacked point-back takes its own hook's landmark first, then the latest, none after a goodbye or as a range", () => {
    const pointBackOf = (text: string) => (resolveOf(text).pointBacks ?? []).map(({ hook, landmark }) => `${hook.raw} ${landmark.raw}`);
    for (const [own, back] of [[ab("oel"), ab("oer")], [ab("ual"), ab("uar")], [ab("uol"), ab("uor")]] as const) {
      assert.deepEqual(pointBackOf(ab(`zazozon vowurol ${own} blohahal. zalazun vehohel el bluzahal. zahelan vowurol ${back}.`)), [ab(`${back} blohahal`)]);
      assert.deepEqual(pointBackOf(ab(`zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zahelan vowurol ${back}.`)), [ab(`${back} bluzahal`)]);
      assert.deepEqual(pointBackOf(ab(`azozon. zazozon vowurol ${own} blohahal. azozon. zahelan vowurol ${back}.`)), []);
      assert.deepEqual(pointBackOf(ab(`zazozon vowurol ${own} blohahal. zalazun ${back} zahelan vowurol.`)), []);
      assert.equal(landmarkOf(ab(`zazozon vowurol ${own} blohahal. z${back}xual vezuvel.`)), ab("blohahal"));
      assert.throws(() => parseText(ab(`z${back}xual vezuvel.`)), /needs a landmark in play/);
    }
  });

  it("on /h/, takes only a time landmark", () => {
    assert.equal(landmarkOf(ab("zazozon vowurol halam blozulul. zalazun vehohel el blohahal. zawan vebal hurxal.")), ab("blozulul"));
    assert.equal(landmarkOf(ab("zazozon vowurol huxal blovulul. zawan vebal hurxal.")), ab("blovulul"));
  });

  it(ab("on /h/, takes a free hook's blarl under a time reading, and no noun a free hook takes", "blarl"), () => {
    for (const hook of [ab("ul"), ab("el"), ab("al")]) assert.equal(landmarkOf(ab(`zazozon vowurol ${hook} blarl zalazun vezuvel. zahelan hurxal vowurol.`)), ab("blarl"));
    assert.throws(() => parseText(ab("zazozon vowurol ul blohahal. zahelan hurxal vowurol.")), /needs a landmark in play/);
  });

  it("a goodbye takes the landmarks out of play, until a new one is named", () => {
    assert.throws(() => parseText(ab("azozon. zazozon vehohel el blohahal. azozon. zerxual vezuvel.")), /needs a landmark in play/);
    assert.throws(() => parseText(ab("azozon. zazozon vowurol halam blozulul. azozon. zawan vebal hurxal.")), /needs a landmark in play/);
    assert.equal(landmarkOf(ab("azozon. zazozon vehohel el blohahal. azozon. zalazun vehohel el bluzahal. zerxual vezuvel.")), ab("bluzahal"));
  });
});

describe("resolve — as-of resume (as-of.md#as-of)", () => {
  const snapshotsOf = (text: string) => resolveOf(text).anaphors.filter((bind) => bind.kind === "asOf").map((bind) => `${bind.pronoun.raw}→${bind.antecedent?.raw}`);

  it("takes the snapshot of the latest pair of its letter, in any later sentence", () => {
    assert.deepEqual(snapshotsOf(ab("zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", "zalazun henam", "vudurul. xazozon henar vowurol")), [ab("henar→bl_#22,7", "henar")]);
    assert.deepEqual(snapshotsOf(ab("zalazun haram henam bl_#22,7 vudurul. zazozon vowurol. zahelan haram henar vehohel.", "zalazun haram henam", "vudurul. zazozon vowurol. zahelan haram henar vehohel")), [ab("henar→bl_#22,7", "henar")]);
    // Either word, ledger or bookmark: the resume's own word says whether it claims the snapshot.
    assert.deepEqual(snapshotsOf(ab("zalazun hunom bl_#22,7 vudurul. xazozon henar vowurol.", "zalazun hunom", "vudurul. xazozon henar vowurol")), [ab("henar→bl_#22,7", "henar")]);
    assert.deepEqual(snapshotsOf(ab("zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.", "zazozon dohahal genam", "vayebel. xalazun dohahal genar vayebel")), [ab("genar→bl_#22,7", "genar")]);
    assert.deepEqual(snapshotsOf(ab("zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.")), [ab("wenar→b_#22,7", "wenar")]);
    assert.deepEqual(snapshotsOf(ab("zalazun thunom bl_#23,7 thomam vudurul. xazozon thunor thomam vowurol.", "zalazun thunom", "thomam vudurul. xazozon thunor thomam vowurol")), [ab("thunor→bl_#23,7", "thunor")]);
  });

  it("takes a new pair of its letter in place of the old one, and leaves another letter's pair alone", () => {
    assert.deepEqual(snapshotsOf(ab("zalazun henam bl_#22,7 vudurul. zazozon henam bl_#23,7 vowurol. zahelan henar vehohel.", "zalazun henam", "vudurul. zazozon henam", "vowurol. zahelan henar vehohel")), [ab("henar→bl_#23,7", "henar")]);
    assert.deepEqual(snapshotsOf(ab("zalazun henam bl_#22,7 vudurul. zazozon thenam bl_#23,7 thomam vowurol. zahelan henar vehohel.", "zalazun henam", "vudurul. zazozon thenam", "thomam vowurol. zahelan henar vehohel")), [ab("henar→bl_#22,7", "henar")]);
  });

  it("reads the pair outside an aside", () => {
    assert.deepEqual(snapshotsOf(ab("zalazun henam bl_#22,7 vudurul th(zazozon henar vowurol).", "zalazun henam", "vudurul", "zazozon henar vowurol")), []);
    const { asides } = resolveOf(ab("zalazun henam bl_#22,7 vudurul th(zazozon henar vowurol).", "zalazun henam", "vudurul", "zazozon henar vowurol"));
    assert.equal([...(asides?.values() ?? [])][0]?.asOf.get(ROLE.adverb)?.snapshot?.raw, "bl_#22,7");
  });

  it("is not a sentence with no earlier pair of its letter, or after a goodbye", () => {
    assert.throws(() => parseText(ab("zazozon henar vowurol.")), /as-of resume/);
    assert.throws(() => parseText(ab("zalazun henam bl_#22,7 vudurul. xazozon thenar thomam vowurol.", "zalazun henam", "vudurul. xazozon thenar thomam vowurol")), /as-of resume/);
    assert.throws(() => parseText(ab("azozon. alazun. zalazun henam bl_#22,7 vudurul. azozon. alazun. zazozon henar vowurol.", "azozon. alazun. zalazun henam", "vudurul. azozon. alazun. zazozon henar vowurol")), /as-of resume/);
  });

  it("is still read in the sentence a goodbye is said with, and ends at the move after it, as the landmarks do", () => {
    assert.deepEqual(snapshotsOf(ab("alazuxan. zalazun henam bl_#22,7 vudurul. alazuxan zazozon henar vowurol.", "alazuxan. zalazun henam", "vudurul. alazuxan zazozon henar vowurol")), [ab("henar→bl_#22,7", "henar")]);
    assert.throws(() => parseText(ab("alazuxan. zalazun henam bl_#22,7 vudurul. alazuxan zazozon vowurol. zahelan henar vehohel.", "alazuxan. zalazun henam", "vudurul. alazuxan zazozon vowurol. zahelan henar vehohel")), /as-of resume/);
  });
});

describe("resolve — fill answers (questions.md#fill-ask)", () => {
  const answersOf = (text: string) => (resolveOf(text).answers ?? []).map((a) => `${a.form}:${a.blanks.map((b) => b.raw).join(",")}`);

  it("ties a bare citation to one noun blank", () => {
    assert.deepEqual(answersOf(ab("yel zar vowurol. yal azozon.")), [ab("citation:zar", "zar")]);
    assert.deepEqual(answersOf(ab("yel dar zazozon vayebel. yal odozel.")), [ab("citation:dar", "dar")]);
    assert.deepEqual(answersOf(ab("yel zazozon vowurol bar. alazun.")), ["citation:bar"]);
    // A citation is a noun: it fills no adjective blank, and a `bl-` blank after a hook is answered with its hook.
    assert.deepEqual(answersOf(ab("yel gar zodozel. azozon.")), []);
    assert.deepEqual(answersOf(ab("yel zodozel om blar vowurol. alazun.")), []);
  });

  it("ties a short reply that keeps the blanks' letters (fill-ask-jobs.md#short-replies)", () => {
    assert.deepEqual(answersOf(ab("yel zar vowurol. yal zazozon zahelan zal.")), [ab("sameRole:zar", "zar")]);
    assert.deepEqual(answersOf(ab("yel dar zazozon vayebel. yal dodozel.")), [ab("sameRole:dar", "dar")]);
    assert.deepEqual(answersOf(ab("yel zar dar vayebel. yal zazozon dodozel.")), [ab("sameRole:zar,dar", "zar", "dar")]);
    // Two phrases a same-role word relates fill the blank's role together (same-role-words.md).
    assert.deepEqual(answersOf(ab("yel zar vowurol. yal zazozon ewem zahelan.")), [ab("sameRole:zar", "zar")]);
    // Any blank letter, past a polar word; after a `var` blank, a lone verb.
    assert.deepEqual(answersOf(ab("yel har zahelan vowurol. hanurul.")), [ab("sameRole:har", "har")]);
    // A `/w/` reply fills a `/w/` blank, so it grades the blank's host though the clause has two gradable words.
    assert.deepEqual(answersOf(ab("yel zazozon war guzemel gelazem vowurol. wal.")), ["sameRole:war"]);
    assert.deepEqual(answersOf(ab("yel har zahelan vowurol. yuol. hanurul.")), [ab("sameRole:har", "har")]);
    assert.deepEqual(answersOf(ab("yel zazozon vowurol bar. balazun.")), ["sameRole:bar"]);
    assert.deepEqual(answersOf(ab("yel var zazozon. vowurol.")), [ab("sameRole:var", "var")]);
    // A reply that is no blank answer fills nothing.
    assert.deepEqual(answersOf(ab("yel har zahelan vowurol. thomam.")), []);
  });

  it("ties nothing when the letters do not match the blanks, and rejects a short reply of another letter", () => {
    assert.deepEqual(answersOf(ab("yel zar dar vayebel. yal azozon.")), []);
    assert.throws(() => answersOf(ab("yel dar zazozon vayebel. yal zodozel.")), /keeps the blank's letter/);
    assert.deepEqual(answersOf(ab("yel zar vowurol. yal zazozon vowurol.")), []);
  });

  it("ties a number, or a counted noun, to a number blank (digitless-exponents.md#how-many)", () => {
    assert.deepEqual(answersOf(ab("yel dogozelx grar zazozon vayebel. yal ragel.")), [ab("citation:grar", "grar")]);
    assert.deepEqual(answersOf(ab("yel dogozelx grar zazozon vayebel. yal ogozelx gragel.")), [ab("citation:grar", "grar")]);
    assert.deepEqual(answersOf(ab("yel dogozelx grar zazozon vayebel. yal alazun.")), []);
    assert.deepEqual(answersOf(ab("yel dar zazozon varal. yal ragel.")), []);
  });

  it("ties a reply to a range blank: the ends' role, or a number (ranges.md, open-ranges.md#named-ranges)", () => {
    assert.deepEqual(answersOf(ab("yel zazozon aor zahelan varuyol. yal alazun.")), [ab("citation:aor", "aor")]);
    assert.deepEqual(answersOf(ab("yel zazozon aor zahelan varuyol. yal zalazun.")), [ab("sameRole:aor", "aor")]);
    assert.throws(() => answersOf(ab("yel zazozon aor zahelan varuyol. yal dalazun.")), /keeps the blank's letter/);
    assert.deepEqual(answersOf(ab("yel dorelx gragel oer grazal zazozon varal. yal ragel.")), [ab("citation:oer", "oer")]);
    assert.deepEqual(answersOf(ab("yel dorelx gragel oer grazal zazozon varal. yal orelx gragel.")), [ab("citation:oer", "oer")]);
    assert.deepEqual(answersOf(ab("yel zragel oer zrazal vezuvel. yal ragel.")), [ab("citation:oer", "oer")]);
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
    assert.deepEqual(asideOf(ab("zazozon g(zazozor vowurol) vozuyel.")).inner, [ab("zazozor→zazozon")]);
    assert.deepEqual(asideOf(ab("zazozon vowurol. zalazun vezuvel th(zazozor vehohel).")).inner, [ab("zazozor→zazozon")]);
  });

  it("lets the topic and a tag into an aside (quote-contents.md#topic-quotes)", () => {
    assert.deepEqual(asideOf(ab("x@<Sam> zalen vowurol th(zalen vezuvel).")).inner, [ab("zalen→x@<Sam>", "zalen")]);
    assert.deepEqual(asideOf(ab("zodogal zwal vowurol th(zwar vezuvel).")).inner, [ab("zwar→zodogal")]);
  });

  it("keeps a bound reach out of an aside (the aside row's boundTag cell blocks)", () => {
    assert.throws(() => asideOf(ab("zual gogozel zwal vezuvel th(zwar guzemel).")), /expires at the end of that sentence/);
  });

  it("points a hooked join's point-back in an aside to a landmark outside it (hooked-joins.md#hooked-joins-point-back)", () => {
    assert.deepEqual(asideOf(ab("zazozon vehohel el blohahal th(zerxual vezuvel).")).inner, [ab("zerxual→blohahal")]);
    assert.deepEqual(asideOf(ab("zazozon vehohel el blohahal. zalazun vowurol th(zerxual vezuvel).")).inner, [ab("zerxual→blohahal")]);
  });

  it("lets nothing out of an aside", () => {
    assert.deepEqual(asideOf(ab("zazozon vowurol th(zalazun vezuvel). zalazur vehohel.")).outer, [ab("zalazur→-")]);
    assert.throws(() => parseText(ab("zazozon vowurol th(zalazun vehohel el blohahal). zerxual vezuvel.")), /needs a landmark in play/);
  });
});
