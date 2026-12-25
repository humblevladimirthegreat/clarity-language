/**
 * The round trip over the doc examples (docs/meta/round-trip.md) and its ratchet (`ratchet-files.ts`), on small
 * inputs; the whole-corpus ratchet check is `round-trip-ratchet.test.ts`. A failed trip counts under the key of every
 * part of every reading (`ratchetOf`), so its keys do not move as the realizer improves. When the counts improve, lower
 * the files to the new counts (`npm run round-trip -- --lower`).
 */
import assert from "node:assert/strict";
import { before, describe, it } from "node:test";

import { warmRealizer } from "../forms/lean-test-tables.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { allGaps, realize, spellGloss, type Line } from "../realize/realize.js";
import { sameReadings } from "../interpret/equal.js";
import { project } from "../realize/meaning.js";
import { isPhrase, readTurn, TurnRejected } from "./corpus.js";
import { formatKeys } from "./ratchet-files.js";
import { checkRatchet, differenceIndex, firstDifference, gapsInTurn, lineId, lowerRatchet, okLine, ratchetOf, realizeViews, tripEntry, tripId, type Ratchet } from "./round-trip.js";

before(warmRealizer);

const tables = loadDefaultTables();

describe("round trip", () => {
  it("files a reading the realizer has no rule for as a noRule gap under its first key", () => {
    // A lateral's landmark on -r (viewpoint.md), which has no rule, filed under the reading's first frame, its act word.
    const out = project(readTurn("yel zalazun honuhother blohel vehohel", tables), tables).map((view) => realize(view, tables));
    assert.deepEqual(out, [{ gap: { kind: "noRule", key: "edge:force", detail: "edge:force: unit:adverb: a lateral's landmark not on e" } }]);
  });

  it("spells a gloss, and files one that does not spell as a gap", () => {
    assert.deepEqual(spellGloss("y-yes", "claim", tables), { gloss: "y-yes", ageben: "yaol." });
    assert.deepEqual(spellGloss("NOSUCH-gloss", "claim", tables), { gap: { kind: "noSpell", key: "claim", detail: "NOSUCH-gloss: no Ageben form glosses as NOSUCH-gloss" } });
  });

  it("realizes each kind of part in its preferred writing and order, to a text that reads the same", () => {
    // A row marked asSentence realizes a phrase as a sentence.
    const cases: [string, string[], "asSentence"?][] = [
      // Realizes the bare clause in the default order, two new members too, since either order says the same (clause.md#direct-object-d).
      ["zodozel vowurol.", ["zodozel vowurol."]],
      // A hook after a `/ɡ/` word's landmark, a linker on -r that resumes nothing, and a degree word before a resumed adjective.
      ["zodozel gorel blogozel al blohahal.", ["zodozel gorel blogozel al blohahal."]],
      ["xahor zazozon vowurol.", ["xahor zazozon vowurol."]],
      ["zalazun vowurol. zazozon welazem gowuror.", ["zalazun vowurol.", "zazozon welazem gowuror."]],
      ["zodozel gonumul dogozel vayebel.", ["zodozel gonumul dogozel vayebel."]],
      ["dogozel zodozel vayebel.", ["zodozel dogozel vayebel."]],
      ["dogozel zal godozel vayebel.", ["dogozel zal godozel vayebel."]],
      ["balazun zazozon daral varal.", ["zazozon daral varal balazun."]],
      ["zodozel vowurol hadurom.", ["zodozel hadurom vowurol."]],
      ["zodozel welazem gonumul vowurol.", ["zodozel welazem gonumul vowurol."]],
      ["zazozon gonumul hadurom.", ["zazozon hadurom gonumul."]],
      ["zawan dayan vayebel.", ["zawan dayan vayebel."]],
      ["dazozon vayebel.", ["dazozon vayebel."]],
      // Realizes pronouns: generic, a resume as the resume, a role pointer as the role pointer, a new one as the noun it copies.
      ["zeyen vezuvel.", ["zeyen vezuvel."]],
      ["zazozon vowurol. zazozor vehohel.", ["zazozon vowurol.", "zazozor vehohel."]],
      ["zazozon dalazun vayebel. zwuder veruvol.", ["zazozon dalazun vayebel.", "zwuder veruvol."]],
      ["zazozon dugedel vayebel. zalazun dwudel vayebel.", ["zazozon dugedel vayebel.", "zalazun dugedel vayebel."]],
      ["zayan dayar vebal.", ["zayan dayar vebal."]],
      // Realizes numbers: in a role, as the predicate, and on a noun, each in its preferred writing.
      ["zragel vezuvel.", ["zragel vezuvel."]],
      ["zazozon d+12 vayebel.", ["zazozon d+12 vayebel."]],
      ["zrugel vezuvel.", ["zrugel vezuvel."]],
      ["zanal grodol.", ["zanal grodol."]],
      ["zanal g+3.", ["zanal gragel."]],
      ["zalazun danal grogel varuyol.", ["zalazun danal grogel varuyol."]],
      ["zodozel grababal vezuvel.", ["zodozel g+11 vezuvel."]],
      ["zodozel gonumul g~+3 vezuvel.", ["zodozel gonumul gragem vezuvel."]],
      ["zanal grodon.", ["zanal grodon."]],
      // Realizes lists: members then one join, a standalone join, a u denial, an everything join with its kind.
      ["zazozon zalazun zal vowurol.", ["zazozon zalazun zal vowurol."]],
      ["zazozon dal vayebel.", ["zazozon dal vayebel."]],
      ["zual", ["zual"]],
      ["zual godozel dogozel vayebel.", ["zual godozel dogozel vayebel."]],
      ["dogozel zual godozel vayebel.", ["dogozel zual godozel vayebel."]],
      ["zuam gogozel guzemel.", ["zuam gogozel guzemel."]],
      ["zazozon zol", ["zazozon zol"]],
      ["vowurol veruvol vam.", ["vowurol veruvol vam."]],
      ["zazozon gamahum gul.", ["zazozon gamahum gul."]],
      // A later unnamed member on its own ending, which the reader keeps in the term's values.
      ["zodozel zogozel zal", ["zodozel zogozel zal"]],
      // Realizes a hooked join's bound, a SHARED word for each member, and respectively before the later join.
      ["zemxual bluwen vezuvel.", ["zemxual bluwen vezuvel."]],
      ["zumxual blayan vezuvel.", ["zumxual blayan vezuvel."]],
      ["zalazun zexal blazozon vowurol.", ["zalazun zexal blazozon vowurol."]],
      ["zazozon zalazun zal gamahum.", ["zazozon zalazun zal gamahum."]],
      ["zazozon vowurol veruvol val hahunom.", ["zazozon vowurol veruvol val hahunom."]],
      ["zazozon zalazun zal gelazem gamezem wubam gal.", ["zazozon zalazun zal gelazem gamezem wubam gal."]],
      ["zazozon zalazun zal vowurol veruvol wubam val.", ["zazozon zalazun zal vowurol veruvol wubam val."]],
      // Realizes hooks and relations: ranges, in-clause and extra-noun hooks, point-back and discourse hooks, relations, zones.
      ["zalazun varal bazozon oel bahelan.", ["zalazun varal bazozon oel bahelan."]],
      ["zragel oel zrazal", ["zragel oel zrazal"]],
      ["zalazun wemem al zazozon vowurol.", ["zalazun wemem al zazozon vowurol."]],
      ["zazozon veruvol el vowurol.", ["zazozon veruvol el vowurol."]],
      ["zazozon abal zahelan vowurol.", ["zazozon abal zahelan vowurol."]],
      // A same-role word under its own key, between two verbs and as *like* (same-role-words.md#same-role-words).
      ["zazozon vowurol erom vazuvol.", ["zazozon vowurol erom vazuvol."]],
      ["zazozon ewem zalazun vowurol.", ["zazozon ewem zalazun vowurol."]],
      ["zazozon vavobol al blohahal.", ["zazozon vavobol al blohahal."]],
      ["zalazun ual blohahal veruvol al bledavol.", ["zalazun ual blohahal veruvol al bledavol."]],
      ["zazozon vehohel el blohahal. zalazun vehohel er.", ["zazozon vehohel el blohahal.", "zalazun vehohel er."]],
      ["zazozon vowurol. al zalazun vowurol.", ["zazozon vowurol.", "al zalazun vowurol."]],
      ["zazozon hanem blalazun vezuyol.", ["zazozon hanem blalazun vezuyol."]],
      // A hosted `/h/` relation with no `bl-` word after a joined subject: its word alone (relations.md#likeness).
      ["zazozon zalazun zal hewem vowurol.", ["zazozon zalazun zal hewem vowurol."]],
      ["zazozon zalazun zal hanem vowurol.", ["zazozon zalazun zal hanem vowurol."]],
      ["zazozon vowurol uom thagom.", ["zazozon vowurol uom thagom."]],
      // An unnamed relation landmark on its own ending.
      ["zazozon vowurol hohom blezahol.", ["zazozon hohom blezahol vowurol."]],
      // Realizes a term's own ending, plural and citation: later list members, landmarks, -m and -r verbs, -ln, -x.
      ["zazozon bozerom gradol vowurol.", ["zazozon vowurol bozerom gradol."]],
      ["zaxual bluzahal vezuvel el blohahal.", ["zaxual bluzahal vezuvel el blohahal."]],
      ["zazozoln vowurol.", ["zazozoln vowurol."]],
      ["zodozer vowurol.", ["zodozer vowurol."]],
      ["zuoxuvuvur vezuvel.", ["zuoxuvuvur vezuvel."]],
      // A join on -r with no items in a statement: tone-marked, as a hook's landmark on a noun, in a clause join.
      ["?zar vowurol.", ["?zar vowurol."]],
      ["zodozel om blar vowurol.", ["zodozel om blar vowurol."]],
      ["zar vowurol xam zazozon vezuvel.", ["zar vowurol xam zazozon vezuvel."]],
      ["zazozonx vowurol.", ["zazozonx vowurol."]],
      ["zawanx vowurol.", ["zawanx vowurol."]],
      ["zazozon vozuyelx", ["zazozon vozuyelx."], "asSentence"],
      ["azozol", ["azozol."], "asSentence"],
      // Realizes lists of several fences, no K, a standalone join as a landmark, and assigning tags and tag pronouns.
      ["zual gogozel zul vezuvel.", ["zual gogozel zul vezuvel."]],
      ["zedudal zogudal zel zowulal zal vozedal.", ["zedudal zogudal zel zowulal zal vozedal."]],
      ["zul godozel vezuvel.", ["zul godozel vezuvel."]],
      ["zazozon vowurol el blual.", ["zazozon vowurol el blual."]],
      ["zexual blual vezuvel.", ["zexual blual vezuvel."]],
      ["zodozel zwal vowurol.", ["zodozel zwal vowurol."]],
      ["zodozel zwal zogozel zwol zam vowurol.", ["zodozel zwal zogozel zwol zam vowurol."]],
      ["zodozel zogozel zam zwal vowurol.", ["zodozel zogozel zam zwal vowurol."]],
      ["zual gogozel zwal vezuvel.", ["zual gogozel zwal vezuvel."]],
      ["zeyel zwan vowurol.", ["zeyel zwan vowurol."]],
      ["zwal vezuyol bwol.", ["zwal vezuyol bwol."]],
      ["zwalx vowurol.", ["zwalx vowurol."]],
      // Places a frame that covers a later-placed frame first in the body, in the order the frames cover each other.
      ["hwuvam zazozon vowurol thomam.", ["hwuvam zazozon thomam vowurol."]],
      ["hwuvam zual godozel vowurol.", ["hwuvam zual godozel vowurol."]],
      ["thul zual godozel vowurol.", ["thul zual godozel vowurol."]],
      ["zazozon vowurol thul hwuvam.", ["thul zazozon vowurol hwuvam."]],
      ["uom thagom zazozon vowurol haram.", ["uom thagom zazozon haram vowurol."]],
      ["thahum blozulul thomam zazozon vowurol.", ["thahum blozulul zazozon thomam vowurol."]],
      ["thebem thahum blozulul thomam zazozon vowurol.", ["thebem thahum blozulul zazozon thomam vowurol."]],
      ["thomam hwuvam zazozon vowurol thagom.", ["thomam hwuvam zazozon thagom vowurol."]],
      ["hwuvam zazozon vowurol thahum blozulul.", ["hwuvam zazozon vowurol thahum blozulul."]],
      // Realizes comparatives: shared scale and equative words, bars, factors, number adverbs.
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
      // Realizes built words from values.built: role words, hook prefixes, numeric prefixes, label seams, listed hook compounds.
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
      // Realizes act words, firm, soft and for now, stacked acts in order, each act's default order, calls and reactions.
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
      ["zahelan veruvol. yazozon al zalazun vowurol.", ["zahelan veruvol.", "yazozon al zalazun vowurol."]],
      ["yemel gelazem.", ["yemel gelazem."]],
      ["welazem yemem.", ["welazem yemem."]],
      // Realizes polar words after the act words, and fill-ask blanks first in the body.
      ["zahelan veruvol. yaol.", ["zahelan veruvol.", "yaol."]],
      ["zahelan veruvol. yuom.", ["zahelan veruvol.", "yuom."]],
      ["zahelan veruvol. yaor zazozon vowurol.", ["zahelan veruvol.", "yaor zazozon vowurol."]],
      ["zahelan veruvol. yel yaol.", ["zahelan veruvol.", "yel yaol."]],
      // The blank first, the rest in statement order; a blank that completes a word comes with it.
      ["yel dar zazozon vayebel.", ["yel dar zazozon vayebel."]],
      ["yel gar zodozel.", ["yel gar zodozel."]],
      ["yel doxar bluwen vuzuvem.", ["yel doxar bluwen vuzuvem."]],
      ["yel zer godozel vowurol.", ["yel zer godozel vowurol."]],
      ["yel zarx vowurol.", ["yel zarx vowurol."]],
      ["yel zahelan vowurol el blar.", ["yel el blar zahelan vowurol."]],
      ["yel abam zar zazozon vowurol.", ["yel abam zar zazozon vowurol."]],
      ["yel zar vowurol. yam azozon.", ["yel zar vowurol.", "yam azozon."]],
      // Realizes MAY and the channels: after the roles, before a new member they cover, with a source or offset right after.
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
      // Realizes phase, residue, notional and mirative words as stance words, and a carried frame by its source.
      ["zazozon hawum vowurol.", ["zazozon hawum vowurol."]],
      ["zalazun thelol vudurul.", ["zalazun thelol vudurul."]],
      ["zazozon dalazun vevum huvum.", ["zazozon dalazun huvum vevum."]],
      ["zalazun thevum haram vudurul.", ["zalazun thevum haram vudurul."]],
      ["zalazun thugem themel vowurol.", ["zalazun thugem themel vowurol."]],
      // The later sentences keep NOTIONAL from the first (notional.md, evidentiality.md#carry-forward): no word of their own.
      ["zazozon theyum vowurol. zazozon vehohel.", ["zazozon theyum vowurol.", "zazozon vehohel."]],
      // Realizes hinges after the outcome with their condition, a stacked hinge or CAUSE bare before it, and a hinge in a stance list.
      ["zazozon vowurol thohem blerulal.", ["zazozon vowurol thohem blerulal."]],
      ["zazozon vowurol thezem blalazun.", ["zazozon vowurol thezem blalazun."]],
      ["zazozon vudurul thahur blerulal.", ["zazozon vudurul thahur blerulal."]],
      // *Only because* and CAUSE stack bare before the hinge that holds the condition (because-and-iff.md#choosing-a-hinge, cause.md#mechanism).
      ["zazozon vowurol thebem thahum blerulal.", ["zazozon vowurol thebem thahum blerulal."]],
      ["zazozon vowurol thewom thohem blerulal.", ["zazozon vowurol thewom thohem blerulal."]],
      // MAY right before `thezem` hedges only its expectation, and stays there (contrary-to.md#contrary-to-holder).
      ["zazozon vowurol thomam thezem blerulal.", ["zazozon vowurol thomam thezem blerulal."]],
      // Earlier it hedges the whole claim, and stays off the hinge, in a question too.
      ["thomam zazozon vowurol thezem blerulal.", ["zazozon thomam vowurol thezem blerulal."]],
      ["yel thomam zazozon vowurol thezem blerulal.", ["yel thomam zazozon vowurol thezem blerulal."]],
      // MAY right before `thahum` hedges only the link and stays there; earlier it hedges the whole claim (fault.md#fault).
      ["zazozon vowurol thomam thahum blerulal.", ["zazozon vowurol thomam thahum blerulal."]],
      ["thomam zazozon vowurol thahum blerulal.", ["zazozon thomam vowurol thahum blerulal."]],
      ["yel thomam zazozon vowurol thahum blerulal.", ["yel thomam zazozon vowurol thahum blerulal."]],
      ["zodozel thomam vowurol thahum blerulal.", ["zodozel thomam vowurol thahum blerulal."]],
      ["zazozon vowurol thahum blerulal thul.", ["zazozon vowurol thahum blerulal thul."]],
      // Realizes time hinges on their letter with their time after them: after the outcome on the claim, with the adjectives on a noun.
      ["zazozon vowurol herom blozulul.", ["zazozon vowurol herom blozulul."]],
      ["zazozon vehohel halam blozulul.", ["zazozon vehohel halam blozulul."]],
      // An as-of pair reads the same after the outcome (as-of.md#as-of), on `/h/` the clause's now, on `/th/` the stances'.
      ["zazozon henam bludurul vehohel.", ["zazozon vehohel henam bludurul."]],
      ["zazozon thenam bludurul thomam vehohel.", ["zazozon thomam vehohel thenam bludurul."]],
      ["zaral haram henam bludurul", ["zaral haram henam bludurul"]],
      // An as-of resume hosts the earlier pair's snapshot and is written bare, on `/h/`, `/th/`, a noun and an adjective.
      ["zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", ["zalazun vudurul henam bl_#22,7.", "xazozon vowurol henar."]],
      ["zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.", ["zalazun thomam vudurul thenam bl_#22,7.", "xazozon thomam vowurol thenar."]],
      ["zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.", ["zazozon dohahal genam bl_#22,7 vayebel.", "xalazun dohahal genar vayebel."]],
      ["zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum.", ["zazozon zalazun zol wenam b_#22,7 gamahum.", "xalazun wenar gamahum."]],
      ["zalazun dowurol galam blozulul vayebel.", ["zalazun dowurol galam blozulul vayebel."]],
      // Realizes restrictors after the verb with their occasions before them, first when they cover a frame, and on one adjective.
      ["zazozon vowurol herulal hal.", ["zazozon vowurol herulal hal."]],
      ["zalazun vowurol hal.", ["zalazun vowurol hal."]],
      // A restrictor's place is free (clause.md#adverbs-h): `huam` before the verb reads the same after it.
      ["zazozon huam vowurol.", ["zazozon vowurol huam."]],
      ["zazozon vezuvel herulal hanurul ham.", ["zazozon vezuvel herulal hanurul ham."]],
      // A restrictor before MAY covers it (restrictors.md#always-hual), so it stays first.
      ["hual zazozon vowurol thomam.", ["hual zazozon thomam vowurol."]],
      ["zazozon vowurol hoexual blozulul.", ["zazozon vowurol hoexual blozulul."]],
      ["zazozon werulal wal guzemel.", ["zazozon werulal wal guzemel."]],
      // The restrictor's occasions right before it, the adjective's own degree word after it, right before the adjective it grades.
      ["zazozon welazem werulal wal guzemel.", ["zazozon werulal wal welazem guzemel."]],
      ["zazozon werulal wal welazem guzemel.", ["zazozon werulal wal welazem guzemel."]],
      ["zalazun wual guzemel.", ["zalazun wual guzemel."]],
      // Realizes tone marks: one word's in front of it, the rest of the sentence's free-standing before the first word it colors.
      ["! zazozon vowurol.", ["! zazozon vowurol."]],
      ["?! zalazun dodozel vayebel.", ["?! zalazun dodozel vayebel."]],
      ["! zazozon % dodozel vayebel.", ["! zazozon % dodozel vayebel."]],
      ["yel ? zazozon vowurol.", ["yel ? zazozon vowurol."]],
      ["yel yal ? zar dubogal vabuvul.", ["yel yal ? zar dubogal vabuvul."]],
      ["yazozon ! zalazun vowurol.", ["yazozon ! zalazun vowurol."]],
      // A mark on a word that is a link (a polar word, a linker, an opening hook), in front of that word.
      ["yom vowurol zawan. !!yael.", ["yom vowurol zawan.", "!!yael."]],
      ["zazozon vowurol. yel ?!yaol.", ["zazozon vowurol.", "yel ?!yaol."]],
      ["zazozon vowurol. !xahom zalazun vowurol.", ["zazozon vowurol.", "!xahom zalazun vowurol."]],
      ["zazozon vowurol. !el zalazun vowurol.", ["zazozon vowurol.", "!el zalazun vowurol."]],
      // A word's own mark, inside its unit's bracket; on a blank, a predicate, an act word or a reaction.
      ["zazozon ?dodozel gelazel vayebel.", ["zazozon ?dodozel gelazel vayebel."]],
      ["yel ?!dar zawan vayebel.", ["yel ?!dar zawan vayebel."]],
      ["zodozel !gelazem.", ["zodozel !gelazem."]],
      ["!yel zazozon vowurol.", ["!yel zazozon vowurol."]],
      ["!yelazem.", ["!yelazem."]],
      // Realizes sake words: on /th/ as stance words with a stake holder after them, on /w/ before their adjective, on /ɡ/ after a kept noun.
      ["thudathumum.", ["thudathumum."]],
      ["zuwen vudurol thunatham thodethar.", ["zuwen thunatham thodethar vudurol."]],
      ["thomam thobathumaom blalazun.", ["thomam thobathumaom blalazun."]],
      ["zahelan vozuyel thobathel blwuzor.", ["zahelan thobathel blwuzor vozuyel."]],
      ["zedudal wodetham gohamul.", ["zedudal wodetham gohamul."]],
      ["zanal godethur guwathal.", ["zanal godethur guwathal."]],
      ["zanal godethur guwathal gal.", ["zanal godethur guwathal gal."]],
      ["zonal zezuyol zol gurothal.", ["zonal zezuyol zol gurothal."]],
      // Realizes sake and feeling words as the predicate, and bars that are sake, say, ability or content words.
      ["zanal guwathum.", ["zanal guwathum."]],
      ["zobewom guwathamam.", ["zobewom guwathamam."]],
      ["zonal wamezem wawethumem goyom blalazun.", ["zonal wamezem wawethumem goyom blalazun."]],
      ["zezuyol wohalal wuwathumael goyom.", ["zezuyol wohalal wuwathumael goyom."]],
      ["zedudal thobatham blalazun zol gohamul.", ["zedudal thobatham blalazun zol gohamul."]],
      ["zohahal hwuvol zoel gabobem.", ["zohahal hwuvol zoel gabobem."]],
      ["zalazun hodaxal zoel hadurom vowurol.", ["zalazun hodaxal zoel hadurom vowurol."]],
      ["zanal theguyom zol gagebem.", ["zanal theguyom zol gagebem."]],
      // Realizes say words after the outcome with who has the say as a bl- word, and stance words on an ordinary root.
      ["zazozon vowurol hwuvam.", ["zazozon vowurol hwuvam."]],
      ["zazozon vowurol hwuvam blalazun.", ["zazozon vowurol hwuvam blalazun."]],
      ["zazozon vezuyol bahelan balazun bal hwubar.", ["zazozon vezuyol bahelan balazun bal hwubar."]],
      ["zuwen vowurol hwezal blahelan.", ["zuwen vowurol hwezal blahelan."]],
      ["zazozon vowurol uom hwuvul.", ["zazozon vowurol uom hwuvul."]],
      ["thagebem zazozon vowurol.", ["zazozon thagebem vowurol."]],
      ["thewemum thevemem zodozel vowurol.", ["thewemum thevemem zodozel vowurol."]],
      ["zazozon hwuvam vowurol vul.", ["hwuvam zazozon vowurol vul."]],
      // Realizes intention and ability words as stance words, an ability vowel in the verb, and a holder seam after the roles.
      ["zuwen thagom vowurol.", ["zuwen thagom vowurol."]],
      ["zalazun thalom dazozon vayebel.", ["zalazun dazozon thalom vayebel."]],
      ["zuwen thogem vozuyel.", ["zuwen thogem vozuyel."]],
      ["zazozon howam varuyol.", ["zazozon howam varuyol."]],
      ["hodaxol zazozon.", ["zazozon hodaxol."]],
      ["zazozon vozuyexal.", ["zazozon vozuyexal."]],
      ["zazozon thebalazozon blogorol thagom vezuyol.", ["zazozon thebalazozon blogorol thagom vezuyol."]],
      ["zonal gamahum theyomazozon.", ["zonal theyomazozon gamahum."]],
      // Realizes joins and same-role hooks on -n as names, the kind itself, a hook between two /ɡ/ words, and a recast on /h/.
      ["zobodel zubudal zan", ["zobodel zubudal zan"]],
      ["zuan gedozel gedozem.", ["zuan gedozel gedozem."]],
      ["dedudal en dogudal", ["dedudal en dogudal"]],
      ["zazozon gadamul ol guzemel.", ["zazozon gadamul ol guzemel."]],
      ["zarowel gerulol. zazozon herulor varowem.", ["zarowel gerulol.", "zazozon herulor varowem."]],
      // A verbless list's adjectives after their nouns, its join coming after them (joins.md#right-close), and a lone noun's as gl- (left-bound-adjectives.md).
      ["zodozel gamahum zogozel zal", ["zodozel gamahum zogozel zal"]],
      ["glonumul zodozel", ["glonumul zodozel"]],
    ];
    for (const [text, want, asSentence] of cases) {
      // Each line is spelled with the lines before it as context, as the round trip does, so a role pointer parses.
      const lines: Line[] = [];
      const out = project(readTurn(text, tables), tables).map((view, i, all) => {
        const one = realize(view, tables, { context: [...lines], phrase: !asSentence && isPhrase(text) && i === all.length - 1 });
        if (!("gap" in one)) lines.push(one);
        return one;
      });
      assert.deepEqual(out.map((o) => ("ageben" in o ? o.ageben : o.gap.detail)), want, text);
      assert.equal(sameReadings(text, want.join(" "), tables).verdict, "same", text);
    }
    // A role compound on -r resumes its event, or one the listener already knows: it spells on its own as well
    // ([roles.md](../../docs/grammar/beginner/roles.md), its gloss keeps `←` with no antecedent).
    const role = project(readTurn("zazozon veduyol. zwuzeduyor vezuvel.", tables), tables).map((view) => realize(view, tables))[1];
    assert.equal(role && "ageben" in role ? role.ageben : role, "zwuzeduyor vezuvel.");
  });

  it("collects every gap of a reading in --all-gaps mode: each failed part, a knock-on as nested, a word that does not spell", () => {
    const gapsOf = (text: string) => project(readTurn(text, tables), tables).flatMap((view) => allGaps(view, tables));
    // A restrictor with no rule and the stand-in link of the clause it hosts (a view changed for the test: a value the
    // restrictor has no rule for): two gaps, where the default stops at the first.
    const [bounded] = project(readTurn("zawan vebal huxal blarl zayan vavobol al blohahal.", tables), tables);
    bounded!.frames[0]!.values["extra"] = "x";
    assert.deepEqual(allGaps(bounded!, tables), [
      { kind: "noRule", key: "lexReading:restrictor", detail: "lexReading:restrictor: a restrictor with its own parts", nested: false },
      { kind: "noRule", key: "lexReading:standIn", detail: "lexReading:standIn: a standIn link", nested: false },
    ]);
    // A loan verb given a second frame with no rule (a view changed for the test: no doc example has a knock-on now): its
    // frames fail, which leaves the verb word as its spelling, which does not spell: that gap comes from the first, so it is nested.
    const [loan] = project(readTurn("zalazun dazozon v<google>.", tables), tables);
    const verb = loan!.claim!.verb!;
    assert.ok(verb.kind === "thing");
    (verb.frames ??= []).push({ family: "binder", key: "slot:none", values: {} });
    assert.deepEqual(allGaps(loan!, tables), [
      { kind: "noRule", key: "unit:writingSpan", detail: "unit:writingSpan: a verb with its own frame or detail", nested: false },
      { kind: "noRule", key: "slot:none", detail: "slot:none: a verb with its own frame or detail", nested: true },
      { kind: "noSpell", key: "term:thing", detail: onEnding("term:thing: no v form of v<google> on -", ENDING.concrete), nested: true },
    ]);
    // A word that does not spell alone (the join hook `al` of a new member): a noSpell gap with that word's gloss as its detail.
    assert.deepEqual(gapsOf("zuvayal al zazozon"), [{ kind: "noSpell", key: "slot:newMember", detail: "including", nested: false }]);
    // The same text is a phrase (no end mark): a turn's gaps spell its last reading as one, as the default trip does, so it has none.
    const phrase = project(readTurn("zuvayal al zazozon", tables), tables);
    assert.deepEqual(gapsInTurn(phrase, tables, true), []);
    assert.deepEqual(gapsInTurn(phrase, tables, false), gapsOf("zuvayal al zazozon"));
  });

  it("counts a failed trip in the ratchet under the keys of every reading, not only the one that failed", () => {
    const text = "dazozon vayebel. yel zalazun honuhother blohel vehohel.";
    const readings = readTurn(text, tables);
    const trip = tripEntry({ ageben: text, source: "test", readings, meanings: project(readings, tables) }, tables);
    assert.equal(trip.verdict, "gap:noRule");
    assert.equal(trip.key, "edge:force", "the display key is the first gap's");
    assert.deepEqual(ratchetOf([trip]).keys, { claim: 1, "edge:force": 1, "unit:adverb": 1 });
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
    // The id's format, pinned on a text with no Ageben word in it.
    assert.equal(tripId({ source: "joins.md:12", ageben: "qqq." }), "joins.md 20f0a52ce5");
    const line = okLine({ source: "joins.md:12", ageben: "zazozon\n  vayebel." });
    assert.equal(line, `${tripId({ source: "joins.md:12", ageben: "zazozon\n  vayebel." })} zazozon vayebel.`);
    assert.equal(lineId(line), tripId({ source: "joins.md:12", ageben: "zazozon\n  vayebel." }));
  });

  it("writes the key counts with a blank line between entries, and reads them back", () => {
    const keys = { a: 3, "b:c": 0 };
    assert.equal(formatKeys(keys), '{\n  "a": 3,\n\n  "b:c": 0\n}\n');
    assert.equal(formatKeys({}), "{}\n");
  });

  const seen = (...lines: string[]): string[] => lines.map(lineId);

  it("lowers the ratchet, raises only an accepted key that had failures or is new, and drops a note once the key falls", () => {
    const ok = ["p 1 one", "p 2 two"];
    const stored = { ok, keys: { a: 3, b: 2, z: 0 }, accepted: { b: "1 → 2 (d0): old" } };
    assert.deepEqual(lowerRatchet(stored, { ok: [...ok, "p 3 three"], seen: seen(...ok, "p 3"), keys: { a: 4, b: 1 } }), {
      next: { ok: ["p 1 one", "p 2 two", "p 3 three"], keys: { a: 3, b: 1, z: 0 } },
      changes: ["ok 2 → 3 (1 new, 0 gone)", "b 2 → 1"],
      rose: ["a rose 3 → 4"],
    });
    assert.deepEqual(lowerRatchet(stored, { ok, seen: seen(...ok), keys: { a: 4, b: 2 } }, ["a"], "trips get further", "d1"), {
      next: { ok, keys: { a: 4, b: 2, z: 0 }, accepted: { a: "3 → 4 (d1): trips get further", b: "1 → 2 (d0): old" } },
      changes: ["a 3 → 4 accepted"],
      rose: [],
    });
    const refused = [["z", { z: 1 }], ["new", {}], ["a", { a: 3 }]] as const;
    assert.deepEqual(
      refused.map(([key, now]) => lowerRatchet(stored, { ok, seen: seen(...ok), keys: now }, [key], "r", "d")),
      [
        { error: "Cannot accept z: it is stored at 0, so its rise means an ok trip failed (npm run round-trip -- --texts z)." },
        { error: "Cannot accept new: it has no failed trips; --lower alone handles it." },
        { error: "Cannot accept a: 3 is not above the stored 3; --lower alone handles it." },
      ],
    );
    // The variant ratchet (`zeroFromNew`) takes a key stored at 0 whose rise comes from new texts, not from a lost ok trip.
    assert.deepEqual(lowerRatchet(stored, { ok, seen: seen(...ok), keys: { ...stored.keys, z: 2 } }, ["z"], "new texts", "d3", true), {
      next: { ok, keys: { a: 3, b: 2, z: 2 }, accepted: { b: "1 → 2 (d0): old", z: "0 → 2 (d3): new texts" } },
      changes: ["z 0 → 2 accepted"],
      rose: [],
    });
    assert.deepEqual(lowerRatchet(stored, { ok: ["p 2 two"], seen: seen(...ok), keys: { ...stored.keys, z: 1 } }, ["z"], "r", "d", true), {
      error: "Cannot accept z: it is stored at 0 and 1 ok-listed trip(s) failed, so its rise may be theirs (npm run round-trip -- --texts z).",
    });
    // A key the file never held is a new part key on trips that already failed: accepted at its count, with its note.
    assert.deepEqual(lowerRatchet(stored, { ok, seen: seen(...ok), keys: { a: 3, b: 2, new: 2 } }, ["new"], "new link kind", "d2"), {
      next: { ok, keys: { a: 3, b: 2, new: 2, z: 0 }, accepted: { b: "1 → 2 (d0): old", new: "new → 2 (d2): new link kind" } },
      changes: ["new new (2) accepted"],
      rose: [],
    });
    // A listed trip that is no longer ok stays listed and is named; one no longer in the corpus is dropped.
    assert.deepEqual(lowerRatchet(stored, { ok: ["p 3 three"], seen: seen("p 1", "p 3"), keys: stored.keys }), {
      next: { ok: ["p 1 one", "p 3 three"], keys: stored.keys, accepted: stored.accepted },
      changes: ["ok 2 → 2 (1 new, 1 gone)"],
      rose: ["ok trip no longer ok: p 1 one"],
    });
    // A note a union merge brought back no longer matches its key's count, and is dropped.
    const stale = lowerRatchet({ ...stored, accepted: { a: "2 → 5 (d0): stale", b: "1 → 2 (d0): old" } }, { ok, seen: seen(...ok), keys: stored.keys });
    assert.deepEqual(stale, { next: stored, changes: [], rose: [] });
  });

  it("checks the ratchet with --lower's comparison: fails on a risen key, a new key or a lost ok trip, not on a fallen key", () => {
    const ok = ["p 1 one", "p 2 two"];
    const stored = { ok, keys: { a: 3, b: 2, c: 1 }, accepted: { a: "2 → 3 (d0): trips get further" } };
    const fellLine = "fell (npm run round-trip -- --lower records them):";
    const cases: [Ratchet, ReturnType<typeof checkRatchet>][] = [
      // A risen key shows its accepted note.
      [{ ok, seen: seen(...ok), keys: { a: 4, b: 2, c: 1 } }, { lines: ["ok 2 → 2", "rose or new:", "  a 3 → 4  (accepted: 2 → 3 (d0): trips get further)"], more: [], failed: true, risen: ["a"] }],
      [{ ok, seen: seen(...ok), keys: { a: 3, b: 2, c: 1, d: 2 } }, { lines: ["ok 2 → 2", "rose or new:", "  d new (2)"], more: [], failed: true, risen: ["d"] }],
      // A fallen key or a new ok trip is for --lower to record, not a failure.
      [{ ok: [...ok, "p 3 three"], seen: seen(...ok, "p 3"), keys: { a: 3, b: 1 } }, { lines: ["ok 2 → 3", fellLine, "  b 2 → 1", "  c 1 → 0", "  ok list: 1 new, 0 gone"], more: [], failed: false, risen: [] }],
      [{ ok: ["p 2 two"], seen: seen(...ok), keys: stored.keys }, { lines: ["ok 2 → 1", "listed ok trips that are no longer ok:", "  p 1 one"], more: [], failed: true, risen: [] }],
      // A listed trip no longer in the corpus is not a failure.
      [{ ok: ["p 2 two"], seen: seen("p 2"), keys: stored.keys }, { lines: ["ok 2 → 1", fellLine, "  ok list: 0 new, 1 gone"], more: [], failed: false, risen: [] }],
      // On a failure, what --lower would record goes only to the log: each printed line is a verify key.
      [{ ok, seen: seen(...ok), keys: { a: 4, b: 1 } }, { lines: ["ok 2 → 2", "rose or new:", "  a 3 → 4  (accepted: 2 → 3 (d0): trips get further)"], more: [fellLine, "  b 2 → 1", "  c 1 → 0"], failed: true, risen: ["a"] }],
    ];
    for (const [now, want] of cases) {
      assert.deepEqual(checkRatchet(stored, now), want);
      const lowered = lowerRatchet(stored, now);
      assert.equal(want.failed, !("error" in lowered) && lowered.rose.length > 0, "--check fails exactly when --lower names a rise");
    }
    // A note that no longer applies is not shown.
    const staleNote = checkRatchet({ ...stored, accepted: { a: "2 → 5 (d0): stale" } }, cases[0]![0]);
    assert.deepEqual(staleNote.lines, ["ok 2 → 2", "rose or new:", "  a 3 → 4"]);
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
