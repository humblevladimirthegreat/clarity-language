/**
 * The round trip over the doc examples (docs/meta/realizer.md#round-trip) and its ratchet (`ratchet-files.ts`), on small
 * inputs; the whole-corpus ratchet check is `round-trip-ratchet.test.ts`. A failed trip counts under the key of every
 * part of every reading (`ratchetOf`), so its keys do not move as the realizer improves. When the counts improve, lower
 * the files to the new counts (`npm run round-trip -- --lower`).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { allGaps, realize, spellGloss, type Line } from "../realize/realize.js";
import { sameReadings } from "../interpret/equal.js";
import { project } from "../realize/meaning.js";
import { isPhrase, readTurn, TurnRejected } from "./corpus.js";
import { formatKeys } from "./ratchet-files.js";
import { checkRatchet, differenceIndex, firstDifference, lineId, lowerRatchet, okLine, ratchetOf, realizeViews, tripEntry, tripId, type Ratchet } from "./round-trip.js";

const tables = loadDefaultTables();

describe("round trip", () => {
  it("files a reading the realizer has no rule for as a noRule gap under its first key", () => {
    // A number on -r (digitless-exponents.md), which has no rule, filed under the reading's first frame, its act word.
    const [view] = project(readTurn("yel hrar zodozel veruvol", tables), tables);
    assert.ok(view && view.frames.length > 0, "no frame");
    const out = realize(view, tables);
    assert.ok("gap" in out && out.gap.kind === "noRule" && out.gap.key === view.frames[0]!.key, JSON.stringify(out));
  });

  it("spells a gloss, and files one that does not spell as a gap", () => {
    const yes = spellGloss("y-yes", "claim", tables);
    assert.ok("ageben" in yes && yes.gloss === "y-yes", JSON.stringify(yes));
    const bad = spellGloss("NOSUCH-gloss", "claim", tables);
    assert.ok("gap" in bad && (bad.gap.kind === "noSpell" || bad.gap.kind === "noParse"), JSON.stringify(bad));
  });

  it("realizes the bare clause in the default order, two new members too, since either order says the same (clause.md#direct-object-d)", () => {
    const cases: [string, string][] = [
      ["zodozel vowurol.", "zodozel vowurol."],
      ["zodozel gonumul dogozel vayebel.", "zodozel gonumul dogozel vayebel."],
      ["dogozel zodozel vayebel.", "zodozel dogozel vayebel."],
      ["dogozel zal godozel vayebel.", "dogozel zal godozel vayebel."],
      ["balazun zazozon daral varal.", "zazozon daral varal balazun."],
      ["zodozel vowurol hadurom.", "zodozel hadurom vowurol."],
      ["zodozel welazem gonumul vowurol.", "zodozel welazem gonumul vowurol."],
      ["zazozon gonumul hadurom.", "zazozon hadurom gonumul."],
      ["zawan dayan vayebel.", "zawan dayan vayebel."],
      ["dazozon vayebel.", "dazozon vayebel."],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), [want], text);
      assert.equal(sameReadings(text, want, tables).verdict, "same", text);
    }
  });

  it("realizes pronouns: generic, a resume as the resume, a role pointer as the role pointer, a new one as the noun it copies", () => {
    const cases: [string, string[]][] = [
      ["zeyen vezuvel.", ["zeyen vezuvel."]],
      ["zazozon vowurol. zazozor vehohel.", ["zazozon vowurol.", "zazozor vehohel."]],
      ["zazozon dalazun vayebel. zwuder veruvol.", ["zazozon dalazun vayebel.", "zwuder veruvol."]],
      ["zazozon dugedel vayebel. zalazun dwudel vayebel.", ["zazozon dugedel vayebel.", "zalazun dugedel vayebel."]],
      ["zayan dayar vebal.", ["zayan dayar vebal."]],
    ];
    for (const [text, want] of cases) {
      // Each line is spelled with the lines before it as context, as the round trip does, so a role pointer parses.
      const lines: Line[] = [];
      const out = project(readTurn(text, tables), tables).map((view) => {
        const one = realize(view, tables, { context: [...lines] });
        if (!("gap" in one)) lines.push(one);
        return one;
      });
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes numbers: in a role, as the predicate, and on a noun, each in its preferred writing", () => {
    const cases: [string, string][] = [
      ["zragel vezuvel.", "zragel vezuvel."],
      ["zazozon d+12 vayebel.", "zazozon d+12 vayebel."],
      ["zrugel vezuvel.", "zrugel vezuvel."],
      ["zanal grodol.", "zanal grodol."],
      ["zanal g+3.", "zanal gragel."],
      ["zalazun danal grogel varuyol.", "zalazun danal grogel varuyol."],
      ["zodozel grababal vezuvel.", "zodozel g+11 vezuvel."],
      ["zodozel gonumul g~+3 vezuvel.", "zodozel gonumul gragem vezuvel."],
      ["zanal grodon.", "zanal grodon."],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), [want], text);
      assert.equal(sameReadings(text, want, tables).verdict, "same", text);
    }
  });

  it("realizes lists: members then one join, a standalone join, a u denial, an everything join with its kind", () => {
    const cases: [string, string][] = [
      ["zazozon zalazun zal vowurol.", "zazozon zalazun zal vowurol."],
      ["zazozon dal vayebel.", "zazozon dal vayebel."],
      ["zual", "zual"],
      ["zual godozel dogozel vayebel.", "zual godozel dogozel vayebel."],
      ["dogozel zual godozel vayebel.", "dogozel zual godozel vayebel."],
      ["zuam gogozel guzemel.", "zuam gogozel guzemel."],
      ["zazozon zol", "zazozon zol"],
      ["vowurol veruvol vam.", "vowurol veruvol vam."],
      ["zazozon gamahum gul.", "zazozon gamahum gul."],
      // A later unnamed member on its own ending, which the reader keeps in the term's values.
      ["zodozel zogozel zal", "zodozel zogozel zal"],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view, i, all) => realize(view, tables, { phrase: isPhrase(text) && i === all.length - 1 }));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), [want], text);
      assert.equal(sameReadings(text, want, tables).verdict, "same", text);
    }
  });

  it("realizes a hooked join's bound, a SHARED word for each member, and respectively before the later join", () => {
    const cases: [string, string][] = [
      ["zemxual bluwen vezuvel.", "zemxual bluwen vezuvel."],
      ["zumxual blayan vezuvel.", "zumxual blayan vezuvel."],
      ["zalazun zexal blazozon vowurol.", "zalazun zexal blazozon vowurol."],
      ["zazozon zalazun zal gamahum.", "zazozon zalazun zal gamahum."],
      ["zazozon vowurol veruvol val hahunom.", "zazozon vowurol veruvol val hahunom."],
      ["zazozon zalazun zal gelazem gamezem wubam gal.", "zazozon zalazun zal gelazem gamezem wubam gal."],
      ["zazozon zalazun zal vowurol veruvol wubam val.", "zazozon zalazun zal vowurol veruvol wubam val."],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), [want], text);
      assert.equal(sameReadings(text, want, tables).verdict, "same", text);
    }
  });

  it("realizes hooks and relations: ranges, in-clause and extra-noun hooks, point-back and discourse hooks, relations, zones", () => {
    const cases: [string, string[]][] = [
      ["zalazun varal bazozon oel bahelan.", ["zalazun varal bazozon oel bahelan."]],
      ["zragel oel zrazal", ["zragel oel zrazal"]],
      ["zalazun wemem al zazozon vowurol.", ["zalazun wemem al zazozon vowurol."]],
      ["zazozon veruvol el vowurol.", ["zazozon veruvol el vowurol."]],
      ["zazozon abal zahelan vowurol.", ["zazozon abal zahelan vowurol."]],
      ["zazozon vavobol al blohahal.", ["zazozon vavobol al blohahal."]],
      ["zalazun ual blohahal veruvol al bledavol.", ["zalazun ual blohahal veruvol al bledavol."]],
      ["zazozon vehohel el blohahal. zalazun vehohel er.", ["zazozon vehohel el blohahal.", "zalazun vehohel er."]],
      ["zazozon vowurol. al zalazun vowurol.", ["zazozon vowurol.", "al zalazun vowurol."]],
      ["zazozon hanem blalazun vezuyol.", ["zazozon hanem blalazun vezuyol."]],
      ["zazozon vowurol uom thagom.", ["zazozon vowurol uom thagom."]],
      // An unnamed relation landmark on its own ending.
      ["zazozon vowurol hohom blezahol.", ["zazozon hohom blezahol vowurol."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view, i, all) => realize(view, tables, { phrase: isPhrase(text) && i === all.length - 1 }));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes a term's own ending, plural and citation: later list members, landmarks, -m and -r verbs, -ln, -x", () => {
    const cases: [string, string][] = [
      ["zazozon bozerom gradol vowurol.", "zazozon vowurol bozerom gradol."],
      ["zaxual bluzahal vezuvel el blohahal.", "zaxual bluzahal vezuvel el blohahal."],
      ["zazozoln vowurol.", "zazozoln vowurol."],
      ["zodozer vowurol.", "zodozer vowurol."],
      ["zazozonx vowurol.", "zazozonx vowurol."],
      ["zawanx vowurol.", "zawanx vowurol."],
      ["zazozon vozuyelx", "zazozon vozuyelx."],
      ["azozol", "azozol."],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), [want], text);
      assert.equal(sameReadings(text, want, tables).verdict, "same", text);
    }
  });

  it("realizes lists of several fences, no K, a standalone join as a landmark, and assigning tags and tag pronouns", () => {
    const cases: [string, string][] = [
      ["zual gogozel zul vezuvel.", "zual gogozel zul vezuvel."],
      ["zedudal zogudal zel zowulal zal vozedal.", "zedudal zogudal zel zowulal zal vozedal."],
      ["zul godozel vezuvel.", "zul godozel vezuvel."],
      ["zazozon vowurol el blual.", "zazozon vowurol el blual."],
      ["zexual blual vezuvel.", "zexual blual vezuvel."],
      ["zodozel zwal vowurol.", "zodozel zwal vowurol."],
      ["zodozel zwal zogozel zwol zam vowurol.", "zodozel zwal zogozel zwol zam vowurol."],
      ["zodozel zogozel zam zwal vowurol.", "zodozel zogozel zam zwal vowurol."],
      ["zual gogozel zwal vezuvel.", "zual gogozel zwal vezuvel."],
      ["zeyel zwan vowurol.", "zeyel zwan vowurol."],
      ["zwal vezuyol bwol.", "zwal vezuyol bwol."],
      ["zwalx vowurol.", "zwalx vowurol."],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), [want], text);
      assert.equal(sameReadings(text, want, tables).verdict, "same", text);
    }
  });

  it("places a frame that covers a later-placed frame first in the body, in the order the frames cover each other", () => {
    const cases: [string, string][] = [
      ["hwuvam zazozon vowurol thomam.", "hwuvam zazozon thomam vowurol."],
      ["hwuvam zual godozel vowurol.", "hwuvam zual godozel vowurol."],
      ["thul zual godozel vowurol.", "thul zual godozel vowurol."],
      ["zazozon vowurol thul hwuvam.", "thul zazozon vowurol hwuvam."],
      ["uom thagom zazozon vowurol haram.", "uom thagom zazozon haram vowurol."],
      ["thahum blozulul thomam zazozon vowurol.", "thahum blozulul zazozon thomam vowurol."],
      ["thebem thahum blozulul thomam zazozon vowurol.", "thebem thahum blozulul zazozon thomam vowurol."],
      ["thomam hwuvam zazozon vowurol thagom.", "thomam hwuvam zazozon thagom vowurol."],
      ["hwuvam zazozon vowurol thahum blozulul.", "hwuvam zazozon vowurol thahum blozulul."],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), [want], text);
      assert.equal(sameReadings(text, want, tables).verdict, "same", text);
    }
  });

  it("realizes comparatives: shared scale and equative words, bars, factors, number adverbs", () => {
    const cases: [string, string[]][] = [
      ["zazozon zalazun zol gamahum.", ["zazozon zalazun zol gamahum."]],
      ["zahelan zol guzemel.", ["zahelan zol guzemel."]],
      ["zazozon zalazun zol wohalal gamahum.", ["zazozon zalazun zol wohalal gamahum."]],
      ["zazozon zalazun zoem gobulel.", ["zazozon zalazun zoem gobulel."]],
      ["zalazun zazozon zoel hahunom vowurol.", ["zalazun zazozon zoel hahunom vowurol."]],
      ["zazozon thubom zol guzemel.", ["zazozon thubom zol guzemel."]],
      ["zazozon helam zol guzemel.", ["zazozon helam zol guzemel."]],
      ["zazozon zalazun zoel gelazem hradol.", ["zazozon zalazun zoel gelazem hradol."]],
      ["zalazun zazozon zoel gelazem hrudol.", ["zalazun zazozon zoel gelazem hrudol."]],
      ["zalazun vowurol hragel.", ["zalazun hragel vowurol."]],
      // A digitless scale word, from `values.scale`; a mid-word x compound; a fraction after a plain noun or a count.
      ["zazozon zalazun zol hral vowurol.", ["zazozon zalazun zol hral vowurol."]],
      ["zazozon thagom zol bral vavurol.", ["zazozon thagom zol bral vavurol."]],
      ["zuwedaxubudal", ["zuwedaxubudal"]],
      ["zedudal grugel vehohel.", ["zedudal grugel vehohel."]],
      ["zedudal gradol grugel vehohel.", ["zedudal gradol grugel vehohel."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view, i, all) => realize(view, tables, { phrase: isPhrase(text) && i === all.length - 1 }));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
    // A role compound on -r resumes its event, or one the listener already knows: it spells on its own as well
    // ([roles.md](../../docs/grammar/beginner/roles.md), its gloss keeps `←` with no antecedent).
    const role = project(readTurn("zazozon veduyol. zwuzeduyor vezuvel.", tables), tables).map((view) => realize(view, tables))[1];
    assert.ok(role && "ageben" in role && role.ageben === "zwuzeduyor vezuvel.", JSON.stringify(role));
  });

  it("realizes built words from values.built: role words, hook prefixes, numeric prefixes, label seams, listed hook compounds", () => {
    const cases: [string, string[]][] = [
      ["zwuzeduyol veruvol.", ["zwuzeduyol veruvol."]],
      ["zwuzodozexowurol veruvol.", ["zwuzodozexowurol veruvol."]],
      ["dwuhowurol vayebel.", ["dwuhowurol vayebel."]],
      ["zuoxuvuvul vowurol.", ["zuoxuvuvul vowurol."]],
      ["zazozon dradoxabewom vayebel.", ["zazozon dradoxabewom vayebel."]],
      ["zazozon dragemxezuyol vayebel.", ["zazozon dragemxezuyol vayebel."]],
      ["zahelan gruwuxahuyayel.", ["zahelan gruwuxahuyayel."]],
      ["zazozon venumuthol.", ["zazozon venumuthol."]],
      ["zazozon dezahol vowurolul.", ["zazozon dezahol vowurolul."]],
      ["zual gwuzowurol vozuyel.", ["zual gwuzowurol vozuyel."]],
      // A role word's stem takes its root's verb sense (`g-episode-agent-sit`, `g-episode-patient-see-able`), not its noun sense.
      ["zazozon dagayul gwuzehohel vayebel.", ["zazozon dagayul gwuzehohel vayebel."]],
      ["zodozel gwudayebexal.", ["zodozel gwudayebexal."]],
      // A party a built word hosts is its bl- word, right after it.
      ["zazozon venumuthel blalazun.", ["zazozon venumuthel blalazun."]],
      ["zalazun gonumuthael blerulal.", ["zalazun gonumuthael blerulal."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes act words, firm, soft and for now, stacked acts in order, each act's default order, calls and reactions", () => {
    const cases: [string, string[]][] = [
      ["yam zazozon vowurol.", ["yam zazozon vowurol."]],
      ["yur vowurol.", ["yur vowurol."]],
      // A question's verb second, a command's first with the receiver right after it.
      ["yel zazozon dubogal vabuvul.", ["yel zazozon vabuvul dubogal."]],
      ["yol bazozon varal.", ["yol varal bazozon."]],
      ["yul dubogal vabuvul.", ["yul dubogal vabuvul."]],
      // A stacked statement act is written; the first act word picks the order.
      ["yal yel zazozon vowurol.", ["yal yel zazozon vowurol."]],
      ["yol yel vabuvul dubogal zawan.", ["yol yel vabuvul zawan dubogal."]],
      ["yalon golowon.", ["yalon golowon."]],
      ["glolamam yalazun.", ["yalazun golamam."]],
      ["yazozon al zalazun vowurol.", ["yazozon al zalazun vowurol."]],
      ["yemel gelazem.", ["yemel gelazem."]],
      ["welazem yemem.", ["welazem yemem."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes polar words after the act words, and fill-ask blanks first in the body", () => {
    const cases: [string, string[]][] = [
      ["yaol.", ["yaol."]],
      ["yuom.", ["yuom."]],
      ["yaor zazozon vowurol.", ["yaor zazozon vowurol."]],
      ["yel yaol.", ["yel yaol."]],
      // The blank first, the rest in statement order; a blank that completes a word comes with it.
      ["yel dar zazozon vayebel.", ["yel dar zazozon vayebel."]],
      ["yel gar zodozel.", ["yel gar zodozel."]],
      ["yel doxar bluwen vuzuvem.", ["yel doxar bluwen vuzuvem."]],
      ["yel zer godozel vowurol.", ["yel zer godozel vowurol."]],
      ["yel zarx vowurol.", ["yel zarx vowurol."]],
      ["yel zahelan vowurol el blar.", ["yel el blar zahelan vowurol."]],
      ["yel abam zar zazozon vowurol.", ["yel abam zar zazozon vowurol."]],
      ["yel zar vowurol. yam azozon.", ["yel zar vowurol.", "yam azozon."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes MAY and the channels: after the roles, before a new member they cover, with a source or offset right after", () => {
    const cases: [string, string[]][] = [
      ["thomar verulal.", ["thomar verulal."]],
      ["zalazun thomam vudurul.", ["zalazun thomam vudurul."]],
      ["zalazun thebar vudurul.", ["zalazun thebar vudurul."]],
      ["thubom blral verulal.", ["thubom blral verulal."]],
      ["zalazun thubom blrul vudurul.", ["zalazun thubom blrul vudurul."]],
      ["zalazun thebam blazozon vudurul.", ["zalazun thebam blazozon vudurul."]],
      ["zazozon thevum blazurom grubal vowurol.", ["zazozon thevum blazurom grubal vowurol."]],
      // The earlier word covers the later (clause.md#which-covers-which).
      ["zodozel thevul vowurol.", ["zodozel thevul vowurol."]],
      ["thevul zodozel vowurol.", ["thevul zodozel vowurol."]],
      ["yel thubom blral verulal.", ["yel verulal thubom blral."]],
      // A holder on its seam (holder.md#naming-a-holder), placed as its stance word is.
      ["zalazun theyomeyelx vudurul.", ["zalazun theyomeyelx vudurul."]],
      ["theyomeyen zalazun vudurul.", ["zalazun theyomeyen vudurul."]],
      ["zazozon vowurol. zalazun theyomazozor vudurul.", ["zazozon vowurol.", "zalazun theyomazozor vudurul."]],
      // A stance list and a standalone stance join last (verb-and-stance-joins.md#stance-join-reach).
      ["zazozon vowurol thomam thul.", ["zazozon vowurol thomam thul."]],
      ["thomam zazozon vowurol thul.", ["zazozon thomam vowurol thul."]],
      // A mood word on one adjective (mood-on-one-adjective.md#mood-on-adjective).
      ["zazozon dahobal wevum gerulol vayebel.", ["zazozon dahobal wevum gerulol vayebel."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes phase, residue, notional and mirative words as stance words, and a carried frame by its source", () => {
    const cases: [string, string[]][] = [
      ["zazozon hawum vowurol.", ["zazozon hawum vowurol."]],
      ["zalazun thelol vudurul.", ["zalazun thelol vudurul."]],
      ["zazozon dalazun vevum huvum.", ["zazozon dalazun huvum vevum."]],
      ["zalazun thevum haram vudurul.", ["zalazun thevum haram vudurul."]],
      ["zalazun thugem themel vowurol.", ["zalazun thugem themel vowurol."]],
      // The later sentences keep NOTIONAL from the first (notional.md, evidentiality.md#carry-forward): no word of their own.
      ["zazozon theyum vowurol. zazozon vehohel.", ["zazozon theyum vowurol.", "zazozon vehohel."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes hinges after the outcome with their condition, a stacked hinge or CAUSE bare before it, and a hinge in a stance list", () => {
    const cases: [string, string[]][] = [
      ["zazozon vowurol thohem blerulal.", ["zazozon vowurol thohem blerulal."]],
      ["zazozon vowurol thezem blalazun.", ["zazozon vowurol thezem blalazun."]],
      ["zazozon vudurul thahur blerulal.", ["zazozon vudurul thahur blerulal."]],
      // *Only because* and CAUSE stack bare before the hinge that holds the condition (because-and-iff.md#choosing-a-hinge, cause.md#mechanism).
      ["zazozon vowurol thebem thahum blerulal.", ["zazozon vowurol thebem thahum blerulal."]],
      ["zazozon vowurol thewom thohem blerulal.", ["zazozon vowurol thewom thohem blerulal."]],
      // A word before the hinge covers it (clause.md#which-covers-which).
      ["zazozon vowurol thomam thezem blerulal.", ["zazozon thomam vowurol thezem blerulal."]],
      ["zazozon vowurol thahum blerulal thul.", ["zazozon vowurol thahum blerulal thul."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes time hinges on their letter with their time after them: after the outcome on the claim, with the adjectives on a noun", () => {
    const cases: [string, string[]][] = [
      ["zazozon vowurol herom blozulul.", ["zazozon vowurol herom blozulul."]],
      ["zazozon vehohel halam blozulul.", ["zazozon vehohel halam blozulul."]],
      // An as-of pair reads the same after the outcome (as-of.md#as-of), on `/h/` the clause's now, on `/th/` the stances'.
      ["zazozon henam bludurul vehohel.", ["zazozon vehohel henam bludurul."]],
      ["zazozon thenam bludurul thomam vehohel.", ["zazozon thomam vehohel thenam bludurul."]],
      ["zaral haram henam bludurul", ["zaral haram henam bludurul"]],
      ["zalazun dowurol galam blozulul vayebel.", ["zalazun dowurol galam blozulul vayebel."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view, i, all) => realize(view, tables, { phrase: isPhrase(text) && i === all.length - 1 }));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes restrictors after the verb with their occasions before them, first when they cover a frame, and on one adjective", () => {
    const cases: [string, string[]][] = [
      ["zazozon vowurol herulal hal.", ["zazozon vowurol herulal hal."]],
      ["zalazun vowurol hal.", ["zalazun vowurol hal."]],
      // A restrictor's place is free (clause.md#adverbs-h): `huam` before the verb reads the same after it.
      ["zazozon huam vowurol.", ["zazozon vowurol huam."]],
      ["zazozon vezuvel herulal hanurul ham.", ["zazozon vezuvel herulal hanurul ham."]],
      // A restrictor before MAY covers it (restrictors.md#always-hual), so it stays first.
      ["hual zazozon vowurol thomam.", ["hual zazozon thomam vowurol."]],
      ["zazozon vowurol hoexual blozulul.", ["zazozon vowurol hoexual blozulul."]],
      ["zazozon werulal wal guzemel.", ["zazozon werulal wal guzemel."]],
      ["zalazun wual guzemel.", ["zalazun wual guzemel."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes tone marks: one word's in front of it, the rest of the sentence's free-standing before the first word it colors", () => {
    const cases: [string, string[]][] = [
      ["! zazozon vowurol.", ["! zazozon vowurol."]],
      ["?! zalazun dodozel vayebel.", ["?! zalazun dodozel vayebel."]],
      ["! zazozon % dodozel vayebel.", ["! zazozon % dodozel vayebel."]],
      ["yel ? zazozon vowurol.", ["yel ? zazozon vowurol."]],
      ["yel yal ? zar dubogal vabuvul.", ["yel yal ? zar dubogal vabuvul."]],
      ["yazozon ! zalazun vowurol.", ["yazozon ! zalazun vowurol."]],
      // A word's own mark, inside its unit's bracket; on a blank, a predicate, an act word or a reaction.
      ["zazozon ?dodozel gelazel vayebel.", ["zazozon ?dodozel gelazel vayebel."]],
      ["yel ?!dar zawan vayebel.", ["yel ?!dar zawan vayebel."]],
      ["zodozel !gelazem.", ["zodozel !gelazem."]],
      ["!yel zazozon vowurol.", ["!yel zazozon vowurol."]],
      ["!yelazem.", ["!yelazem."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes sake words: on /th/ as stance words with a stake holder after them, on /w/ before their adjective, on /ɡ/ after a kept noun", () => {
    const cases: [string, string[]][] = [
      ["thudathumum.", ["thudathumum."]],
      ["zuwen vudurol thunatham thodethar.", ["zuwen thunatham thodethar vudurol."]],
      ["thomam thobathumaom blalazun.", ["thomam thobathumaom blalazun."]],
      ["zahelan vozuyel thobathel blwuzor.", ["zahelan thobathel blwuzor vozuyel."]],
      ["zedudal wodetham gohamul.", ["zedudal wodetham gohamul."]],
      ["zanal godethur guwathal.", ["zanal godethur guwathal."]],
      ["zanal godethur guwathal gal.", ["zanal godethur guwathal gal."]],
      ["zonal zezuyol zol gurothal.", ["zonal zezuyol zol gurothal."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes sake and feeling words as the predicate, and bars that are sake, say, ability or content words", () => {
    const cases: [string, string[]][] = [
      ["zanal guwathum.", ["zanal guwathum."]],
      ["zobewom guwathamam.", ["zobewom guwathamam."]],
      ["zonal wamezem wawethumem goyom blalazun.", ["zonal wamezem wawethumem goyom blalazun."]],
      ["zezuyol wohalal wuwathumael goyom.", ["zezuyol wohalal wuwathumael goyom."]],
      ["zedudal thobatham blalazun zol gohamul.", ["zedudal thobatham blalazun zol gohamul."]],
      ["zohahal hwuvol zoel gabobem.", ["zohahal hwuvol zoel gabobem."]],
      ["zalazun hodaxal zoel hadurom vowurol.", ["zalazun hodaxal zoel hadurom vowurol."]],
      ["zanal theguyom zol gagebem.", ["zanal theguyom zol gagebem."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes say words after the outcome with who has the say as a bl- word, and stance words on an ordinary root", () => {
    const cases: [string, string[]][] = [
      ["zazozon vowurol hwuvam.", ["zazozon vowurol hwuvam."]],
      ["zazozon vowurol hwuvam blalazun.", ["zazozon vowurol hwuvam blalazun."]],
      ["zazozon vezuyol bahelan balazun bal hwubar.", ["zazozon vezuyol bahelan balazun bal hwubar."]],
      ["zuwen vowurol hwezal blahelan.", ["zuwen vowurol hwezal blahelan."]],
      ["zazozon vowurol uom hwuvul.", ["zazozon vowurol uom hwuvul."]],
      ["thagebem zazozon vowurol.", ["zazozon thagebem vowurol."]],
      ["thewemum thevemem zodozel vowurol.", ["thewemum thevemem zodozel vowurol."]],
      ["zazozon hwuvam vowurol vul.", ["hwuvam zazozon vowurol vul."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      if (out.every((o) => "ageben" in o)) assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes intention and ability words as stance words, an ability vowel in the verb, and a holder seam after the roles", () => {
    const cases: [string, string[]][] = [
      ["zuwen thagom vowurol.", ["zuwen thagom vowurol."]],
      ["zalazun thalom dazozon vayebel.", ["zalazun dazozon thalom vayebel."]],
      ["zuwen thogem vozuyel.", ["zuwen thogem vozuyel."]],
      ["zazozon howam varuyol.", ["zazozon howam varuyol."]],
      ["hodaxol zazozon.", ["zazozon hodaxol."]],
      ["zazozon vozuyexal.", ["zazozon vozuyexal."]],
      ["zazozon thebalazozon blogorol thagom vezuyol.", ["zazozon thebalazozon blogorol thagom vezuyol."]],
      ["zonal gamahum theyomazozon.", ["zonal theyomazozon gamahum."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view) => realize(view, tables));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("realizes joins and same-role hooks on -n as names, the kind itself, a hook between two /ɡ/ words, and a recast on /h/", () => {
    const cases: [string, string[]][] = [
      ["zobodel zubudal zan", ["zobodel zubudal zan"]],
      ["zuan gedozel gedozem.", ["zuan gedozel gedozem."]],
      ["dedudal en dogudal", ["dedudal en dogudal"]],
      ["zazozon gadamul ol guzemel.", ["zazozon gadamul ol guzemel."]],
      ["zarowel gerulol. zazozon herulor varowem.", ["zarowel gerulol.", "zazozon herulor varowem."]],
    ];
    for (const [text, want] of cases) {
      const out = project(readTurn(text, tables), tables).map((view, i, all) => realize(view, tables, { phrase: isPhrase(text) && i === all.length - 1 }));
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
  });

  it("files a part the bare clause has no rule for under the reading's first key", () => {
    const out = project(readTurn("yel hrar zodozel veruvol", tables), tables).map((view) => realize(view, tables));
    assert.ok("gap" in out[0]! && out[0].gap.kind === "noRule" && out[0].gap.key === "edge:force", JSON.stringify(out));
  });

  it("collects every gap of a reading in --all-gaps mode: each failed part, a knock-on as nested, a word that does not spell", () => {
    const gapsOf = (text: string) => project(readTurn(text, tables), tables).flatMap((view) => allGaps(view, tables));
    // A clause term and its stand-in link with no rule: two gaps, where the default stops at the first.
    const several = gapsOf("zawan vebal huxal blarl zayan vavobol al blohahal.");
    assert.ok(new Set(several.map((g) => g.key)).size >= 2 && several.filter((g) => !g.nested).length >= 2, JSON.stringify(several));
    // A loan verb given a second frame with no rule (a view changed for the test: no doc example has a knock-on now): its
    // frames fail, which leaves the verb word as its spelling, which does not spell: that gap comes from the first, so it is nested.
    const [loan] = project(readTurn("zalazun dazozon v<google>.", tables), tables);
    const verb = loan!.claim!.verb!;
    assert.ok(verb.kind === "thing");
    (verb.frames ??= []).push({ family: "binder", key: "slot:none", values: {} });
    const knockOn = allGaps(loan!, tables);
    assert.ok(knockOn.some((g) => !g.nested) && knockOn.some((g) => g.nested && g.kind === "noSpell" && g.key === "term:thing"), JSON.stringify(knockOn));
    // A word that does not spell alone (the join hook `al` of a new member): a noSpell gap with that word's gloss as its detail.
    const word = gapsOf("zuvayal al zazozon");
    assert.ok(word.some((g) => g.kind === "noSpell" && g.detail === "including"), JSON.stringify(word));
    // The default still stops at the first gap.
    const [view] = project(readTurn("zawan vebal huxal blarl zayan vavobol al blohahal.", tables), tables);
    assert.ok("gap" in realize(view!, tables));
  });

  it("writes a verbless list's adjectives after their nouns, its join coming after them (joins.md#right-close), and a lone noun's as gl- (left-bound-adjectives.md)", () => {
    const trip = (text: string): string | undefined => {
      const readings = readTurn(text, tables);
      return tripEntry({ ageben: text, source: "test", readings, meanings: project(readings, tables) }, tables).realized;
    };
    assert.equal(trip("zodozel gamahum zogozel zal"), "zodozel gamahum zogozel zal");
    assert.equal(trip("glonumul zodozel"), "glonumul zodozel");
  });

  it("counts a failed trip in the ratchet under the keys of every reading, not only the one that failed", () => {
    const text = "dazozon vayebel. yel hrar zodozel veruvol";
    const readings = readTurn(text, tables);
    const trip = tripEntry({ ageben: text, source: "test", readings, meanings: project(readings, tables) }, tables);
    assert.equal(trip.verdict, "gap:noRule");
    assert.equal(trip.key, "edge:force", "the display key is the first gap's");
    assert.deepEqual(ratchetOf([trip]).keys, { claim: 1, "edge:force": 1, "lexReading:number": 1, "slot:newMember": 1 });
  });

  it("finds the first differing path of two canonical forms", () => {
    assert.equal(firstDifference(['{"a":1}', '{"b":{"c":[1,2]}}'], ['{"a":1}', '{"b":{"c":[1,3]}}']), "1.b.c.1");
    assert.equal(firstDifference(['{"a":1}'], ['{"a":1}', '{"a":2}']), "sentences");
    assert.equal(firstDifference(['{"a":1}'], ['{"a":1}']), "");
  });

  it("files a difference under its sentence's reading, the first when the counts differ, and throws on a path with no sentence", () => {
    assert.equal(differenceIndex("1.b.c.1"), 1);
    assert.equal(differenceIndex("sentences"), 0);
    assert.throws(() => differenceIndex(""), /no sentence index: ""/);
    assert.throws(() => differenceIndex("claim.roles"), /no sentence index: "claim.roles"/);
  });

  it("throws TurnRejected on a sentence or phrase the parser rejects", () => {
    assert.throws(() => readTurn("qqq.", tables), TurnRejected);
    assert.throws(() => readTurn("qqq", tables), TurnRejected);
  });

  it("ids a trip by its page and text, so it survives moving on its page, and lists it with its text", () => {
    const id = tripId({ source: "joins.md:12", ageben: "zazozon vayebel." });
    assert.equal(tripId({ source: "joins.md:90", ageben: "zazozon vayebel." }), id);
    assert.equal(tripId({ source: "joins.md:12 (swap roles)", ageben: "zazozon vayebel." }), id, "a variant's source names its page the same way");
    assert.notEqual(tripId({ source: "joins.md:12", ageben: "zazozon vayebel" }), id);
    assert.notEqual(tripId({ source: "clause.md:12", ageben: "zazozon vayebel." }), id);
    assert.match(id, /^joins\.md [0-9a-f]{10}$/);
    const line = okLine({ source: "joins.md:12", ageben: "zazozon\n  vayebel." });
    assert.equal(line, `${tripId({ source: "joins.md:12", ageben: "zazozon\n  vayebel." })} zazozon vayebel.`);
    assert.equal(lineId(line), tripId({ source: "joins.md:12", ageben: "zazozon\n  vayebel." }));
  });

  it("writes the key counts with a blank line between entries, and reads them back", () => {
    const keys = { a: 3, "b:c": 0 };
    assert.equal(formatKeys(keys), '{\n  "a": 3,\n\n  "b:c": 0\n}\n');
    assert.deepEqual(JSON.parse(formatKeys(keys)), keys);
    assert.equal(formatKeys({}), "{}\n");
  });

  const seen = (...lines: string[]): string[] => lines.map(lineId);

  it("lowers the ratchet, raises only an accepted key that had failures or is new, and drops a note once the key falls", () => {
    const ok = ["p 1 one", "p 2 two"];
    const stored = { ok, keys: { a: 3, b: 2, z: 0 }, accepted: { b: "1 → 2 (d0): old" } };
    const lowered = lowerRatchet(stored, { ok: [...ok, "p 3 three"], seen: seen(...ok, "p 3"), keys: { a: 4, b: 1 } });
    assert.ok(!("error" in lowered));
    assert.deepEqual(lowered.next, { ok: ["p 1 one", "p 2 two", "p 3 three"], keys: { a: 3, b: 1, z: 0 } });
    assert.deepEqual(lowered.rose, ["a rose 3 → 4"]);
    const accepted = lowerRatchet(stored, { ok, seen: seen(...ok), keys: { a: 4, b: 2 } }, ["a"], "trips get further", "d1");
    assert.ok(!("error" in accepted));
    assert.deepEqual(accepted.next, { ok, keys: { a: 4, b: 2, z: 0 }, accepted: { a: "3 → 4 (d1): trips get further", b: "1 → 2 (d0): old" } });
    assert.deepEqual(accepted.rose, []);
    for (const [key, now] of [["z", { z: 1 }], ["new", {}], ["a", { a: 3 }]] as const)
      assert.ok("error" in lowerRatchet(stored, { ok, seen: seen(...ok), keys: now }, [key], "r", "d"), key);
    // A key the file never held is a new part key on trips that already failed: accepted at its count, with its note.
    const added = lowerRatchet(stored, { ok, seen: seen(...ok), keys: { a: 3, b: 2, new: 2 } }, ["new"], "new link kind", "d2");
    assert.ok(!("error" in added));
    assert.deepEqual(added.next.keys, { a: 3, b: 2, new: 2, z: 0 });
    assert.equal(added.next.accepted?.["new"], "new → 2 (d2): new link kind");
    assert.deepEqual(added.rose, []);
    // A listed trip that is no longer ok stays listed and is named; one no longer in the corpus is dropped.
    const moved = lowerRatchet(stored, { ok: ["p 3 three"], seen: seen("p 1", "p 3"), keys: stored.keys });
    assert.ok(!("error" in moved));
    assert.deepEqual(moved.next.ok, ["p 1 one", "p 3 three"]);
    assert.deepEqual(moved.rose, ["ok trip no longer ok: p 1 one"]);
    // A note a union merge brought back no longer matches its key's count, and is dropped.
    const stale = lowerRatchet({ ...stored, accepted: { a: "2 → 5 (d0): stale", b: "1 → 2 (d0): old" } }, { ok, seen: seen(...ok), keys: stored.keys });
    assert.ok(!("error" in stale));
    assert.deepEqual(stale.next.accepted, { b: "1 → 2 (d0): old" });
  });

  it("checks the ratchet with --lower's comparison: fails on a risen key, a new key or a lost ok trip, not on a fallen key", () => {
    const ok = ["p 1 one", "p 2 two"];
    const stored = { ok, keys: { a: 3, b: 2, c: 1 }, accepted: { a: "2 → 3 (d0): trips get further" } };
    const risen = checkRatchet(stored, { ok, seen: seen(...ok), keys: { a: 4, b: 2, c: 1 } });
    assert.ok(risen.failed);
    assert.ok(risen.lines.includes("  a 3 → 4  (accepted: 2 → 3 (d0): trips get further)"), "a risen key shows its accepted note");
    const staleNote = checkRatchet({ ...stored, accepted: { a: "2 → 5 (d0): stale" } }, { ok, seen: seen(...ok), keys: { a: 4, b: 2, c: 1 } });
    assert.ok(staleNote.lines.includes("  a 3 → 4"), "a note that no longer applies is not shown");
    const added = checkRatchet(stored, { ok, seen: seen(...ok), keys: { a: 3, b: 2, c: 1, d: 2 } });
    assert.ok(added.failed);
    assert.ok(added.lines.includes("  d new (2)"));
    assert.deepEqual([risen.risen, added.risen], [["a"], ["d"]], "risen names each key that rose or is new");
    const fell = checkRatchet(stored, { ok: [...ok, "p 3 three"], seen: seen(...ok, "p 3"), keys: { a: 3, b: 1 } });
    assert.ok(!fell.failed, "a fallen key or a new ok trip is for --lower to record, not a failure");
    assert.deepEqual(fell.lines, ["ok 2 → 3", "fell (npm run round-trip -- --lower records them):", "  b 2 → 1", "  c 1 → 0", "  ok list: 1 new, 0 gone"]);
    const lost = checkRatchet(stored, { ok: ["p 2 two"], seen: seen(...ok), keys: stored.keys });
    assert.ok(lost.failed);
    assert.deepEqual(lost.lines, ["ok 2 → 1", "listed ok trips that are no longer ok:", "  p 1 one"]);
    const gone = checkRatchet(stored, { ok: ["p 2 two"], seen: seen("p 2"), keys: stored.keys });
    assert.ok(!gone.failed, "a listed trip no longer in the corpus is not a failure");
    assert.deepEqual(gone.lines, ["ok 2 → 1", "fell (npm run round-trip -- --lower records them):", "  ok list: 0 new, 1 gone"]);
    const cases: Ratchet[] = [
      { ok, seen: seen(...ok), keys: { a: 4, b: 2, c: 1 } },
      { ok, seen: seen(...ok), keys: { a: 3, b: 2, c: 1, d: 2 } },
      { ok: [...ok, "p 3 three"], seen: seen(...ok, "p 3"), keys: { a: 3, b: 1 } },
      { ok: ["p 2 two"], seen: seen(...ok), keys: stored.keys },
      { ok: ["p 2 two"], seen: seen("p 2"), keys: stored.keys },
    ];
    for (const now of cases) {
      const lowered = lowerRatchet(stored, now);
      assert.ok(!("error" in lowered));
      assert.equal(checkRatchet(stored, now).failed, lowered.rose.length > 0, "--check fails exactly when --lower names a rise");
    }
  });

  it("realizes a text to the same gloss whatever the prefix of its sentence ids, across sentence links, stand-ins and join members", () => {
    // What the idempotence step checked on a trip whose realized text is its source text.
    const texts = [
      "zual gogozel vezuvel thahum blarl. zogozer guzemel.",
      "zalazun vezuvel. thahum blarth thomam zazozon vowurol.",
      "zodozel vowurol xam zogozel veruvol. xahom zalazun vehohel.",
      "zazozon vayebel derl zalazun vowurol xel zahelan veruvol.",
      "yel zar vowurol. zazozon zahelan zal.",
    ];
    for (const text of texts) {
      const prefixed = realizeViews(project(readTurn(text, tables, "x"), tables), tables, isPhrase(text));
      const plain = realizeViews(project(readTurn(text, tables), tables), tables, isPhrase(text));
      assert.ok(!("gap" in prefixed) && !("gap" in plain), `${text}: a gap`);
      assert.equal(prefixed.gloss, plain.gloss, `${text}: the gloss changes with the prefix of its sentence ids`);
    }
  });
});
