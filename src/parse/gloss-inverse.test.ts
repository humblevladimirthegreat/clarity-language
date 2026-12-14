import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { extractMorphPairs } from "../lint/morph-gloss-docs.js";
import { buildGlossIndex, fillAskGloss, type GlossIndex, glossToAgeben, indexLineForms, restrictorGloss } from "./gloss-inverse.js";
import { loadDefaultTables } from "./default-tables.js";
import { tryCorpusParse } from "./corpus-parse.js";
import { morphGlossLine } from "./morph-gloss.js";
import { normalizeAgeben } from "./morph-gloss-blocks.js";

// test-shard-group: doc-example-index

const tables = loadDefaultTables();

function docLines(dir: string, into: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name.startsWith(".") || name === "node_modules") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) docLines(path, into);
    else if (path.endsWith(".md")) {
      for (const pair of extractMorphPairs(readFileSync(path, "utf8"))) into.push(pair.ageben);
    }
  }
  return into;
}

/** Whitespace-only differences (incl. padding inside written brackets) and a final period are not distinct forms. */
function canonical(ageben: string): string {
  return ageben
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/([[({<]) /g, "$1")
    .replace(/ ([\])}>])/g, "$1")
    .replace(/\.$/, "");
}

/** A copy of each set, keys and members in their order. */
function copySets(map: Map<string, Set<string>>): Map<string, Set<string>> {
  return new Map([...map].map(([key, set]) => [key, new Set(set)]));
}

const lines = [...new Set(docLines("docs/grammar"))];
const bare = buildGlossIndex(tables);
const index: GlossIndex = { ...bare, forms: copySets(bare.forms), roots: copySets(bare.roots) };
/** Each doc line's parse, as the gloss path parses it (`parseForGloss`), read from the corpus cache for the index and the corpus test's gloss. */
const parses = new Map(lines.map((line) => [line, tryCorpusParse(normalizeAgeben(line), tables)] as const));
indexLineForms(index, lines, tables, parses);

/** Doc lines the bare index (no doc lines) does not spell (`npm run spell-docs`). Only falls: lower it when a spell unit lands. */
const SPELL_MISS_CEILING = 0;

function roundTrip(ageben: string): string {
  return glossToAgeben(morphGlossLine(ageben, tables), tables, index);
}

describe("glossToAgeben", () => {
  it("rebuilds each spec example exactly", () => {
    for (const ageben of [
      "dedudal en dogudal.",
      "zodozel gorel blazozon gobulol.",
      "glorel blazozon zodozel gorel blalazun.",
      "zedudal zogudal zel zerulal zal vowurol.",
      "zazozon vuhuyol d[zazozon vowurol].",
      "zazozon vuhuyol d@[onuren alazun].",
      "zalazun dazozoln vayebel. zazozor gelazem.",
      "zalazun d^@<iPhone> vayebel.",
      "zalazun d^@[onuren alazun] vayebel.",
      "zahelan d~@[onuren alazun] vozuyel.",
      "zalazun d~^@<iPhone> vayebel.",
      "zedudal zogudal zol { hewem blazozon } vowurol.",
      "zazozon vowurol. zazozor vuhuyol.",
      "zazozon vowurol. zwuzer vuhuyol.",
      "zazozon vayebel dwuzor.",
      "zazozon dalazun vayebel. zwudarx veruvol.",
      "zazozon d[oyobam#|] vezuyol.",
      "glegol z<kimchi> gamezem.",
      "zogozelx gragel.",
      "zogozelx gragel.",
      "zuwenx vowurol.",
      "zazozon vuhuyol d[zazozor vowurol]. dedudal en dogudal.",
      "zazozon abam zahelan vowurol.",
      "zazozon vowurol erol vazuvol.",
    ]) {
      assert.equal(canonical(roundTrip(ageben)), canonical(ageben), ageben);
    }
  });

  // One pass over the corpus checks both: a line the bare index already spells back exactly has lost nothing in its
  // gloss, so only the others are spelled again with the docs' own forms, which must give the line back exactly.
  it("round-trips every morph-glossed example in docs/grammar, and the bare index spells each", () => {
    const failures: string[] = [];
    const unspelled: string[] = [];
    for (const ageben of lines) {
      let gloss: string;
      try {
        const parsed = parses.get(ageben);
        gloss = morphGlossLine(ageben, tables, parsed ? { parsed } : {});
      } catch {
        continue; // Unknown words are reported by lint:ageben, not here.
      }
      try {
        if (canonical(glossToAgeben(gloss, tables, bare)) === canonical(ageben)) continue;
      } catch {
        unspelled.push(ageben);
      }
      try {
        const back = glossToAgeben(gloss, tables, index);
        if (canonical(back) !== canonical(ageben)) failures.push(`${ageben} → ${gloss} → ${back}`);
      } catch (error) {
        failures.push(`${ageben} → ${gloss} → ${(error as Error).message}`);
      }
    }
    assert.deepEqual(failures, []);
    assert.ok(unspelled.length <= SPELL_MISS_CEILING, `${unspelled.length} doc lines do not spell with the bare index (ceiling ${SPELL_MISS_CEILING}); run npm run spell-docs`);
  });

  it("spells a hosted bl- word with no doc line to copy it from", () => {
    for (const ageben of [
      "zexual blahaval vezuvel.",
      "zazozon vowurol halam blahaval.",
      "zodozel gaham blahaval vezuvel.",
      "zazozon vowurol halam blalazun.",
      "yel hewem blar zazozon vowurol.",
      "zazozon vehohel el blohahal. zexual blohahar vezuvel.",
    ]) {
      assert.equal(canonical(glossToAgeben(morphGlossLine(ageben, tables), tables, bare)), canonical(ageben), ageben);
    }
  });

  it("spells a number word with no doc line to copy it from, in the writing its gloss names", () => {
    const cases: [string, string][] = [
      ["z-three | v-sleep", "zragel vezuvel"],
      ["z-book | g-2nd", "zanal grodol"],
      ["z-cat | g-twelve", "zogozel g+12"],
      ["z-cat | g-eleven.spelled", "zogozel grababal"],
      ["z-cat | g-three.short", "zogozel g+3"],
      ["z-cat | g-three.about", "zogozel gragem"],
      ["z-cat | g-twelve.about", "zogozel g~+12"],
      ["z-book | g-2nd.named", "zanal grodon"],
      ["z-minus-three | v-sleep", "zrugel vezuvel"],
      ["z-Alazun | d-three | v-see . z-Azozon | d-←three | v-see", "zalazun dragel vayebel. zazozon drager vayebel"],
    ];
    for (const [gloss, ageben] of cases) assert.equal(glossToAgeben(gloss, tables, bare), ageben, gloss);
  });

  it("spells a digitless scale word and a mid-word x compound with no doc line to copy them from", () => {
    const cases: [string, string][] = [
      ["[z-Azozon | z-Alazun | z-rank/more | g-amount] | v-walk", "zazozon zalazun zol gral vowurol"],
      ["[z-Azozon | z-Alazun | z-rank/more | g-amount.about] | v-walk", "zazozon zalazun zol gram vowurol"],
      ["[z-Azozon | z-Alazun | z-rank/more | h-how-often] | v-walk", "zazozon zalazun zol hral vowurol"],
      ["[z-Azozon | th-plan-itinerary | z-rank/more | b-later] | v-arrival", "zazozon thagom zol bral vavurol"],
      ["z-peanut-x-butter", "zuwedaxubudal"],
      ["d-peanut-x-butter", "duwedaxubudal"],
      ["z-triviality-x-compliment", "zuwedaxubudam"],
      ["[z-tea | g-third-of] | v-sit", "zedudal grugel vehohel"],
      ["[z-tea | g-half-of] | v-sit", "zedudal grudol vehohel"],
      ["[z-tea | g-two | g-third-of] | v-sit", "zedudal gradol grugel vehohel"],
      ["[z-tea | g-one-12th-of] | v-sit", "zedudal g-12 vehohel"],
    ];
    for (const [gloss, ageben] of cases) {
      const spelled = glossToAgeben(gloss, tables, bare);
      assert.equal(spelled, ageben, gloss);
      assert.equal(morphGlossLine(spelled, tables), gloss, ageben);
    }
  });

  it("spells an overlay on -r and a digitless number with no doc line to copy them from", () => {
    const cases: [string, string][] = [
      ["th-PATTERN.weak | v-rain", "thubor verulal"],
      ["th-MAY-who-knows | v-rain", "thomar verulal"],
      // A resumed as-of word, glossed apart from a hosted one (as-of.md#as-of).
      ["x-Azozon | h-RESIDUE | h-←as-of.ledger | v-walk", "xazozon haram henar vowurol"],
      ["x-Azozon | h-RESIDUE | th-←as-of.ledger | v-walk", "xazozon haram thenar vowurol"],
      ["x-Azozon | h-RESIDUE | h-←as-of.bookmark | v-walk", "xazozon haram hunor vowurol"],
      ["[th-PATTERN | bl-later] | v-rain", "thubom blral verulal"],
      ["[th-PATTERN | bl-earlier] | v-rain", "thubom blrul verulal"],
      ["[th-PATTERN | bl-later.about] | v-rain", "thubom blram verulal"],
      ["[th-CLUES | bl-+-e-] | v-rain", "theyom blrawul verulal"],
      ["[th-CLUES | bl-+-e-.about] | v-rain", "theyom blrawum verulal"],
      // A holder on its seam: a name, a resume, a kind with -x, the generic pronoun, MAY.
      ["z-Alazun | th-CLUES.strong-Azozon | v-departure", "zalazun theyolazozon vudurul"],
      ["z-Azozon | v-walk . z-Alazun | th-CLUES-←Azozon | v-departure", "zazozon vowurol. zalazun theyomazozor vudurul"],
      ["z-Alazun | th-CLUES-person-x | v-departure", "zalazun theyomeyelx vudurul"],
      ["th-CLUES-ONE | z-Alazun | v-departure", "theyomeyen zalazun vudurul"],
      ["z-Alazun | th-MAY-Azozon | v-departure", "zalazun thomamazozon vudurul"],
    ];
    for (const [gloss, ageben] of cases) {
      const spelled = glossToAgeben(gloss, tables, bare);
      assert.equal(spelled, ageben, gloss);
      assert.equal(morphGlossLine(spelled, tables), gloss, ageben);
    }
  });

  it("spells a built word with no doc line to copy it from", () => {
    const cases: [string, string][] = [
      // Role words on each ending, with a stem compound.
      ["z-episode-agent-teach | v-run", "zwuzeduyol veruvol"],
      ["z-except-episode-agent-teach | v-run", "zwuazeduyol veruvol"],
      ["d-episode-manner-walk | v-see", "dwuhowurol vayebel"],
      ["h-role-agent-teach", "hwozeduyol"],
      ["z-episode-agent-dog-x-walk | v-run", "zwuzodozexowurol veruvol"],
      // Hook prefixes: a zone hook, a stem compound, a hook-compound stem, label reach, and a resume.
      ["z-against-x-fight | v-walk . z-←against-x-fight | v-sleep", "zuoxuvuvul vowurol. zuoxuvuvur vezuvel"],
      ["g-contrary-to-x-wind", "guomxawulol"],
      ["g-against-x-house-x-walk", "guoxohahaxowurol"],
      ["g-against-x-leave", "guoxowurolul"],
      ["z-against-x-fight-th-role", "zuoxuvuvuthol"],
      // Numeric prefixes: a count, the `mx` seam, a rank, a source number, a digitless kind.
      ["z-Azozon | d-two-x-commitment | v-see", "zazozon dradoxabewom vayebel"],
      ["z-Azozon | d-three.about-x-speech | v-see", "zazozon dragemxezuyol vayebel"],
      ["z-Alazun | d-1st-x-draft | v-write", "zalazun drobaxobewom varuyol"],
      ["z-Azozon | d-_1-x-petri-dish | v-see", "zazozon drebaxubewal vayebel"],
      ["z-quasi-x-friend", "zruwuxahuyayel"],
      // Label seams on a verb.
      ["z-Azozon | v-misstate-th-role", "zazozon venumuthol"],
      ["z-Alazun | v-misstate-th-toward-role", "zalazun venumuthoel"],
      ["z-speaker | v-tell-th-outside-role | b-listener", "zuwen vezuyothuol bawan"],
      // Listed hook-compound verbs.
      ["z-Azozon | d-station | v-leave", "zazozon dezahol vowurolul"],
      ["z-Azozon | d-catastrophe | v-traverse", "zazozon dabowum vowuroluol"],
      ["z-Alazun | d-tea | v-serve", "zalazun dedudal vowurolel"],
    ];
    for (const [gloss, ageben] of cases) {
      const spelled = glossToAgeben(gloss, tables, bare);
      assert.equal(spelled, ageben, gloss);
      assert.equal(morphGlossLine(spelled, tables), gloss, ageben);
    }
  });

  it("spells a sake word with no doc line to copy it from", () => {
    const cases: [string, string][] = [
      // Met, motive, unmet and ought, each on its own grain ending.
      ["z-Alazun | v-sing | th-understanding-met-immediate", "zalazun vozuyel thowethar"],
      ["z-Azozon | v-walk | th-autonomy-motive-lasting", "zazozon vowurol thunathol"],
      ["z-book | g-understanding-unmet-passing", "zanal gowethur"],
      ["z-Alazun | v-cook | [th-pleasure-ought-tryout | bl-←episode-agent.self]", "zalazun vuguyol thodether blwuzor"],
      // A plural, and feeling tails: a two-vowel urge on w-, and on th-.
      ["z-candle | g-beneficence-motive-immediate-x", "zagewol gewathorx"],
      ["z-memo | [w-beneficence-met-lasting-RELEASING-FLEETING | g-stimulus]", "zonal wewathaluar goyom"],
      ["th-purpose-unmet-irreversible-HELD-SETTLED", "thurothulael"],
    ];
    for (const [gloss, ageben] of cases) {
      const spelled = glossToAgeben(gloss, tables, bare);
      assert.equal(spelled, ageben, gloss);
      assert.equal(morphGlossLine(spelled, tables), gloss, ageben);
    }
  });

  it("spells a number word by its label's structure, a letter code and a greeting with no doc line to copy them from", () => {
    const cases: [string, string][] = [
      // Markers and digitless exponents, spoken when one digit or none.
      ["z-cat | g-3rd-from-end", "zogozel gruogel"],
      ["z-book | g-12th-from-end", "zanal g#-12"],
      ["z-book | g-negative-label-3", "zanal gruegel"],
      ["z-book | g-plus-minus-2", "zanal gruadol"],
      ["z-book | g-plus-infinity.about", "zanal grawam"],
      ["z-book | g-minus-infinity", "zanal gruwal"],
      ["z-book | g-#-e3", "zanal growagel"],
      ["z-book | g-+-1e.about", "zanal grabawam"],
      // A bare `rua` / `rue` glosses as its marker, and keeps a digitless exponent.
      ["z-book | g-+-", "zanal grual"],
      ["z-book | g-_-", "zanal gruel"],
      ["z-book | g-+--e-.about", "zanal gruawum"],
      ["z-book | g-_--e-", "zanal gruewul"],
      // Percent, decimal and exponent bodies, written.
      ["z-book | g-12yo", "zanal g+12%"],
      ["z-book | g-4.5", "zanal g+4.5"],
      ["z-book | g-3e9", "zanal g+3e9"],
      // Codes: digit fields, letter codes in each writing.
      ["z-Alazun | d-_123,45 | v-see", "zalazun d_123,45 vayebel"],
      ["z-Alazun | d-_gz.named | v-see", "zalazun d@_gz vayebel"],
      ["z-Alazun | d-_gz.named.spelled | v-see", "zalazun dregozun vayebel"],
      ["z-Azozon | [d-radio | g-_101.9vm] | v-hear", "zazozon darowel g_101.9vm vebal"],
      ["z-Azozon | [d-radio | g-_101.9vm.spelled] | v-hear", "zazozon darowel grebamobayenavemel vebal"],
      // A calendar date keeps its `_#` (digit-strings.md#time), apart from a clock time.
      ["h-_#22,7 | z-Azozon | v-walk", "h_#22,7 zazozon vowurol"],
      ["h-_#9.spelled | z-Azozon | v-walk", "hroenal zazozon vowurol"],
      ["h-_9 | z-Azozon | v-walk", "h_9 zazozon vowurol"],
      // Digitless `re` and `ruo` (digitless-exponents.md#a-number-with-no-digits, stacked-markers.md).
      ["z-Azozon | [d-dog | g-some-label] | v-see", "zazozon dodozel g_ vayebel"],
      ["z-Azozon | [d-dog | g-some-label.spelled] | v-see", "zazozon dodozel grel vayebel"],
      ["[z-Azozon | g-some-rank-from-end] | v-see", "zazozon gruol vayebel"],
      // Stance numbers, and a numeric prefix with a digitless exponent.
      ["z-Alazun | v-departure | th-80-percent-likely", "zalazun vudurul th+80"],
      ["z-Alazun | th-4th-hand | v-departure", "zalazun throhul vudurul"],
      ["z-Alazun | v-gazillion-x-gold", "zalazun vrabawaxugulol"],
      // Numeric prefixes with a digit or an exponent, each by its kind (numeric-derivation.md).
      ["z-quasi-two-x-reciprocity", "zruwudoxewum"],
      ["z-total-null-x-debt", "zramowaxaram"],
      ["z-minus-zero-e-minus-one-x-debt", "zruwubayamoxaram"],
      ["z-disqualified-x-challenge", "zromowaxamahum"],
      ["z-minus-gazillion-x-disorder", "zrubawaxazulam"],
      ["z-umpteenth-first-x-disorder", "zrobawuxazulam"],
      ["z-three-gazillion-x-disorder", "zragewaxazulam"],
      ["z-magnitude-three-x-love", "zrawagexolamal"],
      ["z-five-e-minus-one-x-debt", "zrawubayazaxaram"],
      ["z-three-percent-x-speech", "zrageyoxezuyol"],
      ["z-negative-label-1-x-speech", "zruebaxezuyol"],
      ["z-3,000-x-speech", "zragethemomomoxezuyol"],
      // A prefix on `/th/` or `/h/` keeps the label it has on any role letter.
      ["th-three-x-speech", "thragexezuyol"],
      ["h-minus-zero-x-effort", "hrumoxuzubam"],
      // A name with a greeting suffix, with and without a role letter.
      ["y-Azozon-presence", "yazozoxan"],
      ["Azozon-passing", "azozoxun"],
      ["y-Alazun-passing", "yalazuxun"],
    ];
    for (const [gloss, ageben] of cases) {
      const spelled = glossToAgeben(gloss, tables, bare);
      assert.equal(spelled, ageben, gloss);
      assert.equal(morphGlossLine(spelled, tables), gloss, ageben);
    }
  });

  it("spells ability words, blanks, laterals, plural and pinned resumes and mentions with no doc line to copy them from", () => {
    const cases: [string, string][] = [
      // Ability on a verb, the hostless ability root, a role word, and a resumed host.
      ["z-Alazun | v-run-unable-modifiable", "zalazun veruvoxel"],
      ["z-Azozon | h-ABIL-unable-irreversible", "zazozon hodaxul"],
      ["z-Ahelan | g-episode-agent-cook-able", "zahelan gwuzuguyoxal"],
      ["z-Azozon | v-run-able . z-Alazun | v-←run-able", "zazozon veruvoxal. zalazun veruvoxar"],
      ["z-Alazun | v-←run-able", "zalazun veruvoxar"],
      // A hosted role word, plural.
      ["[z-Alazun | [th-PATTERN | bl-role-agent-teach-x] | z-rank/more | g-sing]", "zalazun thubom blwozeduyolx zol gozuyel"],
      // Digitless blanks: a fill-ask and some number.
      ["y-question | [d-book-x | g-how-many] | z-Alazun | v-carry", "yel danalx grar zalazun velobal"],
      ["z-Alazun | d-some-amount | v-carry", "zalazun drar velobal"],
      ["y-question | [at | bl-which-place] | z-Azozon | v-walk", "yel el blror zazozon vowurol"],
      // Viewpoint laterals: a name, the listener, a landmark.
      ["z-Alazun | v-walk | h-north-th-Azozon", "zalazun vowurol honuhothazozon"],
      ["y-command | v-run | z-listener | h-south-th-listener", "yol veruvol zawan hazuhothawan"],
      ["z-cat | v-sit | [g-west-th-landmark | bl-tree]", "zogozel vehohel gewuhothel bledalol"],
      // A plural antecedent's resume, a pinned resume, a name compound, a mention.
      ["z-cat-x | v-run . [z-←cat-x | g-three] | v-sit", "zogozelx veruvol. zogozerx gragel vehohel"],
      ["z-Azozon-x | v-sing-x . z-Alazun-x | v-←sing-x", "zazozonx vozuyelx. zalazunx vozuyerx"],
      ["z-file-box-x | g-heavy-x . z-book-x | g-←heavy-x", "zavonalx garolemx. zanalx garolerx"],
      ["z-Azozon-x | v-sing-x . z-Alazun-x | v-←sing", "zazozonx vozuyelx. zalazunx vozuyer"],
      ["z-dog-x | v-walk . d-←dog-x | v-sing", "zodozelx vowurol. dodozerx vozuyel"],
      ["z-←loyalty.pinned | v-walk", "zodozerm vowurol"],
      ["d-←volume.pinned | v-walk", "dugowurm vowurol"],
      ["z-dog-x | v-walk . d-←dog.pinned-x | v-sing", "zodozelx vowurol. dodozerlx vozuyel"],
      ["z-←episode-agent-construct | v-sleep", "zwuzoguyor vezuvel"],
      ["z-←episode-patient-see | v-sleep", "zwudayeber vezuvel"],
      // A role compound's stem in its verb sense.
      ["z-episode-patient-see | v-walk", "zwudayebel vowurol"],
      ["g-episode-patient-see-able", "gwudayebexal"],
      ["z-Ahelan | d-dog | v-see . z-Azozon | d-loyalty | v-carry . z-Ahelan | d-←dog.pinned | v-carry", "zahelan dodozel vayebel. zazozon dodozem velobal. zahelan dodozerl velobal"],
      ["z-Ahelan | d-dog | v-see . z-Azozon | d-loyalty | v-carry . z-Ahelan | d-←loyalty | v-carry", "zahelan dodozel vayebel. zazozon dodozem velobal. zahelan dodozer velobal"],
      ["z-Ahelan-x-Azozon | v-walk", "zahelaxazozon vowurol"],
      ["[gl-MENTION | z-CITE[d-cat]] | g-big", "glegol z[dogozel] gelazem"],
      ["z-Azozon | d-CITE[?Azozon] | v-tell", "zazozon d[?azozon] vezuyol"],
    ];
    for (const [gloss, ageben] of cases) {
      const spelled = glossToAgeben(gloss, tables, bare);
      assert.equal(spelled, ageben, gloss);
      assert.equal(morphGlossLine(spelled, tables), gloss, ageben);
    }
  });

  it("rejects a gloss no Ageben line produces", () => {
    assert.throws(() => glossToAgeben("z-dog | v-not-a-real-sense", tables, index));
  });

  it("rejects a stray bracket instead of looping (a role letter on a bracket)", () => {
    assert.throws(() => glossToAgeben("y-command | d-[red | dog] | v-construct", tables, index), /unbalanced bracket/);
  });
});

describe("fillAskGloss", () => {
  it("glosses a join word as the blank it asks for, and nothing else as one", () => {
    assert.equal(fillAskGloss("zar", tables), "z-wh");
    assert.equal(fillAskGloss("gur", tables), "g-wh-else");
    assert.equal(fillAskGloss("zodozel", tables)?.endsWith("wh"), false);
  });

  it("gives each asked stance join its own label, which spells back alone (verb-and-stance-joins.md#standalone-stance-joins)", () => {
    const asked = ["thar", "thur", "thaor", "thuar", "thuor", "thaer", "thoer", "thuer"];
    const labels = asked.map((surface) => fillAskGloss(surface, tables));
    assert.deepEqual(labels, [
      "th-why",
      "th-why-else",
      "th-what-settles-it",
      "th-what-overall-take",
      "th-what-objection",
      "th-how-to-take-it",
      "th-torn-between-what",
      "th-ruled-out-what",
    ]);
    for (const surface of asked) assert.equal(canonical(roundTrip(`yel ${surface} zazozon vowurol.`)), canonical(`yel ${surface} zazozon vowurol.`), surface);
  });
});

describe("restrictorGloss", () => {
  it("glosses a restrictor by whether occasions come before it", () => {
    assert.equal(restrictorGloss("hal", tables, true), "h-only-when");
    assert.equal(restrictorGloss("hal", tables, false), "h-never");
    assert.equal(restrictorGloss("wual", tables, false), "w-always");
    assert.equal(restrictorGloss("hoexual", tables, false), "h-toward-x-always");
    assert.equal(restrictorGloss("huexual", tables, false), "h-through-x-always");
    assert.equal(restrictorGloss("hamxual", tables, false), "h-amid-x-always");
    assert.equal(restrictorGloss("hoemxual", tables, false), "h-in-the-direction-of-x-always");
  });
});
