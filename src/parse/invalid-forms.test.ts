/**
 * Rejection tests (`parser-strictness.md` § Negative tests).
 *
 * Each row: an input the parser must refuse, the rule that refuses it, and a
 * valid neighbor that must still parse. Rows with `rejection: undefined` are
 * refused by the sentence grammar itself (the production no longer exists).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { RejectionId } from "../grammar/ids.generated.js";
import { ConstructionError } from "./enforce.js";
import { parse } from "./index.js";
import { loadDefaultTables } from "./default-tables.js";

const tables = loadDefaultTables();

type Row = { invalid: string; rejection: RejectionId | undefined; valid: string };

const ROWS: Row[] = [
  { invalid: "zazozon dabedal vugudol vozedal val daledel.", rejection: "verbSharedOwn", valid: "zazozon dabedal vugudol daledel vozedal val." },
  { invalid: "daledel zazozon vugudol dabedal vozedal val.", rejection: "verbSharedOwn", valid: "daledel zazozon vugudol vozedal val." },
  { invalid: "zazozon bahelan vezuyol varal val bazozon.", rejection: "verbSharedOwn", valid: "zazozon vezuyol varal val bazozon." },
  { invalid: "zazozon thevum blugorum grugel blahelan vowurol.", rejection: "slotlessHost", valid: "zazozon thevum blugorum grugel vowurol bahelan." },
  { invalid: "zazozon zalazun zoel gelazem hradol blahelan.", rejection: "slotlessHost", valid: "zazozon zalazun zoel gelazem hradol." },
  // A unit that is not hosted: the amount hosts nothing either, though any other /ɡ/ number hosts a bl- word.
  { invalid: "zazozon duberem grazal blalazun varal.", rejection: "slotlessHost", valid: "zazozon duberem grazal balazun varal." },
  { invalid: "zazozon bozerom gradol blalazun vowurol.", rejection: "slotlessHost", valid: "zazozon danal gragel blalazun vayebel." },
  { invalid: "zazozon vowurol bugorum grabal grugel blalazun.", rejection: "slotlessHost", valid: "zazozon vowurol bugorum grabal grugel." },
  { invalid: "zazozon globulol.", rejection: "glNoNoun", valid: "globulol zazozon" },
  { invalid: "zazozon dedavol globulol vayebel.", rejection: "glNoNoun", valid: "zazozon globulol dedavol vayebel." },
  { invalid: "yul yul yul vowurol.", rejection: "actStackThird", valid: "yul yul vowurol." },
  { invalid: "zahelan veruvol. yel al yol vowurol.", rejection: "turnMidSentence", valid: "zahelan veruvol. al yol yel vowurol." },
  { invalid: "yan vowurol.", rejection: "turnSeriesCall", valid: "yal vowurol." },
  { invalid: "zahelan veruvol. yaen.", rejection: "turnSeriesCall", valid: "zahelan veruvol. yaol." },
  { invalid: "zazozon vowurol om bluwen.", rejection: "genitiveHost", valid: "zazozon vowurol bazozor om bluwen." },
  { invalid: "zazozon vowurol thohem om bluwen.", rejection: "genitiveHost", valid: "zodozel om bluwen vowurol." },
  { invalid: "om bluwen vowurol.", rejection: "genitiveHost", valid: "zazozon vowurol." },
  // A hook on a list item follows the last item only (list-structure.md#a-word-for-the-whole-list).
  { invalid: "zodozel om blahelan zogozel zal vowurol.", rejection: "listHookNotLast", valid: "zogozel zodozel om blahelan zal vowurol." },
  { invalid: "zazozon vowurol?", rejection: "sentenceEndMark", valid: "zazozon vowurol." },
  { invalid: "yel vuyahal!", rejection: "sentenceEndMark", valid: "yol vuyahal." },
  { invalid: "zazozon !!!vowurol.", rejection: "toneStack", valid: "zazozon !!vowurol." },
  { invalid: "zazozon ???vowurol.", rejection: "toneStack", valid: "zazozon ??vowurol." },
  { invalid: "! ! zazozon vowurol.", rejection: "toneStack", valid: "! zazozon vowurol." },
  { invalid: "! !zazozon vowurol.", rejection: "toneStack", valid: "! zazozon !vowurol." },
  { invalid: "zazozon vowurol ! .", rejection: "toneTarget", valid: "! zazozon vowurol." },
  { invalid: "zazozon vowurol !.", rejection: "toneTarget", valid: "zazozon !vowurol." },
  {
    invalid: "zazozon { hogugem zodozel gerulol !} vayebel.",
    rejection: "toneTarget",
    valid: "zazozon !{ hogugem zodozel gerulol } vayebel.",
  },
  { invalid: "zahelan veruvol. zazozon xezem vowurol.", rejection: "linkerMidSentence", valid: "zahelan veruvol. xezem zazozon vowurol." },
  // Topic words (topic.md#topic) sit where linkers do: at the start of a sentence, never after a join or a stand-in.
  { invalid: "zazozon xalazun zalen vowurol.", rejection: "linkerMidSentence", valid: "xalazun zazozon vowurol." },
  { invalid: "zazozon vezuyol darl xalazun zalen vowurol.", rejection: "linkerMidSentence", valid: "xalazun zazozon vezuyol darl zalen vowurol." },
  { invalid: "xahom.", rejection: "linkerAlone", valid: "xazozon." },
  { invalid: "zazozon vowurol. xen zazozor veruvol.", rejection: "choiceJoinOpens", valid: "zazozon vowurol xen zazozor veruvol." },
  { invalid: "zazozon vowurol. xaen zazozor veruvol.", rejection: "choiceJoinOpens", valid: "zazozon vowurol xaen zazozor veruvol." },
  { invalid: "zazozon vowurol. xel zalazun veruvol.", rejection: "choiceJoinOpens", valid: "zazozon vowurol xel zalazun veruvol." },
  { invalid: "xahomx zazozon vowurol.", rejection: "pluralOnPos", valid: "xazozonx zazozon vowurol." },
  { invalid: "zalen vowurol.", rejection: "topicUnbound", valid: "xazozon zalen vowurol." },
  { invalid: "xazozon zeyenx vowurol.", rejection: "genericPlural", valid: "xazozon zeyen vowurol." },
  { invalid: "xeyenx zalazun vezuyol.", rejection: "genericPlural", valid: "xeyen zalazun vezuyol." },
  { invalid: "zumen vowurol.", rejection: "retiredSomeone", valid: "zeyel zar vowurol." },
  { invalid: "zumenx vowurol.", rejection: "retiredSomeone", valid: "zeyelx vowurol." },
  { invalid: "xumen.", rejection: "retiredSomeone", valid: "xeyen." },
  { invalid: "xazozon zalen vowurol. xalen zalen vehohel.", rejection: "topicOfTopic", valid: "xazozon zalen vowurol. xazozor zalen vehohel." },
  { invalid: "xazozon zalen vowurol. zaler vehohel.", rejection: "topicOfTopic", valid: "xazozon zalen vowurol. zalen vehohel." },
  { invalid: "zazozon zwal vowurol. ywar.", rejection: "tagSlot", valid: "zazozon zwal vowurol. yazozor." },
  { invalid: "zazozon zwal vowurol. xwar zalazun vayebel.", rejection: "tagSlot", valid: "zazozon zwal vowurol. xazozor zalazun vayebel." },
  { invalid: "zazozon zwal vowurol. vwal.", rejection: "tagSlot", valid: "zazozon zwal vowurol. zwar vowurol." },
  { invalid: "zazozon zwal vowurol. zwarl vowurol.", rejection: "tagEnding", valid: "zazozon zwal vowurol. zwar vowurol." },
  { invalid: "zwan vowurol.", rejection: "tagUnbound", valid: "zeyel zwan vowurol." },
  { invalid: "zwaon vowurol.", rejection: "tagUnbound", valid: "zeyel zwan deyel dwon vezuyol. zwaon vowurol." },
  { invalid: "zeyel zwan vowurol. zwaon veruvol.", rejection: "tagUnbound", valid: "zeyel zwan vowurol. zwan zeyel zwon zam veruvol." },
  { invalid: "zual gogozel zwan vezuvel.", rejection: "tagConstantBound", valid: "zual gogozel zwal vezuvel." },
  { invalid: "zul geyel zwan vezuvel.", rejection: "tagConstantBound", valid: "zul geyel zwal vezuvel." },
  { invalid: "zual gogozel zwal vezuvel. zwar guzemel.", rejection: "tagBoundExpired", valid: "zual gogozel zwal vezuvel thohem blarl zwar guzemel." },
  { invalid: "zual godozel zwal dogozel dwol vayebel. dwor vezuvel.", rejection: "tagBoundExpired", valid: "zual godozel zwal dogozel dwol vayebel thohem blarl dwor vezuvel." },
  { invalid: "zual gogozel zwal vayebel thohem blarl zodozel zwal vezuvel.", rejection: "tagBoundRebind", valid: "zual gogozel zwal vayebel thohem blarl zodozel zwol vezuvel." },
  { invalid: "zual gogozel zul zwal vezuvel.", rejection: "tagNegatedEvery", valid: "zogozel zwal vezuvel vul." },
  { invalid: "zodozelx zwalx vowurol.", rejection: "tagPlural", valid: "zodozelx zwal vowurol." },
  { invalid: "zuwen zwal vowurol.", rejection: "tagPronoun", valid: "zazozon zwal vowurol." },
  { invalid: "xazozon zalen zwal vowurol.", rejection: "tagPronoun", valid: "xazozon zalen vowurol." },
  { invalid: "zawan zwal vowurol.", rejection: "tagPronoun", valid: "zwal vowurol." },
  { invalid: "zazozon zwal vowurol. zwar zwol veruvol.", rejection: "tagPronoun", valid: "zazozon zwal vowurol. zwuzer zwol veruvol." },
  { invalid: "zodozel zogozel zam zwaol vowurol.", rejection: "tagPairAssign", valid: "zodozel zwal zogozel zwol zam vowurol. zwaor veruvol." },
  { invalid: "zazozon zwal vowurol. zwaor veruvol.", rejection: "tagUnbound", valid: "zazozon zwal zalazun zwol zam vowurol. zwaor veruvol." },
  { invalid: "zazozon zwal vowurol. dwamx vayebel.", rejection: "tagPlural", valid: "zazozon zwal vowurol. zwarx vayebel." },
  { invalid: "zazozon vowurol xul.", rejection: "clauseSingleItem", valid: "zazozon vowurol vul." },
  { invalid: "zazozon vowurol xam zalazun veruvol xam.", rejection: "clauseSingleItem", valid: "zazozon vowurol xam zalazun veruvol." },
  { invalid: "zazozon wowurolx vowurol.", rejection: "pluralOnPos", valid: "zazozonx vowurol." },
  { invalid: "zazozon vowurol hurolx.", rejection: "pluralOnPos", valid: "zazozon vowurol hurol." },
  { invalid: "yogozelx.", rejection: "pluralInterjection", valid: "yogozenx." },
  { invalid: "yawetham zazozon vowurol.", rejection: "sakeSlot", valid: "zewal gawethal." },
  { invalid: "zobewom guwathemol.", rejection: "emotionTail", valid: "zobewom guwathamel." },
  { invalid: "zobewom guwathamon.", rejection: "emotionTail", valid: "zobewom guwathamer." },
  { invalid: "zewal gawethan.", rejection: "sakeEnding", valid: "zewal gawethal." },
  { invalid: "zewal gawethawer.", rejection: "sakeEnding", valid: "zewal gawethamar." },
  { invalid: "zewal gawethel.", rejection: "prescriptionSlot", valid: "zewal gawethol." },
  { invalid: "zabowam wawethel goyom.", rejection: "prescriptionSlot", valid: "zalazun vabuyol thawethel." },
  // A feeling word takes one bl-: its landmark or whose stake, never both (how-you-feel.md#urge-landmark).
  { invalid: "thudathumem blazozon blalazun.", rejection: "blNoHost", valid: "thudathumem blazozon." },
  // The unpicked marker goes before a stance word on -m, never an act word, another ending, or a content word (knowing.md#when-unsure).
  { invalid: "zazozon wohevem yamul.", rejection: "unpickedHost", valid: "zazozon wohevem thomam vudurul." },
  { invalid: "zalazun wohevem zazozon.", rejection: "unpickedHost", valid: "zalazun wohevem thomam vudurul." },
  { invalid: "zahelan wohevem thomal vagamul.", rejection: "unpickedEnding", valid: "zahelan wohevem thomam vagamul." },
  { invalid: "zalazun wohevem gonumum.", rejection: "unpickedContent", valid: "zalazun gonumum." },
  { invalid: "zahelan wohevem hohevem vagamul.", rejection: "unpickedContent", valid: "zazozon wohevem howam vudurul." },
  { invalid: "zalazun wohevem welazem gonumul.", rejection: "unpickedContent", valid: "zalazun welazem gonumul." },
  { invalid: "zazozon zalazun zal vayebel dogozel dodozel wohevem dal.", rejection: "unpickedJoin", valid: "zazozon zalazun zal vayebel dogozel dodozel dal." },
  { invalid: "zazozon zalazun wohevem zoel gamahum.", rejection: "unpickedEnding", valid: "zazozon zalazun wohevem zoem gamahum." },
  { invalid: "zazozon wohevem zexal blohahal vowurol.", rejection: "unpickedEnding", valid: "zazozon wohevem zexam blohahal vowurol." },
  { invalid: "zazozon vezuyol wohevem darm zalazun vehohel.", rejection: "unpickedStandIn", valid: "zazozon vezuyol darm gohevem zalazun vehohel." },
  { invalid: "zazozon gohevem.", rejection: "unpickedStandIn", valid: "zazozon vezuyol glohevem darm zalazun vehohel." },
  { invalid: "zazozon vezuyol darl gohevem zalazun vehohel.", rejection: "unpickedEnding", valid: "zazozon vezuyol darl zalazun vehohel." },
  { invalid: "zazozon wonumuthul gamahum.", rejection: "labelReachSlot", valid: "zazozon gonumuthal." },
  { invalid: "zazozon guwathaol.", rejection: "sakeStackedVowel", valid: "zazozon guwathal." },
  { invalid: "zazozon vowurol hol.", rejection: "bareRestrictor", valid: "zazozon vowurol heyaham hol." },
  { invalid: "zazozon wel guzemel.", rejection: "bareRestrictor", valid: "zazozon werulal wel guzemel." },
  { invalid: "zazozon gewuhothal.", rejection: "labelReachArrow", valid: "zazozon gewuhothel blohahal." },
  { invalid: "zodozel vehohel gazuhothel.", rejection: "landmarkLateralBound", valid: "zodozel vehohel gazuhothel blohahal." },
  { invalid: "zual gogozelx.", rejection: "pluralKindAfterUniversal", valid: "zual gogozel" },
  { invalid: "zuan gogozel vezuvelx.", rejection: "pluralKindReference", valid: "zuan gogozel vezuvel." },
  { invalid: "zuan gogozel gedozemx.", rejection: "pluralKindReference", valid: "zuan gogozel gedozem." },
  { invalid: "oer zazozon vowurol.", rejection: "hookDiscourseStack", valid: "zazozon vowurol oer." },
  { invalid: "zazozon oer wemem zahelan vezuvel.", rejection: "wNoHost", valid: "zazozon wemem oer zahelan vezuvel." },
  { invalid: "zoerxual vezuvel.", rejection: "hookedJoinUnbound", valid: "zazozon vowurol oel blohahal. zoerxual vezuvel." },
  { invalid: "zazozon vowurol uar blohahal.", rejection: "hookResumeNoun", valid: "zazozon vowurol ual blohahal." },
  { invalid: "aor zazozon vowurol.", rejection: "hookDiscourseStack", valid: "zazozon vowurol aor." },
  { invalid: "zuvayal ael zazozon.", rejection: "hookSameRoleStack", valid: "zuvayal am zazozon" },
  { invalid: "zeyelx zwanx vowurol.", rejection: "tagPlural", valid: "zeyelx zwan vowurol." },
  { invalid: "zalazun theyomazozoln vudurul.", rejection: "nameInstanceSlot", valid: "zalazun theyomazozon vudurul." },
  { invalid: "thudatham zoel.", rejection: "barNoItem", valid: "zodozel thudatham zoel gelazem." },
  { invalid: "zazozon thudatham.", rejection: "feelingNounNoVerb", valid: "zazozon vuzuvem thudatham." },
  { invalid: "zuwen vowurol. zwuzel veruvol.", rejection: "pointerNewSpecial", valid: "xodozel zalen vowurol. zwuzel veruvol." },
  { invalid: "zar oel zahelan vowurol.", rejection: "rangeEndpointKind", valid: "zazozon oel zahelan vowurol." },
  { invalid: "zeyel zwan vowurol. zwarn veruvol.", rejection: "tagEnding", valid: "zeyel zwan vowurol. zwanx veruvol." },
  { invalid: "zazozon vowurol oel al blohahal.", rejection: "rangeHookPair", valid: "zazozon vowurol oel blohahal." },
  { invalid: "zahelan veruvol hual uol al bledavol.", rejection: "rangeHookPair", valid: "zahelan veruvol hual uol bledavol." },
  { invalid: "zragel oel zrodol.", rejection: "rangeEndpointKind", valid: "zragel oel zrazal" },
  { invalid: "zrodol oel zrawal.", rejection: "rangeEndpointKind", valid: "zrodol oel zrowal" },
  { invalid: "zahelan veruvol. uel zalazun veruvol.", rejection: "hookDiscourseStack", valid: "zahelan veruvol. xugohul zalazun veruvol." },
  { invalid: "zuvayal ar zazozon.", rejection: "hookResumeNoun", valid: "zuvayal al zazozon" },
  // A non-range stacked hook with -r points back only after the verb (in-clause-hooks.md#hook-resume); a range hook with -r stands for one value (open-ranges.md#named-ranges).
  { invalid: "zazozon aer grazal vayebel.", rejection: "stackedPointBackBeforeVerb", valid: "zazozon grazal vayebel aer." },
  { invalid: "zazozon dodozel zalazun aer vayebel.", rejection: "stackedPointBackBeforeVerb", valid: "zazozon dodozel vayebel aer." },
  { invalid: "zazozon dogozelx gragel aer grazal vayebel.", rejection: "stackedPointBackBeforeVerb", valid: "zazozon dogozelx gragel oer grazal vayebel." },
  // In a clause with no verb, the predicate stands for the verb; plain `er` there stays accepted.
  { invalid: "zazozon gelazem aer gamezem.", rejection: "stackedPointBackBeforeVerb", valid: "zazozon gelazem er gamezem." },
  { invalid: "zazozon aer gamezem.", rejection: "stackedPointBackBeforeVerb", valid: "zazozon er gamezem." },
  { invalid: "zazozon gruowal vayebel.", rejection: "specialValueMarker", valid: "zazozon growal vayebel." },
  { invalid: "zazozon g~#-e- vayebel.", rejection: "specialValueMarker", valid: "zazozon gruol vayebel." },
  { invalid: "yruowul.", rejection: "specialValueMarker", valid: "yrowul." },
  { invalid: "zazozon gruowamol vayebel.", rejection: "specialValueMarker", valid: "zazozon growamol vayebel." },
  { invalid: "vruomowal.", rejection: "specialValueMarker", valid: "vromowal." },
  { invalid: "zazozon gruobawal vayebel.", rejection: "specialValueMarker", valid: "zazozon grobawal vayebel." },
  { invalid: "zazozon g#-e3 vayebel.", rejection: "specialValueMarker", valid: "x#-3e3 zazozon vayebel." },
  { invalid: "zalazun g#-1e0 blazozon vowurol.", rejection: "kinFromEnd", valid: "zalazun gruobal growamol blazozon vowurol." },
  { invalid: "zrowubayamol vowurol.", rejection: "kinZero", valid: "zrowubal vowurol." },
  { invalid: "xramowal zazozon vayebel.", rejection: "discourseZeroAmount", valid: "xromowal zazozon vayebel." },
  { invalid: "xrumowul zazozon vayebel.", rejection: "discourseZeroAmount", valid: "xrawubayamol zazozon vayebel." },
  { invalid: "xrawal zazozon vayebel.", rejection: "discourseAmountLandmark", valid: "xrowal zazozon vayebel." },
  { invalid: "xruwal zazozon vayebel.", rejection: "discourseAmountLandmark", valid: "xruwul zazozon vayebel." },
  { invalid: "zazozon gruewal vayebel.", rejection: "specialValueMarker", valid: "zazozon debebul g_-1 vozedal." },
  { invalid: "xruewal zazozon vayebel.", rejection: "specialValueMarker", valid: "xrowal zazozon vayebel." },
  { invalid: "zazozon g_-3e vayebel.", rejection: "specialValueMarker", valid: "zazozon g_-3 vayebel." },
  { invalid: "zazozon g_-5e3 vayebel.", rejection: "specialValueMarker", valid: "zazozon g_-5 vayebel." },
  { invalid: "zazozon groewal vayebel.", rejection: "specialValueMarker", valid: "zazozon growal vayebel." },
  { invalid: "zazozon vayebel h_#22,7e.", rejection: "specialValueMarker", valid: "zazozon vayebel h_#22,7." },
  { invalid: "zruewaxobewom vayebel.", rejection: "specialValueMarker", valid: "zruebaxobewom vayebel." },
  { invalid: "zruowaxobewom vayebel.", rejection: "specialValueMarker", valid: "zruobaxobewom vayebel." },
  { invalid: "zruobawaxobewom vayebel.", rejection: "specialValueMarker", valid: "zruobaxobewom vayebel." },
  { invalid: "zruobadowaxazulam vayebel.", rejection: "specialValueMarker", valid: "zrobadowaxazulam vayebel." },
  { invalid: "zazozon thebam blrol vowurol.", rejection: "channelRankOffset", valid: "zazozon thebam blrel vowurol." },
  { invalid: "zazozon thebam blrogel vowurol.", rejection: "channelRankOffset", valid: "zazozon henam blrogel vowurol." },
  { invalid: "zazozon thevum blruol vowurol.", rejection: "channelRankOffset", valid: "zazozon thevum blugorum grugel vowurol." },
  { invalid: "zazozon thevum blrol zol guzemel.", rejection: "channelRankOffset", valid: "zazozon thevum blazurom grubal zol guzemel." },
  { invalid: "zazozon zol h+2 vowurol.", rejection: "rankJoinNumberManner", valid: "zazozon zalazun zol h+ vowurol." },
  // A tie has no gap to size: no /w/ word between it and its adjective (comparatives.md#equatives).
  { invalid: "zazozon zalazun zoel wohalal gamahum.", rejection: "tieDegree", valid: "zazozon zalazun zol wohalal gamahum." },
  { invalid: "zazozon vowurol th-3.", rejection: "stanceNumber", valid: "zazozon vowurol th+70." },
  { invalid: "zazozon vowurol th#1.", rejection: "handDepth", valid: "zazozon vowurol thebam th#2." },
  { invalid: "zalazun thugem throdol vudurul.", rejection: "handDepthChannel", valid: "zalazun thebam throdol vudurul." },
  { invalid: "zalazun thevum throdol vudurul.", rejection: "handDepthChannel", valid: "zalazun theyom throdol vudurul." },
  { invalid: "zalazun thegem vezuvel.", rejection: "retiredChannelRoot", valid: "zalazun thebal blugewel vezuvel." },
  { invalid: "zazozon thonom vowurol.", rejection: "retiredChannelRoot", valid: "zazozon theyum vowurol." },
  { invalid: "zodozel wragel gelazem.", rejection: "degreeNumber", valid: "zodozel wruwul gelazem." },
  { invalid: "zodozel wrodol gelazem.", rejection: "degreePlaceShape", valid: "zazozon zol wrodol gelazem." },
  { invalid: "zazozon zalazun zol wrodol gelazem.", rejection: "degreePlaceShape", valid: "zazozon zuol wrodol gelazem." },
  { invalid: "zazozon thahum zol guzemel.", rejection: "barKind", valid: "zazozon thubom zol guzemel." },
  { invalid: "zazozon themem zol guzemel.", rejection: "barKind", valid: "zazozon zol guzemel themem." },
  { invalid: "zazozon thomam zol guzemel.", rejection: "barKind", valid: "zazozon thabem zol guzemel." },
  { invalid: "zazozon thogem zol guzemel.", rejection: "barKind", valid: "zazozon thalom zol guzemel." },
  { invalid: "zazozon howam zol guzemel.", rejection: "barKind", valid: "zazozon helam zol guzemel." },
  { invalid: "zedudal hwavul zol gral.", rejection: "barKind", valid: "zedudal hwuval zol gral." },
  { invalid: "zazozon zalazun thubom zol guzemel.", rejection: "barCount", valid: "zazozon zalazun zol guzemel." },
  { invalid: "zazozon thubom thevum zol guzemel.", rejection: "barCount", valid: "zazozon thubom zol guzemel thevum." },
  { invalid: "zanal thalom theyomalazun zuol garolem.", rejection: "barCount", valid: "zanal theyomalazun thalom zuol garolem." },
  { invalid: "zazozon theyomalazun thubom zol guzemel.", rejection: "barCount", valid: "zazozon thubom zol guzemel theyomalazun." },
  { invalid: "zazozon thevum blazurom grabal zol guzemel.", rejection: "channelOffsetSign", valid: "zazozon thevum blazurom grubal zol guzemel." },
  { invalid: "zazozon thebam blarl zol guzemel zalazun vozumul.", rejection: "groundsChannel", valid: "zazozon theyom blarl zol guzemel zalazun vozumul." },
 { invalid: "zazozon vowurol veruvol vaor.", rejection: "stackedJoinResume", valid: "zazozon vowurol veruvol var." },
  { invalid: "zazozon vowurol xam xuar.", rejection: "stackedJoinResume", valid: "zazozon vowurol xam xur." },
  { invalid: "zuburol gaor buwedal.", rejection: "stackedJoinResume", valid: "zuburol gar buwedal." },
  { invalid: "yol zodozel zuar.", rejection: "stackedJoinResume", valid: "yel zodozel zur vuzuvem." },
  { invalid: "zazozon vowurol haer.", rejection: "stackedJoinResume", valid: "zazozon vowurol har." },
  { invalid: "zazozon vowurol huar.", rejection: "stackedJoinResume", valid: "zazozon vowurol hur." },
  { invalid: "thuar zazozon vowurol.", rejection: "stackedJoinResume", valid: "yel thuar zazozon vowurol." },
  { invalid: "zazozon thuor vowurol.", rejection: "stackedJoinResume", valid: "yel zazozon thuor vowurol." },
  { invalid: "zebahel gazozoln.", rejection: "nameInstanceSlot", valid: "zebahel gazozon." },
  { invalid: "zalazun vazozoln.", rejection: "nameInstanceSlot", valid: "zalazun dazozoln vayebel." },
  { invalid: "zuweln vowurol.", rejection: "nameInstanceSlot", valid: "zuwen vowurol." },
  { invalid: "zalazun vowurol h^@<Sam>.", rejection: "nameInstanceSlot", valid: "zalazun vowurol h@<Sam>." },
  { invalid: "zalazun g^@<iPhone> vayebel.", rejection: "nameInstanceSlot", valid: "zalazun dovewel g@<iPhone> vayebel." },
  { invalid: "zazozon vowurol harth.", rejection: "standInRole", valid: "zazozon vowurol halam blarth." },
  { invalid: "zazozon gobulol garn.", rejection: "standInRole", valid: "zazozon gobulol." },
  { invalid: "zazozon vowurol tharl zalazun vehohel.", rejection: "standInRole", valid: "zazozon vowurol thahum blarl zalazun vehohel." },
  { invalid: "zalazun vudurul gadamul.", rejection: "predicateAfterVerb", valid: "zalazun gadamul. zenumur vudurul." },
  // A point-back hook between the verb and the /ɡ/ word changes nothing.
  { invalid: "zazozon vowurol er gamezem.", rejection: "predicateAfterVerb", valid: "zazozon vowurol er." },
  { invalid: "gonumul zodozel vowurol.", rejection: "predicateBeforeNoun", valid: "glonumul zodozel vowurol." },
  { invalid: "zazozon vehohel xon zazozor vowurol.", rejection: "sequenceSeries", valid: "zazozon vehohel xan zazozor vowurol." },
  { invalid: "zazozon vehohel xuan zazozor vowurol.", rejection: "sequenceSeries", valid: "zazozon vehohel xuon zazozor vowurol." },
  { invalid: "zazozon vayebel xarl zalazun vowurol.", rejection: "standInClause", valid: "zazozon vayebel darl zalazun vowurol." },
  { invalid: "zazozon vayebel xorm zalazun vowurol.", rejection: "standInClause", valid: "zazozon vayebel xal zalazun vowurol." },
  { invalid: "vwazeduyol.", rejection: "roleCompoundSlot", valid: "zwuzeduyol vowurol." },
  { invalid: "zazozon vuexuvuvul.", rejection: "hookPrefixSlot", valid: "zazozon guoxuvuvul." },
  { invalid: "thuexuvuvul zazozon vowurol.", rejection: "hookPrefixSlot", valid: "zazozon vowurol hoexohahal." },
  { invalid: "ywazeduyol.", rejection: "roleCompoundSlot", valid: "ywuzeduyon." },
  { invalid: "zalazun vowurol hwahowurol.", rejection: "roleCompoundSlot", valid: "zalazun vowurol hadurom." },
  { invalid: "zazozon vowurol. dwugar vehohel.", rejection: "pointerOtherState", valid: "zazozon vowurol. dwuger vehohel." },
  { invalid: "zazozon vowurol. dwuwar vehohel.", rejection: "pointerOtherExtent", valid: "zazozon vowurol. dwuwer vehohel." },
  { invalid: "zwazuwen vowurol.", rejection: "roleCompoundStem", valid: "zwuzuwel vowurol." },
  { invalid: "zalazun zuwethan.", rejection: "labelReachStem", valid: "zuwethul vowurol." },
  { invalid: "zalazun zazozoxon vowurol.", rejection: "abilitySlot", valid: "azozoxen." },
  { invalid: "zodozexal vowurol.", rejection: "abilitySlot", valid: "zalazun vowuroxal." },
  { invalid: "zahelan veruvol. yael yal.", rejection: "polarOrder", valid: "zahelan veruvol. yaol." },
  { invalid: "yel xazozon.", rejection: "topicOnlyQuestion", valid: "yel xazozon zalen vowurol." },
  { invalid: "yel yal xazozon.", rejection: "topicOnlyQuestion", valid: "yal yel xazozon." },
  { invalid: "zahelan veruvol. yael yol zar vowurol.", rejection: "polarOrder", valid: "zahelan veruvol. yaol. yel zar vowurol." },
  { invalid: "zahelan veruvol. yael yuel yaol.", rejection: "polarOrder", valid: "zahelan veruvol. yael yuel." },
  { invalid: "zahelan veruvol. yaol yalazun yuol.", rejection: "polarOrder", valid: "zahelan veruvol. yalazun yaol yuol." },
  { invalid: "zazozon d(zalazun vowurol) vezuyol.", rejection: "spanSlot", valid: "zazozon vezuyol th(zalazun vowurol)." },
  { invalid: "zazozon vowurol th[odoze].", rejection: "spanSlot", valid: "zalazun v<google> dazozon." },
  { invalid: "zazozon b(hugowul) vezuyol.", rejection: "spanSlot", valid: "zazozon vezuyol h(hugowul)." },
  { invalid: "x(hugowul) zalen vowurol.", rejection: "spanSlot", valid: "x@<Sam> zalen vowurol." },
  { invalid: "y(hugowul).", rejection: "ySpanType", valid: "y[azozon]." },
  // A mention marker before a `/y/` span, on a reaction or a call (spans-as-words.md#mention).
  { invalid: "glegol y[odoze].", rejection: "ySpanType", valid: "y[odoze]." },
  { invalid: "glegol y@<Sam>.", rejection: "ySpanType", valid: "y@<Sam>." },
  // A topic word inside an aside, at any depth; a sentence linker there is none (quote-contents.md#topic-quotes).
  { invalid: "zazozon vowurol th(xodozel zalen gamezem).", rejection: "asideTopic", valid: "xodozel zazozon vowurol th(zalen gamezem)." },
  { invalid: "zazozon vowurol th(zemem th(xodozel) gelazem).", rejection: "asideTopic", valid: "zazozon vowurol th(xugorom zalazun vezuvel)." },
  {
    invalid: "zazozon vowurol hodogonom blarl zalazun vezuvel.",
    rejection: "standInHost",
    valid: "zazozon vowurol thezem blarl zalazun vezuvel.",
  },
  {
    invalid: "thahum darl zazozon vehohel.",
    rejection: "standInHost",
    valid: "thahum blarl zazozon vehohel",
  },
  // A plain `/b/` stand-in right after a clause hinge is the hinge's, and a hinge's stand-in is `bl-`.
  { invalid: "zalazun vebumol thezem barl zagayul.", rejection: "standInHost", valid: "zalazun vebumol thezem blarl zagayul." },
  { invalid: "zazozon vowurol thohem burl zalazun vezuvel.", rejection: "standInHost", valid: "zazozon vowurol thevemem barl zalazun vezuvel." },
  { invalid: "zalazun vehohel. zazozon varth.", rejection: "standInRole", valid: "zalazun vehohel. zazozon vezuyol darth." },
  { invalid: "zazozon varl zalazun vehohel.", rejection: "standInRole", valid: "zazozon varn zalazun vehohel." },
  // `/y/` and `/x/` mark no role, so neither takes a stand-in ending (D-82).
  { invalid: "yarl zazozon vowurol.", rejection: "standInRole", valid: "yal zazozon vowurol." },
  { invalid: "zazozon vowurol. xarth zalazun vehohel.", rejection: "standInRole", valid: "zazozon vowurol. xal zalazun vehohel." },
  {
    invalid: "zazozon vowurol thahum blurl zalazun vezuvel.",
    rejection: "standInHostUndo",
    valid: "zazozon vowurol thohem blurl zalazun vezuvel.",
  },
  {
    invalid: "zazozon vowurol thohem thezem blarl zalazun vezuvel.",
    rejection: "hingeStack",
    valid: "zazozon vowurol thezem thohem blarl zalazun vezuvel.",
  },
  { invalid: "yol yael zazozon vowurol.", rejection: "checkBackBody", valid: "zazozon vowurol. yel yaol." },
  { invalid: "zazozon vowurol thugem blarl zalazun vezuvel.", rejection: "groundsChannel", valid: "zazozon vowurol theyom blarl zalazun vezuvel." },
  { invalid: "zazozon vowurol thebam blarl zalazun vezuvel.", rejection: "groundsChannel", valid: "zazozon vowurol thubom blarl zalazun vezuvel." },
  { invalid: "zazozon vowurol theyom blurl zalazun vezuvel.", rejection: "standInHost", valid: "zazozon vowurol theyol blarl zalazun vezuvel." },
  { invalid: "zazozon vowurol thahum theyom blarl zalazun vezuvel.", rejection: "hingeStack", valid: "zazozon vowurol theyom thahum blarl zalazun vezuvel." },
  { invalid: "zazozon vowurol thevum blrul blarl zalazun vezuvel.", rejection: "groundsChannel", valid: "zazozon vowurol thubol blral blarl zalazun vezuvel." },
  {
    invalid: "zazozon vowurol thahum thezem blarl zalazun vezuvel.",
    rejection: "hingeStack",
    valid: "zazozon vowurol thebem thahum blarl zalazun vezuvel.",
  },
  // A hinge stack is rejected whatever the second hinge hosts, on `/ɡ/` too (because-and-iff.md#choosing-a-hinge).
  { invalid: "zazozon vowurol thahum thebem blerulal.", rejection: "hingeStack", valid: "zazozon vowurol thebem thahum blerulal." },
  { invalid: "zerulal gahum gebem blugalal.", rejection: "hingeStack", valid: "zerulal gebem gahum blugalal." },
  // CAUSE goes right before the hinge (cause.md#mechanism).
  { invalid: "zalazun vobuvul thahum thewom blavulul.", rejection: "hingeStack", valid: "zalazun vobuvul thewom thahum blavulul." },
  // An as-of word beside a hinge is no stack: its resume keeps its own id.
  {
    invalid: "zalazun vobuvul thenar thahum blegewam.",
    rejection: "asOfResumeUnbound",
    valid: "zalazun thenam bl_#22,7 thomam vudurul. xazozon thenar thahum blerulal vowurol.",
  },
  { invalid: "zazozon vowurol azozol.", rejection: "citationInClause", valid: "azozon." },
  { invalid: "yalazun azozon vowurol.", rejection: "citationInClause", valid: "yalazun azozon." },
  { invalid: "azozon ahelan al.", rejection: "citationFragmentOnePhrase", valid: "zazozon zahelan zal" },
  { invalid: "azozon odozel.", rejection: "citationFragmentOnePhrase", valid: "zazozon dodozel" },
  { invalid: "yel zar vowurol. yol azozon.", rejection: "citationTurn", valid: "yel zar vowurol. yal azozon." },
  // A same-role word goes between two phrases of one role, B never on /b/, and only on -m / -l (same-role-words.md).
  { invalid: "zazozon abam vowurol.", rejection: "sameRoleSides", valid: "zazozon abam zahelan vowurol." },
  // A is the phrase right before the word, as for a hook (hooks.md#closed-open): no phrase of another role between them.
  { invalid: "zazozon dodozel abam zahelan vayebel.", rejection: "sameRoleSides", valid: "zazozon abam zahelan dodozel vayebel." },
  { invalid: "abam zahelan zazozon vowurol.", rejection: "sameRoleSides", valid: "abam." },
  { invalid: "yel abam zahelan zazozon vowurol.", rejection: "sameRoleSides", valid: "yel abam zar zazozon vowurol." },
  { invalid: "zazozon vowurol xal abam zahelan vowurol.", rejection: "sameRoleSides", valid: "zazozon vowurol xal zahelan abam zazozon vowurol." },
  { invalid: "zazozon vowurol abam bahelan.", rejection: "sameRoleExtraNoun", valid: "zazozon vowurol habam blahelan." },
  { invalid: "bazozon abam bahelan.", rejection: "sameRoleExtraNoun", valid: "zazozon vowurol erom vazuvol." },
  { invalid: "zazozon aban zahelan vowurol.", rejection: "sameRoleEnding", valid: "zazozon abal zahelan vowurol." },
  { invalid: "zazozon ewer zahelan vowurol.", rejection: "sameRoleEnding", valid: "zazozon ewem zahelan vowurol." },
  { invalid: "zalazun thudathumum.", rejection: "feelingNounNoVerb", valid: "zalazun vuzuvem thudathumum." },
  { invalid: "bazozon.", rejection: "shortReplyNoSentence", valid: "zazozon vowurol. bazozon." },
  // A polar word, a sentence linker or a discourse hook reads the sentence right before its own (sentence-linkers.md#past-a-period).
  { invalid: "yaol.", rejection: "linkerNoSentence", valid: "zalazun veruvol. yaol." },
  { invalid: "xezem zazozon vehohel.", rejection: "linkerNoSentence", valid: "zalazun veruvol. xezem zazozon vehohel." },
  { invalid: "al zazozon vehohel.", rejection: "linkerNoSentence", valid: "zalazun veruvol. al zazozon vehohel." },
  { invalid: "azozon. zalazun veruvol. azozon. yaol.", rejection: "linkerNoSentence", valid: "azozon. zalazun veruvol. yaol." },
  { invalid: "zevelal thohem blerulal.", rejection: "shortReplyNoSentence", valid: "zevelal gohem blerulal." },
  { invalid: "yel zazozon vowurol bar. zalazun.", rejection: "replyLetterMismatch", valid: "yel zazozon vowurol bar. balazun." },
  { invalid: "yel war guzemel zazozon. hanurul.", rejection: "replyLetterMismatch", valid: "yel var zazozon. vowurol." },
  { invalid: "yel zodozel om blar vowurol. el blohahal.", rejection: "replyHookMismatch", valid: "yel zodozel om blar vowurol. om blazozon." },
  // A reply whose own hook word is malformed is refused for that, before its hook is matched against the blank's.
  { invalid: "yel el blar zahelan vowurol. uer blohahal.", rejection: "hookResumeNoun", valid: "yel el blar zahelan vowurol. el blohahal." },
  { invalid: "yel zazozon vowurol ul blar. ur blarl zalazun vezuvel.", rejection: "hookStandIn", valid: "yel zazozon vowurol ul blar. ul blarl zalazun vezuvel." },
  { invalid: "alazuxan. zazozon vowurol. yaol alazuxun. zwuzer vehohel.", rejection: "pointerUnbound", valid: "alazuxan. zazozon vowurol. zwuzer vehohel." },
  { invalid: "zwuzer vowurol.", rejection: "pointerUnbound", valid: "zazozon vowurol. zwuzer vehohel." },
  { invalid: "zazozon vowurol. vwuzer.", rejection: "pointerSlot", valid: "zazozon vowurol. zalazun vowuror." },
  { invalid: "zazozon dalazun vabuvul. zwuzom genemum.", rejection: "pointerShareSelf", valid: "zazozon dalazun vabuvul. zwuzem genemum." },
  { invalid: "zazozon dalazun vabuvul. zwuzemx genemum.", rejection: "pointerSharePlural", valid: "zazozon dalazun vabuvul. zwuzem genemum." },
  { invalid: "dugedel vayebel. zwuzul veruvol.", rejection: "pointerNewUnsaid", valid: "dugedel vayebel. zwuzur veruvol." },
  { invalid: "zuwen vowurol. zwuzel vehohel.", rejection: "pointerNewSpecial", valid: "zuwen vowurol. zwuzer vehohel." },
  { invalid: "zwuzor vowurol.", rejection: "pointerOwnSlot", valid: "zazozon vayebel dwuzor." },
  { invalid: "zazozon g=+3.", rejection: "numberResumeUnbound", valid: "zalazun g+3. zazozon g=+3." },
  // A resume repeats the digits of the number it points back to (number-markers.md#number-endings).
  { invalid: "zazozon d_7 vayebel. zalazun d=_8 vayebel.", rejection: "numberResumeUnbound", valid: "zazozon d_7 vayebel. zalazun d=_7 vayebel." },
  { invalid: "zazozon d+1e3 vayebel. zalazun d=+1 vayebel.", rejection: "numberResumeUnbound", valid: "zazozon d+1e3 vayebel. zalazun d=+1e3 vayebel." },
  { invalid: "zazozon dragel vayebel. zalazun d=_3 vayebel.", rejection: "numberResumeUnbound", valid: "zazozon dragel vayebel. zalazun d=+3 vayebel." },
  { invalid: "zazozon vowurol. zwar vezuvel.", rejection: "tagUnbound", valid: "zazozon zwal vowurol. zwar vezuvel." },
  { invalid: "zazozon zwal vowurol. zwer vezuvel.", rejection: "tagUnbound", valid: "zazozon zwel vowurol. zwer vezuvel." },
  { invalid: "azozon. alazun. zazozon zwal vowurol. azozon. alazun. zwar vowurol.", rejection: "tagUnbound", valid: "azozon. alazun. zazozon zwal vowurol. zwar vowurol." },
  { invalid: "zazozon vowurol. z=#1x vezuvel.", rejection: "numberPlural", valid: "zazozon vowurol. z_90x vezuvel." },
  { invalid: "z+90x.", rejection: "numberPlural", valid: "zazozon vowurol herom bl_90x." },
  { invalid: "zogozelx g+1,5 vuzuvem.", rejection: "thousandsGroup", valid: "zogozelx g+5,860 vuzuvem." },
  { invalid: "zragethegexezuyol vayebel.", rejection: "thousandsGroup", valid: "zragethemomomoxezuyol vayebel." },
  // Percent: only on a `ra` or `ru` number, written or spoken, and never beside an exponent.
  { invalid: "zogozelx g#25% vehohel.", rejection: "percentMarker", valid: "zogozelx g+25% vehohel." },
  { invalid: "zogozelx grodozayol vehohel.", rejection: "percentMarker", valid: "zogozelx gradozayol vehohel." },
  { invalid: "zazozon h+-25%* vowurol.", rejection: "percentMarker", valid: "zazozon h-25%* vowurol." },
  { invalid: "zogozelx g+-25%* vehohel.", rejection: "boundOnG", valid: "zogozelx w+-25%* g+40% vehohel." },
  { invalid: "zazozon dogozelx w+-2%* g+5 vayebel.", rejection: "boundPointsHost", valid: "zazozon dogozelx w+-2% g+5 vayebel." },
  { invalid: "zazozon zol wruabal gelazem.", rejection: "degreeNumber", valid: "zazozon dogozelx wruabal grazal vayebel." },
  { invalid: "zogozelx g+2e3% vehohel.", rejection: "percentExponent", valid: "zogozelx g+2000% vehohel." },
  { invalid: "zogozelx grawageyadoyol vehohel.", rejection: "percentExponent", valid: "zogozelx grawageyadol vehohel." },
  { invalid: "zrawageyabayoxezuyol vayebel.", rejection: "percentExponent", valid: "zrageyoxezuyol vayebel." },
  { invalid: "zogozelx g+2%,300% vehohel.", rejection: "percentGroups", valid: "zogozelx g+2,300% vehohel." },
  { invalid: "zogozelx g+2%*,300% vehohel.", rejection: "percentGroups", valid: "zogozelx g+2,300%* vehohel." },
  { invalid: "zogozelx g+2%,300 vehohel.", rejection: "percentNotLast", valid: "zogozelx g+2,300% vehohel." },
  { invalid: "zam zezedel zogozel.", rejection: "leftFence", valid: "zezedel zogozel zam" },
  { invalid: "{ } zazozon vowurol.", rejection: "emptyIsland", valid: "{ zazozon zalazun zam } vowurol." },
  { invalid: "{ zazozon } vowurol.", rejection: "islandBinder", valid: "{ zazozon zalazun zam } vowurol." },
  { invalid: "zazozon { hogugem zodozel gerulol vayebel.", rejection: "islandUnclosed", valid: "zazozon { hogugem zodozel gerulol } vayebel." },
  { invalid: "zazozon { zalazun zal zam", rejection: "islandUnclosed", valid: "{ zazozon zalazun zam } vowurol." },
  { invalid: "zazozon zowulal zal } zam", rejection: "islandStrayClose", valid: "{ zazozon zowulal zam } vowurol." },
  { invalid: "zazozon wewom vowurol.", rejection: "wNoHost", valid: "zazozon wewom gelazem vowurol." },
  { invalid: "wemem", rejection: "wReplyHostless", valid: "wemem glelazem zazozon vowurol." },
  { invalid: "welazem.", rejection: "wReplyHostless", valid: "zodozel welazem gelazem." },
  { invalid: "yel zazozon vowurol. welazem.", rejection: "wReplyHostless", valid: "yel zodozel gelazem. welazem." },
  { invalid: "yel zazozon guzemel gelazem vowurol. wal.", rejection: "wReplyHostless", valid: "yel zazozon guzemel gelazem vowurol. wal guzemel." },
  { invalid: "zazozon vowurol hadurom. guzemel. welazem.", rejection: "wReplyHostless", valid: "zazozon vowurol hadurom. zodozel. welazem." },
  // A citation answer carries the question's gradable word along, as a same-role reply does.
  { invalid: "yel zar vowurol. azozon. welazem.", rejection: "wReplyHostless", valid: "yel zar vowurol hadurom. azozon. welazem." },
  { invalid: "zazozon vowurol xam zalazun guzemel veruvol. zalazun. welazem.", rejection: "wReplyHostless", valid: "zazozon vowurol xam zalazun guzemel veruvol hadurom. zalazun. welazem." },
  { invalid: "zazozon zol wrodol.", rejection: "wNoHost", valid: "zazozon zol wrodol gelazem." },
  // A `/w/` occasion word goes before a `/w/` restrictor only; a degree word and a special number stay on an `/h/` one.
  { invalid: "zazozon vowurol werulal hal.", rejection: "wNoHost", valid: "zazozon vowurol herulal hal." },
  { invalid: "zazozon vowurol werulal hual.", rejection: "wNoHost", valid: "zazozon vowurol welazem hual." },
  { invalid: "zazozon vowurol werulal har.", rejection: "wNoHost", valid: "zazozon vowurol wrawul har." },
  { invalid: "zazozon vowurol welazem werulal hal.", rejection: "wNoHost", valid: "zazozon vowurol wamezem hal." },
  { invalid: "zazozon vowurol werulal hual.", rejection: "wNoHost", valid: "zazozon vowurol wruwul hual." },
  { invalid: "zazozon vowurol werulal hal.", rejection: "wNoHost", valid: "zazozon werulal wal guzemel." },
  { invalid: "zazozon vowurol yol zazozon vowurol.", rejection: "turnMidSentence", valid: "zazozon vowurol. yel zazozon vowurol." },
  { invalid: "zazozon yol vowurol.", rejection: "turnMidSentence", valid: "yel zazozon vowurol." },
  { invalid: "zazozon vowurol yazozon.", rejection: "turnMidSentence", valid: "zazozon vowurol. yazozon." },
  { invalid: "zazozon { hogugem dodozel vayebel }.", rejection: "islandOneSlot", valid: "zazozon { hogugem dodozel } vayebel." },
  { invalid: "{ hogugem zazozon vowurol }.", rejection: "islandOneSlot", valid: "{ hogugem zazozon } vowurol." },
  // One island in a clause, at any depth, and no role letter on a brace (scope-islands.md#scope-islands).
  { invalid: "{ hogugem zazozon } { hogugem dodozel } vayebel.", rejection: "islandPerClause", valid: "{ hogugem zazozon } dodozel vayebel." },
  { invalid: "{ hogugem { hogugem zazozon } dodozel } vayebel.", rejection: "islandPerClause", valid: "{ hogugem zazozon } dodozel vayebel." },
  { invalid: "z{ hogugem zazozon } vayebel.", rejection: "islandEdgeLetter", valid: "{ hogugem zazozon } vayebel." },
  { invalid: "{ hogugem zazozon }z vayebel.", rejection: "islandEdgeLetter", valid: "{ hogugem zazozon } vayebel." },
  { invalid: "zazozon { hogugem hahunom } vowurol.", rejection: "islandSlotRole", valid: "zazozon { hogugem zodozel } vayebel." },
  // An edge between a host and its `bl-` word leaves the `bl-` word with no host; a plain `/b/` is the recipient either side.
  { invalid: "zalazun { hogugem gorel } blazozon.", rejection: "blNoHost", valid: "zalazun { hogugem gorel } bazozon" },
  { invalid: "zalazun gorel { blazozon }.", rejection: "blNoHost", valid: "zalazun gorel { bazozon balazun bal }" },
  { invalid: "zazozon henam vowurol.", rejection: "asOfIntroduceBound", valid: "zazozon henam bl_#22,7 vowurol." },
  { invalid: "zazozon henar bl_#22,7 vowurol.", rejection: "asOfResumeBound", valid: "zalazun henam bl_#22,7 vudurul. zazozon henar vowurol." },
  // An as-of resume takes the latest pair of its letter, so it needs one earlier (as-of.md#as-of).
  { invalid: "zazozon henar vowurol.", rejection: "asOfResumeUnbound", valid: "zalazun henam bl_#22,7 vudurul. zazozon henar vowurol." },
  { invalid: "zodozel wewem gelazem vowurol.", rejection: "likenessIntroduceModel", valid: "zodozel wewem blohahal gelazem vowurol." },
  { invalid: "zazozon henam blrul vowurol.", rejection: "asOfOffset", valid: "zawan thenam blrul thudathem vezuyol." },
  { invalid: "zazozon zalazun zol wenam brul gamahum.", rejection: "asOfOffset", valid: "zazozon zalazun zol wenam b_#22,7 gamahum." },
  { invalid: "zazozon thevum blragel vowurol.", rejection: "channelOffsetSign", valid: "zazozon thevum blugorum grugel vowurol." },
  { invalid: "zazozon thugem blrul vowurol.", rejection: "channelOffsetSign", valid: "zalazun theyom blugorum gramol vezuvel." },
  { invalid: "zalazun thagom blrul vowurol.", rejection: "channelOffsetSign", valid: "zalazun thagom blral vowurol." },
  { invalid: "zazozon thalom blalazun vowurol.", rejection: "hostedJob", valid: "zazozon theyomalazun thalom vowurol." },
  { invalid: "zazozon thagom blalazun vowurol.", rejection: "hostedJob", valid: "zazozon theyomalazun thagom vowurol." },
  { invalid: "zazozon thogem blral vowurol.", rejection: "hostedJob", valid: "zazozon thagom blazurom grabal vowurol." },
  { invalid: "zazozon thalom bl_5 vowurol.", rejection: "hostedJob", valid: "zazozon thalom blugorum grugel vowurol." },
  { invalid: "zahelan thomam blalazun vezuvel.", rejection: "hostedJob", valid: "zahelan thomamalazun vezuvel." },
  { invalid: "zazozon danal helam blodozel veham.", rejection: "hostedJob", valid: "zazozon danal helam veham." },
  { invalid: "zazozon danal helam blodozel grazal veham.", rejection: "hostedJob", valid: "zazozon dodozel grazal helam veham." },
  { invalid: "zazozon vowurol hual blazurom gradol.", rejection: "hostedJob", valid: "zazozon vowurol hrudol blazurom." },
  { invalid: "zazozon hagom vowurol.", rejection: "retiredIntentionRoot", valid: "zazozon thagom vowurol." },
  { invalid: "zazozon hogem vowurol.", rejection: "retiredIntentionRoot", valid: "zazozon thogem vowurol." },
  { invalid: "zuwen vowurol hovam blarl zuwen vehohel.", rejection: "retiredPurposeHinge", valid: "zuwen vowurol thovam blarl zuwen vehohel." },
  { invalid: "zazozon vowurol hezem blalazun.", rejection: "retiredDespiteHinge", valid: "zazozon vowurol thezem blalazun." },
  { invalid: "zazozon vowurol habam blazurom grugel.", rejection: "hingeOffsetWarrant", valid: "yol zawan vuhamum harum blazurom grabal." },
  { invalid: "zazozon vowurol harum blazurom grabal.", rejection: "hingeOffsetWarrant", valid: "zazozon thagom vowurol harum blazurom grabal." },
  { invalid: "yuol zazozon vowurol harum blazurom grabal.", rejection: "hingeOffsetWarrant", valid: "yul vowurol harum blazurom grabal." },
  {
    invalid: "zalazun haram henam bl_#22,7 hunom bl_#3 vudurul.",
    rejection: "asOfPerHost",
    valid: "zalazun haram henam bl_#22,7 vudurul.",
  },
  {
    invalid: "zalazun thenam bl_#22,7 thunom bl_#3 thomam vudurul.",
    rejection: "asOfPerHost",
    valid: "zalazun thenam bl_#22,7 thomam henam bl_#3 vudurul.",
  },
  { invalid: "zalazun thenam thomam vudurul.", rejection: "asOfIntroduceBound", valid: "zalazun thenam bl_#22,7 thomam vudurul." },
  {
    invalid: "zazozon vayebel dogozel dodozel wubam dal.",
    rejection: "respectivePartner",
    valid: "zazozon zalazun zal vayebel dogozel dodozel wubam dal.",
  },
  {
    invalid: "zazozon zalazun zahelan zal vayebel dogozel dodozel wubam dal.",
    rejection: "respectivePartner",
    valid: "zazozon zalazun zahelan zal vayebel dogozel dodozel debezel wubam dal.",
  },
  { invalid: "zazozon vayebel wubam guzemel dogozel.", rejection: "joinDetail", valid: "zazozon vayebel guzemel dogozel." },
  {
    invalid: "zazozon zalazun zal vayebel dogozel dodozel welazem dal.",
    rejection: "joinDetail",
    valid: "zazozon zalazun zal vayebel dogozel dodozel dal.",
  },
  {
    invalid: "zazozon zalazun zal vayebel dogozel dodozel wubam dol.",
    rejection: "joinDetail",
    valid: "zazozon zalazun zal vayebel dogozel dodozel wubam dal.",
  },
  {
    invalid: "zazozon zalazun zahelan zal gelazem gamezem wubam gal.",
    rejection: "respectivePartner",
    valid: "zazozon zalazun zal gelazem gamezem wubam gal.",
  },
  {
    invalid: "zazozon zalazun zal vowurol veruvol wubam vol.",
    rejection: "joinDetail",
    valid: "zazozon zalazun zal vowurol veruvol wubam val.",
  },
  { invalid: "zazozon zalazun zal gelazem wubam gal.", rejection: "joinDetail", valid: "zazozon zalazun zal gelazem gal." },
  {
    invalid: "zazozon zalazun zal dogozel dodozel wubam dar vayebel.",
    rejection: "joinDetail",
    valid: "zazozon zalazun zal dogozel dodozel wubam dam vayebel.",
  },
  {
    invalid: "zazozon zalazun zal dogozel dodozel wubam dan vayebel.",
    rejection: "joinDetail",
    valid: "zazozon zalazun zal dogozel dodozel wubam dal vayebel.",
  },
  // `uom` + a stance: the stance must say what the event goes against (contrary-to.md#contrary-to-stance).
  { invalid: "zazozon vowurol uom hwavam.", rejection: "zoneKind", valid: "zazozon vowurol uom hwuvum." },
  { invalid: "zazozon vezuyol balazun uom hwabam.", rejection: "zoneKind", valid: "zazozon vezuyol balazun uom hwubum." },
  { invalid: "zazozon vowurol uom hwavem.", rejection: "zoneKind", valid: "zazozon vowurol uom hwuvom." },
  // Say words (permission-consent.md#say-words): the slot, whose say a bl- word names, and the speaker's own act.
  { invalid: "zazozon vowurol tholom.", rejection: "retiredDeonticRoot", valid: "zazozon vowurol hwuvam." },
  { invalid: "zazozon vowurol hwadam blalazun.", rejection: "sayHost", valid: "zazozon vowurol hwedam blalazun." },
  { invalid: "zuwen vowurol hwavam.", rejection: "saySpeaker", valid: "zuwen vowurol hwuzom." },
  { invalid: "zazozon vowurol uom thawetham.", rejection: "zoneKind", valid: "zazozon vowurol thawethum blalazun." },
  { invalid: "zazozon vowurol uom themem.", rejection: "zoneKind", valid: "zazozon vowurol uom thabem." },
  { invalid: "yol vowurol themem.", rejection: "directiveMirative", valid: "yel vowurol themem." },
  { invalid: "yul vowurol themel.", rejection: "directiveMirative", valid: "yul vowurol." },
  { invalid: "yom vowurol thomam.", rejection: "directiveMay", valid: "yel vowurol thomam." },
  { invalid: "yol vowurol thugem.", rejection: "directiveChannel", valid: "yol vowurol thebam." },
  { invalid: "yum vowurol thanam.", rejection: "directiveChannel", valid: "yum vowurol thebar." },
  { invalid: "yol yel vowurol theyom.", rejection: "directiveChannel", valid: "yel yol vowurol theyom." },
  { invalid: "zazozon vowurol uom thomam.", rejection: "zoneKind", valid: "zazozon vowurol uom thagom." },
  // After `uom` only a grounds channel takes `blarl`, as in the unit list (contrary-to.md#channel-zone).
  { invalid: "zazozon vowurol uom thebam blarl zalazun vezuvel.", rejection: "groundsChannel", valid: "zazozon vowurol uom thubom blarl zalazun vezuvel." },
  // An in-clause hook pairs two phrases in the same clause role (hooks.md#including-am-al).
  { invalid: "zazozon al vowurol.", rejection: "hookSameRole", valid: "zuvayal al zazozon vowurol." },
  { invalid: "zazozon vowurol al heguyom.", rejection: "hookSameRole", valid: "zazozon vowurol uom theguyom." },
  // Only a hook with a time reading takes `blarl` (hooks.md#since); *contrary to* an event is `thezem blarl`.
  { invalid: "zazozon vowurol uom blarl zalazun vezuvel.", rejection: "hookStandIn", valid: "zazozon vowurol thezem blarl zalazun vezuvel." },
  { invalid: "zazozon vowurol ol blarl zalazun vezuvel.", rejection: "hookStandIn", valid: "zazozon vowurol el blarl zalazun vezuvel." },
  // Two verbs in one clause take a join, even with other words between them (joins.md#right-close).
  { invalid: "zazozon vowurol hadurom veruvol.", rejection: "joinlessRun", valid: "zazozon vowurol hadurom veruvol val." },
  // Each role is filled once in a clause, and it has one verb: a second one with other words between the two is a list
  // with no join, or a new clause with no period or `x` join (joins.md#right-close).
  { invalid: "zazozon vowurol zalazun vehohel.", rejection: "joinlessRun", valid: "zazozon vowurol xal zalazun vehohel." },
  { invalid: "zazozon dodozel vayebel dogozel.", rejection: "joinlessRun", valid: "zazozon dodozel dogozel dal vayebel." },
  { invalid: "zazozon balazun vezuyol bahelan.", rejection: "joinlessRun", valid: "zazozon vezuyol balazun bahelan bal." },
  { invalid: "vowurol zazozon vehohel.", rejection: "joinlessRun", valid: "zazozon vowurol vehohel val." },
  // The sentence after a speech verb or a stand-in is a clause of its own, and so is a hook's noun the hook's.
  { invalid: "zazozon vowurol zalazun vehohel zahelan veruvol.", rejection: "joinlessRun", valid: "zazozon vaorn zalazun vehohel." },
  { invalid: "zazozon vayebel dodozel zahelan vehohel.", rejection: "joinlessRun", valid: "zazozon vayebel darn zahelan vehohel." },
  // The sentence after a speech-act verb is its `/d/`, and the person told goes before the verb (stand-in-roles.md#speech-act-verbs).
  { invalid: "zazozon dodozel varn zalazun vehohel.", rejection: "joinlessRun", valid: "zazozon varn zalazun vehohel." },
  { invalid: "zazozon varn balazun zalazun vehohel.", rejection: "standInVerbRecipient", valid: "zazozon balazun varn zalazun vehohel." },
  { invalid: "zazozon vezuyol balazun dodozel bahelan.", rejection: "joinlessRun", valid: "zazozon ol blalazun vezuyol ol blahelan." },
  // Inside a dependent clause and a clause-join member too.
  { invalid: "zazozon vozuyel thahum blarl zalazun vowurol zahelan vehohel.", rejection: "joinlessRun", valid: "zazozon vozuyel thahum blarl zalazun vowurol." },
  { invalid: "zazozon vowurol zalazun vehohel xal zahelan veruvol.", rejection: "joinlessRun", valid: "zazozon vowurol. zalazun vehohel." },
  // A `/th/` join has no `-n` form (join-limits.md#allowed-joins-by-pos).
  { invalid: "zazozon than vehohel.", rejection: "stanceJoinNamed", valid: "zazozon thevemem thal vehohel." },
  { invalid: "zazozon thuan vehohel.", rejection: "stanceJoinNamed", valid: "zazozon thevemem thal vehohel." },
  // A close-all `|` closes every span still open, whatever its brackets, so a closing bracket after it closes nothing
  // (span-nesting.md#close-forms-complete-editorial-close-all).
  { invalid: "zazozon d[ azozon th(hugowul |) alazun ] vezuyol.", rejection: "closedSpanBracket", valid: "zazozon d[ azozon th(hugowul) alazun ] vezuyol." },
  { invalid: "zazozon th( zalazun d[hugowul |] vezuyol ) vowurol.", rejection: "closedSpanBracket", valid: "zazozon th( zalazun d[hugowul] vezuyol ) vowurol." },
  { invalid: "zazozon d[ azozon d[hugowul |] alazun ] vezuyol.", rejection: "closedSpanBracket", valid: "zazozon d[ azozon d[hugowul] alazun ] vezuyol." },
  { invalid: "zazozon d[ azozon th(hugowul |)] vezuyol.", rejection: "closedSpanBracket", valid: "zazozon d[ azozon th(hugowul |) vezuyol." },
  // With no close-all too: a closing bracket with no span open closes nothing, whichever bracket it is.
  { invalid: "zazozon d[ azozon ] ] vezuyol.", rejection: "closedSpanBracket", valid: "zazozon d[ azozon ] vezuyol." },
  // With both close marks, `#` goes first (span-nesting.md#close-forms-complete-editorial-close-all).
  { invalid: "zazozon d[abezum|#] vezuyol.", rejection: "closeMarkOrder", valid: "zazozon d[abezum#|] vezuyol." },
  { invalid: "zazozon d[ azozon th(hugowul |#] vezuyol.", rejection: "closeMarkOrder", valid: "zazozon d[ azozon th(hugowul #|] vezuyol." },
  { invalid: "zodozel veruvol. om blazozon.", rejection: "genitiveHost", valid: "zodozel om blalazun veruvol. om blazozon." },
  { invalid: "zodozel om blalazun dogozel om blahelan vayebel. om blazozon.", rejection: "genitiveHost", valid: "yel zodozel om blar vowurol. om blazozon." },
  { invalid: "zazozon d<README> > vezuyol.", rejection: "closedSpanBracket", valid: "zazozon d<README> vezuyol." },
  // At the front too: `barl` right after the hook makes it an extra-noun hook, not glue (hooks.md#discourse-hooks).
  { invalid: "ol blarl zalazun vezuvel.", rejection: "hookStandIn", valid: "ul blarl zalazun vezuvel" },
  // The sentence after `barl` needs more than a stance word (dependents.md#hinges).
  { invalid: "zazozon vowurol thezem blarl hwavul.", rejection: "dependentStanceOnly", valid: "zazozon vowurol uom hwuvul." },
  { invalid: "zazozon vowurol thezem blarl hwavul thebam.", rejection: "dependentStanceOnly", valid: "zazozon vowurol thezem blarl thuwathuruer." },
  // A second turn starts only after a period; only the legal force pairs stack.
  { invalid: "zalx vowurol.", rejection: "joinPlural", valid: "zarx vowurol." },
  // Hooked joins (hooked-joins.md#hooked-joins): a landmark after hook -l / -m, none after point-back -r.
  { invalid: "zoxual vezuvel.", rejection: "hookedJoinLandmark", valid: "zexual blohahal vezuvel." },
  { invalid: "zazozon vehohel ol blohahal. zorxual blohahal vezuvel.", rejection: "hookedJoinPointBackLandmark", valid: "zazozon vehohel el blohahal. zerxual vezuvel." },
  { invalid: "zorxual vezuvel.", rejection: "hookedJoinUnbound", valid: "zazozon vehohel el blohahal. zerxual vezuvel." },
  { invalid: "zazozon vehohel ol blohahal. zawan vebal hurxal.", rejection: "hookedJoinUnbound", valid: "zazozon vowurol halam blozulul. zawan vebal hurxal." },
  { invalid: "zazozon vowurol oel blohahal. zawan vebal hoerxual.", rejection: "hookedJoinTime", valid: "zazozon vowurol oel blohahal. zoerxual vezuvel." },
  { invalid: "zazozon goxual blohahal.", rejection: "hookedJoinSlot", valid: "zazozon gexohahal." },
  { invalid: "zoxual blarl zazozon vezuvel.", rejection: "hookedJoinClause", valid: "zawan vebal huxal blarl zazozon vezuvel." },
  { invalid: "zawan vebal haexal blozulul.", rejection: "hookedJoinTime", valid: "zawan vebal huxal blozulul." },
  { invalid: "zawan vebal humxal blozulul.", rejection: "hookedJoinTime", valid: "zawan vebal hoemxual blozulul." },
  { invalid: "zawan vebal huxoel blozulul.", rejection: "hookedJoinRestrictor", valid: "zawan vebal huxual blozulul." },
  { invalid: "zalazun theyomwar vudurul.", rejection: "holderSeamW", valid: "zalazun theyomeyel vudurul." },
];

/** What a parse does: it parses, or throws a rejection (by id), or throws another error (the sentence grammar's). */
function outcome(text: string): string {
  try {
    parse(text, tables);
    return "parses";
  } catch (error) {
    return error instanceof ConstructionError ? error.rejection : "not a ConstructionError";
  }
}

/** Rows a test: one test over the whole table would run for seconds, past a test's time budget. */
const CHUNK = 75;

describe("invalid forms", () => {
  for (let from = 0; from < ROWS.length; from += CHUNK) {
    const rows = ROWS.slice(from, from + CHUNK);
    it(`rejects each invalid form by its rule, and parses its valid neighbor (rows ${from + 1}-${from + rows.length})`, () => {
      assert.deepEqual(
        rows.map((row) => [row.invalid, outcome(row.invalid), row.valid, outcome(row.valid)]),
        rows.map((row) => [row.invalid, row.rejection ?? "not a ConstructionError", row.valid, "parses"]),
      );
    });
  }

  it("blames the word that is wrong, not a neighbor of it", () => {
    const blamed: [string, RejectionId, string][] = [
      ["wohevem yel zazozon vowurol.", "unpickedHost", "wohevem yel"],
      ["wohevem thoem", "unpickedJoin", "wohevem thoem"],
      ["wohevem hoem", "unpickedJoin", "wohevem hoem"],
      ["zazozon zalazun zal hehugom blahelan blogozel wubam blal vowurol.", "joinDetail", "wubam blal"],
      ["zohel gedam bluzahal blurahal gwezeduyol bal.", "hostedItemRelation", "gwezeduyol"],
      ["zohel gedam bluzahal blurahal gwezeduyol blalazun bal.", "hostedItemRelation", "gwezeduyol"],
      ["zazozon gwezeduyol balazun.", "missingLandmark", "gwezeduyol balazun"],
    ];
    for (const [text, rejection, detail] of blamed) {
      assert.throws(() => parse(text, tables), (error: unknown) => {
        assert.ok(error instanceof ConstructionError, text);
        assert.equal(error.rejection, rejection, text);
        assert.ok(error.message.startsWith(`${detail}: `), `${text} gives ${error.message}`);
        return true;
      });
    }
  });
});
