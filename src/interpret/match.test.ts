import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { framePath, listStandings, match, readingTree } from "./match.js";
import { normalize } from "./normalize.js";
import { readText } from "./read.js";
import type { Claim, Reading } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const read = (gloss: string): Reading[] => readText(glossToAgeben(gloss, tables, index) + ".", tables);
const claim = (gloss: string): Claim => read(gloss)[0]!.claim;

describe("match", () => {
  it("roles match by letter, never by word order", () => {
    assert.ok(match(claim("z-Azozon | b-Alazun | v-pay"), claim("b-Alazun | z-Azozon | v-pay")));
    assert.equal(match(claim("z-Azozon | b-Alazun | v-pay"), claim("z-Alazun | b-Azozon | v-pay")), undefined);
  });

  it("pronouns.md#generic-pronoun: the generic pronoun matches the generic pronoun, and no name", () => {
    const generic = readText("zeyen vudurul.", tables)[0]!.claim;
    assert.ok(match(generic, readText("zeyen vudurul.", tables)[0]!.claim));
    assert.equal(match(generic, claim("z-Azozon | v-departure")), undefined);
  });

  it("pronouns.md#share: a share fits a share of the same part of the same event, and never the participant", () => {
    const last = (text: string): Claim => readText(text, tables).at(-1)!.claim;
    const punch = "zazozon dalazun vabuvul.";
    const share = last(`${punch} zahelan dwuzem vayebel.`);
    assert.ok(match(share, last(`${punch} zahelan dwuzem vayebel.`)));
    for (const other of [`${punch} zahelan dwuzer vayebel.`, `${punch} zahelan dazozon vayebel.`, `${punch} zahelan dwudem vayebel.`, `zazozon dalazun vayebel. zahelan dwuzem vayebel.`]) {
      assert.equal(match(share, last(other)), undefined, other);
      assert.equal(match(last(other), share), undefined, other);
    }
  });

  it("pronouns.md#whoever-it-was, role-parts.md#content-of-the-event: a pointer to a part of an event fits the same part of the same event, and neither the event nor the person", () => {
    const last = (text: string): Claim => readText(text, tables).at(-1)!.claim;
    const seen = last("dugedel vayebel. zwuzur veruvol.");
    assert.ok(match(seen, last("dugedel vayebel. zwuzur veruvol.")));
    // A later pointer reaches the same one, in whatever capacity.
    assert.ok(match(last("dugedel vayebel. zwuzur vehohel. zwuzer veruvol."), seen));
    assert.ok(match(last("dugedel vayebel. zwozur veruvol."), seen));
    for (const other of ["zayebel veruvol.", "zayebel vowurol. zayeber veruvol.", "dugedel vabuvul. zwuzur veruvol.", "dugedel vayebel. zazozon veruvol."]) {
      assert.equal(match(seen, last(other)), undefined, other);
      assert.equal(match(last(other), seen), undefined, other);
    }
    // One event's qualities stay apart, from each other and from who took part.
    const ran = (word: string): Claim => last(`zazozon veruvol. zahelan ${word} vayebel.`);
    const words = ["dwuger", "dwuher", "dwuther", "dwuwer", "dwuver", "dwuzer", "dwuzem", "dwoger"];
    for (const a of words) for (const b of words) assert.equal(match(ran(a), ran(b)) !== undefined, a === b, `${a} ${b}`);
    // Another way (`-l`) is no way named, and a pointer into its own sentence compares it once.
    assert.equal(match(ran("dwuhel"), ran("dwuhel")), undefined);
    assert.ok(match(ran("dwuhor"), ran("dwuhor")));
  });

  it("pronouns.md#share: two events of one text are one only as one reading", () => {
    const readings = readText("dugedel vayebel. zwuzur veruvol. dugedel vayebel. zwuzur veruvol. zwuzer veruvol.", tables);
    const [, first, , second, later] = readings.map((r) => r.claim);
    assert.equal(match(first!, second!), undefined);
    assert.ok(match(later!, second!));
  });

  it("already-still-yet.md#stage-of-change: a stage word on `/w/` keeps an adjective that is not yet or no longer so from saying the adjective", () => {
    const stated = (stage: string): Claim => readText(`zazozon dogozel ${stage}guzemel vayebel.`, tables)[0]!.claim;
    const plain = stated("");
    // *Still* and *already* sleepy say *sleepy*; *not yet* and *no longer* sleepy do not.
    for (const stage of ["wawum ", "wavel "]) assert.ok(match(plain, stated(stage)), stage);
    for (const stage of ["welom ", "wuvur "]) assert.equal(match(plain, stated(stage)), undefined, stage);
    // A stage asked for is the stage stated, whatever its ending; the plain adjective states none.
    assert.ok(match(stated("wuvum "), stated("wuvul ")));
    assert.equal(match(stated("wawum "), stated("wavem ")), undefined);
    assert.equal(match(stated("wawum "), plain), undefined);
  });

  it("can-and-cant.md#can-xa: the ability vowel built into an adjective fits `oda` on `/w/` before it, and neither fits the plain adjective", () => {
    // Matching reads normal readings, as the log gives them (normalize.ts).
    const stated = (text: string): Claim => normalize(readText(text, tables))[0]!.claim;
    for (const [a, b] of [
      ["zazozon gozuyexal.", "zazozon wodaxal gozuyel."],
      ["zalazun gwuzaruyoxam.", "zalazun wodaxam gwuzaruyom."],
      ["zazozon dogozel guzemexal vayebel.", "zazozon dogozel wodaxal guzemel vayebel."],
      ["zazozon dogozel gwuzaruyoxam vayebel.", "zazozon dogozel wodaxam gwuzaruyom vayebel."],
      // On a verbless claim's one role word the vowel is the claim's wrap, as on a verb: the word is the plain word.
      ["zalazun gwuzaruyoxam.", "zalazun gwuzaruyom."],
      ["zazozon gozuyexal.", "zazozon gozuyexul."],
    ] as const) {
      assert.ok(match(stated(a), stated(b)), `${a} ${b}`);
      assert.ok(match(stated(b), stated(a)), `${b} ${a}`);
    }
    // Row 61: what can be so does not say the adjective, nor the plain adjective what can be, and an ability asked for is
    // the ability stated, in either spelling; a plain quality with *can* is its verb's, which the plain quality is not.
    for (const [a, b] of [
      ["zazozon dogozel guzemel vayebel.", "zazozon dogozel wodaxam guzemel vayebel."],
      ["zazozon dogozel guzemel vayebel.", "zazozon dogozel guzemexal vayebel."],
      ["zazozon dogozel wodaxal guzemel vayebel.", "zazozon dogozel guzemexul vayebel."],
      ["zazozon gozuyexal.", "zazozon gozuyel."],
    ] as const) {
      assert.equal(match(stated(a), stated(b)), undefined, `${a} ${b}`);
      assert.equal(match(stated(b), stated(a)), undefined, `${b} ${a}`);
    }
    // Another root, another ending or another role part is another word.
    assert.equal(match(stated("zazozon dogozel guzemexal vayebel."), stated("zazozon dogozel gayebexal vayebel.")), undefined);
    assert.equal(match(stated("zalazun gwuzaruyoxam."), stated("zalazun wodaxal gwuzaruyol.")), undefined);
    assert.equal(match(stated("zalazun gwuzaruyoxam."), stated("zalazun garuyoxam.")), undefined);
  });

  it("spans.md#asides-th: an aside in the query asks nothing, on the claim, on a noun or on a describing word", () => {
    const stated = (text: string): Claim => readText(text, tables)[0]!.claim;
    const plain = stated("zodozel gerulol vowurol.");
    for (const query of ["zodozel gerulol vowurol th(zalazun vezuvel).", "zodozel gerulol g(zodozer vezuvel) vowurol.", "zodozel w(zazozon vezuyol) gerulol vowurol.", "zodozel gerulol vowurol h(hugowul)."]) {
      assert.ok(match(stated(query), plain), query);
    }
    assert.equal(match(stated("zodozel gerulol vowurol hugowul."), plain), undefined, "a plain word is part of the claim");
  });

  it("a role the query leaves out matches anything; the verb matches by root", () => {
    assert.ok(match(claim("z-Azozon | v-pay"), claim("z-Azozon | b-Alazun | v-pay")));
    assert.equal(match(claim("z-Azozon | v-walk"), claim("z-Azozon | v-pay")), undefined);
  });

  it("two verbs whose own roots differ still fit where another rule joins them: presence at a place, a recast, a number, a denied list", () => {
    const fits = (query: string, target: string): boolean => {
      const [q, t] = [query, target].map((text) => readText(text, tables).at(-1)!.claim);
      return match(q!, t!) !== undefined;
    };
    // predication.md#existence: at a place the query's existence verb asks nothing, and any other verb does.
    assert.ok(fits("zazozon vuzuvem al blohahal.", "zazozon al blohahal."));
    assert.ok(!fits("zazozon vehohel al blohahal.", "zazozon al blohahal."));
    // resume-sense.md#resuming-in-a-different-role: `vazozor` is the action of the sentence it resumes.
    assert.ok(fits("zalazun vehohel.", "zazozon vehohel. zalazun vazozor."));
    assert.ok(fits("zazozon vehohel. zalazun vazozor.", "zalazun vehohel."));
    assert.ok(!fits("zalazun vowurol.", "zazozon vehohel. zalazun vazozor."));
    // number-roles.md#number-as-verb-by-marker: a number fits by its value, in either spelling.
    assert.ok(fits("zazozon dodozel v+3.", "zazozon dodozel vragel."));
    assert.ok(!fits("zazozon dodozel v+3.", "zazozon dodozel v+5."));
    assert.ok(!fits("zazozon dodozel v+3.", "zazozon dodozel vehohel."));
    // joins.md#negation-u: a denied list of verbs holds each one, denied; an *and* list is no one verb.
    assert.ok(fits("zazozon vehohel.", "zazozon vehohel vowurol vul."));
    assert.ok(!fits("zazozon vezuvel.", "zazozon vehohel vowurol vul."));
    assert.ok(fits("zazozon vehohel vowurol val.", "zazozon vehohel vowurol val."));
    assert.ok(!fits("zazozon vehohel.", "zazozon vehohel vowurol val."));
  });

  it("stand-in-roles.md#speech-act-verbs: a speech-act verb's sentence is matched as its content, as the sentence after `darl` is", () => {
    const stated = (text: string): Claim => readText(text, tables).at(-1)!.claim;
    const query = stated("zazozon varn zalazun vehohel.");
    assert.ok(match(query, stated("zazozon varn zalazun vehohel.")));
    assert.equal(match(query, stated("zazozon varn zahelan vehohel.")), undefined);
    assert.equal(match(query, stated("zazozon vaorn zalazun vehohel.")), undefined);
    assert.ok(match(stated("zazozon varn darl zalazun vehohel."), query), "the verb with `darl` and its sentence is the same claim");
  });

  it("a role the target lacks is looked for only in its scope islands, never in another detail", () => {
    const [query, target] = ["zazozon dodozel balazun vayebel.", "zazozon dodozel aol blalazun vayebel."].map((text) => readText(text, tables)[0]!.claim);
    assert.equal(match(query!, target!), undefined);
  });

  it("a blank binds to the target's term in that role", () => {
    const binding = match(claim("y-question | z-wh | b-Alazun | v-pay"), claim("z-Azozon | b-Alazun | v-pay"));
    assert.deepEqual(
      binding && { blanks: binding.blanks.map((b) => [b.at, b.term.kind === "thing" && b.term.root]), switches: binding.switches },
      { blanks: [["z", "azozo"]], switches: [] },
    );
  });

  const said = (text: string): Claim => readText(text, tables)[0]!.claim;
  const binds = (query: string, target: string, options?: Parameters<typeof match>[2]): string[] | undefined =>
    match(said(query), said(target), options)?.blanks.map((b) => `${b.at}=${b.term.kind === "thing" ? b.term.root : b.term.kind}`);

  it("a blank binds only a term whose details hold its own", () => {
    assert.deepEqual(binds("yel zar gubulel vowurol.", "zodozel gubulel vowurol."), ["z=odoze"]);
    assert.equal(binds("yel zar gubulel vowurol.", "zodozel gugowul vowurol."), undefined);
    assert.equal(binds("yel zar gubulel vowurol.", "zalazun vowurol."), undefined);
    assert.deepEqual(binds("yel dar gubulel zazozon vayebel.", "zazozon dodozel gubulel vayebel."), ["d=odoze"]);
    assert.equal(binds("yel dar gubulel zazozon vayebel.", "zazozon dodozel vayebel."), undefined);
    // A relation with its landmark, and a blank on a hook's landmark.
    assert.deepEqual(binds("yel zar gobom blazozon vowurol.", "zodozel gobom blazozon vowurol."), ["z=odoze"]);
    assert.equal(binds("yel zar gobom blazozon vowurol.", "zodozel gobom blalazun vowurol."), undefined);
    assert.deepEqual(binds("yel el blar gubulel zahelan vowurol.", "zahelan vowurol el blohahal gubulel."), ["claim/detail.0/hosted=ohaha"]);
    assert.equal(binds("yel el blar gubulel zahelan vowurol.", "zahelan vowurol el blohahal."), undefined);
  });

  it("predication.md#property-is-adj: a verbless question's adjective fits the predicate of a claim with no verb", () => {
    assert.deepEqual(binds("yel zar gubulel.", "zalazun gubulel."), ["z=alazu"]);
    assert.equal(binds("yel zar gubulel.", "zalazun gugowul."), undefined);
    assert.equal(binds("yel zar gubulel.", "zalazun vowurol."), undefined);
    assert.deepEqual(binds("yel zar gubulel.", "zodozel gubulel vowurol."), ["z=odoze"]);
    assert.deepEqual(binds("yel zar gubulel gugowul.", "zodozel gubulel gugowul."), ["z=odoze"]);
    assert.equal(binds("yel zar gubulel gugowul.", "zodozel gugowul."), undefined);
    // A denied predicate comes back with its denial.
    const denied = match(said("yel zar gubulel."), said("zahelan gubulel gul."));
    assert.deepEqual([denied?.blanks.length, denied?.listFrames?.map((f) => f.frame.key)], [1, ["joinSeries:not"]]);
  });

  it("a blank with details binds a list whose SHARED words or members all say them, and one member only under infer", () => {
    assert.deepEqual(binds("yel zar gubulel vezuvel.", "zodozel gubulel zogozel gubulel zal vezuvel."), ["z=list"]);
    assert.deepEqual(binds("yel zar gubulel vezuvel.", "zodozel zogozel zal gubulel vezuvel."), ["z=list"]);
    const one = "zodozel gubulel zazozon zal vezuvel.";
    assert.equal(binds("yel zar gubulel vezuvel.", one), undefined);
    assert.deepEqual(binds("yel zar gubulel vezuvel.", one, { switches: { infer: true } }), ["z/0=odoze"]);
    const denied = match(said("yel zar gubulel vezuvel."), said("zodozel gubulel zul vezuvel."));
    assert.deepEqual([denied?.blanks.map((b) => b.at), denied?.listFrames?.length], [["z/0"], 1]);
  });

  it("hooked-joins.md#hooked-joins: a bound on a blank fits a list with the same hook and landmark", () => {
    assert.deepEqual(binds("yel zexar blohahal vezuvel.", "zexual blohahal vezuvel."), ["z=list"]);
    assert.equal(binds("yel zexar bluzahal vezuvel.", "zexual blohahal vezuvel."), undefined);
    assert.equal(binds("yel zexar blohahal vezuvel.", "zalazun vezuvel."), undefined);
  });

  it("a detail that only shapes the question is not compared: a plain count beside a verb, and a rank blank's scale", () => {
    assert.deepEqual(binds("yel zar grazal vowurol.", "zalazun vowurol."), ["z=alazu"]);
    assert.deepEqual(binds("yel zor gugowul vowurol.", "zalazun vowurol."), ["z=alazu"]);
    // With nothing else asked, the count or the scale is the question.
    assert.deepEqual(binds("yel zar grazal.", "zodozelx grazal."), ["z=odoze"]);
    assert.equal(binds("yel zar grazal.", "zalazun gubulel."), undefined);
    assert.deepEqual(binds("yel zor gugowul.", "zazozon zalazun zol gugowul."), ["z=list"]);
    assert.equal(binds("yel zar gugowul.", "zazozon zalazun zol gugowul."), undefined);
    // *How many?* binds its number.
    assert.deepEqual(binds("yel zar grar vowurol.", "zodozelx grazal vowurol."), ["z/detail.0/number=number", "z=odoze"]);
  });

  it("`joins` leaves to the caller what the term does not say, when the query says more than its blank", () => {
    const left = (query: string, target: string) => match(said(query), said(target), { joins: true })?.unsaid?.map((u) => u.detail.values["root"]);
    assert.deepEqual(left("yel zar gubulel vowurol.", "zalazun vowurol."), ["ubule"]);
    assert.equal(match(said("yel zar gubulel."), said("zalazun vowurol."), { joins: true }), undefined);
    const held = match(said("yel zar gubulel vowurol."), said("zodozel gubulel vowurol."), { joins: true });
    assert.deepEqual([held?.blanks.length, held?.unsaid], [1, undefined]);
  });

  it("the query's details are a subset of the target's", () => {
    assert.ok(match(claim("z-Azozon | v-walk"), claim("z-Azozon | v-walk | h-two")));
    assert.equal(match(claim("z-Azozon | v-walk | h-two"), claim("z-Azozon | v-walk")), undefined);
  });

  it("a nested reading's path holds the frames of the reading that contains it", () => {
    const readings = read("z-Azozon | v-departure | [th-if | bl-that-clause] | z-Alazun | v-pay");
    const tree = readingTree(readings);
    const inner = [...tree.keys()].find((r) => tree.get(r))!;
    const path = framePath(inner, tree);
    assert.deepEqual(
      path.frames.map((f) => f.frame.family),
      ["hinge"],
    );
    assert.equal(path.readings[1], inner);
  });

  it("a number range's nested span details are walked, and hold no reading", () => {
    const readings = readText("zazozon dodozelx grawal uel grazal vayebel.", tables);
    assert.deepEqual([...readingTree(readings)], [[readings[0], undefined]]);
  });
});

describe("match: switches", () => {
  const readRaw = (text: string): Reading => readText(text, tables)[0]!;
  const via = (query: string, target: Reading, infer = true): string[] | undefined =>
    match(claim(query), target.claim, { switches: { infer }, targetSite: { reading: target } })?.switches;

  it("universals-domains.md#universals-domains-generics: closed zual + kind holds of an instance; open, denied, or collective does not", () => {
    const every = read("[z-everything | g-cat] | v-sleep")[0]!;
    assert.equal(via("z-cat | v-sleep", every, false), undefined);
    assert.deepEqual(via("z-cat | v-sleep", every), ["infer"]);
    assert.equal(via("z-dog | v-sleep", every), undefined);
    assert.equal(via("z-cat | v-sleep", readRaw("zuam gogozel vezuvel.")), undefined);
    assert.equal(via("z-cat | v-sleep", readRaw("zual gogozel zul vezuvel.")), undefined);
    assert.equal(via("z-cat | v-sleep", readRaw("zual gogozel vezuvelx.")), undefined);
  });

  it("numbers match by value: the written and the spoken count are one number", () => {
    const spoken = readRaw("zogozel gragel.");
    assert.deepEqual(match(readRaw("zogozel g+3.").claim, spoken.claim)?.switches, []);
    assert.equal(match(readRaw("zogozel gradol.").claim, spoken.claim), undefined);
    // Three are about three, and *about three* need not be three (looser.ts).
    assert.deepEqual(match(readRaw("zogozel gragem.").claim, spoken.claim)?.switches, []);
    assert.equal(match(spoken.claim, readRaw("zogozel gragem.").claim), undefined);
  });

  it("open-ranges.md#rays, ranges.md#number-ranges: under infer a ray or a range fits a stated value of its unit and kind that lies in it", () => {
    const fits = (query: string, target: string, infer = true): string[] | undefined => match(readRaw(query).claim, readRaw(target).claim, { switches: { infer } })?.switches;
    const walks = (amount: string): string => `zazozon bozerom ${amount} vowurol.`;
    const queries = { moreThan5: "grawal uel grazal", atMost5: "gruwal oel grazal", from3to5: "gragel oel grazal" };
    // Each query against 7, 5, 4 and 3 meters: more than 5 leaves 5 out, at most 5 and 3 to 5 keep both ends.
    const expected: Record<keyof typeof queries, boolean[]> = { moreThan5: [true, false, false, false], atMost5: [false, true, true, true], from3to5: [false, true, true, true] };
    const stated = ["grarel", "grazal", "grahul", "gragel"];
    for (const [name, query] of Object.entries(queries) as [keyof typeof queries, string][]) {
      stated.forEach((amount, i) => {
        assert.deepEqual(fits(walks(query), walks(amount)), expected[name][i] ? ["infer"] : undefined, `${name} / ${amount}`);
        // With infer off, a comparison fits no stated value.
        assert.equal(fits(walks(query), walks(amount), false), undefined, `${name} / ${amount}, infer off`);
      });
    }
    // A count on a counted noun: five or more cats.
    assert.deepEqual(fits("zogozelx grazal oel grawal vuzuvem.", "zogozelx grarel vuzuvem."), ["infer"]);
    assert.equal(fits("zogozelx grazal oel grawal vuzuvem.", "zogozelx gragel vuzuvem."), undefined);
    // Another unit (hours), another kind of number (the 7th), an *about* amount, a vague or a digitless amount: no fit.
    for (const target of [walks("grarel").replace("bozerom", "bugorum"), walks("grorel"), walks("grarem")]) {
      assert.equal(fits(walks(queries.moreThan5), target), undefined, target);
    }
    for (const target of ["zogozelx thubom zol gral vuzuvem.", "zogozelx gral vuzuvem."]) {
      assert.equal(fits("zogozelx grazal oel grawal vuzuvem.", target), undefined, target);
    }
    // vague-amounts.md#vague-amounts: a vague amount as the query states no value, so no stated value meets it.
    assert.equal(fits("zogozelx thubom zol gral vuzuvem.", "zogozelx grarel vuzuvem."), undefined);
    // A range fits the same range as said, and not as a stated value.
    assert.deepEqual(fits(walks(queries.from3to5), walks(queries.from3to5)), []);
    assert.equal(fits(walks("grahul"), walks(queries.from3to5)), undefined);
  });

  it("numeric-derivation.md#numeric-derivation: a numeric prefix is part of the kind; widen lets one that keeps the kind answer for its root", () => {
    const widen = (query: string, target: string, on: boolean): string[] | undefined =>
      match(readRaw(query).claim, readRaw(target).claim, { switches: { widen: on }, lexicon: tables })?.switches;
    const three = "zazozon dragexezuyol vayebel.";
    // A five-part dialogue is not a three-part one, with or without widen; the same body matches as said.
    for (const on of [false, true]) assert.equal(widen("zazozon drazaxezuyol vayebel.", three, on), undefined);
    assert.deepEqual(widen(three, three, false), []);
    // Three parts are about three, and never the other way round.
    assert.deepEqual(widen("zazozon dragemxezuyol vayebel.", three, false), []);
    assert.equal(widen(three, "zazozon dragemxezuyol vayebel.", true), undefined);
    // A part count keeps the kind: a three-part dialogue is a dialogue, but only under widen.
    assert.equal(widen("zazozon dezuyol vayebel.", three, false), undefined);
    assert.deepEqual(widen("zazozon dezuyol vayebel.", three, true), ["widen"]);
    // A bare target never answers a prefixed question.
    assert.equal(widen(three, "zazozon dezuyol vayebel.", true), undefined);
    // Quasi- does not keep the kind: a quasi-dialogue is no dialogue, even under widen.
    assert.equal(widen("zazozon dezuyol vayebel.", "zazozon druwuxezuyol vayebel.", true), undefined);
    // The page's own pair fails before the prefix too: the bare predicate's detail is `slot:adj`, not the prefix's.
    assert.equal(widen("zahelan gahuyayel.", "zahelan gruwuxahuyayel.", true), undefined);
  });

  it("generalize takes the query's compound by its head, and never both compounds at once", () => {
    const holds = (what: string): Claim => claim(`z-dog | d-${what} | v-hold`);
    const via = (query: string, target: string): string[] | undefined => match(holds(query), holds(target), { switches: { widen: true, generalize: true }, lexicon: tables })?.switches;
    assert.deepEqual(via("textbook", "book"), ["generalize"]);
    assert.deepEqual(via("book", "textbook"), ["widen"]);
    assert.deepEqual(via("textbook", "textbook"), []);
    assert.equal(via("textbook", "dictionary"), undefined);
    assert.equal(match(holds("textbook"), holds("book"), { switches: { widen: true }, lexicon: tables }), undefined);
  });

  it("measures match by unit and amount", () => {
    const walked = readRaw("zazozon bozerom gradol vowurol.");
    assert.ok(match(readRaw("zazozon bozerom g+2 vowurol.").claim, walked.claim));
    assert.equal(match(readRaw("zazozon bozerom gragel vowurol.").claim, walked.claim), undefined);
  });

  it("a speaker or listener term fits only the same turn's person, when both sites name one", () => {
    const i = claim("z-speaker | v-walk");
    const you = claim("z-listener | v-walk");
    assert.ok(match(i, i, { querySite: { speaker: "sp(a)" }, targetSite: { speaker: "sp(a)" } }));
    assert.equal(match(i, i, { querySite: { speaker: "sp(a)" }, targetSite: { speaker: "sp(b)" } }), undefined);
    assert.equal(match(you, you, { querySite: { listener: "listener(0)" }, targetSite: { listener: "listener(1)" } }), undefined);
    // R4a-8: a listener its site names as another speaker is that speaker; R4a-7: `zaya` is its site's `we` term.
    assert.ok(match(i, you, { querySite: { speaker: "sp(a)" }, targetSite: { listener: "sp(a)" } }));
    assert.equal(match(i, you, { querySite: { speaker: "sp(a)" }, targetSite: { listener: "sp(b)" } }), undefined);
    // A caller that does not know the turns (ask with no persons on its sites) fits any term of the kind.
    assert.ok(match(i, i));
    assert.ok(match(i, i, { querySite: {}, targetSite: { speaker: "sp(b)" } }));
  });
});

describe("match: a stance list's join series", () => {
  const withSeries = (values: Record<string, string>): Reading =>
    ({ stanceLists: [{ kind: "stanceList", key: "joinSeries:zz", values, members: [] }] }) as unknown as Reading;

  it("an unknown series throws instead of reading as listed", () => {
    const reading = withSeries({ series: "zz" });
    reading.stanceLists![0]!.members = [{ family: "plan" } as never];
    assert.throws(() => listStandings(reading), /unknown join series `zz`/);
  });

  it("a list with no series throws", () => {
    assert.throws(() => listStandings(withSeries({})), /has no join series/);
  });
});
