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
import { ab } from "../ageben-marks.js";

before(warmRealizer);

const tables = loadDefaultTables();

describe("round trip", () => {
  it("files a reading the realizer has no rule for as a noRule gap under its first key", () => {
    // A lateral's landmark on -r (viewpoint.md), which has no rule, filed under the reading's first frame, its act word.
    const out = project(readTurn(ab("yel zalazun honuhother blohel vehohel"), tables), tables).map((view) => realize(view, tables));
    assert.deepEqual(out, [{ gap: { kind: "noRule", key: "edge:force", detail: "edge:force: unit:adverb: a lateral's landmark not on e" } }]);
  });

  it("spells a gloss, and files one that does not spell as a gap", () => {
    assert.deepEqual(spellGloss("y-yes", "claim", tables), { gloss: "y-yes", ageben: ab("yaol.") });
    assert.deepEqual(spellGloss("NOSUCH-gloss", "claim", tables), { gap: { kind: "noSpell", key: "claim", detail: "NOSUCH-gloss: no Ageben form glosses as NOSUCH-gloss" } });
  });

  it("realizes each kind of part in its preferred writing and order, to a text that reads the same", () => {
    // A row marked asSentence realizes a phrase as a sentence.
    const cases: [string, string[], "asSentence"?][] = [
      // Realizes the bare clause in the default order, two new members too, since either order says the same (clause.md#direct-object-d).
      [ab("zodozel vowurol."), [ab("zodozel vowurol.")]],
      // A hook after a `/ɡ/` word's landmark, a linker on -r that resumes nothing, and a degree word before a resumed adjective.
      [ab("zodozel gorel blogozel al blohahal."), [ab("zodozel gorel blogozel al blohahal.")]],
      [ab("xahor zazozon vowurol."), [ab("xahor zazozon vowurol.")]],
      [ab("zalazun vowurol. zazozon welazem gowuror."), [ab("zalazun vowurol."), ab("zazozon welazem gowuror.")]],
      [ab("zodozel gonumul dogozel vayebel."), [ab("zodozel gonumul dogozel vayebel.")]],
      [ab("dogozel zodozel vayebel."), [ab("zodozel dogozel vayebel.")]],
      [ab("dogozel zal godozel vayebel."), [ab("dogozel zal godozel vayebel.")]],
      [ab("balazun zazozon daral varal."), [ab("zazozon daral varal balazun.")]],
      [ab("zodozel vowurol hadurom."), [ab("zodozel hadurom vowurol.")]],
      [ab("zodozel welazem gonumul vowurol."), [ab("zodozel welazem gonumul vowurol.")]],
      [ab("zazozon gonumul hadurom."), [ab("zazozon hadurom gonumul.")]],
      [ab("zawan dayan vayebel."), [ab("zawan dayan vayebel.")]],
      [ab("dazozon vayebel."), [ab("dazozon vayebel.")]],
      // Realizes pronouns: generic, a resume as the resume, a role pointer as the role pointer, a new one as the noun it copies.
      [ab("zeyen vezuvel."), [ab("zeyen vezuvel.")]],
      [ab("zazozon vowurol. zazozor vehohel."), [ab("zazozon vowurol."), ab("zazozor vehohel.")]],
      [ab("zazozon dalazun vayebel. zwuder veruvol."), [ab("zazozon dalazun vayebel."), ab("zwuder veruvol.")]],
      [ab("zazozon dugedel vayebel. zalazun dwudel vayebel."), [ab("zazozon dugedel vayebel."), ab("zalazun dugedel vayebel.")]],
      [ab("zayan dayar vebal."), [ab("zayan dayar vebal.")]],
      // Realizes numbers: in a role, as the predicate, and on a noun, each in its preferred writing.
      [ab("zragel vezuvel."), [ab("zragel vezuvel.")]],
      [ab("zazozon d+12 vayebel."), [ab("zazozon d+12 vayebel.")]],
      [ab("zrugel vezuvel."), [ab("zrugel vezuvel.")]],
      [ab("zanal grodol."), [ab("zanal grodol.")]],
      [ab("zanal g+3."), [ab("zanal gragel.")]],
      [ab("zalazun danal grogel varuyol."), [ab("zalazun danal grogel varuyol.")]],
      [ab("zodozel grababal vezuvel."), [ab("zodozel g+11 vezuvel.")]],
      [ab("zodozel gonumul g~+3 vezuvel."), [ab("zodozel gonumul gragem vezuvel.")]],
      [ab("zanal grodon."), [ab("zanal grodon.")]],
      // Realizes lists: members then one join, a standalone join, a u denial, an everything join with its kind.
      [ab("zazozon zalazun zal vowurol."), [ab("zazozon zalazun zal vowurol.")]],
      [ab("zazozon dal vayebel."), [ab("zazozon dal vayebel.")]],
      [ab("zual"), [ab("zual")]],
      [ab("zual godozel dogozel vayebel."), [ab("zual godozel dogozel vayebel.")]],
      [ab("dogozel zual godozel vayebel."), [ab("dogozel zual godozel vayebel.")]],
      [ab("zuam gogozel guzemel."), [ab("zuam gogozel guzemel.")]],
      [ab("zazozon zol"), [ab("zazozon zol")]],
      [ab("vowurol veruvol vam."), [ab("vowurol veruvol vam.")]],
      [ab("zazozon gamahum gul."), [ab("zazozon gamahum gul.")]],
      // A later unnamed member on its own ending, which the reader keeps in the term's values.
      [ab("zodozel zogozel zal"), [ab("zodozel zogozel zal")]],
      // Realizes a hooked join's bound, a SHARED word for each member, and respectively before the later join.
      [ab("zemxual bluwen vezuvel."), [ab("zemxual bluwen vezuvel.")]],
      [ab("zumxual blayan vezuvel."), [ab("zumxual blayan vezuvel.")]],
      [ab("zalazun zexal blazozon vowurol."), [ab("zalazun zexal blazozon vowurol.")]],
      [ab("zazozon zalazun zal gamahum."), [ab("zazozon zalazun zal gamahum.")]],
      [ab("zazozon vowurol veruvol val hahunom."), [ab("zazozon vowurol veruvol val hahunom.")]],
      [ab("zazozon zalazun zal gelazem gamezem wubam gal."), [ab("zazozon zalazun zal gelazem gamezem wubam gal.")]],
      [ab("zazozon zalazun zal vowurol veruvol wubam val."), [ab("zazozon zalazun zal vowurol veruvol wubam val.")]],
      // Realizes hooks and relations: ranges, in-clause and extra-noun hooks, point-back and discourse hooks, relations, zones.
      [ab("zalazun varal bazozon oel bahelan."), [ab("zalazun varal bazozon oel bahelan.")]],
      [ab("zragel oel zrazal"), [ab("zragel oel zrazal")]],
      [ab("zalazun wemem al zazozon vowurol."), [ab("zalazun wemem al zazozon vowurol.")]],
      [ab("zazozon veruvol el vowurol."), [ab("zazozon veruvol el vowurol.")]],
      [ab("zazozon abal zahelan vowurol."), [ab("zazozon abal zahelan vowurol.")]],
      // A same-role word under its own key, between two verbs and as *like* (same-role-words.md#same-role-words).
      [ab("zazozon vowurol erom vazuvol."), [ab("zazozon vowurol erom vazuvol.")]],
      [ab("zazozon ewem zalazun vowurol."), [ab("zazozon ewem zalazun vowurol.")]],
      [ab("zazozon vavobol al blohahal."), [ab("zazozon vavobol al blohahal.")]],
      [ab("zalazun ual blohahal veruvol al bledavol."), [ab("zalazun ual blohahal veruvol al bledavol.")]],
      [ab("zazozon vehohel el blohahal. zalazun vehohel er."), [ab("zazozon vehohel el blohahal."), ab("zalazun vehohel er.")]],
      [ab("zazozon vowurol. al zalazun vowurol."), [ab("zazozon vowurol."), ab("al zalazun vowurol.")]],
      [ab("zazozon hanem blalazun vezuyol."), [ab("zazozon hanem blalazun vezuyol.")]],
      // A hosted `/h/` relation with no `bl-` word after a joined subject: its word alone (relations.md#likeness).
      [ab("zazozon zalazun zal hewem vowurol."), [ab("zazozon zalazun zal hewem vowurol.")]],
      [ab("zazozon zalazun zal hanem vowurol."), [ab("zazozon zalazun zal hanem vowurol.")]],
      [ab("zazozon vowurol uom thagom."), [ab("zazozon vowurol uom thagom.")]],
      // An unnamed relation landmark on its own ending.
      [ab("zazozon vowurol hohom blezahol."), [ab("zazozon hohom blezahol vowurol.")]],
      // Realizes a term's own ending, plural and citation: later list members, landmarks, -m and -r verbs, -ln, -x.
      [ab("zazozon bozerom gradol vowurol."), [ab("zazozon vowurol bozerom gradol.")]],
      [ab("zaxual bluzahal vezuvel el blohahal."), [ab("zaxual bluzahal vezuvel el blohahal.")]],
      [ab("zazozoln vowurol."), [ab("zazozoln vowurol.")]],
      [ab("zodozer vowurol."), [ab("zodozer vowurol.")]],
      [ab("zuoxuvuvur vezuvel."), [ab("zuoxuvuvur vezuvel.")]],
      // A join on -r with no items in a statement: tone-marked, as a hook's landmark on a noun, in a clause join.
      [ab("?zar vowurol."), [ab("?zar vowurol.")]],
      [ab("zodozel om blar vowurol."), [ab("zodozel om blar vowurol.")]],
      [ab("zar vowurol xam zazozon vezuvel."), [ab("zar vowurol xam zazozon vezuvel.")]],
      [ab("zazozonx vowurol."), [ab("zazozonx vowurol.")]],
      [ab("zawanx vowurol."), [ab("zawanx vowurol.")]],
      [ab("zazozon vozuyelx"), [ab("zazozon vozuyelx.")], "asSentence"],
      [ab("azozol"), [ab("azozol.")], "asSentence"],
      // Realizes lists of several fences, no K, a standalone join as a landmark, and assigning tags and tag pronouns.
      [ab("zual gogozel zul vezuvel."), [ab("zual gogozel zul vezuvel.")]],
      [ab("zedudal zogudal zel zowulal zal vozedal."), [ab("zedudal zogudal zel zowulal zal vozedal.")]],
      [ab("zul godozel vezuvel."), [ab("zul godozel vezuvel.")]],
      [ab("zazozon vowurol el blual."), [ab("zazozon vowurol el blual.")]],
      [ab("zexual blual vezuvel."), [ab("zexual blual vezuvel.")]],
      [ab("zodozel zwal vowurol."), [ab("zodozel zwal vowurol.")]],
      [ab("zodozel zwal zogozel zwol zam vowurol."), [ab("zodozel zwal zogozel zwol zam vowurol.")]],
      [ab("zodozel zogozel zam zwal vowurol."), [ab("zodozel zogozel zam zwal vowurol.")]],
      [ab("zual gogozel zwal vezuvel."), [ab("zual gogozel zwal vezuvel.")]],
      [ab("zeyel zwan vowurol."), [ab("zeyel zwan vowurol.")]],
      [ab("zwal vezuyol bwol."), [ab("zwal vezuyol bwol.")]],
      [ab("zwalx vowurol."), [ab("zwalx vowurol.")]],
      // Places a frame that covers a later-placed frame first in the body, in the order the frames cover each other.
      [ab("hwuvam zazozon vowurol thomam."), [ab("hwuvam zazozon thomam vowurol.")]],
      [ab("hwuvam zual godozel vowurol."), [ab("hwuvam zual godozel vowurol.")]],
      [ab("thul zual godozel vowurol."), [ab("thul zual godozel vowurol.")]],
      [ab("zazozon vowurol thul hwuvam."), [ab("thul zazozon vowurol hwuvam.")]],
      [ab("uom thagom zazozon vowurol haram."), [ab("uom thagom zazozon haram vowurol.")]],
      [ab("thahum blozulul thomam zazozon vowurol."), [ab("thahum blozulul zazozon thomam vowurol.")]],
      [ab("thebem thahum blozulul thomam zazozon vowurol."), [ab("thebem thahum blozulul zazozon thomam vowurol.")]],
      [ab("thomam hwuvam zazozon vowurol thagom."), [ab("thomam hwuvam zazozon thagom vowurol.")]],
      [ab("hwuvam zazozon vowurol thahum blozulul."), [ab("hwuvam zazozon vowurol thahum blozulul.")]],
      // Realizes comparatives: shared scale and equative words, bars, factors, number adverbs.
      [ab("zazozon zalazun zol gamahum."), [ab("zazozon zalazun zol gamahum.")]],
      [ab("zahelan zol guzemel."), [ab("zahelan zol guzemel.")]],
      [ab("zazozon zalazun zol wohalal gamahum."), [ab("zazozon zalazun zol wohalal gamahum.")]],
      [ab("zazozon zalazun zoem gobulel."), [ab("zazozon zalazun zoem gobulel.")]],
      [ab("zalazun zazozon zoel hahunom vowurol."), [ab("zalazun zazozon zoel hahunom vowurol.")]],
      [ab("zazozon thubom zol guzemel."), [ab("zazozon thubom zol guzemel.")]],
      [ab("zazozon helam zol guzemel."), [ab("zazozon helam zol guzemel.")]],
      [ab("zazozon zalazun zoel gelazem hradol."), [ab("zazozon zalazun zoel gelazem hradol.")]],
      [ab("zalazun zazozon zoel gelazem hrudol."), [ab("zalazun zazozon zoel gelazem hrudol.")]],
      [ab("zalazun vowurol hragel."), [ab("zalazun hragel vowurol.")]],
      // A digitless scale word, from `values.scale`; a mid-word x compound; a fraction after a plain noun or a count.
      [ab("zazozon zalazun zol hral vowurol."), [ab("zazozon zalazun zol hral vowurol.")]],
      [ab("zazozon thagom zol bral vavurol."), [ab("zazozon thagom zol bral vavurol.")]],
      [ab("zuwedaxubudal"), [ab("zuwedaxubudal")]],
      [ab("zedudal grugel vehohel."), [ab("zedudal grugel vehohel.")]],
      [ab("zedudal gradol grugel vehohel."), [ab("zedudal gradol grugel vehohel.")]],
      // Realizes built words from values.built: role words, hook prefixes, numeric prefixes, label seams, listed hook compounds.
      [ab("zwuzeduyol veruvol."), [ab("zwuzeduyol veruvol.")]],
      [ab("zwuzodozexowurol veruvol."), [ab("zwuzodozexowurol veruvol.")]],
      [ab("dwuhowurol vayebel."), [ab("dwuhowurol vayebel.")]],
      [ab("zuoxuvuvul vowurol."), [ab("zuoxuvuvul vowurol.")]],
      [ab("zazozon dradoxabewom vayebel."), [ab("zazozon dradoxabewom vayebel.")]],
      [ab("zazozon dragemxezuyol vayebel."), [ab("zazozon dragemxezuyol vayebel.")]],
      [ab("zahelan gruwuxahuyayel."), [ab("zahelan gruwuxahuyayel.")]],
      [ab("zazozon venumuthol."), [ab("zazozon venumuthol.")]],
      [ab("zazozon dezahol vowurolul."), [ab("zazozon dezahol vowurolul.")]],
      [ab("zual gwuzowurol vozuyel."), [ab("zual gwuzowurol vozuyel.")]],
      // A role word's stem takes its root's verb sense (`g-episode-agent-sit`, `g-episode-patient-see-able`), not its noun sense.
      [ab("zazozon dagayul gwuzehohel vayebel."), [ab("zazozon dagayul gwuzehohel vayebel.")]],
      [ab("zodozel gwudayebexal."), [ab("zodozel gwudayebexal.")]],
      // A party a built word hosts is its bl- word, right after it.
      [ab("zazozon venumuthel blalazun."), [ab("zazozon venumuthel blalazun.")]],
      [ab("zalazun gonumuthael blerulal."), [ab("zalazun gonumuthael blerulal.")]],
      // Realizes act words, firm, soft and for now, stacked acts in order, each act's default order, calls and reactions.
      [ab("yam zazozon vowurol."), [ab("yam zazozon vowurol.")]],
      [ab("yur vowurol."), [ab("yur vowurol.")]],
      // A question's verb second, a command's first with the receiver right after it.
      [ab("yel zazozon dubogal vabuvul."), [ab("yel zazozon vabuvul dubogal.")]],
      [ab("yol bazozon varal."), [ab("yol varal bazozon.")]],
      [ab("yul dubogal vabuvul."), [ab("yul dubogal vabuvul.")]],
      // A stacked statement act is written; the first act word picks the order.
      [ab("yal yel zazozon vowurol."), [ab("yal yel zazozon vowurol.")]],
      [ab("yol yel vabuvul dubogal zawan."), [ab("yol yel vabuvul zawan dubogal.")]],
      [ab("yalon golowon."), [ab("yalon golowon.")]],
      [ab("glolamam yalazun."), [ab("yalazun golamam.")]],
      [ab("zahelan veruvol. yazozon al zalazun vowurol."), [ab("zahelan veruvol."), ab("yazozon al zalazun vowurol.")]],
      [ab("yemel gelazem."), [ab("yemel gelazem.")]],
      [ab("welazem yemem."), [ab("welazem yemem.")]],
      // Realizes polar words after the act words, and fill-ask blanks first in the body.
      [ab("zahelan veruvol. yaol."), [ab("zahelan veruvol."), ab("yaol.")]],
      [ab("zahelan veruvol. yuom."), [ab("zahelan veruvol."), ab("yuom.")]],
      [ab("zahelan veruvol. yaor zazozon vowurol."), [ab("zahelan veruvol."), ab("yaor zazozon vowurol.")]],
      [ab("zahelan veruvol. yel yaol."), [ab("zahelan veruvol."), ab("yel yaol.")]],
      // The blank first, the rest in statement order; a blank that completes a word comes with it.
      [ab("yel dar zazozon vayebel."), [ab("yel dar zazozon vayebel.")]],
      [ab("yel gar zodozel."), [ab("yel gar zodozel.")]],
      [ab("yel doxar bluwen vuzuvem."), [ab("yel doxar bluwen vuzuvem.")]],
      [ab("yel zer godozel vowurol."), [ab("yel zer godozel vowurol.")]],
      [ab("yel zarx vowurol."), [ab("yel zarx vowurol.")]],
      [ab("yel zahelan vowurol el blar."), [ab("yel el blar zahelan vowurol.")]],
      [ab("yel abam zar zazozon vowurol."), [ab("yel abam zar zazozon vowurol.")]],
      [ab("yel zar vowurol. yam azozon."), [ab("yel zar vowurol."), ab("yam azozon.")]],
      // Realizes MAY and the channels: after the roles, before a new member they cover, with a source or offset right after.
      [ab("thomar verulal."), [ab("thomar verulal.")]],
      [ab("zalazun thomam vudurul."), [ab("zalazun thomam vudurul.")]],
      [ab("zalazun thebar vudurul."), [ab("zalazun thebar vudurul.")]],
      [ab("thubom blral verulal."), [ab("thubom blral verulal.")]],
      [ab("zalazun thubom blrul vudurul."), [ab("zalazun thubom blrul vudurul.")]],
      [ab("zalazun thebam blazozon vudurul."), [ab("zalazun thebam blazozon vudurul.")]],
      [ab("zazozon thevum blazurom grubal vowurol."), [ab("zazozon thevum blazurom grubal vowurol.")]],
      // The earlier word covers the later (clause.md#which-covers-which).
      [ab("zodozel thevul vowurol."), [ab("zodozel thevul vowurol.")]],
      [ab("thevul zodozel vowurol."), [ab("thevul zodozel vowurol.")]],
      [ab("yel thubom blral verulal."), [ab("yel verulal thubom blral.")]],
      // A holder on its seam (holder.md#naming-a-holder), placed as its stance word is.
      [ab("zalazun theyomeyelx vudurul."), [ab("zalazun theyomeyelx vudurul.")]],
      [ab("theyomeyen zalazun vudurul."), [ab("zalazun theyomeyen vudurul.")]],
      [ab("zazozon vowurol. zalazun theyomazozor vudurul."), [ab("zazozon vowurol."), ab("zalazun theyomazozor vudurul.")]],
      // A stance list and a standalone stance join last (verb-and-stance-joins.md#stance-join-reach).
      [ab("zazozon vowurol thomam thul."), [ab("zazozon vowurol thomam thul.")]],
      [ab("thomam zazozon vowurol thul."), [ab("zazozon thomam vowurol thul.")]],
      // A mood word on one adjective (mood-on-one-adjective.md#mood-on-adjective).
      [ab("zazozon dahobal wevum gerulol vayebel."), [ab("zazozon dahobal wevum gerulol vayebel.")]],
      // Realizes phase, residue, notional and mirative words as stance words, and a carried frame by its source.
      [ab("zazozon hawum vowurol."), [ab("zazozon hawum vowurol.")]],
      [ab("zalazun thelol vudurul."), [ab("zalazun thelol vudurul.")]],
      [ab("zazozon dalazun vevum huvum."), [ab("zazozon dalazun huvum vevum.")]],
      [ab("zalazun thevum haram vudurul."), [ab("zalazun thevum haram vudurul.")]],
      [ab("zalazun thugem themel vowurol."), [ab("zalazun thugem themel vowurol.")]],
      // The later sentences keep NOTIONAL from the first (notional.md, evidentiality.md#carry-forward): no word of their own.
      [ab("zazozon theyum vowurol. zazozon vehohel."), [ab("zazozon theyum vowurol."), ab("zazozon vehohel.")]],
      // Realizes hinges after the outcome with their condition, a stacked hinge or CAUSE bare before it, and a hinge in a stance list.
      [ab("zazozon vowurol thohem blerulal."), [ab("zazozon vowurol thohem blerulal.")]],
      [ab("zazozon vowurol thezem blalazun."), [ab("zazozon vowurol thezem blalazun.")]],
      [ab("zazozon vudurul thahur blerulal."), [ab("zazozon vudurul thahur blerulal.")]],
      // *Only because* and CAUSE stack bare before the hinge that holds the condition (because-and-iff.md#choosing-a-hinge, cause.md#mechanism).
      [ab("zazozon vowurol thebem thahum blerulal."), [ab("zazozon vowurol thebem thahum blerulal.")]],
      [ab("zazozon vowurol thewom thohem blerulal."), [ab("zazozon vowurol thewom thohem blerulal.")]],
      // MAY right before `thezem` hedges only its expectation, and stays there (contrary-to.md#contrary-to-holder).
      [ab("zazozon vowurol thomam thezem blerulal."), [ab("zazozon vowurol thomam thezem blerulal.")]],
      // Earlier it hedges the whole claim, and stays off the hinge, in a question too.
      [ab("thomam zazozon vowurol thezem blerulal."), [ab("zazozon thomam vowurol thezem blerulal.")]],
      [ab("yel thomam zazozon vowurol thezem blerulal."), [ab("yel thomam zazozon vowurol thezem blerulal.")]],
      // MAY right before `thahum` hedges only the link and stays there; earlier it hedges the whole claim (fault.md#fault).
      [ab("zazozon vowurol thomam thahum blerulal."), [ab("zazozon vowurol thomam thahum blerulal.")]],
      [ab("thomam zazozon vowurol thahum blerulal."), [ab("zazozon thomam vowurol thahum blerulal.")]],
      [ab("yel thomam zazozon vowurol thahum blerulal."), [ab("yel thomam zazozon vowurol thahum blerulal.")]],
      [ab("zodozel thomam vowurol thahum blerulal."), [ab("zodozel thomam vowurol thahum blerulal.")]],
      [ab("zazozon vowurol thahum blerulal thul."), [ab("zazozon vowurol thahum blerulal thul.")]],
      // Realizes time hinges on their letter with their time after them: after the outcome on the claim, with the adjectives on a noun.
      [ab("zazozon vowurol herom blozulul."), [ab("zazozon vowurol herom blozulul.")]],
      [ab("zazozon vehohel halam blozulul."), [ab("zazozon vehohel halam blozulul.")]],
      // An as-of pair reads the same after the outcome (as-of.md#as-of), on `/h/` the clause's now, on `/th/` the stances'.
      [ab("zazozon henam bludurul vehohel."), [ab("zazozon vehohel henam bludurul.")]],
      [ab("zazozon thenam bludurul thomam vehohel."), [ab("zazozon thomam vehohel thenam bludurul.")]],
      [ab("zaral haram henam bludurul"), [ab("zaral haram henam bludurul")]],
      // An as-of resume hosts the earlier pair's snapshot and is written bare, on `/h/`, `/th/`, a noun and an adjective.
      [ab("zalazun henam bl_#22,7 vudurul. xazozon henar vowurol.", "zalazun henam", "vudurul. xazozon henar vowurol"), [ab("zalazun vudurul henam bl_#22,7.", "zalazun vudurul henam"), ab("xazozon vowurol henar.")]],
      [ab("zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thomam vowurol.", "zalazun thenam", "thomam vudurul. xazozon thenar thomam vowurol"), [ab("zalazun thomam vudurul thenam bl_#22,7.", "zalazun thomam vudurul thenam"), ab("xazozon thomam vowurol thenar.")]],
      [ab("zazozon dohahal genam bl_#22,7 vayebel. xalazun dohahal genar vayebel.", "zazozon dohahal genam", "vayebel. xalazun dohahal genar vayebel"), [ab("zazozon dohahal genam bl_#22,7 vayebel.", "zazozon dohahal genam", "vayebel"), ab("xalazun dohahal genar vayebel.")]],
      [ab("zazozon zalazun zol wenam b_#22,7 gamahum. xalazun wenar gamahum."), [ab("zazozon zalazun zol wenam b_#22,7 gamahum."), ab("xalazun wenar gamahum.")]],
      [ab("zalazun dowurol galam blozulul vayebel."), [ab("zalazun dowurol galam blozulul vayebel.")]],
      // Realizes restrictors after the verb with their occasions before them, first when they cover a frame, and on one adjective.
      [ab("zazozon vowurol herulal hal."), [ab("zazozon vowurol herulal hal.")]],
      [ab("zalazun vowurol hal."), [ab("zalazun vowurol hal.")]],
      // A restrictor's place is free (clause.md#adverbs-h): `huam` before the verb reads the same after it.
      [ab("zazozon huam vowurol."), [ab("zazozon vowurol huam.")]],
      [ab("zazozon vezuvel herulal hanurul ham."), [ab("zazozon vezuvel herulal hanurul ham.")]],
      // A restrictor before MAY covers it (restrictors.md#always-hual), so it stays first.
      [ab("hual zazozon vowurol thomam."), [ab("hual zazozon thomam vowurol.")]],
      [ab("zazozon vowurol hoexual blozulul."), [ab("zazozon vowurol hoexual blozulul.")]],
      [ab("zazozon werulal wal guzemel."), [ab("zazozon werulal wal guzemel.")]],
      // The restrictor's occasions right before it, the adjective's own degree word after it, right before the adjective it grades.
      [ab("zazozon welazem werulal wal guzemel."), [ab("zazozon werulal wal welazem guzemel.")]],
      [ab("zazozon werulal wal welazem guzemel."), [ab("zazozon werulal wal welazem guzemel.")]],
      [ab("zalazun wual guzemel."), [ab("zalazun wual guzemel.")]],
      // Realizes tone marks: one word's in front of it, the rest of the sentence's free-standing before the first word it colors.
      [ab("! zazozon vowurol."), [ab("! zazozon vowurol.")]],
      [ab("?! zalazun dodozel vayebel."), [ab("?! zalazun dodozel vayebel.")]],
      [ab("! zazozon % dodozel vayebel."), [ab("! zazozon % dodozel vayebel.")]],
      [ab("yel ? zazozon vowurol."), [ab("yel ? zazozon vowurol.")]],
      [ab("yel yal ? zar dubogal vabuvul."), [ab("yel yal ? zar dubogal vabuvul.")]],
      [ab("yazozon ! zalazun vowurol."), [ab("yazozon ! zalazun vowurol.")]],
      // A mark on a word that is a link (a polar word, a linker, an opening hook), in front of that word.
      [ab("yom vowurol zawan. !!yael."), [ab("yom vowurol zawan."), ab("!!yael.")]],
      [ab("zazozon vowurol. yel ?!yaol."), [ab("zazozon vowurol."), ab("yel ?!yaol.")]],
      [ab("zazozon vowurol. !xahom zalazun vowurol."), [ab("zazozon vowurol."), ab("!xahom zalazun vowurol.")]],
      [ab("zazozon vowurol. !el zalazun vowurol."), [ab("zazozon vowurol."), ab("!el zalazun vowurol.")]],
      // A word's own mark, inside its unit's bracket; on a blank, a predicate, an act word or a reaction.
      [ab("zazozon ?dodozel gelazel vayebel."), [ab("zazozon ?dodozel gelazel vayebel.")]],
      [ab("yel ?!dar zawan vayebel."), [ab("yel ?!dar zawan vayebel.")]],
      [ab("zodozel !gelazem."), [ab("zodozel !gelazem.")]],
      [ab("!yel zazozon vowurol."), [ab("!yel zazozon vowurol.")]],
      [ab("!yelazem."), [ab("!yelazem.")]],
      // Realizes sake words: on /th/ as stance words with a stake holder after them, on /w/ before their adjective, on /ɡ/ after a kept noun.
      [ab("thudathumum."), [ab("thudathumum.")]],
      [ab("zuwen vudurol thunatham thodethar."), [ab("zuwen thunatham thodethar vudurol.")]],
      [ab("thomam thobathumaom blalazun."), [ab("thomam thobathumaom blalazun.")]],
      [ab("zahelan vozuyel thobathel blwuzor."), [ab("zahelan thobathel blwuzor vozuyel.")]],
      [ab("zedudal wodetham gohamul."), [ab("zedudal wodetham gohamul.")]],
      [ab("zanal godethur guwathal."), [ab("zanal godethur guwathal.")]],
      [ab("zanal godethur guwathal gal."), [ab("zanal godethur guwathal gal.")]],
      [ab("zonal zezuyol zol gurothal."), [ab("zonal zezuyol zol gurothal.")]],
      // Realizes sake and feeling words as the predicate, and bars that are sake, say, ability or content words.
      [ab("zanal guwathum."), [ab("zanal guwathum.")]],
      [ab("zobewom guwathamam."), [ab("zobewom guwathamam.")]],
      [ab("zonal wamezem wawethumem goyom blalazun."), [ab("zonal wamezem wawethumem goyom blalazun.")]],
      [ab("zezuyol wohalal wuwathumael goyom."), [ab("zezuyol wohalal wuwathumael goyom.")]],
      [ab("zedudal thobatham blalazun zol gohamul."), [ab("zedudal thobatham blalazun zol gohamul.")]],
      [ab("zohahal hwuvol zoel gabobem."), [ab("zohahal hwuvol zoel gabobem.")]],
      [ab("zalazun hodaxal zoel hadurom vowurol."), [ab("zalazun hodaxal zoel hadurom vowurol.")]],
      [ab("zanal theguyom zol gagebem."), [ab("zanal theguyom zol gagebem.")]],
      // Realizes say words after the outcome with who has the say as a bl- word, and stance words on an ordinary root.
      [ab("zazozon vowurol hwuvam."), [ab("zazozon vowurol hwuvam.")]],
      [ab("zazozon vowurol hwuvam blalazun."), [ab("zazozon vowurol hwuvam blalazun.")]],
      [ab("zazozon vezuyol bahelan balazun bal hwubar."), [ab("zazozon vezuyol bahelan balazun bal hwubar.")]],
      [ab("zuwen vowurol hwezal blahelan."), [ab("zuwen vowurol hwezal blahelan.")]],
      [ab("zazozon vowurol uom hwuvul."), [ab("zazozon vowurol uom hwuvul.")]],
      [ab("thagebem zazozon vowurol."), [ab("zazozon thagebem vowurol.")]],
      [ab("thewemum thevemem zodozel vowurol."), [ab("thewemum thevemem zodozel vowurol.")]],
      [ab("zazozon hwuvam vowurol vul."), [ab("hwuvam zazozon vowurol vul.")]],
      // Realizes intention and ability words as stance words, an ability vowel in the verb, and a holder seam after the roles.
      [ab("zuwen thagom vowurol."), [ab("zuwen thagom vowurol.")]],
      [ab("zalazun thalom dazozon vayebel."), [ab("zalazun dazozon thalom vayebel.")]],
      [ab("zuwen thogem vozuyel."), [ab("zuwen thogem vozuyel.")]],
      [ab("zazozon howam varuyol."), [ab("zazozon howam varuyol.")]],
      [ab("hodaxol zazozon."), [ab("zazozon hodaxol.")]],
      [ab("zazozon vozuyexal."), [ab("zazozon vozuyexal.")]],
      [ab("zazozon thebalazozon blogorol thagom vezuyol."), [ab("zazozon thebalazozon blogorol thagom vezuyol.")]],
      [ab("zonal gamahum theyomazozon."), [ab("zonal theyomazozon gamahum.")]],
      // Realizes joins and same-role hooks on -n as names, the kind itself, a hook between two /ɡ/ words, and a recast on /h/.
      [ab("zobodel zubudal zan"), [ab("zobodel zubudal zan")]],
      [ab("zuan gedozel gedozem."), [ab("zuan gedozel gedozem.")]],
      [ab("dedudal en dogudal"), [ab("dedudal en dogudal")]],
      [ab("zazozon gadamul ol guzemel."), [ab("zazozon gadamul ol guzemel.")]],
      [ab("zarowel gerulol. zazozon herulor varowem."), [ab("zarowel gerulol."), ab("zazozon herulor varowem.")]],
      // A verbless list's adjectives after their nouns, its join coming after them (joins.md#right-close), and a lone noun's as gl- (left-bound-adjectives.md).
      [ab("zodozel gamahum zogozel zal"), [ab("zodozel gamahum zogozel zal")]],
      [ab("glonumul zodozel"), [ab("glonumul zodozel")]],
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
    const role = project(readTurn(ab("zazozon veduyol. zwuzeduyor vezuvel."), tables), tables).map((view) => realize(view, tables))[1];
    assert.equal(role && "ageben" in role ? role.ageben : role, ab("zwuzeduyor vezuvel."));
  });

  it("collects every gap of a reading in --all-gaps mode: each failed part, a knock-on as nested, a word that does not spell", () => {
    const gapsOf = (text: string) => project(readTurn(text, tables), tables).flatMap((view) => allGaps(view, tables));
    // A restrictor with no rule and the stand-in link of the clause it hosts (a view changed for the test: a value the
    // restrictor has no rule for): two gaps, where the default stops at the first.
    const [bounded] = project(readTurn(ab("zawan vebal huxal blarl zayan vavobol al blohahal."), tables), tables);
    bounded!.frames[0]!.values["extra"] = "x";
    assert.deepEqual(allGaps(bounded!, tables), [
      { kind: "noRule", key: "lexReading:restrictor", detail: "lexReading:restrictor: a restrictor with its own parts", nested: false },
      { kind: "noRule", key: "lexReading:standIn", detail: "lexReading:standIn: a standIn link", nested: false },
    ]);
    // A loan verb given a second frame with no rule (a view changed for the test: no doc example has a knock-on now): its
    // frames fail, which leaves the verb word as its spelling, which does not spell: that gap comes from the first, so it is nested.
    const [loan] = project(readTurn(ab("zalazun dazozon v<google>."), tables), tables);
    const verb = loan!.claim!.verb!;
    assert.ok(verb.kind === "thing");
    (verb.frames ??= []).push({ family: "binder", key: "slot:none", values: {} });
    assert.deepEqual(allGaps(loan!, tables), [
      { kind: "noRule", key: "unit:writingSpan", detail: "unit:writingSpan: a verb with its own frame or detail", nested: false },
      { kind: "noRule", key: "slot:none", detail: "slot:none: a verb with its own frame or detail", nested: true },
      { kind: "noSpell", key: "term:thing", detail: onEnding("term:thing: no v form of v<google> on -", ENDING.concrete), nested: true },
    ]);
    // A word that does not spell alone (the join hook `al` of a new member): a noSpell gap with that word's gloss as its detail.
    assert.deepEqual(gapsOf(ab("zuvayal al zazozon")), [{ kind: "noSpell", key: "slot:newMember", detail: "including", nested: false }]);
    // The same text is a phrase (no end mark): a turn's gaps spell its last reading as one, as the default trip does, so it has none.
    const phrase = project(readTurn(ab("zuvayal al zazozon"), tables), tables);
    assert.deepEqual(gapsInTurn(phrase, tables, true), []);
    assert.deepEqual(gapsInTurn(phrase, tables, false), gapsOf(ab("zuvayal al zazozon")));
  });

  it("counts a failed trip in the ratchet under the keys of every reading, not only the one that failed", () => {
    const text = ab("dazozon vayebel. yel zalazun honuhother blohel vehohel.");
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
    const id = tripId({ source: "joins.md:12", ageben: ab("zazozon vayebel.") });
    assert.equal(tripId({ source: "joins.md:90", ageben: ab("zazozon vayebel.") }), id);
    assert.equal(tripId({ source: "joins.md:12 (swap roles)", ageben: ab("zazozon vayebel.") }), id, "a variant's source names its page the same way");
    assert.notEqual(tripId({ source: "joins.md:12", ageben: ab("zazozon vayebel") }), id);
    assert.notEqual(tripId({ source: "clause.md:12", ageben: ab("zazozon vayebel.") }), id);
    // The id's format, pinned on a text with no Ageben word in it.
    assert.equal(tripId({ source: "joins.md:12", ageben: "qqq." }), "joins.md 20f0a52ce5");
    const line = okLine({ source: "joins.md:12", ageben: ab("zazozon\n  vayebel.") });
    assert.equal(line, ab(`${tripId({ source: "joins.md:12", ageben: ab("zazozon\n  vayebel.") })} zazozon vayebel.`));
    assert.equal(lineId(line), tripId({ source: "joins.md:12", ageben: ab("zazozon\n  vayebel.") }));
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
      ab("zual gogozel vezuvel thahum blarl. zogozer guzemel."),
      ab("zalazun vezuvel. thahum blarth thomam zazozon vowurol."),
      ab("zodozel vowurol xam zogozel veruvol. xahom zalazun vehohel."),
      ab("zazozon vayebel derl zalazun vowurol xel zahelan veruvol."),
      ab("yel zar vowurol. zazozon zahelan zal."),
    ];
    for (const text of texts) {
      const prefixed = realizeViews(project(readTurn(text, tables, "x"), tables), tables, isPhrase(text));
      const plain = realizeViews(project(readTurn(text, tables), tables), tables, isPhrase(text));
      assert.ok(!("gap" in prefixed) && !("gap" in plain), `${text}: a gap`);
      assert.equal(prefixed.gloss, plain.gloss, `${text}: the gloss changes with the prefix of its sentence ids`);
    }
  });
});
