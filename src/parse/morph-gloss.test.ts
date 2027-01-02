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
import { ab } from "../ageben-marks.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = loadDefaultTables();

/** The hyphenated name `yaloxezalan` gives, as a gloss spells it. */
const ALO_EZALAN = onEnding("Alo-x-Ezala", ENDING.named);

// Each row: an Ageben line and its morph gloss. A comment names what the rows after it teach.
const LINES: [string, string][] = [
  // glosses a hosted blank and -x after a join -r as a group
  [ab("yel hewem blar zazozon vowurol."), ab("y-question | [h-like | bl-wh] | z-Azozon | v-walk", "Azozon")],
  // glosses a listed citation in a clause like a hook, open on -m and closed on -l
  [ab("zazozon vowurol erol vazuvol."), ab("z-Azozon | v-walk | while.closed | v-swim", "Azozon")],
  [ab("yel abam zar zazozon vowurol."), ab("y-question | before.open | z-wh | z-Azozon | v-walk", "Azozon")],
  // an -r on a word built with x points back by its whole stem, with an earlier word to resume or none
  [ab("zalazun gonumuthul. zalazun gonumuthur."), ab("z-Alazun | g-angry-th-episode . z-Alazun | g-←angry-th-episode", "Alazun")],
  [ab("zazozon dodozexohahar vayebel."), ab("z-Azozon | d-←dog-x-house | v-see", "Azozon")],
  [ab("zazozoxalazur vowurol."), ab("z-←Azozon-x-Alazun | v-walk", "Azozon", "Alazun")],
  [ab("zrawaxolamar vowurol."), "z-←infinity-x-love | v-walk"],
  // an -r points back under a label reach too: a common noun or the microphone
  [ab("zodozethul vowurol. zodozethur vezuvel."), "z-dog-th-episode | v-walk . z-←dog-th-episode | v-sleep"],
  [ab("zuwethul vowurol. zuwethur vezuvel."), "z-microphone-th-episode | v-walk . z-←speaker-th-episode | v-sleep"],
  // a compound host keeps every root before a bid, an ability or a label reach
  [ab("yazozoxalazuxon."), ab("y-Azozon-x-Alazun-minutes", "Azozon", "Alazun")],
  [ab("zazozon vezuvexowuroxol. zalazun vezuvexowuroxor."), ab("z-Azozon | v-sleep-x-walk-unable-temporary . z-Alazun | v-←sleep-x-walk-unable-temporary", "Azozon", "Alazun")],
  [ab("zazozon gagamaxolamathul."), ab("z-Azozon | g-crush-x-love-th-episode", "Azozon")],
  // an overlay word keeps its label under a label reach
  [ab("zalazun hewethum blazozon vowurol."), ab("z-Alazun | [h-like-th-episode | bl-Azozon] | v-walk", "Alazun", "Azozon")],
  [ab("zazozon gorethul blalazun."), ab("z-Azozon | [g-IDENTITY-th-episode | bl-Alazun]", "Azozon", "Alazun")],
  // a second adjective after a join's SHARED one is SHARED too, and a hook after it, as after a single noun
  [ab("zuan godozel gelazem om blazozon vowurol."), ab("[z-the-kind | g-dog | g-big | [used-by | bl-Azozon]] | v-walk", "Azozon")],
  [ab("zual godozel gelazem om blazozon vowurol."), ab("[z-everything | g-dog | g-big | [used-by | bl-Azozon]] | v-walk", "Azozon")],
  [ab("zazozon vayebel dodozel dogozel dal gamahum gelazem."), ab("z-Azozon | v-see | [d-dog | d-cat | d-and | g-challenge | g-big]", "Azozon")],
  [ab("zodozel zogozel zal gamahum gelazem gubulel."), "[z-dog | z-cat | z-and | g-challenge | g-big] | g-black"],
  // an adjective in a list that fills a hosted `/b/`, or in a hook's landmark list, stays on the item before it
  [ab("zalazun hedam bledavol gelazem blezahol bal vehohel."), ab("z-Alazun | [h-between | [[bl-train | g-big] | bl-station | b-and]] | v-sit", "Alazun")],
  [ab("zalazun hedam bledavol blezahol welazem gelazem bal vehohel."), ab("z-Alazun | [h-between | [bl-train | [bl-station | [w-very | g-big]] | b-and]] | v-sit", "Alazun")],
  [ab("zalazun hedam bledavol blezahol gelazem blazozon blahelan bal vehohel."), ab("z-Alazun | [h-between | [bl-train | [bl-station | g-big] | bl-Azozon | bl-Ahelan | b-and]] | v-sit", "Alazun", "Azozon", "Ahelan")],
  [ab("zazozon vowurol al blodozel gelazem blogozel bal."), ab("z-Azozon | v-walk | [in | [[bl-dog | g-big] | bl-cat | b-and]]", "Azozon")],
  [ab("glewem blodozel gelazem blogozel bal zazozon vowurol."), ab("[[gl-like | [[bl-dog | g-big] | bl-cat | b-and]] | z-Azozon] | v-walk", "Azozon")],
  // two or more `bl-` words after it are its own list, and so is any after a relation word
  [ab("zazozon vowurol hewem blodozel gegunum blazozon blahelan bal."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-ownership | [bl-Azozon | bl-Ahelan | b-and]]]]", "Azozon", "Ahelan")],
  [ab("zalazun vehohel hedam bledavol gewem blazozon bal."), ab("z-Alazun | v-sit | [h-between | [bl-train | [g-like | [bl-Azozon | b-and]]]]", "Alazun", "Azozon")],
  // a `/w/` word on a hinge grades the hinge
  [ab("zahelan vudurul wuhuram thahum blerulal."), ab("z-Ahelan | v-departure | [[w-completely | th-because] | bl-rain]", "Ahelan")],
  // keeps a lone listed citation the root's own word
  [ab("yal abam."), "y-statement | preparation"],
  // glosses a point-back hook, and on /h/ a time
  [ab("zazozon vowurol halam blozulul. zawan vebal hurxal."), ab("z-Azozon | v-walk | [h-after | bl-storm] . z-listener | v-hear | h-since.then-x-never", "Azozon")],
  [ab("zawan vebal huxam blozulul."), "z-listener | v-hear | [h-from-x-never.open | bl-storm]"],
  // groups a switched join over the list before it
  [ab("zazozon vowurol xel zalazun veruvol xal zahelan vezuvel."), ab("[[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run] | x-and | z-Ahelan | v-sleep]", "Azozon", "Alazun", "Ahelan")],
  // reads a sentence-initial join as linking the whole next sentence
  [ab("zazozon vowurol. xan zalazun veruvol xel zahelan vezuvel."), ab("z-Azozon | v-walk . x-and-then | [z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]", "Azozon", "Alazun", "Ahelan")],
  // takes a standalone join as a stand-in clause item
  [ab("zazozon vowurol xel xal."), ab("[z-Azozon | v-walk | x-or-exactly-one | x-none]", "Azozon")],
  [ab("xual ul zazozon vowurol."), ab("x-everything | except | z-Azozon | v-walk", "Azozon")],
  // glosses a resume of a resume as the original referent
  [ab("zazozon thagol vowurol xen zazozor vozuyel xen zazozor vezuvel."), ab("[z-Azozon | th-plan-atlas | v-walk | x-or-else | z-←Azozon | v-sing | x-or-else | z-←Azozon | v-sleep]", "Azozon")],
  // keeps every /ɡ/ right after a lone dar on it, but only one after a join with items
  [ab("zazozon bar godozer gubulel vozuyel."), ab("z-Azozon | [b-something | g-←dog | g-black] | v-sing", "Azozon")],
  // Verbless, the last one stays the predicate.
  [ab("zar godozer gerulol gelazem."), "[z-something | g-←dog | g-red] | g-big"],
  // keeps an /h/ after a rank noun join as the scale
  [ab("zazozon zalazun zol hahunom vowurol."), ab("[z-Azozon | z-Alazun | z-rank/more | h-intensity] | v-walk", "Azozon", "Alazun")],
  // reads a /ɡ/ after a /ɡ/ join as the next item, so adjective lists nest
  [ab("zodozel gerulol gamezem gul gelazem gal vowurol."), "[z-dog | [[g-red | g-small | g-not] | g-big | g-and]] | v-walk"],
  // reads a likeness /w/ pair as grading the adjective against its /b/ model
  [ab("zodozel wuhuram wewem blohahal gelazem vowurol."), "[z-dog | [w-completely | [w-like | bl-house] | g-big]] | v-walk"],
  // reads the range series between number ends, with or without digits
  [ab("zodozel gragel oel grazal vowurol."), "[z-dog | g-three] | through | g-five | v-walk"],
  [ab("zrawal uel zrazal."), "z-plus-infinity | through-excluding | z-five"],
  [ab("zragel oer zrazal."), "z-three | some.through | z-five"],
  [ab("zral oel zrazal."), "z-more-than-one | through | z-five"],
  // names infinity and last place only with no mantissa (special-values.md#gazillion)
  [ab("zogozelx growal vuzuvem."), "[z-cat-x | g-last-place] | v-exist"],
  ["g+3e-", "g-three-gazillionth.short"],
  ["g#3e-", "g-three-umpteenth-first.short"],
  ["g-3e", "g-minus-three-gazillion.short"],
  // tells a counted hyperbole from a bare order of magnitude (special-values.md#hyperbole)
  [ab("zazozon dadowemx gragewal vebal."), ab("z-Azozon | [d-voice-x | g-three-gazillion] | v-hear", "Azozon")],
  ["g+1.1e", "g-1.1-gazillion"],
  // counts it by thousands groups on either amount marker; a rank's comma opens a place, so it keeps its digits
  [ab("zalazun g+1,234e."), ab("z-Alazun | g-1,234-gazillion", "Alazun")],
  [ab("zalazun g~-1,234e-."), ab("z-Alazun | g-minus-1,234-gazillionth.about", "Alazun")],
  [ab("zalazun g#2,3e."), ab("z-Alazun | g-#2,3e", "Alazun")],
  ["g+1e", "g-+-1e.short"],
  // keeps al / ul as including / except between numbers
  [ab("zragel al zrodol."), "z-three | including | z-2nd"],
  // reads stacked in-clause hooks as spans on any line
  [ab("zazozon uor zahelan vezuvel."), ab("z-Azozon | some.strictly-between | z-Ahelan | v-sleep", "Azozon", "Ahelan")],
  [ab("z+13 oen z+19."), "NAME[z-13 | through | z-19]"],
  // senses-are-separate-roots table
  [ab("zuwel"), "z-microphone"],
  // house-cast names and resumes
  [ab("zazozon. zazozor"), ab("z-Azozon . z-←Azozon", "Azozon")],
  // a resume copies its antecedent's stem gloss and adds only its own marking
  [ab("zazozonx vozuyelx. zalazunx vozuyerx."), ab("z-Azozon-x | v-sing-x . z-Alazun-x | v-←sing-x", "Azozon", "Alazun")],
  // A pinned resume marks its pin; with no antecedent of that sense it glosses the root in the pinned sense.
  [ab("zodozerm vowurol."), "z-←loyalty.pinned | v-walk"],
  [ab("zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel."), ab("z-Azozon | d-dog | v-see . z-Alazun | d-loyalty | v-see . z-Azozon | d-←dog.pinned | v-see . z-Alazun | d-←loyalty.pinned | v-see", "Azozon", "Alazun")],
  // A resumed ability host keeps its arrow with no antecedent; a resumed as-of word glosses as a resume.
  [ab("zalazun vowuroxar."), ab("z-Alazun | v-←walk-able", "Alazun")],
  [ab("xazozon haram henar vowurol."), ab("x-Azozon | h-RESIDUE | h-←as-of.ledger | v-walk", "Azozon")],
  [ab("zalazun haram henam bl_#22,7 vudurul.", "zalazun haram henam", "vudurul"), ab("z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure", "Alazun")],
  // A role compound's **-r** with no antecedent keeps its arrow, as a plain noun's does.
  [ab("zwuzoguyor vezuvel."), "z-←episode-agent-construct | v-sleep"],
  // So does a hook prefix's, so it never glosses as its **-l**.
  [ab("zuoxuvuvur vezuvel."), "z-←against-x-fight | v-sleep"],
  // mid-word x families
  [ab("aloxolowon"), "wish-x-guidance"],
  [ab("thuwathem"), "th-competence-ought-unasked"],
  [ab("gwudayebexal"), "g-episode-patient-see-able"],
  [ab("xrowul"), "x-starting-with"],
  // joins, revisers, numbers
  [ab("zogozelx g=+ vehohel."), "[z-cat-x | g-some-amount] | v-sit"],
  [ab("yel zogozelx g=+ vehohel."), "y-question | [z-cat-x | g-how-many] | v-sit"],
  [ab("zul"), "z-not"],
  [ab("gul"), "g-not"],
  [ab("zazozon vezuvel welazem al blohahal."), ab("z-Azozon | v-sleep | [[w-very | in] | bl-house]", "Azozon")],
  [ab("zebodalx wal ul zazudal."), "z-plate-x | [w-never | except] | z-salad"],
  [ab("har"), "h-sometimes"],
  [ab("yel zahelan vowurol har."), ab("y-question | z-Ahelan | v-walk | h-when", "Ahelan")],
  [ab("zazozon vowurol herulal hal"), ab("z-Azozon | v-walk | h-rain | h-only-when", "Azozon")],
  [ab("grabadol"), "g-twelve.spelled"],
  ["g+3 g+12", "g-three | g-twelve"],
  // a rank the ordinals do not spell keeps `#` with no hyphen, so it never reads as one from the end (digitless-exponents.md#group-separator)
  [ab("drobathemomomoxobewom"), "d-#1,000-x-draft"],
  // a rank's comma opens a place within a place, and a count may be one run of digits, as on a free number
  [ab("drobathegexobewom dragemomomoxobewom"), "d-#1,3-x-draft | d-3000-x-draft"],
  [ab("grobathemomomol"), "g-#1,000.spelled"],
  ["g#2,3 g#-2,3", "g-#2,3 | g-#-2,3"],
  // a rank's digitless exponent stays after its body, as written, so it never reads as a negative exponent's (`g#-e-2,3`)
  [ab("g#2,3el g#-e-2,3l g#e-2,3l"), "g-#2,3e | g-#-e-2,3 | g-#e-2,3"],
  [ab("g#2,3e-l"), "g-#2,3e-"],
  ["g#12 g#-12 g#3e2", "g-12th | g-12th-from-end | g-#3e2"],
  [ab("growamol"), "g-#-e0"],
  // a number may start at its point
  [ab("g+.5% grayezayol"), "g-.5yo.short | g-.5yo"],
  // glosses a tag pronoun by its letter name, never the referent (glosses.md § Anaphors)
  [ab("zodozel zwal dogozel dwol vayebel. zwor vowurol."), "[z-dog | z-tag.A] | [d-cat | d-tag.O] | v-see . z-←tag.O | v-walk"],
  [ab("zazozon zwal vowurol. zalazun dwam vayebel."), ab("[z-Azozon | z-tag.A] | v-walk . z-Alazun | d-←tag.A.part | v-see", "Azozon", "Alazun")],
  [ab("zodozel zogozel zam zwal vowurol."), "[[z-dog | z-cat | z-and.open] | z-tag.A] | v-walk"],
  [ab("zwal bwol vezuyol. zwaor vowurol."), "z-tag.A | b-tag.O | v-tell . z-←tag.A+O | v-walk"],
  // glosses a pseudonym (tag -n) as a name, with no arrow, whether it assigns or recalls (glosses.md § Anaphors)
  [ab("zeyel zwan vowurol. zwan dodozel vayebel."), "[z-person | z-tag.A.name] | v-walk . z-tag.A.name | d-dog | v-see"],
  [ab("zeyel zwan deyel dwon vezuyol. zwaon vowurol. zwanx vezuvel."), "[z-person | z-tag.A.name] | [d-person | d-tag.O.name] | v-tell . z-tag.A+O.name | v-walk . z-tag.A.name-x | v-sleep"],
  // scientific and percent number writing
  ["g+27e12", "g-27e12"],
  ["g+25%", "g-25yo"],
  // worked single-words table
  [ab("yowuyal"), "y-greeting"],
  [ab("yalazuxon"), ab("y-Alazun-minutes", "Alazun")],
  // an asked multi-vowel stance join names its own question
  [ab("yel thuar zazozon vowurol."), ab("y-question | th-what-overall-take | z-Azozon | v-walk", "Azozon")],
  // stand-in glosses and hostless ABIL
  [ab("derl"), "d-whether-clause"],
  [ab("dorl"), "d-to-clause"],
  [ab("durl"), "d-lest-clause"],
  [ab("zazozon dogozel wodaxam guzemel vayebel."), ab("z-Azozon | [d-cat | [w-ABIL-able.abstract | g-sleepy]] | v-see", "Azozon")],
  [ab("zazozon hodaxol. zalazun hodaxor."), ab("z-Azozon | h-ABIL-unable-temporary . z-Alazun | h-←ABIL-unable-temporary", "Azozon", "Alazun")],
  [ab("zalazun vodaxor."), ab("z-Alazun | v-←ABIL-unable-temporary", "Alazun")],
  // a speech verb ends in -rn and reads the same in any place (stand-in-roles.md#speech-act-verbs)
  [ab("zazozon vaorn zalazun vehohel."), ab("z-Azozon | v-confirm | z-Alazun | v-sit", "Azozon", "Alazun")],
  [ab("zazozon vaon darth."), ab("z-Azozon | v-starts-with | d-that-same-claim", "Azozon")],
  // a noun-letter word on -rn keeps its gloss with or without its content (stand-in-roles.md#speech-act-verbs)
  [ab("gagugom zarn zalazun vehohel."), ab("g-importance | z-statement | z-Alazun | v-sit", "Alazun")],
  [ab("zazozon vezuyol barn zalazun vehohel."), ab("z-Azozon | v-tell | b-statement | z-Alazun | v-sit", "Azozon", "Alazun")],
  [ab("zazozon vayebel duern vehohel."), ab("z-Azozon | v-see | d-refusal-to | v-sit", "Azozon")],
  [ab("zazozon vayebel darn."), ab("z-Azozon | v-see | d-statement", "Azozon")],
  // Two vowels on -n is the name of a list there (join-limits.md#allowed-joins-by-pos).
  [ab("zazozon vayebel dodozel dalazun daon."), ab("z-Azozon | v-see | NAME[d-dog | d-Alazun | d-in-order]", "Azozon", "Alazun")],
  // a verbless clause's predicate stays a clause-level sister of its subject
  [ab("zodozel gonumul gelazem hual."), "[z-dog | g-angry] | g-big | h-always"],
  // A stacked /ɡ/ hinge pair is one predicate (because-and-iff.md).
  [ab("zerulal gebem gahum blugalal."), "z-rain | [g-only-if | [g-because | bl-cloud]]"],
  // lexicon senses use packed role English when present
  [ab("welazem"), "w-very"],
  [ab("yom"), "y-request"],
  // inclusive census turn
  [ab("zahelan veruvol. yaol zuwen zam zawan zal guzemel."), ab("z-Ahelan | v-run . y-yes | [[z-speaker | z-and.open] | z-listener | z-and | g-sleepy]", "Ahelan")],
  // ability + value motive
  [ab("zahelan veruvol. yuol zuwen vowuroxol thuwathom."), ab("z-Ahelan | v-run . y-no | z-speaker | v-walk-unable-temporary | th-competence-motive-for-a-while", "Ahelan")],
  // numbered alternative + unmet pleasure
  [ab("xrowul zobevam grobal. zuwenx thodethur."), "x-starting-with | z-problem | g-1st . z-speaker-x | th-pleasure-unmet-passing"],
  // literal key is not ideation solution
  [ab("zegewol wodaxol."), "z-key | w-ABIL-unable-temporary"],
  // inclusive we
  [ab("zahelan veruvol. yaol xahom zayan thagor vowurol vul."), ab("z-Ahelan | v-run . y-yes | x-therefore | z-interlocutors | th-plan-sketch | [v-walk | v-not]", "Ahelan")],
  // resume with in-text antecedent
  [ab("yaloxezalan. xezem zaloxezalar thevum verulal."), `y-${ALO_EZALAN} . x-however | z-←${ALO_EZALAN} | th-MEMORY | v-rain`],
  // act words with -r are just formed or for now
  [ab("yar zazozon vowurol."), ab("y-provisional-statement | z-Azozon | v-walk", "Azozon")],
  // hor is the first-ranked occasion; under a question it asks when is best (restrictors.md)
  [ab("zazozon vowurol hor."), ab("z-Azozon | v-walk | h-preferred-time", "Azozon")],
  [ab("yel zayan vowurol herulal hanurul hor."), "y-question | z-interlocutors | v-walk | h-rain | h-night | h-when-best"],
  // a /w/ restrictor is listed after a /w/ word, not after an /h/ word (restrictors.md)
  [ab("zazozon huvum wal guzemel."), ab("z-Azozon | h-no-longer | [w-never | g-sleepy]", "Azozon")],
  // nor is one listed after a number word (restrictors.md#only-when-never-hal)
  [ab("zazozon vowurol hrawul hual."), ab("z-Azozon | v-walk | h-+-e- | h-always", "Azozon")],
  // an /h/ restrictor after a /th/ word has no occasion list: *always*, not *always except* (for-a-sake.md#sake-preference)
  [ab("zuwen vezuyol thawethom hual."), "z-speaker | v-tell | th-relatedness-motive-for-a-while | h-always"],
  // an aside is no occasion, on any letter, and ends no run of them (spans.md#asides-th)
  [ab("zazozon vowurol w(zazozon vezuyol) hual."), ab("z-Azozon | v-walk | [w-ASIDE[z-Azozon | v-tell] | h-always]", "Azozon")],
  [ab("zazozon vowurol h(zazozon vezuyol) hal."), ab("z-Azozon | v-walk | h-ASIDE[z-Azozon | v-tell] | h-never", "Azozon")],
  [ab("zazozon vowurol helam h(zazozon vezuyol) hual."), ab("z-Azozon | v-walk | h-FORMER | h-ASIDE[z-Azozon | v-tell] | h-always", "Azozon")],
  [ab("zazozon vowurol herulal h(zazozon vezuyol) hal."), ab("z-Azozon | v-walk | h-rain | h-ASIDE[z-Azozon | v-tell] | h-only-when", "Azozon")],
  [ab("zalazun w(zazozon vezuyol) wal guzemel."), ab("z-Alazun | [w-ASIDE[z-Azozon | v-tell] | w-never | g-sleepy]", "Alazun", "Azozon")],
  [ab("zalazun werulal w(zazozon vezuyol) wal guzemel."), ab("z-Alazun | [w-rain | w-ASIDE[z-Azozon | v-tell] | w-only-when | g-sleepy]", "Alazun", "Azozon")],
  // every polar particle keeps its reading (polar-inventory.md#the-six-polar-words)
  [ab("yoem"), "y-decline-to-answer-soft"],
  [ab("yoer"), "y-decline-to-answer-for-now"],
  // any polar word makes a check-back after yel (polar-inventory.md#check-backs)
  [ab("zazozon vowurol. yel yuol."), ab("z-Azozon | v-walk . y-question | y-no", "Azozon")],
  // a viewpoint lateral's -r resumes its facing anchor (viewpoint.md#a-side-of-a-facing-person)
  [ab("zazozon vowurol. zalazun vehohel hewuhothazozor."), ab("z-Azozon | v-walk . z-Alazun | v-sit | h-west-th-←Azozon", "Azozon", "Alazun")],
  // emits scope island edges in morph gloss
  [ab("zazozon { hogugem dodozel gerulol } vayebel"), ab("z-Azozon | SCOPE[h-possibility | [d-dog | g-red]] | v-see", "Azozon")],
  [ab("zazozon vowurol { vehohel val } vam"), ab("z-Azozon | [v-walk | SCOPE[v-sit | v-and] | v-and.open]", "Azozon")],
  // a mention is a marker word plus the span: a one-word cite or an opaque interior stays as written
  [ab("glegol z[odoze] gamezem"), '[gl-MENTION | z-CITE["odoze"]] | g-small'],
  [ab("zazozon d@[onuren alazun] vegugum"), ab("z-Azozon | d-NAME.CITE[Onuren | Alazun] | v-rejection", "Azozon", "Onuren", "Alazun")],
  // A close-all `|` closes every span still open inside before the inside is read, for each bracket pair (span-nesting.md#nesting).
  [ab("zazozon th( hugowul d[ azozon |] vezuyol."), ab("z-Azozon | th-ASIDE[h-quiet | d-CITE[Azozon]]| | v-tell", "Azozon")],
  [ab("zazozon d[ azozon d[ abezum |] vezuyol."), ab("z-Azozon | d-CITE[Azozon | d-CITE[flaw]]| | v-tell", "Azozon")],
  [ab("zazozon d[ azozon th(hugowul d[abezum #|) vezuyol."), ab("z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet | d-CITE[flaw]]]#| | v-tell", "Azozon")],
  [ab("zazozon th( hugowul th( hadurom |) vezuyol."), ab("z-Azozon | th-ASIDE[h-quiet | th-ASIDE[h-haste]]| | v-tell", "Azozon")],
  // It closes an island in them too, and a close mark goes right after an inner bracket.
  [ab("zazozon d[ zalazun {vowurol |] vezuyol."), ab("z-Azozon | d-CITE[z-Alazun | v-walk]| | v-tell", "Azozon", "Alazun")],
  [ab("zazozon vowurol th(zalazun vayebel { hogugem dodozel |)."), ab("z-Azozon | v-walk | th-ASIDE[z-Alazun | v-see | SCOPE[h-possibility | d-dog]]|", "Azozon", "Alazun")],
  [ab("zazozon d[azozon th(hugowul)|] vezuyol."), ab("z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet]]| | v-tell", "Azozon")],
  [ab("zazozon d[zalazun varuyol d<README>#] vezuyol."), ab('z-Azozon | d-CITE[z-Alazun | v-write | d-OPAQUE["README"]]# | v-tell', "Azozon", "Alazun")],
  // glosses -ln and ^@ as the name plus .instance (proper-names.md#name-instance--ln)
  [ab("zalazun dazozoln vayebel"), ab("z-Alazun | d-Azozon.instance | v-see", "Alazun", "Azozon")],
  [ab("zalazun d^@<iPhone> vayebel"), ab('z-Alazun | d-NAME.OPAQUE.instance["iPhone"] | v-see', "Alazun")],
  // ordinary -l on a sake host root uses literal sense, not sake overlay
  [ab("zazozon gawel blalazun"), ab("z-Azozon | [g-knot | bl-Alazun]", "Azozon", "Alazun")],
  // values bake stance and ending grain
  [ab("zezuyol wuwathuraer goyom"), "z-speech | [w-competence-unmet-passing-HELD-FLEETING | g-stimulus]"],
  // span interiors: cite and aside gloss English; an opaque interior passes through
  [ab("glegol x[odoze] zalen gamezem"), '[gl-MENTION | x-CITE["odoze"]] | z-TOPIC | g-small'],
  // viewpoint laterals keep compass on DIR
  [ab("yol vowurol hewuhothazozon"), ab("y-command | v-walk | h-west-th-Azozon", "Azozon")],
  // a holder takes resume -r and associative -x like any noun
  [ab("zazozon vudurul. zalazun theyomazozor vehohel."), ab("z-Azozon | v-departure . z-Alazun | th-CLUES-←Azozon | v-sit", "Azozon", "Alazun")],
  [ab("zalazun theyomazozonx vudurul"), ab("z-Alazun | th-CLUES-Azozon-x | v-departure", "Alazun", "Azozon")],
  // a hook + /b/ after a landmark describes that landmark; after a recipient it is same-role
  [ab("zazozon balazun al bahelan vezuyol"), ab("z-Azozon | b-Alazun | including | b-Ahelan | v-tell", "Azozon", "Alazun", "Ahelan")],
  // stacked extra-noun -r points back (hooks.md § Point back)
  [ab("zazozon vehohel aer"), ab("z-Azozon | v-sit | on.it", "Azozon")],
  // reads a stacked hook on -r between two words of one role as a range member, and as a point-back anywhere else
  [ab("zazozon oer zahelan vezuvel."), ab("z-Azozon | some.through | z-Ahelan | v-sleep", "Azozon", "Ahelan")],
  [ab("zazozon oer vezuvel."), ab("z-Azozon | toward.there | v-sleep", "Azozon")],
  [ab("zazozon uar zahelan vezuvel."), ab("z-Azozon | some.outside | z-Ahelan | v-sleep", "Azozon", "Ahelan")],
  [ab("zazozon vezuvel uar."), ab("z-Azozon | v-sleep | out-of.there", "Azozon")],
  [ab("zazozon gadamul uor."), ab("z-Azozon | g-tired | against.it", "Azozon")],
  // em + /b/ goes inside the bracket of the noun on its left
  [ab("zodozel gelazem om bluwen"), "[z-dog | g-big | [used-by | bl-speaker]]"],
  // A chain nests, each hook on the nearest noun before it (social-ties.md#genitive); a word's own landmark is no link of it.
  [ab("zodozel om blazozon om blalazun vowurol"), ab("[z-dog | [used-by | [bl-Azozon | [used-by | bl-Alazun]]]] | v-walk", "Azozon", "Alazun")],
  [ab("zodozel om blazozon gelazem om blalazun vowurol"), ab("[z-dog | [used-by | [bl-Azozon | g-big | [used-by | bl-Alazun]]]] | v-walk", "Azozon", "Alazun")],
  [ab("zodozel gewem blogozel om blazozon vowurol"), ab("[z-dog | [g-like | bl-cat] | [used-by | bl-Azozon]] | v-walk", "Azozon")],
  // A noun's tag before its hook pair, the noun last in its list (tag-pronouns.md#naming-with-a-tag).
  [ab("zodozel zogozel zwol om blahelan zal vowurol"), ab("[z-dog | [z-cat | z-tag.O | [used-by | bl-Ahelan]] | z-and] | v-walk", "Ahelan")],
  [ab("zodozel zogozel gelazem zwol al blohahal zal vowurol"), "[z-dog | [z-cat | g-big | z-tag.O | [in | bl-house]] | z-and] | v-walk"],
  // An extra-noun hook after a `/ɡ/` word's own landmark describes that landmark (extra-noun-hooks.md), in a verbless clause too.
  [ab("zodozel gorel blogozel al blohahal"), "z-dog | [g-IDENTITY | [bl-cat | [in | bl-house]]]"],
  [ab("zodozel gorel blogozel al blohahal vowurol"), "[z-dog | [g-IDENTITY | [bl-cat | [in | bl-house]]]] | v-walk"],
  // A tag in a hosted list names the item before it, past its adjectives; one in `bl-` is an item (locative-relations.md).
  [ab("zohel gedam blwol blwel bal"), "z-door | [g-between | [bl-tag.O | bl-tag.E | b-and]]"],
  [ab("zohel gedam blurahal gelazem bwol blurahal bwel bal"), "z-door | [g-between | [[bl-room | g-big | b-tag.O] | [bl-room | b-tag.E] | b-and]]"],
  // After a lone landmark and its adjectives a tag names that landmark, and after a hosted list's join the group (tag-pronouns.md#naming-with-a-tag).
  [ab("zohel gorel blohahal bwol vowurol."), "[z-door | [g-IDENTITY | [bl-house | b-tag.O]]] | v-walk"],
  [ab("zazozon vowurol hewem blodozel gelazem bwol."), ab("z-Azozon | v-walk | [h-like | [bl-dog | g-big | b-tag.O]]", "Azozon")],
  [ab("zazozon vowurol thahum bl_3 bwol.", "zazozon vowurol thahum", "bwol"), ab("z-Azozon | v-walk | [th-because | [bl-_3 | b-tag.O]]", "Azozon")],
  [ab("gedam blodozel blogozel bal bwol zazozon vowurol."), ab("[g-between | [[bl-dog | bl-cat | b-and] | b-tag.O]] | z-Azozon | v-walk", "Azozon")],
  [ab("zohel gedam blodozel blogozel bal gelazem bwol vowurol."), "[z-door | [g-between | [[bl-dog | bl-cat | b-and | g-big] | b-tag.O]]] | v-walk"],
  // The tag ends the landmark's phrase, so an adjective after it describes the noun outside.
  [ab("zohel gorel blohahal bwol gelazem vowurol."), "[z-door | [g-IDENTITY | [bl-house | b-tag.O]] | g-big] | v-walk"],
  // It names the outermost phrase that ends there: a landmark's adjective may have a landmark, and a `/b/` phrase or a hook's landmark takes its own tag.
  [ab("zazozon vowurol hewem blodozel gorel blogozel bwol."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-IDENTITY | bl-cat] | b-tag.O]]", "Azozon")],
  [ab("bohahal gorel blodozel bwol zazozon vowurol."), ab("[b-house | [g-IDENTITY | bl-dog] | b-tag.O] | z-Azozon | v-walk", "Azozon")],
  [ab("al blohahal gorel blodozel bwal zazozon vowurol."), ab("[in | [bl-house | [g-IDENTITY | bl-dog] | b-tag.A]] | z-Azozon | v-walk", "Azozon")],
  // A hook right after the tag stays with what the tag names, as after a hook's landmark (extra-noun-hooks.md).
  [ab("zazozon vowurol al blodozel bwal el blohahal."), ab("z-Azozon | v-walk | [in | [bl-dog | b-tag.A | [at | bl-house]]]", "Azozon")],
  [ab("zazozon vezuyol bodozel bwol al blohahal."), ab("z-Azozon | v-tell | [b-dog | b-tag.O | [in | bl-house]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel al blohahal."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [in | bl-house]]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel bwol al blohahal bwal."), ab("z-Azozon | v-walk | [h-like | [bl-dog | b-tag.O | [in | [bl-house | b-tag.A]]]]", "Azozon")],
  [ab("zodozel gorel blohahal bwol al blezahol bwel vowurol."), "[z-dog | [g-IDENTITY | [bl-house | b-tag.O | [in | [bl-station | b-tag.E]]]]] | v-walk"],
  [ab("zazozon vowurol al blodozel blogozel bal bwal el blohahal."), ab("z-Azozon | v-walk | [in | [[bl-dog | bl-cat | b-and] | b-tag.A | [at | bl-house]]]", "Azozon")],
  [ab("zazozon vowurol hedam blodozel blogozel bal bwol el blohahal."), ab("z-Azozon | v-walk | [h-between | [[bl-dog | bl-cat | b-and] | b-tag.O | [at | bl-house]]]", "Azozon")],
  // A `/ɡ/` join closes the adjectives on an `/h/` or `/th/` word's landmark into one list, as after a hook (longer-chains.md#complex-chaining).
  [ab("zazozon vowurol al blodozel gelazem gamahum gal."), ab("z-Azozon | v-walk | [in | [bl-dog | [g-big | g-challenge | g-and]]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gamahum gal."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and]]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gal."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-and]]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gamahum gul."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-not]]]", "Azozon")],
  [ab("zazozon vowurol thahum blodozel gelazem gamahum gal."), ab("z-Azozon | v-walk | [th-because | [bl-dog | [g-big | g-challenge | g-and]]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gal gol."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [[g-big | g-and] | g-rank/more]]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gal gamahum."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-and] | g-challenge]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gewem blogozel gelazem gal."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [[g-like | [bl-cat | g-big]] | g-and]]]", "Azozon")],
  // A tag or a genitive after the join is the landmark's, and a list of adverbs, a bar's fence or a verb list goes on.
  [ab("zazozon vowurol hewem blodozel gelazem gamahum gal bwol."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and] | b-tag.O]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gamahum gal om blazozon."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and] | [used-by | bl-Azozon]]]", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gamahum gal hedam blogozel blohahal bal hal."), ab("z-Azozon | v-walk | [h-like | [bl-dog | [g-big | g-challenge | g-and]]] | [h-between | [bl-cat | bl-house | b-and]] | h-only-when", "Azozon")],
  [ab("zodozel zogozel zol hewem blazozon gelazem gamahum gal vowurol."), ab("[z-dog | z-cat | z-rank/more | [h-like | [bl-Azozon | [g-big | g-challenge | g-and]]]] | v-walk", "Azozon")],
  [ab("zazozon vowurol hewem blodozel gelazem gal vayebel val."), ab("z-Azozon | [v-walk | [[h-like | [bl-dog | [g-big | g-and]]] | v-see] | v-and]", "Azozon")],
  // After a `/ɡ/` relation word the join closes that word's own row; with no adjective, or after a join word, it stands alone.
  [ab("zohel gewem blodozel gelazem gamahum gal vowurol."), "[z-door | [[g-like | [bl-dog | g-big | g-challenge]] | g-and]] | v-walk"],
  [ab("zazozon vowurol hewem blodozel gal."), ab("z-Azozon | v-walk | [h-like | bl-dog] | g-none", "Azozon")],
  [ab("zazozon vowurol hewem blual gelazem gal."), ab("z-Azozon | v-walk | [h-like | [bl-everything | g-big]] | g-none", "Azozon")],
  [ab("zazozon gelazem gamahum gal hewem blodozel vowurol."), ab("[z-Azozon | [g-big | g-challenge | g-and]] | [h-like | bl-dog] | v-walk", "Azozon")],
  // Inside a list, a bar and before a `gl-` adjective's noun, the tag stays with its landmark.
  [ab("zodozel gorel blazozon bwol zogozel zam vowurol."), ab("[[z-dog | [g-IDENTITY | [bl-Azozon | b-tag.O]]] | z-cat | z-and.open] | v-walk", "Azozon")],
  [ab("glorel blazozon bwol zodozel vowurol."), ab("[[gl-IDENTITY | [bl-Azozon | b-tag.O]] | z-dog] | v-walk", "Azozon")],
  // Right after a hosted list's join it is each item's (list-structure.md#a-word-for-the-whole-list).
  [ab("zodozel gewem blodozel blogozel bal om blazozon vowurol"), ab("[z-dog | [g-like | [bl-dog | bl-cat | b-and | [used-by | bl-Azozon]]]] | v-walk", "Azozon")],
  // A hook past a list's join word stands in the list's bracket, whatever word is between (social-ties.md#genitive).
  [ab("zodozel zogozel zol hagamum om blahelan vowurol."), ab("[z-dog | z-cat | z-rank/more | h-anguish | [used-by | bl-Ahelan]] | v-walk", "Ahelan")],
  [ab("zazozon zalazun zoel gelazem hradol om blahelan."), ab("[z-Azozon | z-Alazun | z-equal-rank | g-big | h-two | [used-by | bl-Ahelan]]", "Azozon", "Alazun", "Ahelan")],
  [ab("zazozon vowurol vayebel val dodozel dogozel dal om blahelan."), ab("z-Azozon | [v-walk | v-see | v-and | [d-dog | d-cat | d-and | [used-by | bl-Ahelan]]]", "Azozon", "Ahelan")],
  // The landmark of a hooked join is a noun of its own, and a pair that describes the clause stands outside the list.
  [ab("zexual blohahal om blazozon vowurol."), ab("[z-at-x-everything | [bl-house | [used-by | bl-Azozon]]] | v-walk", "Azozon")],
  [ab("zazozon vowurol vayebel val dodozel gewem blogozel el blohahal."), ab("z-Azozon | [v-walk | v-see | v-and | [d-dog | [g-like | [bl-cat | [at | bl-house]]]]]", "Azozon")],
  [ab("zodozel zogozel zal el blohahal vowurol."), "[z-dog | z-cat | z-and] | [at | bl-house] | v-walk"],
  // A pair after a name or a tagged group stands beside it.
  [ab("zuan om blazozon vowurol."), ab("[NAME[z-everything] | [used-by | bl-Azozon]] | v-walk", "Azozon")],
  [ab("zodozel zogozel zal zwal om blahelan vowurol."), ab("[[z-dog | z-cat | z-and] | z-tag.A | [used-by | bl-Ahelan]] | v-walk", "Ahelan")],
  // So is a count, an adjective or a relation word there, whatever word hosts the list; a `/ɡ/` join makes the adjectives a list of their own.
  [ab("zalazun hedam bledavol blezahol bal gelazem vehohel."), ab("z-Alazun | [h-between | [bl-train | bl-station | b-and | g-big]] | v-sit", "Alazun")],
  [ab("zalazun hedam bledavol blezahol bal gragel gelazem gamahum vehohel."), ab("z-Alazun | [h-between | [bl-train | bl-station | b-and | g-three | g-big | g-challenge]] | v-sit", "Alazun")],
  [ab("zalazun hedam bledavol blezahol bal gewem blodozel vehohel."), ab("z-Alazun | [h-between | [bl-train | bl-station | b-and | [g-like | bl-dog]]] | v-sit", "Alazun")],
  [ab("zagayul gewem blodozel blogozel bal guzemel."), "z-guard | [g-like | [bl-dog | bl-cat | b-and | g-sleepy]]"],
  [ab("zazozon vowurol hewem blodozel blogozel bol garolem."), ab("z-Azozon | v-walk | [h-like | [bl-dog | bl-cat | b-rank/more | g-heavy]]", "Azozon")],
  [ab("zagayul gewem blodozel blogozel bal gelazem gamahum gal."), "z-guard | [[g-like | [bl-dog | bl-cat | b-and]] | g-big | g-challenge | g-and]"],
  [ab("zodozel gelazem al blahaham om bluwen"), "[z-dog | g-big] | [in | [bl-locality | [used-by | bl-speaker]]]"],
  // label reach glosses its seam vowel
  [ab("zazozon venumuthel blalazun"), ab("z-Azozon | [v-misstate-th-pair | bl-Alazun]", "Azozon", "Alazun")],
  // role pointers gloss their role and event, not the referent
  [ab("zazozon vayebel dwuzor"), ab("z-Azozon | v-see | d-←episode-agent.self", "Azozon")],
  [ab("zazozon zalazun zal vowurol. zwuzerx vehohel."),ab("[z-Azozon | z-Alazun | z-and] | v-walk . z-←episode-agent.same-x | v-sit", "Azozon", "Alazun")],
  [ab("zazozon vowurol. dwuher vayebel"), ab("z-Azozon | v-walk . d-←episode-manner.same | v-see", "Azozon")],
  [ab("zazozon vowurol. dwuver vayebel"), ab("z-Azozon | v-walk . d-←episode-event.same | v-see", "Azozon")],
  // numeric prefix glosses the number, the seam, then the stem
  [ab("zahelan gruwuxahuyayel"), ab("z-Ahelan | g-quasi-x-friend", "Ahelan")],
  [ab("zrawaxolamal"), "z-infinity-x-love"],
  [ab("zazozon dragemxezuyol vayebel"), ab("z-Azozon | d-three.about-x-speech | v-see", "Azozon")],
  // numeric prefix with a digit or an exponent glosses its kind, the same on every role letter
  [ab("zruwudoxewum"), "z-quasi-two-x-reciprocity"],
  [ab("zrumowuxevum"), "z-micro-residue-x-memory"],
  [ab("zrobawaxoguvol"), "z-umpteenth-x-climb"],
  [ab("zrawagexolamal"), "z-magnitude-three-x-love"],
  [ab("throgexezuyol"), "th-3rd-x-speech"],
  [ab("hrugexuzubam"), "h-minus-three-x-effort"],
  // glosses stance moods, /w/ on th, and th hinges with stand-ins
  [ab("theyom blarl zazozon vehohel."), ab("[th-CLUES | bl-that-clause] | z-Azozon | v-sit", "Azozon")],
  [ab("thubol blral blarl zazozon vehohel."), ab("[th-PATTERN.strong | [bl-later | bl-that-clause]] | z-Azozon | v-sit", "Azozon")],
  // brackets a /th/ join with the stance words right before it (verb-and-stance-joins.md#stance-join-reach)
  [ab("zazozon vowurol thahum thul blarl zalazun veruvol."), ab("z-Azozon | v-walk | [th-because | th-not] | bl-that-clause | z-Alazun | v-run", "Azozon", "Alazun")],
  // leaves a standalone /th/ join bare, and a stance word with words between it and the join outside
  [ab("zazozon vowurol thomam hahunom thul."), ab("z-Azozon | v-walk | th-MAY | h-intensity | th-not", "Azozon")],
  // brackets the unpicked marker with the stance word it marks
  [ab("zahelan wohevem thomam vagamul."), ab("z-Ahelan | [w-UNPICKED | th-MAY] | v-cry", "Ahelan")],
  // keeps the unpicked marker in its join's list and beside its stand-in
  [ab("zazozon zalazun wohevem zoem gamahum."), ab("[z-Azozon | z-Alazun | w-UNPICKED | z-equal-rank.open | g-challenge]", "Azozon", "Alazun")],
  [ab("zazozon wohevem zexam blohahal vowurol."), ab("[z-Azozon | w-UNPICKED | z-at-x-and.open | bl-house] | v-walk", "Azozon")],
  [ab("zazozon vezuyol darm gohevem zalazun vehohel."), ab("z-Azozon | v-tell | [d-that-clause.open | g-UNPICKED] | z-Alazun | v-sit", "Azozon", "Alazun")],
  [ab("zazozon vezuyol glohevem darm zalazun vehohel."), ab("z-Azozon | v-tell | [gl-UNPICKED | d-that-clause.open] | z-Alazun | v-sit", "Azozon", "Alazun")],
  // nests an earlier stance fence inside a later one
  [ab("zazozon vowurol thomam thal thugem thul."), ab("z-Azozon | v-walk | [[th-MAY | th-and] | th-LIVE | th-not]", "Azozon")],
  // glosses yul yul
  [ab("yul yul vozuyul."), "y-prohibition | y-prohibition | v-sneak"],
  // glosses each stacked act word on its own
  [ab("yol yem vowurol zawan."), "y-command | y-soft-question | v-walk | z-listener"],
  // copies attached and free-standing marks
  [ab("zazozon vayebel ?dodozel."), ab("z-Azozon | v-see | ?d-dog", "Azozon")],
  [ab("! zazozon vowurol."), ab("! | z-Azozon | v-walk", "Azozon")],
  [ab("zazozon ; vowurol."), ab("z-Azozon | ; | v-walk", "Azozon")],
  // standalone reads none / everything; items keep list readings
  [ab("zazozon vowurol el blual."), ab("z-Azozon | v-walk | [at | bl-everything]", "Azozon")],
  // zuan + shared kind reads the kind itself
  [ab("zuan gogozel guzemel."), "[z-the-kind | g-cat] | g-sleepy"],
  // reads a hook right after the act word, and a second opening hook, as discourse hooks
  [ab("zahelan veruvol. er al zalazun vowurol."), ab("z-Ahelan | v-run . anyway | additionally | z-Alazun | v-walk", "Ahelan", "Alazun")],
  // glosses the topic pronoun and its topic word
  [ab("xazozonx zalenx vehohel."), ab("x-Azozon-x | z-TOPIC-x | v-sit", "Azozon")],
  [ab("xazozor zalen vehohel."), ab("x-←Azozon | z-TOPIC | v-sit", "Azozon")],
  // glosses the generic pronoun, and either one as a holder
  [ab("xazozon theyomalen zalazun vudurul."), ab("x-Azozon | th-CLUES-TOPIC | z-Alazun | v-departure", "Azozon", "Alazun")],
  // glosses a topic word with its own hooks, and the clearing linkers
  [ab("xodozel om blazozon zalazun vayebel."), ab("x-dog | [used-by | bl-Azozon] | z-Alazun | v-see", "Azozon", "Alazun")],
  [ab("zahelan veruvol. xevewom zazozon vowurol."), ab("z-Ahelan | v-run . x-next | z-Azozon | v-walk", "Ahelan", "Azozon")],
  // puts the words between the subject and the first verb in the first item, and leaves a joinless verb chain flat
  [ab("zazozon dabedal vugudol hevam blavulul vehohel val."), ab("z-Azozon | [[d-popcorn | v-cooking] | [[h-around | bl-fire] | v-sit] | v-and]", "Azozon")],
  [ab("zazozon vowurol hadurom veruvol."), ab("z-Azozon | v-walk | h-haste | v-run", "Azozon")],
  // shares words before the subject, and /d/ /b/ /h/ after the join
  [ab("h_15,30 zazozon vowurol veruvol val."), ab("h-_15,30 | z-Azozon | [v-walk | v-run | v-and]", "Azozon")],
  [ab("zazozon vugudol veruvol val hadurom."), ab("z-Azozon | [v-cooking | v-run | v-and | h-haste]", "Azozon")],
  [ab("zazozon vugudol vozedal val bahelan hahunom."), ab("z-Azozon | [v-cooking | v-eat | v-and | b-Ahelan | h-intensity]", "Azozon", "Ahelan")],
  [ab("dabedal vugudol vozedal val zazozon."), ab("d-popcorn | [v-cooking | v-eat | v-and] | z-Azozon", "Azozon")],
  // keeps a /th/ word or intention adverb out of every item: before the list, between two items, or inside one
  [ab("zazozon vowurol hodaxol veruvol val."), ab("z-Azozon | [v-walk | h-ABIL-unable-temporary | v-run | v-and]", "Azozon")],
  // Inside an item it splits the item's words, so no bracket holds them: the line stays flat.
  [ab("zazozon dabedal thevemem vugudol vozedal val."), ab("z-Azozon | d-popcorn | th-doubt | v-cooking | v-eat | v-and", "Azozon")],
  // reads ul X oel Y as one unit, wherever it sits
  [ab(`zazozon vowurol ul bl_9 oel bl_17 veruvol ${onEnding("va", ENDING.concrete)}.`, "zazozon vowurol ul", "oel", "veruvol"), ab("z-Azozon | [v-walk | [[from | bl-_9 | toward | bl-_17] | v-run] | v-and]", "Azozon")],
  // keeps time hinges and restrictors on /h/
  [ab("habam blarl zazozon vehohel."), ab("[h-before | bl-that-clause] | z-Azozon | v-sit", "Azozon")],
  // does not read an in-clause hook as discourse because an earlier sentence opened with the same spelling
  [ab("zahelan veruvol. al zazozon vowurol. zazozon al zalazun zal vowurol."), ab("z-Ahelan | v-run . additionally | z-Azozon | v-walk . z-Azozon | including | [z-Alazun | z-and] | v-walk", "Ahelan", "Azozon", "Alazun")],
];

describe("morphGlossLine", () => {
  it("glosses each line as taught", () => {
    assert.deepEqual(
      LINES.map(([ageben]) => [ageben, morphGlossLine(ageben, tables)]),
      LINES.map(([ageben, morph]) => [ageben, normalizeMorphLine(morph)]),
    );
  });

  it("an opaque span has no close marks: `#` and `|` are its spelling (span-nesting.md#close-forms-complete-editorial-close-all)", () => {
    for (const spelled of ["README#", ab("abezum|"), ab("abezum #|")]) {
      assert.equal(morphGlossLine(ab(`zazozon d<${spelled}> vayebel.`), tables), ab(`z-Azozon | d-OPAQUE["${spelled}"] | v-see`, "Azozon"));
    }
  });

  it("a stand-in's gloss differs from the noun that shares its meaning (stand-in-roles.md#speech-act-verbs)", () => {
    const gloss = (word: string) => morphGlossLine(word, tables);
    assert.notEqual(gloss(ab("daern")), gloss(ab("danumom")));
    assert.notEqual(gloss(ab("duern")), gloss(ab("doduhom")));
    assert.notEqual(gloss(ab("duorn")), gloss(ab("dobebum")));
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
    assert.deepEqual(compareMorphGloss(ab("zazozon godozel."), ab("z-Azozon | g-dog", "Azozon"), tables), {
      ok: true,
      expected: ab("z-Azozon | g-dog", "Azozon"),
      actual: ab("z-Azozon | g-dog", "Azozon"),
    });
  });

  it("fails a sense mismatch with expected/actual", () => {
    assert.deepEqual(compareMorphGloss(ab("zuwen"), "z-microphone", tables), { ok: false, expected: "z-microphone", actual: "z-speaker" });
  });

  it("fails unparseable Ageben as parse, not gloss mismatch", () => {
    const { parseError, ...rest } = compareMorphGloss("z!!!", "z-nope", tables);
    assert.deepEqual({ ...rest, parseError: typeof parseError }, { ok: false, expected: "z-nope", actual: "", parseError: "string" });
  });

  it("morphRedundantWithLoose allows single-word citation skips", () => {
    assert.equal(morphRedundantWithLoose(ab("azozol"), "swan", tables), true);
    assert.equal(morphRedundantWithLoose(ab("azozon."), ab('"Azozon."', "Azozon"), tables), true);
    assert.equal(morphRedundantWithLoose(ab("zazozon vehohel."), ab("Azozon sits.", "Azozon"), tables), false);
    assert.equal(morphRedundantWithLoose("z!!!", "nope", tables), false);
  });
});

describe("extractTeachBlocks", () => {
  it("finds morph after a name line and loose quotes", () => {
    const md = ab(`> \`azozon.\`
>
> Azozon
>
> "Azozon." (hello — the speaker is Azozon)
`, "Azozon");
    assert.deepEqual(extractTeachBlocks(md), [{ ageben: ab("azozon."), morph: ab("Azozon", "Azozon"), loose: ab("Azozon.", "Azozon"), agebenIndex: 0 }]);
  });

  it("allows omitted morph when only loose follows", () => {
    const md = ab(`> \`azozol\`
>
> "swan"
`);
    assert.deepEqual(extractTeachBlocks(md), [{ ageben: ab("azozol"), morph: null, loose: "swan", agebenIndex: 0 }]);
  });

  it("splits blockquotes separated by a blank line", () => {
    const md = ab(`> \`yel vowurol.\`
>
> y-command | v-walk
>
> "Walk."

> \`! zazozon vowurol.\`
>
> ! | z-Azozon | v-walk
>
> "Azozon walks!"
`, "Azozon");
    assert.deepEqual(extractTeachBlocks(md), [
      { ageben: ab("yel vowurol."), morph: "y-command | v-walk", loose: "Walk.", agebenIndex: 0 },
      { ageben: ab("! zazozon vowurol."), morph: ab("! | z-Azozon | v-walk", "Azozon"), loose: ab("Azozon walks!", "Azozon"), agebenIndex: 6 },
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
    assert.equal(morphGlossLine(ab("gewuhothazozon zazozon vowurol."), tables), ab("g-west-th-Azozon | z-Azozon | v-walk", "Azozon"));
    assert.throws(() => morphGlossLine(ab("gewuhothazozon zazozon vowurol."), broken), TypeError);
    // A cite span's payload is glossed on its own; a TypeError there is not a payload to quote as written.
    assert.equal(morphGlossLine(ab("d[gewuhothazozon zazozon vowurol.]", "gewuhothazozon zazozon vowurol"), tables), ab("d-CITE[g-west-th-Azozon | z-Azozon | v-walk]", "Azozon"));
    assert.throws(() => morphGlossLine(ab("d[gewuhothazozon zazozon vowurol.]", "gewuhothazozon zazozon vowurol"), broken), TypeError);
  });

  it("still glosses a rejected sentence word by word, and throws the rejection under strict", () => {
    assert.equal(morphGlossLine(ab("zazozon vowurol vowurol vowurol."), tables), ab("z-Azozon | v-walk | v-walk | v-walk", "Azozon"));
    assert.throws(() => morphGlossLine(ab("zazozon vowurol vowurol vowurol."), tables, { strict: true }), (error) => isParseRejection(error));
  });
});
