import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { houseTables } from "../lint/practice-fixtures.js";
import { type CanonicalReadings, canonicalReadings, canonicalText, compareCanonical, diffCanonical, type ReadingsDiff, sameReadings } from "./equal.js";
import { readText } from "./read.js";
import type { Reading } from "./types.js";
import { ab } from "../ageben-marks.js";

/** Tables whose lexicon throws a `TypeError`: a bug, not a parse rejection. */
const broken = (tables: ClassifyTables): ClassifyTables =>
  new Proxy(tables, {
    get(target, prop, receiver) {
      if (prop === "published") throw new TypeError("broken tables");
      return Reflect.get(target, prop, receiver);
    },
  });

/** A verdict table's rows as `[a, b, verdict]`, so a failing row names its pair. */
type Row = [a: string, b: string, verdict: string];
const verdicts = (rows: Row[], tables: ClassifyTables): Row[] => rows.map(([a, b]) => [a, b, sameReadings(a, b, tables).verdict]);

/** Ported from the retired reading-equivalence lint test, with the tables that lint loaded. */
describe("sameReadings: the practice-item cases", () => {
  const tables = houseTables();

  it("gives each pair its verdict", () => {
    const rows: Row[] = [
      // A legal reordering; an explicit yal against the omitted one.
      [ab("zahelan dazozon vayebel."), ab("dazozon vayebel zahelan."), "same"],
      [ab("zahelan dazozon vayebel."), ab("yal zahelan dazozon vayebel."), "same"],
      // An explicit yal beside a cite against the omitted one: a quote is never in a pair (interpreter.md#pair-table).
      [ab("zalazun v[vezohul]."), ab("yal zalazun v[vezohul]."), "same"],
      [ab("zalazun d[zodozel vowurol] varuyol."), ab("yal zalazun d[zodozel vowurol] varuyol."), "same"],
      // A role pointer against a resume of the same one.
      [ab("zazozon vowurol. zwuzer vehohel."), ab("zazozon vowurol. zazozor vehohel."), "same"],
      // A role pointer keeps its reach other than u (role-parts.md#reach), not its pointer vowel
      // (pronouns.md#whoever-it-was).
      [ab("zazozon vowurol. zwozer vehohel."), ab("zazozon vowurol. zwuzer vehohel."), "different"],
      [ab("zazozon vowurol. zwozer vehohel."), ab("zazozon vowurol. zazozor vehohel."), "different"],
      [ab("zazozon vowurol. zahelan dwozem vayebel."), ab("zazozon vowurol. zahelan dwuzem vayebel."), "different"],
      [ab("dugedel vayebel. zwuzur veruvol. zwuzer vehohel."), ab("dugedel vayebel. zwuzur veruvol. zwuzur vehohel."), "same"],
      // A pointer that names an unsaid part keeps the part, so it is neither another part's pointer nor the event
      // (pronouns.md#whoever-it-was); so does a content pointer with no word to read, and a state pointer, which is
      // not the participant (role-parts.md#content-of-the-event). The event pointer is the event noun resumed.
      // A list that fills a relation word's `/b/` compares by its members, in order, each with its own adjectives.
      [ab("zazozon hewem blodozel blogozel bal vowurol."), ab("zazozon hewem blodozel blazozon bal vowurol."), "different"],
      [ab("zazozon hewem blodozel gelazem blogozel bal vowurol."), ab("zazozon hewem blodozel blogozel gelazem bal vowurol."), "different"],
      [ab("vayebel. zwuzur veruvol."), ab("vayebel. zwudur veruvol."), "different"],
      [ab("dugedel vayebel. zwuzur veruvol."), ab("dugedel vayebel. zayeber veruvol."), "different"],
      [ab("zazozon vowurol. zahelan dwuher vayebel."), ab("zazozon vowurol. zahelan dwuwer vayebel."), "different"],
      [ab("zazozon vowurol. zahelan dwuher vayebel."), ab("zazozon vowurol. zahelan dwuver vayebel."), "different"],
      [ab("zazozon vowurol. zahelan dwuher vayebel."), ab("zazozon vowurol. zahelan dwuhur vayebel."), "same"],
      [ab("zazozon vowurol. zahelan dwuhel vayebel."), ab("zazozon vowurol. zahelan dwuwel vayebel."), "different"],
      [ab("zazozon veruvol. zahelan dwuger vayebel."), ab("zazozon veruvol. zahelan dwuzer vayebel."), "different"],
      [ab("zazozon vowurol. zahelan dwuver vayebel."), ab("zazozon vowurol. zahelan dowuror vayebel."), "same"],
      // A new one on -l copies only the noun, so its reach changes nothing (role-parts.md#reach).
      [ab("zodozel vowurol. zwozel veruvol."), ab("zodozel vowurol. zwuzel veruvol."), "same"],
      [ab("zazozon dugedel vayebel. zahelan dwodel vayebel."), ab("zazozon dugedel vayebel. zahelan dwudel vayebel."), "same"],
      // A hook phrase or an adverb moved as a whole.
      [ab("zazozon vowurol el blalazun."), ab("el blalazun zazozon vowurol."), "same"],
      [ab("zazozon hehohel hayebel vowurol."), ab("hehohel zazozon hayebel vowurol."), "same"],
      // A number's spelled and shorthand writing match, not another value or ending
      // (number-markers.md#writing-preferred-shorthand); a count matches by its value, however its exponent and groups
      // write it (digitless-exponents.md#exponents, #group-separator), but a hyperbole or a bare magnitude is no count.
      [ab("zogozel gragel vezuvel."), ab("zogozel g+3 vezuvel."), "same"],
      [ab("zogozel grabadom vezuvel."), ab("zogozel g~+12 vezuvel."), "same"],
      [ab("zragel vezuvel."), ab("z+3 vezuvel."), "same"],
      [ab("zanal grodol."), ab("zanal g#2."), "same"],
      [ab("zogozelx g+3e0 vuzuvem."), ab("zogozelx gragel vuzuvem."), "same"],
      [ab("z+3e0 vezuvel."), ab("zragel vezuvel."), "same"],
      [ab("zogozelx g+5e3,860 vuzuvem."), ab("zogozelx g+5860 vuzuvem."), "same"],
      [ab("zogozelx g+4e3 vuzuvem."), ab("zogozelx g+4000 vuzuvem."), "same"],
      [ab("zogozel g+3e0 vezuvel."), ab("zogozel gragem vezuvel."), "different"],
      [ab("zogozel g+3e vezuvel."), ab("zogozel g+3 vezuvel."), "different"],
      [ab("zogozel g+e3 vezuvel."), ab("zogozel g+1000 vezuvel."), "different"],
      [ab("zogozel gragel vezuvel."), ab("zogozel gragem vezuvel."), "different"],
      [ab("zogozel gragel vezuvel."), ab("zogozel grodol vezuvel."), "different"],
      [ab("zragel vezuvel."), ab("zrahul vezuvel."), "different"],
      // A numeric prefix's part count matches by its value too (numeric-derivation.md#part-count-with-exponent), keeping
      // its marker, a bare magnitude, a zero count's exponent (#zero-exponent-derivation) and its root apart.
      [ab("zalazun drawageyagexobeval vayebel."), ab("zalazun dragethemomomoxobeval vayebel."), "same"],
      [ab("zrawubayadozaxonom vayebel."), ab("zradoyezaxonom vayebel."), "same"],
      [ab("zruwageyagexobeval vayebel."), ab("zrugethemomomoxobeval vayebel."), "same"],
      [ab("zruwageyagexobeval vayebel."), ab("zrawageyagexobeval vayebel."), "different"],
      [ab("zrawagexadowem vayebel."), ab("zrabamomomoxadowem vayebel."), "different"],
      [ab("zramoxaram vayebel."), ab("zrumoxaram vayebel."), "different"],
      [ab("zrawubayamoxobevam vayebel."), ab("zramoxobevam vayebel."), "different"],
      [ab("zradoyezaxonom vayebel."), ab("zradoyezaxaram vayebel."), "different"],
      // A digit string's plural label does not match the bare one (digit-strings.md#plural-labels).
      [ab("zazozon vowurol herom bl_90x.", "zazozon vowurol herom"), ab("zazozon vowurol herom bl_90x.", "zazozon vowurol herom"), "same"],
      [ab("zazozon vowurol herom bl_90x.", "zazozon vowurol herom"), ab("zazozon vowurol herom bl_90.", "zazozon vowurol herom"), "different"],
      [ab("z_90x vowurol."), ab("z_90 vowurol."), "different"],
      // A resume against a new noun of the same kind.
      [ab("zazozon vehohel. zazozon vayebel."), ab("zazozon vehohel. zazozor vayebel."), "different"],
      // A pointer in -l or -m against one in -r.
      [ab("zazozon dalazun vayebel. zahelan dwudel vayebel."), ab("zazozon dalazun vayebel. zahelan dwuder vayebel."), "different"],
      [ab("zazozon dalazun vayebel. zahelan dwuzem vayebel."), ab("zazozon dalazun vayebel. zahelan dwuzer vayebel."), "different"],
      // A hosted -r join against another series (joins.md#unspecified-member-r-phrase).
      [ab("thahum blar"), ab("thahum bler"), "different"],
      [ab("yel thovam blar zawan vowurol."), ab("yel thovam blur zawan vowurol."), "different"],
      [ab("zazozon vowurol huan blar."), ab("zazozon vowurol huan blur."), "different"],
      // Closed `gal` after an adjective row is the bare row; `gam` adds *(and possibly more)*
      // (joins.md#unspecified-member-r-phrase).
      [ab("zodozel gonumul gelazem gal vowurol."), ab("zodozel gonumul gelazem vowurol."), "same"],
      [ab("zodozel gonumul gelazem gam vowurol."), ab("zodozel gonumul gelazem vowurol."), "different"],
      // A role compound against the event's own resume.
      [ab("zazozon vehohel. zwuzehoher vowurol."), ab("zazozon vehohel. zehoher vowurol."), "different"],
      // Swapped hook sides or swapped hooks.
      [ab("zazozon el zalazun vayebel."), ab("zalazun el zazozon vayebel."), "different"],
      [ab("ul blalazun zazozon ol blahelan vowurol."), ab("ol blalazun zazozon ul blahelan vowurol."), "different"],
      // Reordered /h/ words before a restrictor: the frame holds its occasion list in text order; an /h/ occasion word
      // right before a restrictor is its occasion, after it a word of the clause (restrictors.md#only-when-never-hal).
      [ab("zazozon hehohel hayebel huol vowurol."), ab("zazozon hayebel hehohel huol vowurol."), "different"],
      [ab("zazozon vowurol herulal hual."), ab("zazozon herulal hual vowurol."), "same"],
      // Swapped role letters, a resume in another slot, a different root, another speech act.
      [ab("zahelan dazozon vayebel."), ab("zazozon dahelan vayebel."), "different"],
      [ab("zazozon vehohel. dazozon vayebel."), ab("zazozon vehohel. zazozor vayebel."), "different"],
      [ab("zahelan dazozon vayebel."), ab("zahelan dalazun vayebel."), "different"],
      [ab("zahelan dazozon vayebel."), ab("yam zahelan dazozon vayebel."), "different"],
      // A whole-clause frame over a term's denial: the omitted act stays over a denied verb, as a written yal is, and a
      // say word orders over the denied verb wherever it sits.
      [ab("zazozon vowurol vul."), ab("yal zazozon vowurol vul."), "same"],
      [ab("zazozon hwuvam vowurol vul."), ab("yal zazozon hwuvam vowurol vul."), "same"],
      [ab("zazozon hwuvam vowurol vul."), ab("hwuvam zazozon vowurol vul."), "same"],
      [ab("zazozon hwuvam vowurol vul."), ab("zazozon vowurol vul hwuvam."), "same"],
    ];
    assert.deepEqual(verdicts(rows, tables), rows);
  });

  it("reports which side does not parse", () => {
    const result = sameReadings(ab("zahelan dazozon vayebel."), ab("zahelan vayebel azozon."), tables);
    assert.equal(result.verdict, "different");
    assert.match(result.error ?? "", ab(/^zahelan vayebel azozon\.:/));
  });

  it("throws on a failure that is not a parse rejection, never reading it as different", () => {
    assert.throws(() => sameReadings(ab("zahelan dazozon vayebel."), ab("zahelan dazozon vayebel."), broken(tables)), /broken tables/);
  });
});

describe("sameReadings: the default tables", () => {
  const tables = loadDefaultTables();
  const index = bareGlossIndex(tables);
  const ageben = (gloss: string): string => glossToAgeben(gloss, tables, index);
  const read = (gloss: string): Reading[] => readText(ageben(gloss), tables);

  const EVERY = "[[z-everything | g-dog] | z-tag.A] | [d-cat | d-tag.O] | v-see";
  const SINGLE = "[d-cat | d-tag.O] | [[z-everything | g-dog] | z-tag.A] | v-see";

  it("gives each pair its verdict", () => {
    const held = ab("zalazun theyomazozon vudurul.");
    const dated = ab("zalazun thebam blugorum grugel vudurul.");
    const first = `${ageben(ab("z-Azozon | d-dog | v-see", "Azozon"))}.`;
    const written = ageben(ab("z-Azozon | d-dog | v-see . z-Ahelan | d-dog | v-see", "Azozon", "Ahelan"));
    const named = ab("zazozon dalazun vayebel.");
    const marked = ab("zazozon vezuyol darm gohevem zalazun vehohel.");
    const tagged = ab("zodozel zwal zogozel zwol zam vowurol.");
    const second = ab("zazozon zalazun zal dogozel dodozel wubam dal vayebel.");
    const island = ab("z-Ahelan | SCOPE[h-possibility | d-untruth] | v-see", "Ahelan");
    const therefore = ab("zazozon vowurol. xahom zalazun vowurol.");
    const follows = ab("zazozon vowurol. xahol zalazun vowurol.");
    const rows: Row[] = [
      // Frame order differing is `different` (universals-domains.md: *every dog sees a cat* and *a cat, every dog
      // sees*). Two first mentions by their nouns commute (clause.md#direct-object-d); an *every* phrase or *no dog*
      // keeps its order with each.
      [ageben(EVERY), ageben(SINGLE), "different"],
      [ab("zodozel dogozel vayebel."), ab("dogozel zodozel vayebel."), "same"],
      [ab("zodozel zogozel zal dogozel vayebel."), ab("dogozel zodozel zogozel zal vayebel."), "same"],
      [ab("dogozel zal godozel vayebel."), ab("zal godozel dogozel vayebel."), "different"],
      // *Something* on `-r` is a new one, as a first-mention noun is (joins.md#unspecified-member-r-phrase), so the two
      // commute; *anything* and an *every* phrase keep their order.
      [ab("yal al blar zodozel vezuvel."), ab("zodozel vezuvel al blar."), "same"],
      [ab("dar zodozel vayebel."), ab("zodozel dar vayebel."), "same"],
      [ab("der zodozel vayebel."), ab("zodozel der vayebel."), "different"],
      [ab("dar zual godozel vayebel."), ab("zual godozel dar vayebel."), "different"],
      // FORMER right before a restrictor is no occasion: it covers the restrictor in either order
      // (residue-and-former.md#former-climate).
      [ageben(ab("z-Azozon | h-always | v-sing | h-FORMER", "Azozon")), ageben(ab("z-Azozon | h-FORMER | h-always | v-sing", "Azozon")), "same"],
      // A carried holder compares as a written one (holder.md#naming-a-holder).
      [ab(`${held} zalazun theyomazozon vezuvel.`), ab(`${held} zalazun vezuvel.`), "same"],
      [ab(`${held} zalazun theyom vezuvel.`), ab(`${held} zalazun vezuvel.`), "different"],
      [ab(`${held} yal zalazun vezuvel.`), ab(`${held} zalazun vezuvel.`), "different"],
      // A carried channel compares as a written one, with its offset (evidentiality.md#carry-forward,
      // dated-channel.md#counting-from-now).
      [ab("zalazun thebam vudurul. zalazun thebam veruvol."), ab("zalazun thebam vudurul. zalazun veruvol."), "same"],
      [ab(`${dated} zalazun thebam blugorum grugel veruvol.`), ab(`${dated} zalazun veruvol.`), "same"],
      [ab(`${dated} zalazun thebam veruvol.`), ab(`${dated} zalazun veruvol.`), "different"],
      [ab("zalazun thebam vudurul. yal zalazun veruvol."), ab("zalazun thebam vudurul. zalazun veruvol."), "different"],
      // A carried notional frame compares as a written one (evidentiality.md#carry-forward).
      [ab("zazozon theyum vowurol. zazozon theyum vehohel."), ab("zazozon theyum vowurol. zazozon vehohel."), "same"],
      [ab("zazozon theyum vowurol. zazozon thebam vehohel."), ab("zazozon theyum vowurol. zazozon vehohel."), "different"],
      // The omitted act word brings the order `yal` would.
      [ageben("z-dog | v-walk | th-not"), ageben("y-statement | z-dog | v-walk | th-not"), "same"],
      [ageben("th-concern | z-dog | th-doubt | v-walk"), ageben("y-statement | th-concern | z-dog | th-doubt | v-walk"), "same"],
      // The act a linker or topic carries is the later sentence's own (speech-moves.md#continue-x), as written or omitted.
      [ab("yal zodozel vowurol. xezem zogozel veruvol."), ab("zodozel vowurol. xezem zogozel veruvol."), "same"],
      [ab("yal zodozel vowurol. xazozon zazozon veruvol."), ab("zodozel vowurol. xazozon zazozon veruvol."), "same"],
      // A frame inside an island compares inside it, wherever the island sits.
      [ageben(island), ageben(ab("SCOPE[h-possibility | d-untruth] | z-Ahelan | v-see", "Ahelan")), "same"],
      [ageben(island), ageben(ab("z-Ahelan | h-possibility | d-untruth | v-see", "Ahelan")), "different"],
      // An `-l` pointer brings in a new member as the noun it copies would (joins.md#new-member-in-a-statement), so it
      // compares as the first mention written out; an `-m` pronoun is a share of it.
      [ab(`${first} zahelan dwudel vayebel.`), written, "same"],
      // After a name, `-l` is a new thing that name applies to (pronouns.md#a-new-one): a new member, not the one named.
      [ab(`${named} zahelan dwudel vayebel.`), ab(`${named} zahelan dalazun vayebel.`), "different"],
      [ab(`${first} zahelan dwuder vayebel.`), written, "different"],
      [ab(`${first} zahelan dwudem vayebel.`), ab(`${first} zahelan dwuder vayebel.`), "different"],
      [ab(`${first} zahelan dwudem vayebel.`), ab(`${first} zahelan dwudel vayebel.`), "different"],
      // A speaker attitude and a first-mention noun: the earlier covers the later (feelings.md#speaker-attitude).
      [ab("dadal thevemem vumewel."), ab("thevemem dadal vumewel."), "different"],
      // The open stand-in's /ɡ/ word is part of the link, wherever it sits (stand-in-vowels.md#stand-in).
      [marked, ab("zazozon vezuyol glohevem darm zalazun vehohel."), "same"],
      [marked, ab("zazozon vezuyol darm zalazun vehohel."), "different"],
      // A role compound keeps its reach vowel on -r (roles.md#this-instance-r: zwozeduyor, the one teaching in their
      // practiced role).
      [ab("zazozon veduyol. zwozeduyor vezuvel."), ab("zazozon veduyol. zwuzeduyor vezuvel."), "different"],
      [ab("zazozon veduyol. zwozeduyor vezuvel."), ab("zazozon veduyol. zwozeduyor vezuvel."), "same"],
      // *Can* built into an adjective or role word matches oda on /w/ before the plain word, by its vowel
      // (can-and-cant.md#ability-fallback).
      [ab("zalazun gwuzaruyoxam."), ab("zalazun wodaxam gwuzaruyom."), "same"],
      [ab("zazozon dogozel guzemexam vayebel."), ab("zazozon dogozel wodaxam guzemem vayebel."), "same"],
      [ab("zalazun gwuzaruyoxam."), ab("zalazun gwuzaruyoxom."), "different"],
      // The same word as a quality (can-and-cant.md#can-xa): *is able to sing* is *can sing*; the plain words stay apart.
      [ab("zazozon gozuyexal."), ab("zazozon vozuyexal."), "same"],
      [ab("zazozon wodaxal gozuyel."), ab("zazozon vozuyexal."), "same"],
      [ab("zazozon gayebexul."), ab("zazozon vayebexul."), "same"],
      [ab("zazozon gozuyexal."), ab("zazozon vozuyexol."), "different"],
      [ab("zazozon gozuyexal."), ab("zazozon gozuyel."), "different"],
      [ab("zazozon gozuyel."), ab("zazozon vozuyel."), "different"],
      [ab("zazozon gwozeduyoxal."), ab("zazozon veduyoxal."), "different"],
      [ab("zazozon dogozel guzemexam vayebel."), ab("zazozon dogozel gozuyexam vayebel."), "different"],
      // The closed *if* and *only if* hinges make the same claim as thewum (because-and-iff.md#closed-hinges), on /th/,
      // on a noun's /ɡ/ word and as a /ɡ/ predicate; a closed time hinge keeps its own reading.
      [ab("zazozon vowurol thohel blarl zalazun vezuvel."), ab("zazozon vowurol thewum blarl zalazun vezuvel."), "same"],
      [ab("zazozon vowurol thebel blerulal."), ab("zazozon vowurol thohel blerulal."), "same"],
      [ab("zalazun dowurol gohel blozulul vayebel."), ab("zalazun dowurol gewum blozulul vayebel."), "same"],
      [ab("zerulal gohel blugalal."), ab("zerulal gewum blugalal."), "same"],
      [ab("zerulal gebel blugalal."), ab("zerulal gohel blugalal."), "same"],
      [ab("zerulal gohel blugalal."), ab("zerulal gohem blugalal."), "different"],
      [ab("zazozon vowurol thohel blerulal."), ab("zazozon vowurol thohem blerulal."), "different"],
      [ab("zazozon vowurol herol blozulul."), ab("zazozon vowurol herom blozulul."), "different"],
      // On the meaning view, a join word compares by the values it is read with (clause-sequence.md#clause-sequence).
      [ab("zazozon vehohel xun zazozor vowurol."), ab("zazozon vehohel xan zazozor vowurol vul."), "same"],
      // A sentence that starts with `xan` links back as one with `xevewom` does, and `xun` denies its clause as `vul` does; a
      // command keeps the difference, since `xevewom` stops nothing (sentence-linkers.md#sentence-linkers).
      [ab("zazozon vowurol. xan zalazun vowurol."), ab("zazozon vowurol. xevewom zalazun vowurol."), "same"],
      [ab("zazozon vowurol. xun zalazun vowurol."), ab("zazozon vowurol. xevewom zalazun vowurol vul."), "same"],
      [ab("zazozon vowurol. xun zalazun theyol vowurol."), ab("zazozon vowurol. xan zalazun theyol vowurol vul."), "same"],
      [ab("zazozon vowurol. xan zalazun vowurol."), ab("zazozon vowurol. zalazun vowurol."), "different"],
      [ab("zazozon vowurol. xan zalazun vowurol."), ab("zazozon vowurol. xahom zalazun vowurol."), "different"],
      [ab("zazozon vowurol. xun zalazun vowurol."), ab("zazozon vowurol. xevewom zalazun vowurol."), "different"],
      [ab("yol vehohel. xan vowurol."), ab("yol vehohel. xevewom vowurol."), "different"],
      [ab("yol vehohel. xun vowurol."), ab("yol vehohel. xevewom vowurol vul."), "different"],
      [ab("yol vehohel. xun vowurol."), ab("yol vehohel. xan vowurol vul."), "same"],
      [ab("yol vehohel. xun vowurol."), ab("yol vehohel. xan vowurol."), "different"],
      // With no verb, `xun` denies the `/ɡ/` word, as `gul` does, in one sentence and past a period.
      [ab("zahelan vowurol. xun zalazun gwuzarul."), ab("zahelan vowurol. xan zalazun gwuzarul gul."), "same"],
      [ab("zahelan vowurol xun zalazun gwuzarul."), ab("zahelan vowurol xan zalazun gwuzarul gul."), "same"],
      // A sentence that starts with `xul` or `xum` denies its own clause (sentence-linkers.md#sentence-linkers).
      [ab("zazozon vowurol. xul zalazun vowurol."), ab("zazozon vowurol. xal zalazun vowurol."), "different"],
      [ab("zazozon vowurol. xul zalazun vowurol."), ab("zazozon vowurol. xun zalazun vowurol."), "different"],
      // A tag pair names both tags, not the first alone (tag-pronouns.md#tag-pairs).
      [ab(`${tagged} zwaor veruvol.`), ab(`${tagged} zwar veruvol.`), "different"],
      [ab(`${tagged} zwaor veruvol.`), ab(`${tagged} zwaor veruvol.`), "same"],
      [ab(`${tagged} zwaor veruvol.`), ab(`${tagged} zwar zwor zam veruvol.`), "same"],
      [ab(`${tagged} zwaor veruvol.`), ab(`${tagged} zwaorx veruvol.`), "different"],
      // wubam on either list or both pairs the same lists (list-structure.md#respectively).
      [second, ab("zazozon zalazun wubam zal dogozel dodozel dal vayebel."), "same"],
      [second, ab("zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel."), "same"],
      [second, ab("zazozon zalazun zal dodozel dogozel wubam dal vayebel."), "different"],
      [second, ab("zazozon zalazun zal dogozel dodozel dal vayebel."), "different"],
      // A tie's names compare in any order, a rank's in text order (rank-joins.md#rank-joins).
      [ab("zazozon zalazun zoel gamahum."), ab("zalazun zazozon zoel gamahum."), "same"],
      [ab("zazozon zalazun zol gamahum."), ab("zalazun zazozon zol gamahum."), "different"],
      // Opening hooks compare in text order, a run after a join in any order (discourse-hooks.md#discourse-placements).
      [ab("zahelan veruvol. er al zalazun vowurol."), ab("zahelan veruvol. al er zalazun vowurol."), "different"],
      [ab("zazozon vowurol xam al el zalazun vezuvel."), ab("zazozon vowurol xam el al zalazun vezuvel."), "same"],
      // `oel`, `uol` and `ual` name the same members in either order, `uel` and `aol` do not (ranges.md#ranges).
      ...[ab("oel"), ab("uol"), ab("ual")].map((hook): Row => [ab(`zazozon ${hook} zahelan vowurol.`), ab(`zahelan ${hook} zazozon vowurol.`), "same"]),
      ...[ab("uel"), ab("aol")].map((hook): Row => [ab(`zazozon ${hook} zahelan vowurol.`), ab(`zahelan ${hook} zazozon vowurol.`), "different"]),
      [ab("zazozon al blurahal g_3 oel g_5 vowurol."), ab("zazozon al blurahal g_5 oel g_3 vowurol."), "same"],
      [ab("zazozon al blurahal g_3 uel g_5 vowurol."), ab("zazozon al blurahal g_5 uel g_3 vowurol."), "different"],
      [ab("zazozon oel zahelan vowurol."), ab("zazozon oel zalazun vowurol."), "different"],
      // A cite's words that are no sentence compare by spelling, in order (spans.md#exact-approximate-proper).
      [ab("zahelan d[ onuren alazun ] vozuyel."), ab("zahelan d[onuren alazun] vozuyel."), "same"],
      [ab("zahelan d[onuren alazun] vozuyel."), ab("zahelan d[alazun onuren] vozuyel."), "different"],
      // A /ɡ/ span describes its noun alike from either side (spans-as-words.md#gl-spans), but not another noun.
      [ab("zodozel g<rouge> vowurol."), ab("gl<rouge> zodozel vowurol."), "same"],
      [ab("zodozel g[odoze] vowurol."), ab("gl[odoze] zodozel vowurol."), "same"],
      [ab("zodozel g(gerulol) vowurol."), ab("gl(gerulol) zodozel vowurol."), "same"],
      [ab("zodozel g<rouge> vowurol."), ab("gl<petit> zodozel vowurol."), "different"],
      [ab("zodozel dogozel g<rouge> vayebel."), ab("gl<rouge> zodozel dogozel vayebel."), "different"],
      // A resumed linker is the same linker again (resume-sense.md#how-english-approximates-r), not the
      // other linker of its root; a topic word on -r returns to the topic its -l sets (topic.md#topic).
      [ab(`${therefore} xahor zahelan vowurol.`), ab(`${therefore} xahom zahelan vowurol.`), "same"],
      [ab(`${follows} xahor zahelan vowurol.`), ab(`${follows} xahol zahelan vowurol.`), "same"],
      [ab(`${follows} xahor zahelan vowurol.`), ab(`${follows} xahom zahelan vowurol.`), "different"],
      // A second resume in a row is still the first linker.
      [ab(`${therefore} xahor zahelan vowurol. xahor zazozon veruvol.`), ab(`${therefore} xahor zahelan vowurol. xahom zazozon veruvol.`), "same"],
      [ab("xodozel. zazozon vowurol. xodozer zahelan vowurol."), ab("xodozel. zazozon vowurol. xodozel zahelan vowurol."), "different"],
      // A citation answer reads as the lettered one (fill-ask-jobs.md#short-replies); a citation said alone, or after
      // an adjective blank, does not.
      [ab("yel zar vowurol. azozon."), ab("yel zar vowurol. zazozon."), "same"],
      [ab("yel bar zazozon vezuyol. alazun."), ab("yel bar zazozon vezuyol. balazun."), "same"],
      [ab("yel zar vowurol. azozon."), ab("yel zar vowurol. bazozon."), "different"],
      [ab("azozon."), ab("zazozon."), "different"],
      [ab("yel gar zodozel. azozon."), ab("yel gar zodozel. zazozon."), "different"],
    ];
    assert.deepEqual(verdicts(rows, tables), rows);
  });

  it("an unsettled pair in two text orders is `unsettled`; in one text order it compares as usual", () => {
    // No pair is unsettled in the pair table today, so the pair is made unsettled here: the reader's `order` entry moves to `unordered`.
    const unsettle = (readings: Reading[]): Reading[] => {
      for (const reading of readings) {
        reading.unordered = reading.order.map((o) => [o.under, o.over]);
        reading.order = [];
      }
      return readings;
    };
    const every = canonicalReadings(unsettle(read(EVERY)), tables);
    const single = canonicalReadings(unsettle(read(SINGLE)), tables);
    const result = compareCanonical(every, single);
    assert.equal(result.verdict, "unsettled");
    assert.equal(result.pairs?.length, 1);
    assert.equal(compareCanonical(every, canonicalReadings(unsettle(read(EVERY)), tables)).verdict, "same");
  });

  it("a speaker attitude and a first-mention noun: the earlier covers the later (feelings.md#speaker-attitude)", () => {
    const order = (text: string): string[] => readText(text, tables)[0]!.order.map((o) => `${o.over.key}>${o.under.key}`);
    // *There is a jar, and I doubt it was found*: the new member comes first and covers the attitude.
    assert.deepEqual(order(ab("dadal thevemem vumewel.")), ["slot:newMember>slot:stance"]);
    // *I doubt that a jar was found*: the attitude comes first and covers the new member.
    assert.deepEqual(order(ab("thevemem dadal vumewel.")), ["slot:stance>slot:newMember"]);
  });
});

describe("diffCanonical: the frames missing, extra and changed", () => {
  const tables = loadDefaultTables();
  const canon = (text: string): CanonicalReadings => canonicalReadings(readText(text, tables), tables);
  const diff = (a: string, b: string): ReadingsDiff => diffCanonical(canon(a), canon(b));
  const none = (result: ReadingsDiff): void => {
    assert.deepEqual([result.missing, result.extra, result.changed, result.sentences], [[], [], [], []]);
  };

  it(ab("a dropped condition is a missing hinge frame (causation.md: thohem)", "thohem"), () => {
    const result = diff(ab("zazozon vowurol thohem blerulal."), ab("zazozon vowurol."));
    assert.deepEqual(
      [result.verdict, result.missing.map((f) => [f.sentence, f.family, f.values["gloss"]]), result.extra, result.changed],
      ["different", [[0, "hinge", "if"]], [], []],
    );
  });

  it("a say word's other answer is a changed frame, by its values (permission-consent.md#say-words)", () => {
    const result = diff(ab("zazozon vowurol hwuvam."), ab("zazozon vowurol hwuvum."));
    // The frame order names its frames by their canonical form, so it differs with the frame.
    assert.deepEqual(
      [result.verdict, result.missing, result.extra, result.sentences],
      ["different", [], [], [{ sentence: 0, fields: ["order"] }]],
    );
    assert.deepEqual(
      result.changed.map((changed) => [changed.family, changed.fields, changed.a.values["answer"], changed.b.values["answer"], changed.a.party]),
      [["say", ["values"], "open", "close", { kind: "speaker" }]],
    );
  });

  it("an added frame is extra", () => {
    const result = diff(ab("zazozon vowurol."), ab("zazozon theyum vowurol."));
    assert.deepEqual(
      [result.verdict, result.extra.map((f) => f.family), result.missing, result.changed],
      ["different", ["notional"], [], []],
    );
  });

  it("a number written two ways differs in nothing (number-markers.md#writing-preferred-shorthand)", () => {
    const result = diff(ab("zogozel gragel vezuvel."), ab("zogozel g+3 vezuvel."));
    assert.equal(result.verdict, "same");
    none(result);
    // A count written with an exponent and groups, against one run of its digits (digitless-exponents.md#group-separator).
    const count = diff(ab("zogozelx g+5e3,860 vuzuvem."), ab("zogozelx g+5860 vuzuvem."));
    assert.equal(count.verdict, "same");
    none(count);
  });

  it("an unsettled pair in two text orders is reported as compareCanonical reports it", () => {
    const glossIndex = bareGlossIndex(tables);
    // As in the sameReadings case above: the reader's `order` entry moves to `unordered`.
    const unsettled = (gloss: string): CanonicalReadings => {
      const readings = readText(glossToAgeben(gloss, tables, glossIndex), tables);
      for (const reading of readings) {
        reading.unordered = reading.order.map((o) => [o.under, o.over]);
        reading.order = [];
      }
      return canonicalReadings(readings, tables);
    };
    const every = unsettled("[[z-everything | g-dog] | z-tag.A] | [d-cat | d-tag.O] | v-see");
    const single = unsettled("[d-cat | d-tag.O] | [[z-everything | g-dog] | z-tag.A] | v-see");
    const result = diffCanonical(every, single);
    assert.equal(result.verdict, "unsettled");
    assert.deepEqual(result.pairs, compareCanonical(every, single).pairs);
    none(result);
  });
});

describe("canonicalText", () => {
  const tables = loadDefaultTables();
  const text = ab("zexual blohahal vezuvel.");

  it("returns from its memo what a fresh read returns", () => {
    const first = canonicalText(text, tables);
    assert.equal(canonicalText(text, tables), first);
    assert.deepEqual(first, canonicalReadings(readText(text, tables), tables));
  });

  it("keeps each text apart", () => {
    assert.notDeepEqual(canonicalText(ab("zexal blohahal vezuvel."), tables), canonicalText(text, tables));
  });

  it("throws a rejection again as a fresh read throws it", () => {
    const thrown = (call: () => unknown): Error => {
      try {
        call();
      } catch (error) {
        return error as Error;
      }
      throw new Error("no throw");
    };
    const fresh = thrown(() => readText("qqq.", tables));
    for (let i = 0; i < 2; i++) {
      const again = thrown(() => canonicalText("qqq.", tables));
      assert.equal(again.constructor, fresh.constructor);
      assert.equal(again.message, fresh.message);
    }
  });
});
