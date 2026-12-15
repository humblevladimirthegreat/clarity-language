import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { compareMorphGloss, extractExampleBlocks, extractTeachBlocks, morphRedundantWithLoose, normalizeMorphLine } from "./morph-gloss-blocks.js";
import { morphGlossLine } from "./morph-gloss.js";
import { loadDefaultTables } from "./default-tables.js";
import { isParseRejection } from "./try-parse.js";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = loadDefaultTables();

function expectLine(ageben: string, morph: string): void {
  assert.equal(morphGlossLine(ageben, tables), normalizeMorphLine(morph), ageben);
}

describe("morphGlossLine — join blanks", () => {
  it("glosses a hosted blank and -x after a join -r as a group", () => {
    expectLine("yel hewem blar zazozon vowurol.", "y-question | [h-like | bl-wh] | z-Azozon | v-walk");
    expectLine("zarx vowurol.", "z-something-x | v-walk");
  });
});

describe("morphGlossLine — same-role words (same-role-words.md)", () => {
  it("glosses a listed citation in a clause like a hook, open on -m and closed on -l", () => {
    expectLine("zazozon abam zahelan vowurol.", "z-Azozon | before.open | z-Ahelan | v-walk");
    expectLine("zazozon vowurol erol vazuvol.", "z-Azozon | v-walk | while.closed | v-swim");
    expectLine("zazozon ewel zahelan vowurol.", "z-Azozon | like.closed | z-Ahelan | v-walk");
    expectLine("yel abam zar zazozon vowurol.", "y-question | before.open | z-wh | z-Azozon | v-walk");
  });

  it("keeps a lone listed citation the root's own word", () => {
    expectLine("abal.", "backpack");
    expectLine("yal abam.", "y-statement | preparation");
  });
});

describe("morphGlossLine — hooked joins (hooked-joins.md#hooked-joins)", () => {
  it("glosses the hook, -x-, the join, and brackets the landmark with it", () => {
    expectLine("zexual blohahal vezuvel.", "[z-at-x-everything | bl-house] | v-sleep");
    expectLine("zemxuam bluwen vezuvel.", "[z-near-x-everything.open | bl-speaker] | v-sleep");
    expectLine("yel doxar bluwen vuzuvem.", "y-question | [d-for-x-wh | bl-speaker] | v-exist");
    expectLine("zexual blual vezuvel.", "[z-at-x-everything | bl-everything] | v-sleep");
    expectLine("zexual blohahal gogozel vezuvel.", "[z-at-x-everything | bl-house | g-cat] | v-sleep");
  });
  it("glosses a point-back hook, and on /h/ a time", () => {
    expectLine("zazozon vehohel el blohahal. zerxual vezuvel.", "z-Azozon | v-sit | [at | bl-house] . z-there-x-everything | v-sleep");
    expectLine("zazozon vowurol halam blozulul. zawan vebal hurxal.", "z-Azozon | v-walk | [h-after | bl-storm] . z-listener | v-hear | h-since.then-x-never");
    expectLine("zawan vebal huxam blozulul.", "z-listener | v-hear | [h-from-x-never.open | bl-storm]");
  });
});

describe("morphGlossLine — clause joins go between clauses", () => {
  it("groups a switched join over the list before it", () => {
    expectLine(
      "zazozon vowurol xel zalazun veruvol xal zahelan vezuvel.",
      "[[z-Azozon | v-walk | x-or-exactly-one | z-Alazun | v-run] | x-and | z-Ahelan | v-sleep]",
    );
  });
  it("reads a sentence-initial join as linking the whole next sentence", () => {
    expectLine(
      "zazozon vowurol. xan zalazun veruvol xel zahelan vezuvel.",
      "z-Azozon | v-walk . x-and-then | [z-Alazun | v-run | x-or-exactly-one | z-Ahelan | v-sleep]",
    );
  });
  it("takes a standalone join as a stand-in clause item", () => {
    expectLine("zazozon vowurol xel xal.", "[z-Azozon | v-walk | x-or-exactly-one | x-none]");
    expectLine("xal.", "x-none");
    expectLine("xual.", "x-everything");
    expectLine("xual ul zazozon vowurol.", "x-everything | except | z-Azozon | v-walk");
  });
  it("glosses a resume of a resume as the original referent", () => {
    expectLine(
      "zazozon thagol vowurol xen zazozor vozuyel xen zazozor vezuvel.",
      "[z-Azozon | th-plan-atlas | v-walk | x-or-else | z-←Azozon | v-sing | x-or-else | z-←Azozon | v-sleep]",
    );
  });
  it("glosses the sequence fallback after an attempt", () => {
    expectLine(
      "zazozon howar vowurol xen zazozor vozuyel.",
      "[z-Azozon | h-ATTEMPT-trial | v-walk | x-or-else | z-←Azozon | v-sing]",
    );
  });
});

describe("morphGlossLine — SHARED only where it can describe the join", () => {
  it("leaves an /h/ after a set noun join on the verb", () => {
    expectLine("zazozon zalazun zal hahunom vowurol.", "[z-Azozon | z-Alazun | z-and] | h-intensity | v-walk");
  });
  it("keeps every /ɡ/ right after a lone dar on it, but only one after a join with items", () => {
    expectLine("zalazun dar godozer gubulel vayebel.", "z-Alazun | [d-something | g-←dog | g-black] | v-see");
    expectLine("zazozon bar godozer gubulel vozuyel.", "z-Azozon | [b-something | g-←dog | g-black] | v-sing");
    expectLine("zalazun dodozel dar godozer gubulel vayebel.", "z-Alazun | [d-dog | d-something | g-←dog] | g-black | v-see");
    expectLine("zodozel zogozel zal gamahum gerulol vowurol.", "[z-dog | z-cat | z-and | g-challenge] | g-red | v-walk");
    // Verbless, the last one stays the predicate.
    expectLine("zar godozer gerulol gelazem.", "[z-something | g-←dog | g-red] | g-big");
  });
  it("keeps an /h/ after a rank noun join as the scale", () => {
    expectLine("zazozon zalazun zol hahunom vowurol.", "[z-Azozon | z-Alazun | z-rank/more | h-intensity] | v-walk");
  });
  it("reads a /ɡ/ after a /ɡ/ join as the next item, so adjective lists nest", () => {
    expectLine(
      "zodozel gerulol gamezem gul gelazem gal vowurol.",
      "[z-dog | [[g-red | g-small | g-not] | g-big | g-and]] | v-walk",
    );
  });
  it("reads a likeness /w/ pair as grading the adjective against its /b/ model", () => {
    expectLine("zodozel wewem blohahal gelazem vowurol.", "[z-dog | [[w-like | bl-house] | g-big]] | v-walk");
    expectLine("zodozel wuhuram wewem blohahal gelazem vowurol.", "[z-dog | [w-completely | [w-like | bl-house] | g-big]] | v-walk");
  });
  it("leaves an /h/ after a /ɡ/ join on the verb", () => {
    expectLine("zodozel gerulol gamezem gal hahunom vowurol.", "[z-dog | [g-red | g-small | g-and]] | h-intensity | v-walk");
  });
  it("reads the range series between number ends, with or without digits", () => {
    expectLine("zodozel gragel oel grazal vowurol.", "[z-dog | g-three] | through | g-five | v-walk");
    expectLine("zrawal uel zrazal.", "z-plus-infinity | through-excluding | z-five");
    expectLine("zragel oer zrazal.", "z-three | some.through | z-five");
    expectLine("zral oel zrazal.", "z-more-than-one | through | z-five");
    expectLine("zragel oem zrazal.", "z-three | through.approx | z-five");
    expectLine("zragel uem zrazal.", "z-three | through-excluding.approx | z-five");
  });
  it("names infinity and last place only with no mantissa (special-values.md#gazillion)", () => {
    expectLine("zogozelx grawal vuzuvem.", "[z-cat-x | g-plus-infinity] | v-exist");
    expectLine("zogozelx growal vuzuvem.", "[z-cat-x | g-last-place] | v-exist");
    expectLine("g+3e", "g-three-gazillion.short");
    expectLine("g#3e", "g-three-umpteenth.short");
    expectLine("g+3e-", "g-three-gazillionth.short");
    expectLine("g#3e-", "g-three-umpteenth-first.short");
    expectLine("g-3e", "g-minus-three-gazillion.short");
    expectLine("zogozelx grazawal vuzuvem.", "[z-cat-x | g-five-gazillion] | v-exist");
  });

  it("tells a counted hyperbole from a bare order of magnitude (special-values.md#hyperbole)", () => {
    expectLine("zazozon dadowemx gragewal vebal.", "z-Azozon | [d-voice-x | g-three-gazillion] | v-hear");
    expectLine("zazozon dadowemx grawugel vebal.", "z-Azozon | [d-voice-x | g-+-e-3] | v-hear");
    expectLine("g+1.1e", "g-1.1-gazillion");
    expectLine("g+1e", "g-+-1e.short");
  });
  it("keeps al / ul as including / except between numbers", () => {
    expectLine("zral al zrazal.", "z-more-than-one | including | z-five");
    expectLine("zragel al zrazal.", "z-three | including | z-five");
    expectLine("zragel al zrodol.", "z-three | including | z-2nd");
    expectLine("zragel ul zrazal.", "z-three | except | z-five");
  });
  it("reads stacked in-clause hooks as spans on any line", () => {
    expectLine("zoduhol oel zoduhol.", "z-down | through | z-down");
    expectLine("zragel uol zrazal.", "z-three | strictly-between | z-five");
    expectLine("zragel ual zrazal.", "z-three | outside | z-five");
    expectLine("zazozon uor zahelan vezuvel.", "z-Azozon | some.strictly-between | z-Ahelan | v-sleep");
    expectLine("zazozon uar zahelan vezuvel.", "z-Azozon | some.outside | z-Ahelan | v-sleep");
    expectLine("zazozon uel zahelan.", "z-Azozon | through-excluding | z-Ahelan");
    expectLine("zazozon uer zahelan vowurol.", "z-Azozon | some.through-excluding | z-Ahelan | v-walk");
    expectLine("zazozon aol zahelan vowurol.", "z-Azozon | taking-turns | z-Ahelan | v-walk");
    expectLine("zazozon aor zahelan vowurol.", "z-Azozon | some.taking-turns | z-Ahelan | v-walk");
    expectLine("zragel aom zrazal.", "z-three | taking-turns.approx | z-five");
    expectLine("z+13 oen z+19.", "NAME[z-13 | through | z-19]");
    expectLine("zazozon vowurol bohahal oel bobewol.", "z-Azozon | v-walk | b-house | through | b-pencil");
  });
  it("reads a hook right after a landmark as an extra noun on it, never a range", () => {
    expectLine("zazozon vowurol al blohahal el blobewol.", "z-Azozon | v-walk | [in | [bl-house | [at | bl-pencil]]]");
    expectLine("zazozon vowurol al blohahal aol blobewol.", "z-Azozon | v-walk | [in | [bl-house | [using | bl-pencil]]]");
    expectLine("zazozon vowurol al blohahal uel blobewol.", "z-Azozon | v-walk | [in | [bl-house | [through | bl-pencil]]]");
    expectLine("zazozon vowurol al blohahal oel blobewol.", "z-Azozon | v-walk | [in | [bl-house | [toward | bl-pencil]]]");
    expectLine("zazozon vowurol al blohahal ual blobewol.", "z-Azozon | v-walk | [in | [bl-house | [out-of | bl-pencil]]]");
    expectLine("zalazun dobonol aol blobewol varuyol.", "z-Alazun | d-page | [using | bl-pencil] | v-write");
  });
});

describe("morphGlossLine — glosses.md single words", () => {
  it("senses-are-separate-roots table", () => {
    expectLine("zuwel", "z-microphone");
    expectLine("zuwem", "z-performance");
    expectLine("zuwen", "z-speaker");
    expectLine("gugowul", "g-quiet");
    expectLine("gugowum", "g-volume");
    expectLine("hevul", "h-fishing");
    expectLine("thevum", "th-MEMORY");
    expectLine("gohaham", "g-home");
  });

  it("house-cast names and resumes", () => {
    expectLine("zazozon", "z-Azozon");
    expectLine("zalazun", "z-Alazun");
    expectLine("zahelan", "z-Ahelan");
    expectLine("zazozon. zazozor", "z-Azozon . z-←Azozon");
    expectLine("zalazun. zalazur", "z-Alazun . z-←Alazun");
    expectLine("zahelan. zahelar", "z-Ahelan . z-←Ahelan");
  });

  it("a resume copies its antecedent's stem gloss and adds only its own marking", () => {
    expectLine("zazozonx vozuyelx. zalazunx vozuyerx.", "z-Azozon-x | v-sing-x . z-Alazun-x | v-←sing-x");
    expectLine("zavonalx garolemx. zanalx garolerx.", "z-file-box-x | g-heavy-x . z-book-x | g-←heavy-x");
    expectLine("zazozonx vozuyelx. zalazunx vozuyer.", "z-Azozon-x | v-sing-x . z-Alazun-x | v-←sing");
    expectLine("zazozonx vowurol. zazozor vozuyel.", "z-Azozon-x | v-walk . z-←Azozon | v-sing");
    expectLine("zodozelx vowurol. dodozerx vozuyel.", "z-dog-x | v-walk . d-←dog-x | v-sing");
    // A pinned resume marks its pin; with no antecedent of that sense it glosses the root in the pinned sense.
    expectLine("zodozerm vowurol.", "z-←loyalty.pinned | v-walk");
    expectLine("dugowurm vowurol.", "d-←volume.pinned | v-walk");
    expectLine(
      "zazozon dodozel vayebel. zalazun dodozem vayebel. zazozon dodozerl vayebel. zalazun dodozerm vayebel.",
      "z-Azozon | d-dog | v-see . z-Alazun | d-loyalty | v-see . z-Azozon | d-←dog.pinned | v-see . z-Alazun | d-←loyalty.pinned | v-see",
    );
    // A resumed ability host keeps its arrow with no antecedent; a resumed as-of word glosses as a resume.
    expectLine("zalazun vowuroxar.", "z-Alazun | v-←walk-able");
    expectLine("xazozon haram henar vowurol.", "x-Azozon | h-RESIDUE | h-←as-of.ledger | v-walk");
    expectLine("zalazun haram henam bl_#22,7 vudurul.", "z-Alazun | h-RESIDUE | [h-as-of.ledger | bl-_#22,7] | v-departure");
    // A role compound's **-r** with no antecedent keeps its arrow, as a plain noun's does.
    expectLine("zwuzoguyor vezuvel.", "z-←episode-agent-construct | v-sleep");
    expectLine("zwuzoguyorx vezuvel.", "z-←episode-agent-construct-x | v-sleep");
  });

  it("mid-word x families", () => {
    expectLine("aloxolowon", "wish-x-guidance");
    expectLine("yaboduxezalan", "y-Abodu-x-Ezalan");
    expectLine("zozedexogudaxedudan", "z-Ozede-x-Oguda-x-Edudan");
    expectLine("vowuroxol", "v-walk-unable-temporary");
    expectLine("thuwathem", "th-competence-ought-unasked");
    expectLine("zwuzezuyor", "z-←episode-agent-tell");
    expectLine("zwuzuvuvul", "z-episode-agent-fight");
    expectLine("zwuzuvuvum", "z-episode-agent-struggle");
    expectLine("zwubezuyol", "z-episode-recipient-tell");
    // A role compound's stem is an event: the root's verb sense when it has one.
    expectLine("zwudayebel", "z-episode-patient-see");
    expectLine("zwudayeber", "z-←episode-patient-see");
    expectLine("gwudayebexal", "g-episode-patient-see-able");
    expectLine("xrowul", "x-starting-with");
  });

  it("joins, revisers, numbers", () => {
    expectLine("zam", "z-and.open");
    expectLine("zal", "z-and");
    expectLine("vam", "v-and.open");
    expectLine("del", "d-or-exactly-one");
    expectLine("zel", "z-or-exactly-one");
    expectLine("zol", "z-rank/more");
    expectLine("zoel", "z-equal-rank");
    expectLine("zogozelx g=+ vehohel.", "[z-cat-x | g-some-amount] | v-sit");
    expectLine("yel zogozelx g=+ vehohel.", "y-question | [z-cat-x | g-how-many] | v-sit");
    expectLine("yel zazozon vehohel el bl=#.", "y-question | z-Azozon | v-sit | [at | bl-which-place]");
    expectLine("zoem", "z-equal-rank.open");
    expectLine("zar", "z-something");
    expectLine("zul", "z-not");
    expectLine("gul", "g-not");
    expectLine("zual", "z-everything-but");
    expectLine("xan", "x-and-then");
    expectLine("el", "instead");
    expectLine("am", "additionally.open");
    expectLine("al", "additionally");
    expectLine("ol", "in.other.words");
    expectLine("aol", "in.fact");
    expectLine("ul", "except");
    expectLine("zazozon vezuvel al blohahal.", "z-Azozon | v-sleep | [in | bl-house]");
    expectLine("zodozelx al zogozel.", "z-dog-x | including | z-cat");
    expectLine("zazozon ul blezahol vowurol oel bledavol.", "z-Azozon | [from | bl-station] | v-walk | [toward | bl-train]");
    expectLine("zazozon vezuvel welazem al blohahal.", "z-Azozon | v-sleep | [[w-very | in] | bl-house]");
    expectLine("zebodalx wal ul zazudal.", "z-plate-x | [w-never | except] | z-salad");
    expectLine("zazozon welazem hewem bladozal vowurol.", "z-Azozon | [[w-very | h-like] | bl-duck] | v-walk");
    expectLine("hal", "h-never");
    expectLine("har", "h-sometimes");
    expectLine("yel zahelan vowurol har.", "y-question | z-Ahelan | v-walk | h-when");
    expectLine("zazozon vowurol herulal hal", "z-Azozon | v-walk | h-rain | h-only-when");
    // An `/h/` word with its `/b/` is an occasion too (more-occasions.md#occasions-vs-a-dependent-when).
    expectLine("zahelan vozuyel halam blozulul hal.", "z-Ahelan | v-sing | [h-after | bl-storm] | h-only-when");
    expectLine("hual", "h-always");
    expectLine("ven", "v-choose");
    expectLine("gragel", "g-three");
    expectLine("g+3", "g-three.short");
    expectLine("g+12", "g-twelve");
    expectLine("grabadol", "g-twelve.spelled");
    expectLine("g+3 g+12", "g-three | g-twelve");
    expectLine("gral", "g-more-than-one");
    expectLine("g+", "g-more-than-one.short");
    expectLine("grodol", "g-2nd");
  });

  it("glosses a tag pronoun by its letter name, never the referent (glosses.md § Anaphors)", () => {
    expectLine("zodozel zwal dogozel dwol vayebel. zwor vowurol.", "[z-dog | z-tag.A] | [d-cat | d-tag.O] | v-see . z-←tag.O | v-walk");
    expectLine("zazozon zwal vowurol. zalazun dwam vayebel.", "[z-Azozon | z-tag.A] | v-walk . z-Alazun | d-←tag.A.part | v-see");
    expectLine("zazozon zwal vowurol. zwarx vezuvel.", "[z-Azozon | z-tag.A] | v-walk . z-←tag.A-x | v-sleep");
    expectLine("zodozel zogozel zam zwal vowurol.", "[[z-dog | z-cat | z-and.open] | z-tag.A] | v-walk");
    expectLine("zwal bwol vezuyol. zwaor vowurol.", "z-tag.A | b-tag.O | v-tell . z-←tag.A+O | v-walk");
  });

  it("glosses a pseudonym (tag -n) as a name, with no arrow, whether it assigns or recalls (glosses.md § Anaphors)", () => {
    expectLine("zeyel zwan vowurol. zwan dodozel vayebel.", "[z-person | z-tag.A.name] | v-walk . z-tag.A.name | d-dog | v-see");
    expectLine("zeyel zwan deyel dwon vezuyol. zwaon vowurol. zwanx vezuvel.", "[z-person | z-tag.A.name] | [d-person | d-tag.O.name] | v-tell . z-tag.A+O.name | v-walk . z-tag.A.name-x | v-sleep");
    expectLine("zodozel zwal vowurol. zeyel zwan vezuvel. zwan vayebel.", "[z-dog | z-tag.A] | v-walk . [z-person | z-tag.A.name] | v-sleep . z-tag.A.name | v-see");
  });

  it("scientific and percent number writing", () => {
    expectLine("g+27e12", "g-27e12");
    expectLine("g+25%", "g-25yo");
    expectLine("gragel", "g-three");
  });

  it("worked single-words table", () => {
    expectLine("yowuyal", "y-greeting");
    expectLine("azozon.", "Azozon");
    expectLine("yalazuxon", "y-Alazun-minutes");
    expectLine("yaol", "y-yes");
    expectLine("yel", "y-question");
    expectLine("zawan", "z-listener");
    expectLine("zayan", "z-interlocutors");
    expectLine("zuwenx", "z-speaker-x");
    expectLine("zawanx", "z-listener-x");
    expectLine("thugem", "th-LIVE");
    expectLine("haram", "h-RESIDUE");
    expectLine("helam", "h-FORMER");
    expectLine("thagor", "th-plan-sketch");
    expectLine("gorel", "g-IDENTITY");
  });

  it("fill-ask zar is z-wh", () => {
    expectLine("yel zar vowurol", "y-question | z-wh | v-walk");
  });

  it("an asked multi-vowel stance join names its own question", () => {
    expectLine("yel thuar zazozon vowurol.", "y-question | th-what-overall-take | z-Azozon | v-walk");
    expectLine("yel thuor zazozon vowurol.", "y-question | th-what-objection | z-Azozon | v-walk");
  });

  it("stand-in glosses and hostless ABIL", () => {
    expectLine("darl", "d-that-clause");
    expectLine("derl", "d-whether-clause");
    expectLine("dorl", "d-to-clause");
    expectLine("durl", "d-lest-clause");
    expectLine("darm", "d-that-clause.open");
    expectLine("hodaxol", "h-ABIL-unable-temporary");
    // Its abstract -m is marked (can-and-cant.md#ability-fallback); -l stays plain.
    expectLine("hodaxal", "h-ABIL-able");
    expectLine("zazozon dogozel wodaxam guzemel vayebel.", "z-Azozon | [d-cat | [w-ABIL-able.abstract | g-sleepy]] | v-see");
  });

  it("a speech verb ends in -rn and reads the same in any place (stand-in-roles.md#speech-act-verbs)", () => {
    expectLine("zazozon vaorn zalazun vehohel.", "z-Azozon | v-confirm | z-Alazun | v-sit");
    expectLine("zazozon vuorn zalazun vehohel.", "z-Azozon | v-deny | z-Alazun | v-sit");
    expectLine("zazozon vaern zazozon vehohel.", "z-Azozon | v-agree | z-Azozon | v-sit");
    expectLine("zazozon vuern zazozon vehohel.", "z-Azozon | v-decline-to | z-Azozon | v-sit");
    expectLine("zazozon vuarn zalazun vehohel.", "z-Azozon | v-reject-premise | z-Alazun | v-sit");
    // As `varn` does: with a point-back, with `darl`, and at the end of a sentence.
    expectLine("zazozon vaorn darth.", "z-Azozon | v-confirm | d-that-same-claim");
    expectLine("zazozon vaorn darl zalazun vehohel.", "z-Azozon | v-confirm | d-that-clause | z-Alazun | v-sit");
    expectLine("zazozon vaorn.", "z-Azozon | v-confirm");
    // Two vowels on -n is the list verb, whatever follows it (list-verbs.md#list-verbs).
    expectLine("durewem vaon zazozon.", "d-workaround | v-starts-with | z-Azozon");
    expectLine("zazozon vaon darth.", "z-Azozon | v-starts-with | d-that-same-claim");
  });

  it("a noun-letter word on -rn keeps its gloss with or without its content (stand-in-roles.md#speech-act-verbs)", () => {
    expectLine("gagugom zarn zalazun vehohel.", "g-importance | z-statement | z-Alazun | v-sit");
    expectLine("zazozon vayebel darn zahelan vehohel.", "z-Azozon | v-see | d-statement | z-Ahelan | v-sit");
    expectLine("zazozon vezuyol barn zalazun vehohel.", "z-Azozon | v-tell | b-statement | z-Alazun | v-sit");
    expectLine("zazozon vayebel dorn vehohel.", "z-Azozon | v-see | d-command | v-sit");
    expectLine("zazozon vayebel daorn zahelan vehohel.", "z-Azozon | v-see | d-confirmation | z-Ahelan | v-sit");
    expectLine("zazozon vayebel duorn zahelan vehohel.", "z-Azozon | v-see | d-denial-that | z-Ahelan | v-sit");
    expectLine("zazozon vayebel daern zazozon vehohel.", "z-Azozon | v-see | d-agreement-to | z-Azozon | v-sit");
    expectLine("zazozon vayebel duern vehohel.", "z-Azozon | v-see | d-refusal-to | v-sit");
    expectLine("zazozon vayebel duarn zahelan vehohel.", "z-Azozon | v-see | d-premise-rejection | z-Ahelan | v-sit");
    expectLine("zazozon vayebel darn.", "z-Azozon | v-see | d-statement");
    // Two vowels on -n is the name of a list there (join-limits.md#allowed-joins-by-pos).
    expectLine("zazozon vayebel dodozel dalazun daon.", "z-Azozon | v-see | NAME[d-dog | d-Alazun | d-in-order]");
  });

  it("a stand-in's gloss differs from the noun that shares its meaning (stand-in-roles.md#speech-act-verbs)", () => {
    const gloss = (word: string) => morphGlossLine(word, tables);
    assert.notEqual(gloss("daern"), gloss("danumom"));
    assert.notEqual(gloss("duern"), gloss("doduhom"));
    assert.notEqual(gloss("duorn"), gloss("dobebum"));
  });

  it("a verbless clause's predicate stays a clause-level sister of its subject", () => {
    // glosses.md#phrase-brackets: roles at clause level stay flat, with or without a following /h/ word.
    expectLine("zazozon godozel hual.", "z-Azozon | g-dog | h-always");
    expectLine("zodozel gonumul gelazem hual.", "[z-dog | g-angry] | g-big | h-always");
    // A stacked /ɡ/ hinge pair is one predicate (because-and-iff.md).
    expectLine("zerulal gebem gahum blugalal.", "z-rain | [g-only-if | [g-because | bl-cloud]]");
  });

  it("lexicon senses use packed role English when present", () => {
    expectLine("vehohel", "v-sit");
    expectLine("vayebel", "v-see");
    expectLine("vezuyol", "v-tell");
    expectLine("vudurul", "v-departure");
    expectLine("welazem", "w-very");
    expectLine("gelazem", "g-big");
    expectLine("al blohahal", "[in | bl-house]");
    expectLine("aol blohowel", "[using | bl-hammer]");
    expectLine("hewem", "h-like");
    expectLine("gewem", "g-like");
    expectLine("gobom", "g-part-of");
    expectLine("gadam", "g-contents");
    expectLine("gulom", "g-material");
    expectLine("gaham", "g-origin");
    expectLine("hedam", "h-between");
    expectLine("zayebel", "z-eye");
    expectLine("hehugol", "h-hash");
    expectLine("yam", "y-soft-statement");
    expectLine("yom", "y-request");
    expectLine("yum", "y-soft-prohibition");
    expectLine("yal", "y-statement");
    expectLine("yol", "y-command");
  });
});

describe("morphGlossLine — glosses.md dialogue turns", () => {
  it("inclusive census turn", () => {
    expectLine(
      "yaol zuwen zam zawan zal guzemel.",
      "y-yes | [[z-speaker | z-and.open] | z-listener | z-and | g-sleepy]",
    );
  });

  it("ability + value motive", () => {
    expectLine(
      "yuol zuwen vowuroxol thuwathom.",
      "y-no | z-speaker | v-walk-unable-temporary | th-competence-motive-for-a-while",
    );
  });

  it("numbered alternative + unmet pleasure", () => {
    expectLine(
      "xrowul zobevam grobal. zuwenx thodethur.",
      "x-starting-with | z-problem | g-1st . z-speaker-x | th-pleasure-unmet-passing",
    );
  });

  it("literal key is not ideation solution", () => {
    expectLine("zegewol wodaxol.", "z-key | w-ABIL-unable-temporary");
  });

  it("inclusive we", () => {
    expectLine(
      "yaol xahom zayan thagor vowurol vul.",
      "y-yes | x-therefore | z-interlocutors | th-plan-sketch | [v-walk | v-not]",
    );
  });

  it("resume with in-text antecedent", () => {
    expectLine(
      "yaloxezalan. xezem zaloxezalar thevum verulal.",
      "y-Alo-x-Ezalan . x-however | z-←Alo-x-Ezalan | th-MEMORY | v-rain",
    );
  });
});

describe("morphGlossLine — act -r and linker endings", () => {
  it("act words with -r are just formed or for now", () => {
    expectLine("yar zazozon vowurol.", "y-provisional-statement | z-Azozon | v-walk");
    expectLine("yer zazozon vowurol.", "y-working-question | z-Azozon | v-walk");
    expectLine("yor vowurol.", "y-command-for-now | v-walk");
    expectLine("yur vowurol.", "y-hold-off | v-walk");
  });

  it("linkers default to -m; -l is the firm link where taught", () => {
    expectLine("xezem zazozon vowurol.", "x-however | z-Azozon | v-walk");
    expectLine("xezel zazozon vowurol.", "x-nevertheless | z-Azozon | v-walk");
    expectLine("xahol zazozon vowurol.", "x-it-follows | z-Azozon | v-walk");
    expectLine("xugohul zazozon vowurol.", "x-on-the-contrary | z-Azozon | v-walk");
  });
});

describe("morphGlossLine — restrictor -r vs -l", () => {
  it("har is sometimes / when, not never", () => {
    expectLine("hal", "h-never");
    expectLine("zalazun vowurol hal.", "z-Alazun | v-walk | h-never");
    expectLine("har", "h-sometimes");
    expectLine("zalazun veruvol har.", "z-Alazun | v-run | h-sometimes");
    expectLine("yel zahelan vowurol har.", "y-question | z-Ahelan | v-walk | h-when");
  });
  it("hor is the first-ranked occasion; under a question it asks when is best (restrictors.md)", () => {
    expectLine("zazozon vowurol hor.", "z-Azozon | v-walk | h-preferred-time");
    expectLine("yel zayan vowurol hor.", "y-question | z-interlocutors | v-walk | h-when-best");
    expectLine("yel zayan vowurol herulal hanurul hor.", "y-question | z-interlocutors | v-walk | h-rain | h-night | h-when-best");
  });
  it("a /w/ restrictor is listed after a /w/ word, not after an /h/ word (restrictors.md)", () => {
    expectLine("zazozon werulal wal guzemel.", "z-Azozon | [w-rain | w-only-when | g-sleepy]");
    expectLine("zazozon huvum wal guzemel.", "z-Azozon | h-no-longer | [w-never | g-sleepy]");
    expectLine("zazozon hual wal guzemel.", "z-Azozon | h-always | [w-never | g-sleepy]");
  });
});

describe("morphGlossLine — tags, xuen, hewel, pointer anchors", () => {
  it("every polar particle keeps its reading (polar-inventory.md#the-six-polar-words)", () => {
    expectLine("yaol", "y-yes");
    expectLine("yael", "y-sure");
    expectLine("yuol", "y-no");
    expectLine("yuel", "y-refuse-option");
    expectLine("yual", "y-reject-frame");
    expectLine("yoel", "y-decline-to-answer");
    expectLine("yoem", "y-decline-to-answer-soft");
    expectLine("yoer", "y-decline-to-answer-for-now");
  });
  it("any polar word makes a check-back after yel (polar-inventory.md#check-backs)", () => {
    expectLine("yom zayan vowurol. yel yael.", "y-request | z-interlocutors | v-walk . y-question | y-sure");
    expectLine("yom zawan vowurol. yel yuel.", "y-request | z-listener | v-walk . y-question | y-refuse-option");
    expectLine("zazozon vowurol. yel yuol.", "z-Azozon | v-walk . y-question | y-no");
  });
  it("xuen tells a sequence last first (clause-sequence.md#sequence)", () => {
    expectLine("zazozon vehohel xuon zazozor vowurol.", "[z-Azozon | v-sit | x-and-before-that | z-←Azozon | v-walk]");
  });
  it("hewel / gewel are like the model alone, closed as ewel is (relations.md#like-nothing-else)", () => {
    expectLine("zazozon hewel bladozal vowurol.", "z-Azozon | [h-like.closed | bl-duck] | v-walk");
    expectLine("zohahal gewel blazozon.", "z-house | [g-like.closed | bl-Azozon]");
  });
  it("a viewpoint lateral's -r resumes its facing anchor (viewpoint.md#a-side-of-a-facing-person)", () => {
    expectLine("zazozon vowurol. zalazun vehohel hewuhothazozor.", "z-Azozon | v-walk . z-Alazun | v-sit | h-west-th-←Azozon");
  });
});

describe("compareMorphGloss", () => {
  it("passes an equal pair", () => {
    const result = compareMorphGloss("zazozon godozel.", "z-Azozon | g-dog", tables);
    assert.equal(result.ok, true);
    assert.equal(result.expected, "z-Azozon | g-dog");
    assert.equal(result.actual, "z-Azozon | g-dog");
  });

  it("fails a sense mismatch with expected/actual", () => {
    const result = compareMorphGloss("zuwen", "z-microphone", tables);
    assert.equal(result.ok, false);
    assert.equal(result.expected, "z-microphone");
    assert.equal(result.actual, "z-speaker");
    assert.equal(result.parseError, undefined);
  });

  it("fails unparseable Ageben as parse, not gloss mismatch", () => {
    const result = compareMorphGloss("z!!!", "z-nope", tables);
    assert.equal(result.ok, false);
    assert.ok(result.parseError);
  });

  it("emits scope island edges in morph gloss", () => {
    expectLine(
      "zazozon { hogugem zodozel gerulol } vayebel",
      "z-Azozon | SCOPE[h-possibility | [z-dog | g-red]] | v-see",
    );
  });

  it("a mention is a marker word plus the span: a one-word cite or an opaque interior stays as written", () => {
    expectLine("glegol z[odoze] gamezem", '[gl-MENTION | z-CITE["odoze"]] | g-small');
    expectLine("glegol z[zazozon vozuyel] gamezem", "[gl-MENTION | z-CITE[z-Azozon | v-sing]] | g-small");
    expectLine("glegol z<kimchi> gamezem", '[gl-MENTION | z-OPAQUE["kimchi"]] | g-small');
    expectLine("glegon d[onuren] vegugum", "[gl-NAME.MENTION | d-CITE[Onuren]] | v-rejection");
    expectLine("zazozon d@[onuren alazun] vegugum", "z-Azozon | d-NAME.CITE[Onuren | Alazun] | v-rejection");
    // A close-all `|` closes every span still open inside before the inside is read, for each bracket pair (span-nesting.md#nesting).
    expectLine("zazozon d[ azozon th(hugowul |] vezuyol.", "z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet]]| | v-tell");
    expectLine("zazozon th( hugowul d[ azozon |) vezuyol.", "z-Azozon | th-ASIDE[h-quiet | d-CITE[Azozon]]| | v-tell");
    // The bracket after the `|` may be the inner span's: it closes the outer span all the same.
    expectLine("zazozon d[ azozon th(hugowul |) vezuyol.", "z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet]]| | v-tell");
    expectLine("zazozon th( hugowul d[ azozon |] vezuyol.", "z-Azozon | th-ASIDE[h-quiet | d-CITE[Azozon]]| | v-tell");
    expectLine("zazozon d[ azozon th(hugowul d[abezum #|) vezuyol.", "z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet | d-CITE[flaw]]]#| | v-tell");
    expectLine("zazozon d[ azozon d[ abezum |] vezuyol.", "z-Azozon | d-CITE[Azozon | d-CITE[flaw]]| | v-tell");
    expectLine("zazozon th( hugowul th( hadurom |) vezuyol.", "z-Azozon | th-ASIDE[h-quiet | th-ASIDE[h-haste]]| | v-tell");
    expectLine("zazozon d[ azozon th(hugowul d[abezum #|] vezuyol.", "z-Azozon | d-CITE[Azozon | th-ASIDE[h-quiet | d-CITE[flaw]]]#| | v-tell");
  });

  it("glosses -ln and ^@ as the name plus .instance (proper-names.md#name-instance--ln)", () => {
    expectLine("zalazun dazozoln vayebel", "z-Alazun | d-Azozon.instance | v-see");
    expectLine("zalazun dazozolnx vayebel", "z-Alazun | d-Azozon.instance-x | v-see");
    expectLine("zalazun d^@<iPhone> vayebel", 'z-Alazun | d-NAME.OPAQUE.instance["iPhone"] | v-see');
  });

  it("the mention marker's spelling is the ordinary adjective anywhere but before a span", () => {
    expectLine("glegol zodozel vowurol", "[gl-letters | z-dog] | v-walk");
  });

  it("ordinary -l on a sake host root uses literal sense, not sake overlay", () => {
    expectLine("zazozon gawel blalazun", "z-Azozon | [g-knot | bl-Alazun]");
  });

  it("morphRedundantWithLoose allows single-word citation skips", () => {
    assert.equal(morphRedundantWithLoose("azozol", "swan", tables), true);
    assert.equal(morphRedundantWithLoose("azozon.", '"Azozon."', tables), true);
    assert.equal(morphRedundantWithLoose("zazozon vehohel.", "Azozon sits.", tables), false);
    assert.equal(morphRedundantWithLoose("z!!!", "nope", tables), false);
  });

  it("extractTeachBlocks finds morph after a name line and loose quotes", () => {
    const md = `> \`azozon.\`
>
> Azozon
>
> "Azozon." (hello — the speaker is Azozon)
`;
    const [block] = extractTeachBlocks(md);
    assert.ok(block);
    assert.equal(block!.ageben, "azozon.");
    assert.equal(block!.morph, "Azozon");
    assert.equal(block!.loose, "Azozon.");
  });

  it("extractTeachBlocks allows omitted morph when only loose follows", () => {
    const md = `> \`azozol\`
>
> "swan"
`;
    const [block] = extractTeachBlocks(md);
    assert.ok(block);
    assert.equal(block!.morph, null);
    assert.equal(block!.loose, "swan");
  });

  it("extractTeachBlocks splits blockquotes separated by a blank line", () => {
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
    const blocks = extractTeachBlocks(md);
    assert.equal(blocks.length, 2);
    assert.equal(blocks[1]!.ageben, "! zazozon vowurol.");
    assert.equal(blocks[1]!.morph, "! | z-Azozon | v-walk");
    assert.equal(blocks[1]!.loose, "Azozon walks!");
  });

  it("round-trips the yael census example block", () => {
    const md = `> \`yaol zuwen zam zawan zal guzemel.\`
>
> y-yes | [[z-speaker | z-and.open] | z-listener | z-and | g-sleepy]
>
> "Yes — you and I are sleepy."
`;
    const [pair] = extractExampleBlocks(md);
    assert.ok(pair);
    const result = compareMorphGloss(pair!.ageben, pair!.morph, tables);
    assert.equal(result.ok, true, `${result.expected} vs ${result.actual}`);
  });

  it("values bake stance and ending grain", () => {
    expectLine("zewal gawethal", "z-present | g-relatedness-met-lasting");
    expectLine("zabowam wunathur goyom", "z-gathering | [w-autonomy-unmet-passing | g-stimulus]");
    expectLine("zezuyol wuwathuraer goyom", "z-speech | [w-competence-unmet-passing-HELD-FLEETING | g-stimulus]");
    expectLine("zobewom guwathamar", "z-draft | g-competence-met-for-a-while-STAYING-FLEETING");
    expectLine("zonal wawethumuor goyom", "z-memo | [w-relatedness-unmet-modifiable-RESISTING-FLEETING | g-stimulus]");
    expectLine("gawethaluem", "g-relatedness-met-lasting-UNPLACED-LINGERING");
  });

  it("span interiors: cite and aside gloss English; an opaque interior passes through", () => {
    expectLine("zazozon vowurol th(hugowul)", "z-Azozon | v-walk | th-ASIDE[h-quiet]");
    expectLine("yul zalazun v[vezohul]", "y-prohibition | z-Alazun | v-CITE[v-stop]");
    expectLine(
      "zazozon vowurol th(zalazun vezuvel)",
      "z-Azozon | v-walk | th-ASIDE[z-Alazun | v-sleep]",
    );
    expectLine("x@<Sam> zalen vowurol", 'x-NAME.OPAQUE["Sam"] | z-TOPIC | v-walk');
    expectLine("glegol x[odoze] zalen gamezem", '[gl-MENTION | x-CITE["odoze"]] | z-TOPIC | g-small');
  });

  it("viewpoint laterals keep compass on DIR", () => {
    expectLine("yol vowurol hewuhothazozon", "y-command | v-walk | h-west-th-Azozon");
  });

  it("a holder seam glosses its host overlay and the holder", () => {
    expectLine("zalazun theyomazozon vudurul", "z-Alazun | th-CLUES-Azozon | v-departure");
    expectLine("zalazun thebarazozon vudurul", "z-Alazun | th-REPORTED.weak-Azozon | v-departure");
    expectLine("zalazun thomalazozon vudurul", "z-Alazun | th-MAY-find-out-Azozon | v-departure");
  });

  it("a holder takes resume -r and associative -x like any noun", () => {
    expectLine(
      "zazozon vudurul. zalazun theyomazozor vehohel.",
      "z-Azozon | v-departure . z-Alazun | th-CLUES-←Azozon | v-sit",
    );
    expectLine("zalazun theyomazozonx vudurul", "z-Alazun | th-CLUES-Azozon-x | v-departure");
  });

  it("a hook + /b/ after a landmark describes that landmark; after a recipient it is same-role", () => {
    expectLine("zawan al blahaham em bluwen vavel", "z-listener | [in | [bl-locality | [near | bl-speaker]]] | v-hatch");
    expectLine("zazozon vudurol hevam blavulul em bluwen", "z-Azozon | v-dance | [h-around | [bl-fire | [near | bl-speaker]]]");
    expectLine("zazozon balazun al bahelan vezuyol", "z-Azozon | b-Alazun | including | b-Ahelan | v-tell");
  });

  it("stacked extra-noun -r points back (hooks.md § Point back)", () => {
    expectLine("zazozon vehohel aer", "z-Azozon | v-sit | on.it");
    expectLine("zalazun varuyol aor", "z-Alazun | v-write | with.it");
    expectLine("zazozon vowurol uer", "z-Azozon | v-walk | through.there");
  });

  it("em + /b/ goes inside the bracket of the noun on its left", () => {
    expectLine("zodozel gelazem om bluwen", "[z-dog | g-big | [used-by | bl-speaker]]");
    expectLine("zodozel om bluwen gelazem", "[z-dog | [used-by | [bl-speaker | g-big]]]");
    expectLine("zodozel gelazem al blahaham om bluwen", "[z-dog | g-big] | [in | [bl-locality | [used-by | bl-speaker]]]");
    expectLine("zazozon balazun om buwen vezuyol", "z-Azozon | b-Alazun | rather.open | b-speaker | v-tell");
  });

  it("label reach glosses its seam vowel", () => {
    expectLine("zalazun gonumuthul", "z-Alazun | g-angry-th-episode");
    expectLine("zazozon venumuthol", "z-Azozon | v-misstate-th-role");
    expectLine("zalazun ganomuthal", "z-Alazun | g-anxious-th-type");
    expectLine("zalazun gwozeduyol", "z-Alazun | g-role-agent-teach");
    expectLine("zazozon venumuthel blalazun", "z-Azozon | [v-misstate-th-pair | bl-Alazun]");
    expectLine("zazozon venumuthael", "z-Azozon | v-misstate-th-situation");
    expectLine("zalazun gonumuthael blerulal", "z-Alazun | [g-angry-th-situation | bl-rain]");
    expectLine("zazozon venumuthual", "z-Azozon | v-misstate-th-except-episode");
    expectLine("zalazun gwaozeduyol", "z-Alazun | g-using-agent-teach");
    expectLine("zalazun gwoezeduyol", "z-Alazun | g-toward-role-agent-teach");
    expectLine("zalazun gwuozeduyol", "z-Alazun | g-outside-role-agent-teach");
    expectLine("zazozon gonumuthuel blalazun", "z-Azozon | [g-angry-th-except-pair | bl-Alazun]");
  });

  it("a pair-reach verb hosts the /b/ right after it", () => {
    expectLine("zazozon venumuthel blalazun", "z-Azozon | [v-misstate-th-pair | bl-Alazun]");
  });

  it("house-cast resume without a same-line antecedent", () => {
    expectLine("zazozorx vehohel", "z-←Azozon-x | v-sit");
  });

  it("role pointers gloss their role and event, not the referent", () => {
    expectLine("zazozon vowurol. zwuzer vehohel", "z-Azozon | v-walk . z-←episode-agent.same | v-sit");
    expectLine("zazozon vayebel dwuzor", "z-Azozon | v-see | d-←episode-agent.self");
    expectLine("zazozon zalazun zal vowurol. zwuzerx vehohel", "[z-Azozon | z-Alazun | z-and] | v-walk . z-←episode-agent.same-x | v-sit");
    expectLine("zazozon vowurol. dwuher vayebel", "z-Azozon | v-walk . d-←episode-manner.same | v-see");
    expectLine("zazozon vowurol. dwuver vayebel", "z-Azozon | v-walk . d-←episode-event.same | v-see");
    expectLine("dwahowurol", "d-type-manner-walk");
  });

  it("numeric prefix glosses the number, the seam, then the stem", () => {
    expectLine("zahelan gruwuxahuyayel", "z-Ahelan | g-quasi-x-friend");
    expectLine("zrawaxolamal", "z-infinity-x-love");
    expectLine("zazozon dragemxezuyol vayebel", "z-Azozon | d-three.about-x-speech | v-see");
  });

  it("numeric prefix with a digit or an exponent glosses its kind, the same on every role letter", () => {
    expectLine("zruwudoxewum", "z-quasi-two-x-reciprocity");
    expectLine("zrumowuxevum", "z-micro-residue-x-memory");
    expectLine("zrobawaxoguvol", "z-umpteenth-x-climb");
    expectLine("zrawagexolamal", "z-magnitude-three-x-love");
    expectLine("thragexezuyol", "th-three-x-speech");
    expectLine("throgexezuyol", "th-3rd-x-speech");
    expectLine("hrugexuzubam", "h-minus-three-x-effort");
  });
});

describe("morphGlossLine — extra fixtures", () => {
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

describe("morphGlossLine — th stance letter", () => {
  it("glosses stance moods, /w/ on th, and th hinges with stand-ins", () => {
    expectLine("thomam zazozon vehohel.", "th-MAY | z-Azozon | v-sit");
    expectLine("zazozon wuzemel thugem vayebel.", "z-Azozon | [w-sleepy | th-LIVE] | v-see");
    expectLine("thahum blarl zazozon vehohel.", "[th-because | bl-that-clause] | z-Azozon | v-sit");
    expectLine("theyom blarl zazozon vehohel.", "[th-CLUES | bl-that-clause] | z-Azozon | v-sit");
    expectLine("thanal blarl zazozon vehohel.", "[th-DEDUCED.strong | bl-that-clause] | z-Azozon | v-sit");
    expectLine("thubol blral blarl zazozon vehohel.", "[th-PATTERN.strong | [bl-later | bl-that-clause]] | z-Azozon | v-sit");
    expectLine("zazozon vehohel th(zalazun vowurol).", "z-Azozon | v-sit | th-ASIDE[z-Alazun | v-walk]");
  });

  it("keeps time hinges and restrictors on /h/", () => {
    assert.match(morphGlossLine("habam blarl zazozon vehohel.", tables), /^\[h-before/);
  });
});

describe("morphGlossLine — stance joins and emphatic prohibition", () => {
  it("brackets a /th/ join with the stance words right before it (verb-and-stance-joins.md#stance-join-reach)", () => {
    expectLine("zazozon vowurol thevum thul.", "z-Azozon | v-walk | [th-MEMORY | th-not]");
    expectLine("zazozon vowurol thahum blalazun thul.", "z-Azozon | v-walk | [[th-because | bl-Alazun] | th-not]");
    expectLine("zazozon vowurol thahum thul blarl zalazun veruvol.", "z-Azozon | v-walk | [th-because | th-not] | bl-that-clause | z-Alazun | v-run");
  });

  it("leaves a standalone /th/ join bare, and a stance word with words between it and the join outside", () => {
    expectLine("zazozon vowurol thul.", "z-Azozon | v-walk | th-not");
    expectLine("thomam zazozon vowurol thul.", "th-MAY | z-Azozon | v-walk | th-not");
    expectLine("zazozon vowurol thomam hahunom thul.", "z-Azozon | v-walk | th-MAY | h-intensity | th-not");
  });

  it("brackets the unpicked marker with the stance word it marks", () => {
    expectLine("zahelan wohevem thomam vagamul.", "z-Ahelan | [w-UNPICKED | th-MAY] | v-cry");
    expectLine("zazozon wohevem howam vudurul.", "z-Azozon | [w-UNPICKED | h-ATTEMPT-real-go] | v-departure");
    expectLine("zazozon dahobal wohevem womam gerulol vayebel.", "z-Azozon | [d-hat | [w-UNPICKED | w-MAY | g-red]] | v-see");
  });

  it("keeps the unpicked marker in its join's list and beside its stand-in", () => {
    expectLine("zazozon zalazun wohevem zoem gamahum.", "[z-Azozon | z-Alazun | w-UNPICKED | z-equal-rank.open | g-challenge]");
    expectLine("zazozon wohevem zexam blohahal vowurol.", "[z-Azozon | w-UNPICKED | z-at-x-and.open | bl-house] | v-walk");
    expectLine("zazozon vezuyol darm gohevem zalazun vehohel.", "z-Azozon | v-tell | [d-that-clause.open | g-UNPICKED] | z-Alazun | v-sit");
    expectLine("zazozon vezuyol glohevem darm zalazun vehohel.", "z-Azozon | v-tell | [gl-UNPICKED | d-that-clause.open] | z-Alazun | v-sit");
  });

  it("nests an earlier stance fence inside a later one", () => {
    expectLine("zazozon vowurol thomam thal thahum thul.", "z-Azozon | v-walk | [[th-MAY | th-and] | th-because | th-not]");
  });

  it("glosses yul yul", () => {
    expectLine("yul yul vozuyul.", "y-prohibition | y-prohibition | v-sneak");
  });

  it("glosses each stacked act word on its own", () => {
    expectLine("yol yem vowurol zawan.", "y-command | y-soft-question | v-walk | z-listener");
  });
});

describe("morphGlossLine — tone marks", () => {
  it("copies attached and free-standing marks", () => {
    expectLine("zazozon vayebel ?dodozel.", "z-Azozon | v-see | ?d-dog");
    expectLine("! zazozon vowurol.", "! | z-Azozon | v-walk");
    expectLine("zazozon vayebel &dodozel.", "z-Azozon | v-see | &d-dog");
    expectLine("zazozon ; vowurol.", "z-Azozon | ; | v-walk");
    expectLine("%zazozon vowurol.", "%z-Azozon | v-walk");
  });
});

describe("morphGlossLine — standalone joins", () => {
  it("standalone reads none / everything; items keep list readings", () => {
    expectLine("zal vowurol.", "z-none | v-walk");
    expectLine("zam vowurol.", "z-none.open | v-walk");
    expectLine("zual vowurol.", "z-everything | v-walk");
    expectLine("zazozon vowurol el blual.", "z-Azozon | v-walk | [at | bl-everything]");
    expectLine("zazozon vayebel dal.", "z-Azozon | v-see | d-none");
    expectLine("zazozon zual vowurol.", "[z-Azozon | z-everything-but] | v-walk");
    expectLine("zazozon zalazun zal vowurol.", "[z-Azozon | z-Alazun | z-and] | v-walk");
  });
});

describe("morphGlossLine — kind reference", () => {
  it("zuan + shared kind reads the kind itself", () => {
    expectLine("zuan gogozel guzemel.", "[z-the-kind | g-cat] | g-sleepy");
    expectLine("zazozon duan gogozel vayebel.", "z-Azozon | [d-the-kind | g-cat] | v-see");
  });
});

describe("morphGlossLine — opening hooks", () => {
  it("reads a hook right after the act word, and a second opening hook, as discourse hooks", () => {
    expectLine("yal al zalazun vowurol.", "y-statement | additionally | z-Alazun | v-walk");
    expectLine("yal er zalazun vowurol.", "y-statement | anyway | z-Alazun | v-walk");
    expectLine("er al zalazun vowurol.", "anyway | additionally | z-Alazun | v-walk");
  });
});

describe("morphGlossLine — word position, not spelling", () => {
  it("does not read an in-clause hook as discourse because an earlier sentence opened with the same spelling", () => {
    const line = morphGlossLine("al zazozon vowurol. zazozon al zalazun zal vowurol.", tables);
    const second = line.split(" . ")[1] ?? "";
    assert.ok(!second.includes("additionally"), line);
  });
});

describe("morphGlossLine — topic and generic pronouns", () => {
  it("glosses the topic pronoun and its topic word", () => {
    expectLine(
      "xazozon zalen dalazun vayebel. zalazur dalen vezuyol.",
      "x-Azozon | z-TOPIC | d-Alazun | v-see . z-←Alazun | d-TOPIC | v-tell",
    );
    expectLine("xazozonx zalenx vehohel.", "x-Azozon-x | z-TOPIC-x | v-sit");
    expectLine("xazozor zalen vehohel.", "x-←Azozon | z-TOPIC | v-sit");
  });
  it("glosses the generic pronoun, and either one as a holder", () => {
    expectLine("zeyen vezuvel.", "z-ONE | v-sleep");
    expectLine("xazozon theyomalen zalazun vudurul.", "x-Azozon | th-CLUES-TOPIC | z-Alazun | v-departure");
    expectLine("theyomeyen zalazun vudurul.", "th-CLUES-ONE | z-Alazun | v-departure");
  });
  it("keeps the star and person roots ordinary on other endings", () => {
    expectLine("zalel vowurol.", "z-star | v-walk");
    expectLine("zeyel vowurol.", "z-person | v-walk");
  });
  it("glosses a topic word with its own hooks, and the clearing linkers", () => {
    expectLine("xodozel om blazozon zalazun vayebel.", "x-dog | [used-by | bl-Azozon] | z-Alazun | v-see");
    expectLine("xevewom zazozon vowurol.", "x-next | z-Azozon | v-walk");
    expectLine("hehugom blazozon zalazun vowurol.", "[h-about | bl-Azozon] | z-Alazun | v-walk");
  });
});

describe("morphGlossLine — flag rows", () => {
  it("glosses -l as the flag, -n as the nativized name, -m as the demonym", () => {
    expectLine("zalazun vayebel dazabanal.", "z-Alazun | v-see | d-japan-flag");
    expectLine("zalazun vayebel dazabanan.", "z-Alazun | v-see | d-Azabanan");
    expectLine("zalazun gazabanam.", "z-Alazun | g-japanese");
  });
});

describe("morphGlossLine — verb-phrase join items", () => {
  it("puts an /h/ or /d/ before a later verb inside that verb's item", () => {
    expectLine("zazozon vowurol hadurom veruvol val.", "z-Azozon | [v-walk | [h-haste | v-run] | v-and]");
    expectLine("zazozon vugudol dabedal vehohel val.", "z-Azozon | [v-cooking | [d-popcorn | v-sit] | v-and]");
  });

  it("puts the words between the subject and the first verb in the first item, and leaves a joinless verb chain flat", () => {
    expectLine("zazozon hadurom vugudol veruvol val.", "z-Azozon | [[h-haste | v-cooking] | v-run | v-and]");
    expectLine(
      "zazozon dabedal vugudol hevam blavulul vehohel val.",
      "z-Azozon | [[d-popcorn | v-cooking] | [[h-around | bl-fire] | v-sit] | v-and]",
    );
    expectLine("zazozon bahelan vezuyol bazozon varal val.", "z-Azozon | [[b-Ahelan | v-tell] | [b-Azozon | v-pay] | v-and]");
    expectLine("zazozon vowurol hadurom veruvol.", "z-Azozon | v-walk | h-haste | v-run");
  });

  it("shares words before the subject, and /d/ /b/ /h/ after the join", () => {
    expectLine("dabedal zazozon vugudol vozedal val.", "d-popcorn | z-Azozon | [v-cooking | v-eat | v-and]");
    expectLine("hadurom zazozon vugudol veruvol val.", "h-haste | z-Azozon | [v-cooking | v-run | v-and]");
    expectLine("h_15,30 zazozon vowurol veruvol val.", "h-_15,30 | z-Azozon | [v-walk | v-run | v-and]");
    expectLine("h_#22,7 zazozon vowurol veruvol val.", "h-_#22,7 | z-Azozon | [v-walk | v-run | v-and]");
    expectLine("zazozon vugudol vozedal val dabedal.", "z-Azozon | [v-cooking | v-eat | v-and | d-popcorn]");
    expectLine("zazozon vugudol veruvol val hadurom.", "z-Azozon | [v-cooking | v-run | v-and | h-haste]");
    expectLine("zazozon vugudol vozedal val bahelan hahunom.", "z-Azozon | [v-cooking | v-eat | v-and | b-Ahelan | h-intensity]");
    expectLine("dabedal vugudol vozedal val zazozon.", "d-popcorn | [v-cooking | v-eat | v-and] | z-Azozon");
  });

  it("keeps a /th/ word or intention adverb out of every item: before the list, between two items, or inside one", () => {
    expectLine("zazozon thevemem vowurol veruvol val.", "z-Azozon | th-doubt | [v-walk | v-run | v-and]");
    expectLine("zazozon vowurol thevemem veruvol val.", "z-Azozon | [v-walk | th-doubt | v-run | v-and]");
    expectLine("zazozon vowurol hodaxol veruvol val.", "z-Azozon | [v-walk | h-ABIL-unable-temporary | v-run | v-and]");
    expectLine("zazozon vowurol thevemem hadurom veruvol val.", "z-Azozon | [v-walk | th-doubt | [h-haste | v-run] | v-and]");
    // Inside an item it splits the item's words, so no bracket holds them: the line stays flat.
    expectLine("zazozon dabedal thevemem vugudol vozedal val.", "z-Azozon | d-popcorn | th-doubt | v-cooking | v-eat | v-and");
  });

  it("leaves a one-verb denial as it is", () => {
    expectLine("zazozon dabedal vayebel vul.", "z-Azozon | d-popcorn | [v-see | v-not]");
  });

  it("takes an extra-noun hook into the item of the verb after it", () => {
    expectLine("zazozon vowurol ul bl_9 veruvol val.", "z-Azozon | [v-walk | [[from | bl-_9] | v-run] | v-and]");
    expectLine("zazozon vowurol ul blarl zalazun vezuvel.", "z-Azozon | v-walk | [from | bl-that-clause] | z-Alazun | v-sleep");
  });
});

describe("morphGlossLine — from … to", () => {
  it("reads ul X oel Y as one unit, wherever it sits", () => {
    expectLine("zazozon ul bl_9 oel bl_17 vowurol.", "z-Azozon | [from | bl-_9 | toward | bl-_17] | v-walk");
    expectLine("zazozon vowurol veruvol val ul bl_9 oel bl_17.", "z-Azozon | [v-walk | v-run | v-and] | [from | bl-_9 | toward | bl-_17]");
    expectLine("zazozon vowurol ul bl_9 oel bl_17 veruvol val.", "z-Azozon | [v-walk | [[from | bl-_9 | toward | bl-_17] | v-run] | v-and]");
  });

  it("keeps the straddling form as two extra nouns", () => {
    expectLine("zazozon ul bl_9 vowurol oel bl_17.", "z-Azozon | [from | bl-_9] | v-walk | [toward | bl-_17]");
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
    expectLine("zazozon vowurol vowurol vowurol.", "z-Azozon | v-walk | v-walk | v-walk");
    assert.throws(() => morphGlossLine("zazozon vowurol vowurol vowurol.", tables, { strict: true }), (error) => isParseRejection(error));
  });
});
