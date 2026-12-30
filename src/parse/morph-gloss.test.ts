import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { compareMorphGloss, extractExampleBlocks, extractTeachBlocks, morphRedundantWithLoose, normalizeMorphLine } from "./morph-gloss-blocks.js";
import { morphGlossLine } from "./morph-gloss.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { loadDefaultTables } from "./default-tables.js";
import { isParseRejection } from "./try-parse.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = loadDefaultTables();

/** The hyphenated name `yaloxezalan` gives, as a gloss spells it. */
const ALO_EZALAN = onEnding("Alo-x-Ezala", ENDING.named);

// Each row: an Ageben line and its morph gloss. A comment names what the rows after it teach.
const LINES: [string, string][] = [
  // glosses a hosted blank and -x after a join -r as a group
  ["yel hewem blar zazozon vowurol.", "y-question | [h-like | bl-wh] | z-Azozon | v-walk"],
  // glosses a listed citation in a clause like a hook, open on -m and closed on -l
  ["zazozon vowurol erol vazuvol.", "z-Azozon | v-walk | while.closed | v-swim"],
  ["yel abam zar zazozon vowurol.", "y-question | before.open | z-wh | z-Azozon | v-walk"],
  // an -r on a word built with x points back by its whole stem, with an earlier word to resume or none
  ["zalazun gonumuthul. zalazun gonumuthur.", "z-Alazun | g-angry-th-episode . z-Alazun | g-←angry-th-episode"],
  ["zazozon dodozexohahar vayebel.", "z-Azozon | d-←dog-x-house | v-see"],
  ["zazozoxalazur vowurol.", "z-←Azozon-x-Alazun | v-walk"],
  ["zrawaxolamar vowurol.", "z-←infinity-x-love | v-walk"],
  // an -r points back under a label reach too: a common noun or the microphone
  ["zodozethul vowurol. zodozethur vezuvel.", "z-dog-th-episode | v-walk . z-←dog-th-episode | v-sleep"],
  ["zuwethul vowurol. zuwethur vezuvel.", "z-microphone-th-episode | v-walk . z-←speaker-th-episode | v-sleep"],
  // a compound host keeps every root before a bid, an ability or a label reach
  ["yazozoxalazuxon.", "y-Azozon-x-Alazun-minutes"],
  ["zazozon vezuvexowuroxol. zalazun vezuvexowuroxor.", "z-Azozon | v-sleep-x-walk-unable-temporary . z-Alazun | v-←sleep-x-walk-unable-temporary"],
  ["zazozon gagamaxolamathul.", "z-Azozon | g-crush-x-love-th-episode"],
  // an overlay word keeps its label under a label reach
  ["zalazun hewethum blazozon vowurol.", "z-Alazun | [h-like-th-episode | bl-Azozon] | v-walk"],
  ["zazozon gorethul blalazun.", "z-Azozon | [g-IDENTITY-th-episode | bl-Alazun]"],
  // a second adjective after a join's SHARED one is SHARED too, and a hook after it, as after a single noun
  ["zuan godozel gelazem om blazozon vowurol.", "[z-the-kind | g-dog | g-big | [used-by | bl-Azozon]] | v-walk"],
  ["zual godozel gelazem om blazozon vowurol.", "[z-everything | g-dog | g-big | [used-by | bl-Azozon]] | v-walk"],
  ["zazozon vayebel dodozel dogozel dal gamahum gelazem.", "z-Azozon | v-see | [d-dog | d-cat | d-and | g-challenge | g-big]"],
  ["zodozel zogozel zal gamahum gelazem gubulel.", "[z-dog | z-cat | z-and | g-challenge | g-big] | g-black"],
  // an adjective in a list that fills a hosted `/b/`, or in a hook's landmark list, stays on the item before it
  ["zalazun hedam bledavol gelazem blezahol bal vehohel.", "z-Alazun | [h-between | [[bl-train | g-big] | bl-station | b-and]] | v-sit"],
  ["zalazun hedam bledavol blezahol welazem gelazem bal vehohel.", "z-Alazun | [h-between | [bl-train | [bl-station | [w-very | g-big]] | b-and]] | v-sit"],
  ["zalazun hedam bledavol blezahol gelazem blazozon blahelan bal vehohel.", "z-Alazun | [h-between | [bl-train | [bl-station | g-big] | bl-Azozon | bl-Ahelan | b-and]] | v-sit"],
  ["zazozon vowurol al blodozel gelazem blogozel bal.", "z-Azozon | v-walk | [in | [[bl-dog | g-big] | bl-cat | b-and]]"],
  ["glewem blodozel gelazem blogozel bal zazozon vowurol.", "[[gl-like | [[bl-dog | g-big] | bl-cat | b-and]] | z-Azozon] | v-walk"],
  // two or more `bl-` words after it are its own list, and so is any after a relation word
  ["zazozon vowurol hewem blodozel gegunum blazozon blahelan bal.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-ownership | [bl-Azozon | bl-Ahelan | b-and]]]]"],
  ["zalazun vehohel hedam bledavol gewem blazozon bal.", "z-Alazun | v-sit | [h-between | [bl-train | [g-like | [bl-Azozon | b-and]]]]"],
  // a `/w/` word on a hinge grades the hinge
  ["zahelan vudurul wuhuram thahum blerulal.", "z-Ahelan | v-departure | [[w-completely | th-because] | bl-rain]"],
  // keeps a lone listed citation the root's own word
  ["yal abam.", "y-statement | preparation"],
  // glosses a point-back hook, and on /h/ a time
  ["zazozon vowurol halam blozulul. zawan vebal hurxal.", "z-Azozon | v-walk | [h-after | bl-storm] . z-listener | v-hear | h-since.then-x-never"],
  ["zawan vebal huxam blozulul.", "z-listener | v-hear | [h-from-x-never.open | bl-storm]"],
  // groups a switched join over the list before it
  ["zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.", "[[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run] | x-and | z-Ahelan | v-sleep]"],
  // reads a sentence-initial join as linking the whole next sentence
  ["zazozon vowurol. xan zalazun veruvol xel zahelan vezuvel.", "z-Azozon | v-walk . x-and-then | [z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]"],
  // takes a standalone join as a stand-in clause item
  ["zazozon vowurol xel xal.", "[z-Azozon | v-walk | x-or-exactly-one | x-none]"],
  ["xual ul zazozon vowurol.", "x-everything | except | z-Azozon | v-walk"],
  // glosses a resume of a resume as the original referent
  ["zazozon thagol vowurol xen zazozor vozuyel xen zazozor vezuvel.", "[z-Azozon | th-plan-atlas | v-walk | x-or-else | z-←Azozon | v-sing | x-or-else | z-←Azozon | v-sleep]"],
  // keeps every /ɡ/ right after a lone dar on it, but only one after a join with items
  ["zazozon bar godozer gubulel vozuyel.", "z-Azozon | [b-something | g-←dog | g-black] | v-sing"],
  // Verbless, the last one stays the predicate.
  ["zar godozer gerulol gelazem.", "[z-something | g-←dog | g-red] | g-big"],
  // keeps an /h/ after a rank noun join as the scale
  ["zazozon zalazun zol hahunom vowurol.", "[z-Azozon | z-Alazun | z-rank/more | h-intensity] | v-walk"],
  // reads a /ɡ/ after a /ɡ/ join as the next item, so adjective lists nest
  ["zodozel gerulol gamezem gul gelazem gal vowurol.", "[z-dog | [[g-red | g-small | g-not] | g-big | g-and]] | v-walk"],
  // reads a likeness /w/ pair as grading the adjective against its /b/ model
  ["zodozel wuhuram wewem blohahal gelazem vowurol.", "[z-dog | [w-completely | [w-like | bl-house] | g-big]] | v-walk"],
  // reads the range series between number ends, with or without digits
  ["zodozel gragel oel grazal vowurol.", "[z-dog | g-three] | through | g-five | v-walk"],
  ["zrawal uel zrazal.", "z-plus-infinity | through-excluding | z-five"],
  ["zragel oer zrazal.", "z-three | some.through | z-five"],
  ["zral oel zrazal.", "z-more-than-one | through | z-five"],
  // names infinity and last place only with no mantissa (special-values.md#gazillion)
  ["zogozelx growal vuzuvem.", "[z-cat-x | g-last-place] | v-exist"],
  ["g+3e-", "g-three-gazillionth.short"],
  ["g#3e-", "g-three-umpteenth-first.short"],
  ["g-3e", "g-minus-three-gazillion.short"],
  // tells a counted hyperbole from a bare order of magnitude (special-values.md#hyperbole)
  ["zazozon dadowemx gragewal vebal.", "z-Azozon | [d-voice-x | g-three-gazillion] | v-hear"],
  ["g+1.1e", "g-1.1-gazillion"],
  // counts it by thousands groups on either amount marker; a rank's comma opens a place, so it keeps its digits
  ["zalazun g+1,234e.", "z-Alazun | g-1,234-gazillion"],
  ["zalazun g~-1,234e-.", "z-Alazun | g-minus-1,234-gazillionth.about"],
  ["zalazun g#2,3e.", "z-Alazun | g-#2,3e"],
  ["g+1e", "g-+-1e.short"],
  // keeps al / ul as including / except between numbers
  ["zragel al zrodol.", "z-three | including | z-2nd"],
  // reads stacked in-clause hooks as spans on any line
  ["zazozon uor zahelan vezuvel.", "z-Azozon | some.strictly-between | z-Ahelan | v-sleep"],
  ["z+13 oen z+19.", "NAME[z-13 | through | z-19]"],
  // senses-are-separate-roots table
  ["zuwel", "z-microphone"],
  // house-cast names and resumes
  ["zazozon. zazozor", "z-Azozon . z-←Azozon"],
  // a resume copies its antecedent's stem gloss and adds only its own marking
  ["zazozonx vozuyelx. zalazunx vozuyerx.", "z-Azozon-x | v-sing-x . z-Alazun-x | v-←sing-x"],
  // A pinned resume marks its pin; with no antecedent of that sense it glosses the root in the pinned sense.
  ["zodozerm vowurol.", "z-←loyalty.pinned | v-walk"],
  ["zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel.", "z-Azozon | d-dog | v-see . z-Alazun | d-loyalty | v-see . z-Azozon | d-←dog.pinned | v-see . z-Alazun | d-←loyalty.pinned | v-see"],
  // A resumed ability host keeps its arrow with no antecedent; a resumed as-of word glosses as a resume.
  ["zalazun vowuroxar.", "z-Alazun | v-←walk-able"],
  ["xazozon haram henar vowurol.", "x-Azozon | h-RESIDUE | h-←as-of.ledger | v-walk"],
  ["zalazun haram henam bl_#22,7 vudurul.", "z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure"],
  // A role compound's **-r** with no antecedent keeps its arrow, as a plain noun's does.
  ["zwuzoguyor vezuvel.", "z-←episode-agent-construct | v-sleep"],
  // So does a hook prefix's, so it never glosses as its **-l**.
  ["zuoxuvuvur vezuvel.", "z-←against-x-fight | v-sleep"],
  // mid-word x families
  ["aloxolowon", "wish-x-guidance"],
  ["thuwathem", "th-competence-ought-unasked"],
  ["gwudayebexal", "g-episode-patient-see-able"],
  ["xrowul", "x-starting-with"],
  // joins, revisers, numbers
  ["zogozelx g=+ vehohel.", "[z-cat-x | g-some-amount] | v-sit"],
  ["yel zogozelx g=+ vehohel.", "y-question | [z-cat-x | g-how-many] | v-sit"],
  ["zul", "z-not"],
  ["gul", "g-not"],
  ["zazozon vezuvel welazem al blohahal.", "z-Azozon | v-sleep | [[w-very | in] | bl-house]"],
  ["zebodalx wal ul zazudal.", "z-plate-x | [w-never | except] | z-salad"],
  ["har", "h-sometimes"],
  ["yel zahelan vowurol har.", "y-question | z-Ahelan | v-walk | h-when"],
  ["zazozon vowurol herulal hal", "z-Azozon | v-walk | h-rain | h-only-when"],
  ["grabadol", "g-twelve.spelled"],
  ["g+3 g+12", "g-three | g-twelve"],
  // a rank the ordinals do not spell keeps `#` with no hyphen, so it never reads as one from the end (digitless-exponents.md#group-separator)
  ["drobathemomomoxobewom", "d-#1,000-x-draft"],
  // a rank's comma opens a place within a place, and a count may be one run of digits, as on a free number
  ["drobathegexobewom dragemomomoxobewom", "d-#1,3-x-draft | d-3000-x-draft"],
  ["grobathemomomol", "g-#1,000.spelled"],
  ["g#2,3 g#-2,3", "g-#2,3 | g-#-2,3"],
  // a rank's digitless exponent stays after its body, as written, so it never reads as a negative exponent's (`g#-e-2,3`)
  ["g#2,3el g#-e-2,3l g#e-2,3l", "g-#2,3e | g-#-e-2,3 | g-#e-2,3"],
  ["g#2,3e-l", "g-#2,3e-"],
  ["g#12 g#-12 g#3e2", "g-12th | g-12th-from-end | g-#3e2"],
  ["growamol", "g-#-e0"],
  // a number may start at its point
  ["g+.5% grayezayol", "g-.5yo.short | g-.5yo"],
  // glosses a tag pronoun by its letter name, never the referent (glosses.md § Anaphors)
  ["zodozel zwal dogozel dwol vayebel. zwor vowurol.", "[z-dog | z-tag.A] | [d-cat | d-tag.O] | v-see . z-←tag.O | v-walk"],
  ["zazozon zwal vowurol. zalazun dwam vayebel.", "[z-Azozon | z-tag.A] | v-walk . z-Alazun | d-←tag.A.part | v-see"],
  ["zodozel zogozel zam zwal vowurol.", "[[z-dog | z-cat | z-and.open] | z-tag.A] | v-walk"],
  ["zwal bwol vezuyol. zwaor vowurol.", "z-tag.A | b-tag.O | v-tell . z-←tag.A+O | v-walk"],
  // glosses a pseudonym (tag -n) as a name, with no arrow, whether it assigns or recalls (glosses.md § Anaphors)
  ["zeyel zwan vowurol. zwan dodozel vayebel.", "[z-person | z-tag.A.name] | v-walk . z-tag.A.name | d-dog | v-see"],
  ["zeyel zwan deyel dwon vezuyol. zwaon vowurol. zwanx vezuvel.", "[z-person | z-tag.A.name] | [d-person | d-tag.O.name] | v-tell . z-tag.A+O.name | v-walk . z-tag.A.name-x | v-sleep"],
  // scientific and percent number writing
  ["g+27e12", "g-27e12"],
  ["g+25%", "g-25yo"],
  // worked single-words table
  ["yowuyal", "y-greeting"],
  ["yalazuxon", "y-Alazun-minutes"],
  // an asked multi-vowel stance join names its own question
  ["yel thuar zazozon vowurol.", "y-question | th-what-overall-take | z-Azozon | v-walk"],
  // stand-in glosses and hostless ABIL
  ["derl", "d-whether-clause"],
  ["dorl", "d-to-clause"],
  ["durl", "d-lest-clause"],
  ["zazozon dogozel wodaxam guzemel vayebel.", "z-Azozon | [d-cat | [w-ABIL-able.abstract | g-sleepy]] | v-see"],
  ["zazozon hodaxol. zalazun hodaxor.", "z-Azozon | h-ABIL-unable-temporary . z-Alazun | h-←ABIL-unable-temporary"],
  ["zalazun vodaxor.", "z-Alazun | v-←ABIL-unable-temporary"],
  // a speech verb ends in -rn and reads the same in any place (stand-in-roles.md#speech-act-verbs)
  ["zazozon vaorn zalazun vehohel.", "z-Azozon | v-confirm | z-Alazun | v-sit"],
  ["zazozon vaon darth.", "z-Azozon | v-starts-with | d-that-same-claim"],
  // a noun-letter word on -rn keeps its gloss with or without its content (stand-in-roles.md#speech-act-verbs)
  ["gagugom zarn zalazun vehohel.", "g-importance | z-statement | z-Alazun | v-sit"],
  ["zazozon vezuyol barn zalazun vehohel.", "z-Azozon | v-tell | b-statement | z-Alazun | v-sit"],
  ["zazozon vayebel duern vehohel.", "z-Azozon | v-see | d-refusal-to | v-sit"],
  ["zazozon vayebel darn.", "z-Azozon | v-see | d-statement"],
  // Two vowels on -n is the name of a list there (join-limits.md#allowed-joins-by-pos).
  ["zazozon vayebel dodozel dalazun daon.", "z-Azozon | v-see | NAME[d-dog | d-Alazun | d-in-order]"],
  // a verbless clause's predicate stays a clause-level sister of its subject
  ["zodozel gonumul gelazem hual.", "[z-dog | g-angry] | g-big | h-always"],
  // A stacked /ɡ/ hinge pair is one predicate (because-and-iff.md).
  ["zerulal gebem gahum blugalal.", "z-rain | [g-only-if | [g-because | bl-cloud]]"],
  // lexicon senses use packed role English when present
  ["welazem", "w-very"],
  ["yom", "y-request"],
  // inclusive census turn
  ["zahelan veruvol. yaol zuwen zam zawan zal guzemel.", "z-Ahelan | v-run . y-yes | [[z-speaker | z-and.open] | z-listener | z-and | g-sleepy]"],
  // ability + value motive
  ["zahelan veruvol. yuol zuwen vowuroxol thuwathom.", "z-Ahelan | v-run . y-no | z-speaker | v-walk-unable-temporary | th-competence-motive-for-a-while"],
  // numbered alternative + unmet pleasure
  ["xrowul zobevam grobal. zuwenx thodethur.", "x-starting-with | z-problem | g-1st . z-speaker-x | th-pleasure-unmet-passing"],
  // literal key is not ideation solution
  ["zegewol wodaxol.", "z-key | w-ABIL-unable-temporary"],
  // inclusive we
  ["zahelan veruvol. yaol xahom zayan thagor vowurol vul.", "z-Ahelan | v-run . y-yes | x-therefore | z-interlocutors | th-plan-sketch | [v-walk | v-not]"],
  // resume with in-text antecedent
  ["yaloxezalan. xezem zaloxezalar thevum verulal.", `y-${ALO_EZALAN} . x-however | z-←${ALO_EZALAN} | th-MEMORY | v-rain`],
  // act words with -r are just formed or for now
  ["yar zazozon vowurol.", "y-provisional-statement | z-Azozon | v-walk"],
  // hor is the first-ranked occasion; under a question it asks when is best (restrictors.md)
  ["zazozon vowurol hor.", "z-Azozon | v-walk | h-preferred-time"],
  ["yel zayan vowurol herulal hanurul hor.", "y-question | z-interlocutors | v-walk | h-rain | h-night | h-when-best"],
  // a /w/ restrictor is listed after a /w/ word, not after an /h/ word (restrictors.md)
  ["zazozon huvum wal guzemel.", "z-Azozon | h-no-longer | [w-never | g-sleepy]"],
  // nor is one listed after a number word (restrictors.md#only-when-never-hal)
  ["zazozon vowurol hrawul hual.", "z-Azozon | v-walk | h-+-e- | h-always"],
  // an /h/ restrictor after a /th/ word has no occasion list: *always*, not *always except* (for-a-sake.md#sake-preference)
  ["zuwen vezuyol thawethom hual.", "z-speaker | v-tell | th-relatedness-motive-for-a-while | h-always"],
  // an aside is no occasion, on any letter, and ends no run of them (spans.md#asides-th)
  ["zazozon vowurol w(zazozon vezuyol) hual.", "z-Azozon | v-walk | [w-ASIDE[z-Azozon | v-tell] | h-always]"],
  ["zazozon vowurol h(zazozon vezuyol) hal.", "z-Azozon | v-walk | h-ASIDE[z-Azozon | v-tell] | h-never"],
  ["zazozon vowurol helam h(zazozon vezuyol) hual.", "z-Azozon | v-walk | h-FORMER | h-ASIDE[z-Azozon | v-tell] | h-always"],
  ["zazozon vowurol herulal h(zazozon vezuyol) hal.", "z-Azozon | v-walk | h-rain | h-ASIDE[z-Azozon | v-tell] | h-only-when"],
  ["zalazun w(zazozon vezuyol) wal guzemel.", "z-Alazun | [w-ASIDE[z-Azozon | v-tell] | w-never | g-sleepy]"],
  ["zalazun werulal w(zazozon vezuyol) wal guzemel.", "z-Alazun | [w-rain | w-ASIDE[z-Azozon | v-tell] | w-only-when | g-sleepy]"],
  // every polar particle keeps its reading (polar-inventory.md#the-six-polar-words)
  ["yoem", "y-decline-to-answer-soft"],
  ["yoer", "y-decline-to-answer-for-now"],
  // any polar word makes a check-back after yel (polar-inventory.md#check-backs)
  ["zazozon vowurol. yel yuol.", "z-Azozon | v-walk . y-question | y-no"],
  // a viewpoint lateral's -r resumes its facing anchor (viewpoint.md#a-side-of-a-facing-person)
  ["zazozon vowurol. zalazun vehohel hewuhothazozor.", "z-Azozon | v-walk . z-Alazun | v-sit | h-west-th-←Azozon"],
  // emits scope island edges in morph gloss
  ["zazozon { hogugem dodozel gerulol } vayebel", "z-Azozon | SCOPE[h-possibility | [d-dog | g-red]] | v-see"],
  ["zazozon vowurol { vehohel val } vam", "z-Azozon | [v-walk | SCOPE[v-sit | v-and] | v-and.open]"],
  // a mention is a marker word plus the span: a one-word cite or an opaque interior stays as written
  ["glegol z[odoze] gamezem", '[gl-MENTION | z-CITE["odoze"]] | g-small'],
  ["zazozon d@[onuren alazun] vegugum", "z-Azozon | d-NAME.CITE[Onuren | Alazun] | v-rejection"],
  // A close-all `|` closes every span still open inside before the inside is read, for each bracket pair (span-nesting.md#nesting).
  ["zazozon th( hugowul d[ azozon |] vezuyol.", "z-Azozon | th-ASIDE[h-quiet | d-CITE[Azozon]]| | v-tell"],
  ["zazozon d[ azozon d[ abezum |] vezuyol.", "z-Azozon | d-CITE[Azozon | d-CITE[flaw]]| | v-tell"],
  ["zazozon d[ azozon th(hugowul d[abezum #|) vezuyol.", "z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet | d-CITE[flaw]]]#| | v-tell"],
  ["zazozon th( hugowul th( hadurom |) vezuyol.", "z-Azozon | th-ASIDE[h-quiet | th-ASIDE[h-haste]]| | v-tell"],
  // It closes an island in them too, and a close mark goes right after an inner bracket.
  ["zazozon d[ zalazun {vowurol |] vezuyol.", "z-Azozon | d-CITE[z-Alazun | v-walk]| | v-tell"],
  ["zazozon vowurol th(zalazun vayebel { hogugem dodozel |).", "z-Azozon | v-walk | th-ASIDE[z-Alazun | v-see | SCOPE[h-possibility | d-dog]]|"],
  ["zazozon d[azozon th(hugowul)|] vezuyol.", "z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet]]| | v-tell"],
  ["zazozon d[zalazun varuyol d<README>#] vezuyol.", 'z-Azozon | d-CITE[z-Alazun | v-write | d-OPAQUE["README"]]# | v-tell'],
  // glosses -ln and ^@ as the name plus .instance (proper-names.md#name-instance--ln)
  ["zalazun dazozoln vayebel", "z-Alazun | d-Azozon.instance | v-see"],
  ["zalazun d^@<iPhone> vayebel", 'z-Alazun | d-NAME.OPAQUE.instance["iPhone"] | v-see'],
  // ordinary -l on a sake host root uses literal sense, not sake overlay
  ["zazozon gawel blalazun", "z-Azozon | [g-knot | bl-Alazun]"],
  // values bake stance and ending grain
  ["zezuyol wuwathuraer goyom", "z-speech | [w-competence-unmet-passing-HELD-FLEETING | g-stimulus]"],
  // span interiors: cite and aside gloss English; an opaque interior passes through
  ["glegol x[odoze] zalen gamezem", '[gl-MENTION | x-CITE["odoze"]] | z-TOPIC | g-small'],
  // viewpoint laterals keep compass on DIR
  ["yol vowurol hewuhothazozon", "y-command | v-walk | h-west-th-Azozon"],
  // a holder takes resume -r and associative -x like any noun
  ["zazozon vudurul. zalazun theyomazozor vehohel.", "z-Azozon | v-departure . z-Alazun | th-CLUES-←Azozon | v-sit"],
  ["zalazun theyomazozonx vudurul", "z-Alazun | th-CLUES-Azozon-x | v-departure"],
  // a hook + /b/ after a landmark describes that landmark; after a recipient it is same-role
  ["zazozon balazun al bahelan vezuyol", "z-Azozon | b-Alazun | including | b-Ahelan | v-tell"],
  // stacked extra-noun -r points back (hooks.md § Point back)
  ["zazozon vehohel aer", "z-Azozon | v-sit | on.it"],
  // reads a stacked hook on -r between two words of one role as a range member, and as a point-back anywhere else
  ["zazozon oer zahelan vezuvel.", "z-Azozon | some.through | z-Ahelan | v-sleep"],
  ["zazozon oer vezuvel.", "z-Azozon | toward.there | v-sleep"],
  ["zazozon uar zahelan vezuvel.", "z-Azozon | some.outside | z-Ahelan | v-sleep"],
  ["zazozon vezuvel uar.", "z-Azozon | v-sleep | out-of.there"],
  ["zazozon gadamul uor.", "z-Azozon | g-tired | against.it"],
  // em + /b/ goes inside the bracket of the noun on its left
  ["zodozel gelazem om bluwen", "[z-dog | g-big | [used-by | bl-speaker]]"],
  // A chain nests, each hook on the nearest noun before it (social-ties.md#genitive); a word's own landmark is no link of it.
  ["zodozel om blazozon om blalazun vowurol", "[z-dog | [used-by | [bl-Azozon | [used-by | bl-Alazun]]]] | v-walk"],
  ["zodozel om blazozon gelazem om blalazun vowurol", "[z-dog | [used-by | [bl-Azozon | g-big | [used-by | bl-Alazun]]]] | v-walk"],
  ["zodozel gewem blogozel om blazozon vowurol", "[z-dog | [g-like | bl-cat] | [used-by | bl-Azozon]] | v-walk"],
  // An extra-noun hook after a `/ɡ/` word's own landmark describes that landmark (extra-noun-hooks.md), in a verbless clause too.
  ["zodozel gorel blogozel al blohahal", "z-dog | [g-IDENTITY | [bl-cat | [in | bl-house]]]"],
  ["zodozel gorel blogozel al blohahal vowurol", "[z-dog | [g-IDENTITY | [bl-cat | [in | bl-house]]]] | v-walk"],
  // A tag in a hosted list names the item before it, past its adjectives; one in `bl-` is an item (locative-relations.md).
  ["zohel gedam blwol blwel bal", "z-door | [g-between | [bl-tag.O | bl-tag.E | b-and]]"],
  ["zohel gedam blurahal gelazem bwol blurahal bwel bal", "z-door | [g-between | [[bl-room | g-big | b-tag.O] | [bl-room | b-tag.E] | b-and]]"],
  // After a lone landmark and its adjectives a tag names that landmark, and after a hosted list's join the group (tag-pronouns.md#naming-with-a-tag).
  ["zohel gorel blohahal bwol vowurol.", "[z-door | [g-IDENTITY | [bl-house | b-tag.O]]] | v-walk"],
  ["zazozon vowurol hewem blodozel gelazem bwol.", "z-Azozon | v-walk | [h-like | [bl-dog | g-big | b-tag.O]]"],
  ["zazozon vowurol thahum bl_3 bwol.", "z-Azozon | v-walk | [th-because | [bl-_3 | b-tag.O]]"],
  ["gedam blodozel blogozel bal bwol zazozon vowurol.", "[g-between | [[bl-dog | bl-cat | b-and] | b-tag.O]] | z-Azozon | v-walk"],
  ["zohel gedam blodozel blogozel bal gelazem bwol vowurol.", "[z-door | [g-between | [[bl-dog | bl-cat | b-and | g-big] | b-tag.O]]] | v-walk"],
  // The tag ends the landmark's phrase, so an adjective after it describes the noun outside.
  ["zohel gorel blohahal bwol gelazem vowurol.", "[z-door | [g-IDENTITY | [bl-house | b-tag.O]] | g-big] | v-walk"],
  // It names the outermost phrase that ends there: a landmark's adjective may have a landmark, and a `/b/` phrase or a hook's landmark takes its own tag.
  ["zazozon vowurol hewem blodozel gorel blogozel bwol.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-IDENTITY | bl-cat] | b-tag.O]]"],
  ["bohahal gorel blodozel bwol zazozon vowurol.", "[b-house | [g-IDENTITY | bl-dog] | b-tag.O] | z-Azozon | v-walk"],
  ["al blohahal gorel blodozel bwal zazozon vowurol.", "[in | [bl-house | [g-IDENTITY | bl-dog] | b-tag.A]] | z-Azozon | v-walk"],
  // A hook right after the tag stays with what the tag names, as after a hook's landmark (extra-noun-hooks.md).
  ["zazozon vowurol al blodozel bwal el blohahal.", "z-Azozon | v-walk | [in | [bl-dog | b-tag.A | [at | bl-house]]]"],
  ["zazozon vezuyol bodozel bwol al blohahal.", "z-Azozon | v-tell | [b-dog | b-tag.O | [in | bl-house]]"],
  ["zazozon vowurol hewem blodozel al blohahal.", "z-Azozon | v-walk | [h-like | [bl-dog | [in | bl-house]]]"],
  ["zazozon vowurol hewem blodozel bwol al blohahal bwal.", "z-Azozon | v-walk | [h-like | [bl-dog | b-tag.O | [in | [bl-house | b-tag.A]]]]"],
  ["zodozel gorel blohahal bwol al blezahol bwel vowurol.", "[z-dog | [g-IDENTITY | [bl-house | b-tag.O | [in | [bl-station | b-tag.E]]]]] | v-walk"],
  ["zazozon vowurol al blodozel blogozel bal bwal el blohahal.", "z-Azozon | v-walk | [in | [[bl-dog | bl-cat | b-and] | b-tag.A | [at | bl-house]]]"],
  ["zazozon vowurol hedam blodozel blogozel bal bwol el blohahal.", "z-Azozon | v-walk | [h-between | [[bl-dog | bl-cat | b-and] | b-tag.O | [at | bl-house]]]"],
  // A `/ɡ/` join closes the adjectives on an `/h/` or `/th/` word's landmark into one list, as after a hook (longer-chains.md#complex-chaining).
  ["zazozon vowurol al blodozel gelazem gamahum gal.", "z-Azozon | v-walk | [in | [bl-dog | [g-big | g-challenge | g-and]]]"],
  ["zazozon vowurol hewem blodozel gelazem gamahum gal.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and]]]"],
  ["zazozon vowurol hewem blodozel gelazem gal.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-and]]]"],
  ["zazozon vowurol hewem blodozel gelazem gamahum gul.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-not]]]"],
  ["zazozon vowurol thahum blodozel gelazem gamahum gal.", "z-Azozon | v-walk | [th-because | [bl-dog | [g-big | g-challenge | g-and]]]"],
  ["zazozon vowurol hewem blodozel gelazem gal gol.", "z-Azozon | v-walk | [h-like | [bl-dog | [[g-big | g-and] | g-rank/more]]]"],
  ["zazozon vowurol hewem blodozel gelazem gal gamahum.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-and] | g-challenge]]"],
  ["zazozon vowurol hewem blodozel gewem blogozel gelazem gal.", "z-Azozon | v-walk | [h-like | [bl-dog | [[g-like | [bl-cat | g-big]] | g-and]]]"],
  // A tag or a genitive after the join is the landmark's, and a list of adverbs, a bar's fence or a verb list goes on.
  ["zazozon vowurol hewem blodozel gelazem gamahum gal bwol.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and] | b-tag.O]]"],
  ["zazozon vowurol hewem blodozel gelazem gamahum gal om blazozon.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and] | [used-by | bl-Azozon]]]"],
  ["zazozon vowurol hewem blodozel gelazem gamahum gal hedam blogozel blohahal bal hal.", "z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and]]] | [h-between | [bl-cat | bl-house | b-and]] | h-only-when"],
  ["zodozel zogozel zol hewem blazozon gelazem gamahum gal vowurol.", "[z-dog | z-cat | z-rank/more | [h-like | [bl-Azozon | [g-big | g-challenge | g-and]]]] | v-walk"],
  ["zazozon vowurol hewem blodozel gelazem gal vayebel val.", "z-Azozon | [v-walk | [[h-like | [bl-dog | [g-big | g-and]]] | v-see] | v-and]"],
  // After a `/ɡ/` relation word the join closes that word's own row; with no adjective, or after a join word, it stands alone.
  ["zohel gewem blodozel gelazem gamahum gal vowurol.", "[z-door | [[g-like | [bl-dog | g-big | g-challenge]] | g-and]] | v-walk"],
  ["zazozon vowurol hewem blodozel gal.", "z-Azozon | v-walk | [h-like | bl-dog] | g-none"],
  ["zazozon vowurol hewem blual gelazem gal.", "z-Azozon | v-walk | [h-like | [bl-everything | g-big]] | g-none"],
  ["zazozon gelazem gamahum gal hewem blodozel vowurol.", "[z-Azozon | [g-big | g-challenge | g-and]] | [h-like | bl-dog] | v-walk"],
  // Inside a list, a bar and before a `gl-` adjective's noun, the tag stays with its landmark.
  ["zodozel gorel blazozon bwol zogozel zam vowurol.", "[[z-dog | [g-IDENTITY | [bl-Azozon | b-tag.O]]] | z-cat | z-and.open] | v-walk"],
  ["glorel blazozon bwol zodozel vowurol.", "[[gl-IDENTITY | [bl-Azozon | b-tag.O]] | z-dog] | v-walk"],
  // Right after a hosted list's join it is each item's (list-structure.md#a-word-for-the-whole-list).
  ["zodozel gewem blodozel blogozel bal om blazozon vowurol", "[z-dog | [g-like | [bl-dog | bl-cat | b-and | [used-by | bl-Azozon]]]] | v-walk"],
  // A hook past a list's join word stands in the list's bracket, whatever word is between (social-ties.md#genitive).
  ["zodozel zogozel zol hagamum om blahelan vowurol.", "[z-dog | z-cat | z-rank/more | h-anguish | [used-by | bl-Ahelan]] | v-walk"],
  ["zazozon zalazun zoel gelazem hradol om blahelan.", "[z-Azozon | z-Alazun | z-equal-rank | g-big | h-two | [used-by | bl-Ahelan]]"],
  ["zazozon vowurol vayebel val dodozel dogozel dal om blahelan.", "z-Azozon | [v-walk | v-see | v-and | [d-dog | d-cat | d-and | [used-by | bl-Ahelan]]]"],
  // The landmark of a hooked join is a noun of its own, and a pair that describes the clause stands outside the list.
  ["zexual blohahal om blazozon vowurol.", "[z-at-x-everything | [bl-house | [used-by | bl-Azozon]]] | v-walk"],
  ["zazozon vowurol vayebel val dodozel gewem blogozel el blohahal.", "z-Azozon | [v-walk | v-see | v-and | [d-dog | [g-like | [bl-cat | [at | bl-house]]]]]"],
  ["zodozel zogozel zal el blohahal vowurol.", "[z-dog | z-cat | z-and] | [at | bl-house] | v-walk"],
  // A pair after a name or a tagged group stands beside it.
  ["zuan om blazozon vowurol.", "[NAME[z-everything] | [used-by | bl-Azozon]] | v-walk"],
  ["zodozel zogozel zal zwal om blahelan vowurol.", "[[z-dog | z-cat | z-and] | z-tag.A | [used-by | bl-Ahelan]] | v-walk"],
  // So is a count, an adjective or a relation word there, whatever word hosts the list; a `/ɡ/` join makes the adjectives a list of their own.
  ["zalazun hedam bledavol blezahol bal gelazem vehohel.", "z-Alazun | [h-between | [bl-train | bl-station | b-and | g-big]] | v-sit"],
  ["zalazun hedam bledavol blezahol bal gragel gelazem gamahum vehohel.", "z-Alazun | [h-between | [bl-train | bl-station | b-and | g-three | g-big | g-challenge]] | v-sit"],
  ["zalazun hedam bledavol blezahol bal gewem blodozel vehohel.", "z-Alazun | [h-between | [bl-train | bl-station | b-and | [g-like | bl-dog]]] | v-sit"],
  ["zagayul gewem blodozel blogozel bal guzemel.", "z-guard | [g-like | [bl-dog | bl-cat | b-and | g-sleepy]]"],
  ["zazozon vowurol hewem blodozel blogozel bol garolem.", "z-Azozon | v-walk | [h-like | [bl-dog | bl-cat | b-rank/more | g-heavy]]"],
  ["zagayul gewem blodozel blogozel bal gelazem gamahum gal.", "z-guard | [[g-like | [bl-dog | bl-cat | b-and]] | g-big | g-challenge | g-and]"],
  ["zodozel gelazem al blahaham om bluwen", "[z-dog | g-big] | [in | [bl-locality | [used-by | bl-speaker]]]"],
  // label reach glosses its seam vowel
  ["zazozon venumuthel blalazun", "z-Azozon | [v-misstate-th-pair | bl-Alazun]"],
  // role pointers gloss their role and event, not the referent
  ["zazozon vayebel dwuzor", "z-Azozon | v-see | d-←episode-agent.self"],
  ["zazozon zalazun zal vowurol. zwuzerx vehohel.","[z-Azozon | z-Alazun | z-and] | v-walk . z-←episode-agent.same-x | v-sit"],
  ["zazozon vowurol. dwuher vayebel", "z-Azozon | v-walk . d-←episode-manner.same | v-see"],
  ["zazozon vowurol. dwuver vayebel", "z-Azozon | v-walk . d-←episode-event.same | v-see"],
  // numeric prefix glosses the number, the seam, then the stem
  ["zahelan gruwuxahuyayel", "z-Ahelan | g-quasi-x-friend"],
  ["zrawaxolamal", "z-infinity-x-love"],
  ["zazozon dragemxezuyol vayebel", "z-Azozon | d-three.about-x-speech | v-see"],
  // numeric prefix with a digit or an exponent glosses its kind, the same on every role letter
  ["zruwudoxewum", "z-quasi-two-x-reciprocity"],
  ["zrumowuxevum", "z-micro-residue-x-memory"],
  ["zrobawaxoguvol", "z-umpteenth-x-climb"],
  ["zrawagexolamal", "z-magnitude-three-x-love"],
  ["throgexezuyol", "th-3rd-x-speech"],
  ["hrugexuzubam", "h-minus-three-x-effort"],
  // glosses stance moods, /w/ on th, and th hinges with stand-ins
  ["theyom blarl zazozon vehohel.", "[th-CLUES | bl-that-clause] | z-Azozon | v-sit"],
  ["thubol blral blarl zazozon vehohel.", "[th-PATTERN.strong | [bl-later | bl-that-clause]] | z-Azozon | v-sit"],
  // brackets a /th/ join with the stance words right before it (verb-and-stance-joins.md#stance-join-reach)
  ["zazozon vowurol thahum thul blarl zalazun veruvol.", "z-Azozon | v-walk | [th-because | th-not] | bl-that-clause | z-Alazun | v-run"],
  // leaves a standalone /th/ join bare, and a stance word with words between it and the join outside
  ["zazozon vowurol thomam hahunom thul.", "z-Azozon | v-walk | th-MAY | h-intensity | th-not"],
  // brackets the unpicked marker with the stance word it marks
  ["zahelan wohevem thomam vagamul.", "z-Ahelan | [w-UNPICKED | th-MAY] | v-cry"],
  // keeps the unpicked marker in its join's list and beside its stand-in
  ["zazozon zalazun wohevem zoem gamahum.", "[z-Azozon | z-Alazun | w-UNPICKED | z-equal-rank.open | g-challenge]"],
  ["zazozon wohevem zexam blohahal vowurol.", "[z-Azozon | w-UNPICKED | z-at-x-and.open | bl-house] | v-walk"],
  ["zazozon vezuyol darm gohevem zalazun vehohel.", "z-Azozon | v-tell | [d-that-clause.open | g-UNPICKED] | z-Alazun | v-sit"],
  ["zazozon vezuyol glohevem darm zalazun vehohel.", "z-Azozon | v-tell | [gl-UNPICKED | d-that-clause.open] | z-Alazun | v-sit"],
  // nests an earlier stance fence inside a later one
  ["zazozon vowurol thomam thal thugem thul.", "z-Azozon | v-walk | [[th-MAY | th-and] | th-LIVE | th-not]"],
  // glosses yul yul
  ["yul yul vozuyul.", "y-prohibition | y-prohibition | v-sneak"],
  // glosses each stacked act word on its own
  ["yol yem vowurol zawan.", "y-command | y-soft-question | v-walk | z-listener"],
  // copies attached and free-standing marks
  ["zazozon vayebel ?dodozel.", "z-Azozon | v-see | ?d-dog"],
  ["! zazozon vowurol.", "! | z-Azozon | v-walk"],
  ["zazozon ; vowurol.", "z-Azozon | ; | v-walk"],
  // standalone reads none / everything; items keep list readings
  ["zazozon vowurol el blual.", "z-Azozon | v-walk | [at | bl-everything]"],
  // zuan + shared kind reads the kind itself
  ["zuan gogozel guzemel.", "[z-the-kind | g-cat] | g-sleepy"],
  // reads a hook right after the act word, and a second opening hook, as discourse hooks
  ["zahelan veruvol. er al zalazun vowurol.", "z-Ahelan | v-run . anyway | additionally | z-Alazun | v-walk"],
  // glosses the topic pronoun and its topic word
  ["xazozonx zalenx vehohel.", "x-Azozon-x | z-TOPIC-x | v-sit"],
  ["xazozor zalen vehohel.", "x-←Azozon | z-TOPIC | v-sit"],
  // glosses the generic pronoun, and either one as a holder
  ["xazozon theyomalen zalazun vudurul.", "x-Azozon | th-CLUES-TOPIC | z-Alazun | v-departure"],
  // glosses a topic word with its own hooks, and the clearing linkers
  ["xodozel om blazozon zalazun vayebel.", "x-dog | [used-by | bl-Azozon] | z-Alazun | v-see"],
  ["zahelan veruvol. xevewom zazozon vowurol.", "z-Ahelan | v-run . x-next | z-Azozon | v-walk"],
  // puts the words between the subject and the first verb in the first item, and leaves a joinless verb chain flat
  ["zazozon dabedal vugudol hevam blavulul vehohel val.", "z-Azozon | [[d-popcorn | v-cooking] | [[h-around | bl-fire] | v-sit] | v-and]"],
  ["zazozon vowurol hadurom veruvol.", "z-Azozon | v-walk | h-haste | v-run"],
  // shares words before the subject, and /d/ /b/ /h/ after the join
  ["h_15,30 zazozon vowurol veruvol val.", "h-_15,30 | z-Azozon | [v-walk | v-run | v-and]"],
  ["zazozon vugudol veruvol val hadurom.", "z-Azozon | [v-cooking | v-run | v-and | h-haste]"],
  ["zazozon vugudol vozedal val bahelan hahunom.", "z-Azozon | [v-cooking | v-eat | v-and | b-Ahelan | h-intensity]"],
  ["dabedal vugudol vozedal val zazozon.", "d-popcorn | [v-cooking | v-eat | v-and] | z-Azozon"],
  // keeps a /th/ word or intention adverb out of every item: before the list, between two items, or inside one
  ["zazozon vowurol hodaxol veruvol val.", "z-Azozon | [v-walk | h-ABIL-unable-temporary | v-run | v-and]"],
  // Inside an item it splits the item's words, so no bracket holds them: the line stays flat.
  ["zazozon dabedal thevemem vugudol vozedal val.", "z-Azozon | d-popcorn | th-doubt | v-cooking | v-eat | v-and"],
  // reads ul X oel Y as one unit, wherever it sits
  [`zazozon vowurol ul bl_9 oel bl_17 veruvol ${onEnding("va", ENDING.concrete)}.`, "z-Azozon | [v-walk | [[from | bl-_9 | toward | bl-_17] | v-run] | v-and]"],
  // keeps time hinges and restrictors on /h/
  ["habam blarl zazozon vehohel.", "[h-before | bl-that-clause] | z-Azozon | v-sit"],
  // does not read an in-clause hook as discourse because an earlier sentence opened with the same spelling
  ["zahelan veruvol. al zazozon vowurol. zazozon al zalazun zal vowurol.", "z-Ahelan | v-run . additionally | z-Azozon | v-walk . z-Azozon | including | [z-Alazun | z-and] | v-walk"],
];

describe("morphGlossLine", () => {
  it("glosses each line as taught", () => {
    assert.deepEqual(
      LINES.map(([ageben]) => [ageben, morphGlossLine(ageben, tables)]),
      LINES.map(([ageben, morph]) => [ageben, normalizeMorphLine(morph)]),
    );
  });

  it("an opaque span has no close marks: `#` and `|` are its spelling (span-nesting.md#close-forms-complete-editorial-close-all)", () => {
    for (const spelled of ["README#", "abezum|", "abezum #|"]) {
      assert.equal(morphGlossLine(`zazozon d<${spelled}> vayebel.`, tables), `z-Azozon | d-OPAQUE["${spelled}"] | v-see`);
    }
  });

  it("a stand-in's gloss differs from the noun that shares its meaning (stand-in-roles.md#speech-act-verbs)", () => {
    const gloss = (word: string) => morphGlossLine(word, tables);
    assert.notEqual(gloss("daern"), gloss("danumom"));
    assert.notEqual(gloss("duern"), gloss("doduhom"));
    assert.notEqual(gloss("duorn"), gloss("dobebum"));
  });

  it("round-trips glosses.md example blocks that include their antecedents", () => {
    const glosses = readFileSync(join(rootDir, "docs", "meta", "glosses.md"), "utf8");
    const pairs = extractExampleBlocks(glosses);
    assert.ok(pairs.length >= 6);
    for (const pair of pairs) {
      if (pair.morph.includes("←")) continue;
      const result = compareMorphGloss(pair.ageben, pair.morph, tables);
      assert.equal(
        result.ok,
        true,
        `${pair.ageben} → documented ${pair.morph} vs parser ${result.actual}${result.parseError ? ` (${result.parseError})` : ""}`,
      );
    }
  });
});

describe("compareMorphGloss", () => {
  it("passes an equal pair", () => {
    assert.deepEqual(compareMorphGloss("zazozon godozel.", "z-Azozon | g-dog", tables), {
      ok: true,
      expected: "z-Azozon | g-dog",
      actual: "z-Azozon | g-dog",
    });
  });

  it("fails a sense mismatch with expected/actual", () => {
    assert.deepEqual(compareMorphGloss("zuwen", "z-microphone", tables), { ok: false, expected: "z-microphone", actual: "z-speaker" });
  });

  it("fails unparseable Ageben as parse, not gloss mismatch", () => {
    const { parseError, ...rest } = compareMorphGloss("z!!!", "z-nope", tables);
    assert.deepEqual({ ...rest, parseError: typeof parseError }, { ok: false, expected: "z-nope", actual: "", parseError: "string" });
  });

  it("morphRedundantWithLoose allows single-word citation skips", () => {
    assert.equal(morphRedundantWithLoose("azozol", "swan", tables), true);
    assert.equal(morphRedundantWithLoose("azozon.", '"Azozon."', tables), true);
    assert.equal(morphRedundantWithLoose("zazozon vehohel.", "Azozon sits.", tables), false);
    assert.equal(morphRedundantWithLoose("z!!!", "nope", tables), false);
  });
});

describe("extractTeachBlocks", () => {
  it("finds morph after a name line and loose quotes", () => {
    const md = `> \`azozon.\`
>
> Azozon
>
> "Azozon." (hello — the speaker is Azozon)
`;
    assert.deepEqual(extractTeachBlocks(md), [{ ageben: "azozon.", morph: "Azozon", loose: "Azozon.", agebenIndex: 0 }]);
  });

  it("allows omitted morph when only loose follows", () => {
    const md = `> \`azozol\`
>
> "swan"
`;
    assert.deepEqual(extractTeachBlocks(md), [{ ageben: "azozol", morph: null, loose: "swan", agebenIndex: 0 }]);
  });

  it("splits blockquotes separated by a blank line", () => {
    const md = `> \`yel vowurol.\`
>
> y-command | v-walk
>
> "Walk."

> \`! zazozon vowurol.\`
>
> ! | z-Azozon | v-walk
>
> "Azozon walks!"
`;
    assert.deepEqual(extractTeachBlocks(md), [
      { ageben: "yel vowurol.", morph: "y-command | v-walk", loose: "Walk.", agebenIndex: 0 },
      { ageben: "! zazozon vowurol.", morph: "! | z-Azozon | v-walk", loose: "Azozon walks!", agebenIndex: 6 },
    ]);
  });
});

describe("morphGlossLine — fails loudly (code-layout.md#fail-loudly)", () => {
  it("rethrows a parse stage's TypeError instead of glossing word by word", () => {
    // `sakeRoots` is read by the parse's word checks on a lateral (enforce-word.ts), not by classify.
    const brokenSakeRoots = new (class extends Set<string> {
      override has(): boolean {
        throw new TypeError("broken sake roots");
      }
    })();
    const broken = { ...tables, sakeRoots: brokenSakeRoots };
    assert.equal(morphGlossLine("gewuhothazozon zazozon vowurol.", tables), "g-west-th-Azozon | z-Azozon | v-walk");
    assert.throws(() => morphGlossLine("gewuhothazozon zazozon vowurol.", broken), TypeError);
    // A cite span's payload is glossed on its own; a TypeError there is not a payload to quote as written.
    assert.equal(morphGlossLine("d[gewuhothazozon zazozon vowurol.]", tables), "d-CITE[g-west-th-Azozon | z-Azozon | v-walk]");
    assert.throws(() => morphGlossLine("d[gewuhothazozon zazozon vowurol.]", broken), TypeError);
  });

  it("still glosses a rejected sentence word by word, and throws the rejection under strict", () => {
    assert.equal(morphGlossLine("zazozon vowurol vowurol vowurol.", tables), "z-Azozon | v-walk | v-walk | v-walk");
    assert.throws(() => morphGlossLine("zazozon vowurol vowurol vowurol.", tables, { strict: true }), (error) => isParseRejection(error));
  });
});
