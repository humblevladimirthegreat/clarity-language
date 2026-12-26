import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { houseTables } from "../lint/practice-fixtures.js";
import { type CanonicalReadings, canonicalReadings, canonicalText, compareCanonical, diffCanonical, type ReadingsDiff, sameReadings } from "./equal.js";
import { readText } from "./read.js";
import type { Reading } from "./types.js";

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
      ["zahelan dazozon vayebel.", "dazozon vayebel zahelan.", "same"],
      ["zahelan dazozon vayebel.", "yal zahelan dazozon vayebel.", "same"],
      // An explicit yal beside a cite against the omitted one: a quote is never in a pair (interpreter.md#pair-table).
      ["zalazun v[vezohul].", "yal zalazun v[vezohul].", "same"],
      ["zalazun d[zodozel vowurol] varuyol.", "yal zalazun d[zodozel vowurol] varuyol.", "same"],
      // A role pointer against a resume of the same one.
      ["zazozon vowurol. zwuzer vehohel.", "zazozon vowurol. zazozor vehohel.", "same"],
      // A role pointer keeps its reach other than u (role-parts.md#reach), not its pointer vowel
      // (pronouns.md#whoever-it-was).
      ["zazozon vowurol. zwozer vehohel.", "zazozon vowurol. zwuzer vehohel.", "different"],
      ["zazozon vowurol. zwozer vehohel.", "zazozon vowurol. zazozor vehohel.", "different"],
      ["zazozon vowurol. zahelan dwozem vayebel.", "zazozon vowurol. zahelan dwuzem vayebel.", "different"],
      ["dugedel vayebel. zwuzur veruvol. zwuzer vehohel.", "dugedel vayebel. zwuzur veruvol. zwuzur vehohel.", "same"],
      // A pointer that names an unsaid part keeps the part, so it is neither another part's pointer nor the event
      // (pronouns.md#whoever-it-was); so does a content pointer with no word to read, and a state pointer, which is
      // not the participant (role-parts.md#content-of-the-event). The event pointer is the event noun resumed.
      // A list that fills a relation word's `/b/` compares by its members, in order, each with its own adjectives.
      ["zazozon hewem blodozel blogozel bal vowurol.", "zazozon hewem blodozel blazozon bal vowurol.", "different"],
      ["zazozon hewem blodozel gelazem blogozel bal vowurol.", "zazozon hewem blodozel blogozel gelazem bal vowurol.", "different"],
      ["vayebel. zwuzur veruvol.", "vayebel. zwudur veruvol.", "different"],
      ["dugedel vayebel. zwuzur veruvol.", "dugedel vayebel. zayeber veruvol.", "different"],
      ["zazozon vowurol. zahelan dwuher vayebel.", "zazozon vowurol. zahelan dwuwer vayebel.", "different"],
      ["zazozon vowurol. zahelan dwuher vayebel.", "zazozon vowurol. zahelan dwuver vayebel.", "different"],
      ["zazozon vowurol. zahelan dwuher vayebel.", "zazozon vowurol. zahelan dwuhur vayebel.", "same"],
      ["zazozon vowurol. zahelan dwuhel vayebel.", "zazozon vowurol. zahelan dwuwel vayebel.", "different"],
      ["zazozon veruvol. zahelan dwuger vayebel.", "zazozon veruvol. zahelan dwuzer vayebel.", "different"],
      ["zazozon vowurol. zahelan dwuver vayebel.", "zazozon vowurol. zahelan dowuror vayebel.", "same"],
      // A new one on -l copies only the noun, so its reach changes nothing (role-parts.md#reach).
      ["zodozel vowurol. zwozel veruvol.", "zodozel vowurol. zwuzel veruvol.", "same"],
      ["zazozon dugedel vayebel. zahelan dwodel vayebel.", "zazozon dugedel vayebel. zahelan dwudel vayebel.", "same"],
      // A hook phrase or an adverb moved as a whole.
      ["zazozon vowurol el blalazun.", "el blalazun zazozon vowurol.", "same"],
      ["zazozon hehohel hayebel vowurol.", "hehohel zazozon hayebel vowurol.", "same"],
      // A number's spelled and shorthand writing match, not another value or ending
      // (number-markers.md#writing-preferred-shorthand); a count matches by its value, however its exponent and groups
      // write it (digitless-exponents.md#exponents, #group-separator), but a hyperbole or a bare magnitude is no count.
      ["zogozel gragel vezuvel.", "zogozel g+3 vezuvel.", "same"],
      ["zogozel grabadom vezuvel.", "zogozel g~+12 vezuvel.", "same"],
      ["zragel vezuvel.", "z+3 vezuvel.", "same"],
      ["zanal grodol.", "zanal g#2.", "same"],
      ["zogozelx g+3e0 vuzuvem.", "zogozelx gragel vuzuvem.", "same"],
      ["z+3e0 vezuvel.", "zragel vezuvel.", "same"],
      ["zogozelx g+5e3,860 vuzuvem.", "zogozelx g+5860 vuzuvem.", "same"],
      ["zogozelx g+4e3 vuzuvem.", "zogozelx g+4000 vuzuvem.", "same"],
      ["zogozel g+3e0 vezuvel.", "zogozel gragem vezuvel.", "different"],
      ["zogozel g+3e vezuvel.", "zogozel g+3 vezuvel.", "different"],
      ["zogozel g+e3 vezuvel.", "zogozel g+1000 vezuvel.", "different"],
      ["zogozel gragel vezuvel.", "zogozel gragem vezuvel.", "different"],
      ["zogozel gragel vezuvel.", "zogozel grodol vezuvel.", "different"],
      ["zragel vezuvel.", "zrahul vezuvel.", "different"],
      // A numeric prefix's part count matches by its value too (numeric-derivation.md#part-count-with-exponent), keeping
      // its marker, a bare magnitude, a zero count's exponent (#zero-exponent-derivation) and its root apart.
      ["zalazun drawageyagexobeval vayebel.", "zalazun dragethemomomoxobeval vayebel.", "same"],
      ["zrawubayadozaxonom vayebel.", "zradoyezaxonom vayebel.", "same"],
      ["zruwageyagexobeval vayebel.", "zrugethemomomoxobeval vayebel.", "same"],
      ["zruwageyagexobeval vayebel.", "zrawageyagexobeval vayebel.", "different"],
      ["zrawagexadowem vayebel.", "zrabamomomoxadowem vayebel.", "different"],
      ["zramoxaram vayebel.", "zrumoxaram vayebel.", "different"],
      ["zrawubayamoxobevam vayebel.", "zramoxobevam vayebel.", "different"],
      ["zradoyezaxonom vayebel.", "zradoyezaxaram vayebel.", "different"],
      // A digit string's plural label does not match the bare one (digit-strings.md#plural-labels).
      ["zazozon vowurol herom bl_90x.", "zazozon vowurol herom bl_90x.", "same"],
      ["zazozon vowurol herom bl_90x.", "zazozon vowurol herom bl_90.", "different"],
      ["z_90x vowurol.", "z_90 vowurol.", "different"],
      // A resume against a new noun of the same kind.
      ["zazozon vehohel. zazozon vayebel.", "zazozon vehohel. zazozor vayebel.", "different"],
      // A pointer in -l or -m against one in -r.
      ["zazozon dalazun vayebel. zahelan dwudel vayebel.", "zazozon dalazun vayebel. zahelan dwuder vayebel.", "different"],
      ["zazozon dalazun vayebel. zahelan dwuzem vayebel.", "zazozon dalazun vayebel. zahelan dwuzer vayebel.", "different"],
      // A hosted -r join against another series (joins.md#unspecified-member-r-phrase).
      ["thahum blar", "thahum bler", "different"],
      ["yel thovam blar zawan vowurol.", "yel thovam blur zawan vowurol.", "different"],
      ["zazozon vowurol huan blar.", "zazozon vowurol huan blur.", "different"],
      // Closed `gal` after an adjective row is the bare row; `gam` adds *(and possibly more)*
      // (joins.md#unspecified-member-r-phrase).
      ["zodozel gonumul gelazem gal vowurol.", "zodozel gonumul gelazem vowurol.", "same"],
      ["zodozel gonumul gelazem gam vowurol.", "zodozel gonumul gelazem vowurol.", "different"],
      // A role compound against the event's own resume.
      ["zazozon vehohel. zwuzehoher vowurol.", "zazozon vehohel. zehoher vowurol.", "different"],
      // Swapped hook sides or swapped hooks.
      ["zazozon el zalazun vayebel.", "zalazun el zazozon vayebel.", "different"],
      ["ul blalazun zazozon ol blahelan vowurol.", "ol blalazun zazozon ul blahelan vowurol.", "different"],
      // Reordered /h/ words before a restrictor: the frame holds its occasion list in text order; an /h/ occasion word
      // right before a restrictor is its occasion, after it a word of the clause (restrictors.md#only-when-never-hal).
      ["zazozon hehohel hayebel huol vowurol.", "zazozon hayebel hehohel huol vowurol.", "different"],
      ["zazozon vowurol herulal hual.", "zazozon herulal hual vowurol.", "same"],
      // Swapped role letters, a resume in another slot, a different root, another speech act.
      ["zahelan dazozon vayebel.", "zazozon dahelan vayebel.", "different"],
      ["zazozon vehohel. dazozon vayebel.", "zazozon vehohel. zazozor vayebel.", "different"],
      ["zahelan dazozon vayebel.", "zahelan dalazun vayebel.", "different"],
      ["zahelan dazozon vayebel.", "yam zahelan dazozon vayebel.", "different"],
      // A whole-clause frame over a term's denial: the omitted act stays over a denied verb, as a written yal is, and a
      // say word orders over the denied verb wherever it sits.
      ["zazozon vowurol vul.", "yal zazozon vowurol vul.", "same"],
      ["zazozon hwuvam vowurol vul.", "yal zazozon hwuvam vowurol vul.", "same"],
      ["zazozon hwuvam vowurol vul.", "hwuvam zazozon vowurol vul.", "same"],
      ["zazozon hwuvam vowurol vul.", "zazozon vowurol vul hwuvam.", "same"],
    ];
    assert.deepEqual(verdicts(rows, tables), rows);
  });

  it("reports which side does not parse", () => {
    const result = sameReadings("zahelan dazozon vayebel.", "zahelan vayebel azozon.", tables);
    assert.equal(result.verdict, "different");
    assert.match(result.error ?? "", /^zahelan vayebel azozon\.:/);
  });

  it("throws on a failure that is not a parse rejection, never reading it as different", () => {
    assert.throws(() => sameReadings("zahelan dazozon vayebel.", "zahelan dazozon vayebel.", broken(tables)), /broken tables/);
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
    const held = "zalazun theyomazozon vudurul.";
    const dated = "zalazun thebam blugorum grugel vudurul.";
    const first = `${ageben("z-Azozon | d-dog | v-see")}.`;
    const written = ageben("z-Azozon | d-dog | v-see . z-Ahelan | d-dog | v-see");
    const named = "zazozon dalazun vayebel.";
    const marked = "zazozon vezuyol darm gohevem zalazun vehohel.";
    const tagged = "zodozel zwal zogozel zwol zam vowurol.";
    const second = "zazozon zalazun zal dogozel dodozel wubam dal vayebel.";
    const island = "z-Ahelan | SCOPE[h-possibility | d-untruth] | v-see";
    const therefore = "zazozon vowurol. xahom zalazun vowurol.";
    const follows = "zazozon vowurol. xahol zalazun vowurol.";
    const rows: Row[] = [
      // Frame order differing is `different` (universals-domains.md: *every dog sees a cat* and *a cat, every dog
      // sees*). Two first mentions by their nouns commute (clause.md#direct-object-d); an *every* phrase or *no dog*
      // keeps its order with each.
      [ageben(EVERY), ageben(SINGLE), "different"],
      ["zodozel dogozel vayebel.", "dogozel zodozel vayebel.", "same"],
      ["zodozel zogozel zal dogozel vayebel.", "dogozel zodozel zogozel zal vayebel.", "same"],
      ["dogozel zal godozel vayebel.", "zal godozel dogozel vayebel.", "different"],
      // *Something* on `-r` is a new one, as a first-mention noun is (joins.md#unspecified-member-r-phrase), so the two
      // commute; *anything* and an *every* phrase keep their order.
      ["yal al blar zodozel vezuvel.", "zodozel vezuvel al blar.", "same"],
      ["dar zodozel vayebel.", "zodozel dar vayebel.", "same"],
      ["der zodozel vayebel.", "zodozel der vayebel.", "different"],
      ["dar zual godozel vayebel.", "zual godozel dar vayebel.", "different"],
      // FORMER right before a restrictor is no occasion: it covers the restrictor in either order
      // (residue-and-former.md#former-climate).
      [ageben("z-Azozon | h-always | v-sing | h-FORMER"), ageben("z-Azozon | h-FORMER | h-always | v-sing"), "same"],
      // A carried holder compares as a written one (holder.md#naming-a-holder).
      [`${held} zalazun theyomazozon vezuvel.`, `${held} zalazun vezuvel.`, "same"],
      [`${held} zalazun theyom vezuvel.`, `${held} zalazun vezuvel.`, "different"],
      [`${held} yal zalazun vezuvel.`, `${held} zalazun vezuvel.`, "different"],
      // A carried channel compares as a written one, with its offset (evidentiality.md#carry-forward,
      // dated-channel.md#counting-from-now).
      ["zalazun thebam vudurul. zalazun thebam veruvol.", "zalazun thebam vudurul. zalazun veruvol.", "same"],
      [`${dated} zalazun thebam blugorum grugel veruvol.`, `${dated} zalazun veruvol.`, "same"],
      [`${dated} zalazun thebam veruvol.`, `${dated} zalazun veruvol.`, "different"],
      ["zalazun thebam vudurul. yal zalazun veruvol.", "zalazun thebam vudurul. zalazun veruvol.", "different"],
      // A carried notional frame compares as a written one (evidentiality.md#carry-forward).
      ["zazozon theyum vowurol. zazozon theyum vehohel.", "zazozon theyum vowurol. zazozon vehohel.", "same"],
      ["zazozon theyum vowurol. zazozon thebam vehohel.", "zazozon theyum vowurol. zazozon vehohel.", "different"],
      // The omitted act word brings the order `yal` would.
      [ageben("z-dog | v-walk | th-not"), ageben("y-statement | z-dog | v-walk | th-not"), "same"],
      [ageben("th-concern | z-dog | th-doubt | v-walk"), ageben("y-statement | th-concern | z-dog | th-doubt | v-walk"), "same"],
      // The act a linker or topic carries is the later sentence's own (speech-moves.md#continue-x), as written or omitted.
      ["yal zodozel vowurol. xezem zogozel veruvol.", "zodozel vowurol. xezem zogozel veruvol.", "same"],
      ["yal zodozel vowurol. xazozon zazozon veruvol.", "zodozel vowurol. xazozon zazozon veruvol.", "same"],
      // A frame inside an island compares inside it, wherever the island sits.
      [ageben(island), ageben("SCOPE[h-possibility | d-untruth] | z-Ahelan | v-see"), "same"],
      [ageben(island), ageben("z-Ahelan | h-possibility | d-untruth | v-see"), "different"],
      // An `-l` pointer brings in a new member as the noun it copies would (joins.md#new-member-in-a-statement), so it
      // compares as the first mention written out; an `-m` pronoun is a share of it.
      [`${first} zahelan dwudel vayebel.`, written, "same"],
      // After a name, `-l` is a new thing that name applies to (pronouns.md#a-new-one): a new member, not the one named.
      [`${named} zahelan dwudel vayebel.`, `${named} zahelan dalazun vayebel.`, "different"],
      [`${first} zahelan dwuder vayebel.`, written, "different"],
      [`${first} zahelan dwudem vayebel.`, `${first} zahelan dwuder vayebel.`, "different"],
      [`${first} zahelan dwudem vayebel.`, `${first} zahelan dwudel vayebel.`, "different"],
      // A speaker attitude and a first-mention noun: the earlier covers the later (feelings.md#speaker-attitude).
      ["dadal thevemem vumewel.", "thevemem dadal vumewel.", "different"],
      // The open stand-in's /ɡ/ word is part of the link, wherever it sits (stand-in-vowels.md#stand-in).
      [marked, "zazozon vezuyol glohevem darm zalazun vehohel.", "same"],
      [marked, "zazozon vezuyol darm zalazun vehohel.", "different"],
      // A role compound keeps its reach vowel on -r (roles.md#this-instance-r: zwozeduyor, the one teaching in their
      // practiced role).
      ["zazozon veduyol. zwozeduyor vezuvel.", "zazozon veduyol. zwuzeduyor vezuvel.", "different"],
      ["zazozon veduyol. zwozeduyor vezuvel.", "zazozon veduyol. zwozeduyor vezuvel.", "same"],
      // *Can* built into an adjective or role word matches oda on /w/ before the plain word, by its vowel
      // (can-and-cant.md#ability-fallback).
      ["zalazun gwuzaruyoxam.", "zalazun wodaxam gwuzaruyom.", "same"],
      ["zazozon dogozel guzemexam vayebel.", "zazozon dogozel wodaxam guzemem vayebel.", "same"],
      ["zalazun gwuzaruyoxam.", "zalazun gwuzaruyoxom.", "different"],
      // The same word as a quality (can-and-cant.md#can-xa): *is able to sing* is *can sing*; the plain words stay apart.
      ["zazozon gozuyexal.", "zazozon vozuyexal.", "same"],
      ["zazozon wodaxal gozuyel.", "zazozon vozuyexal.", "same"],
      ["zazozon gayebexul.", "zazozon vayebexul.", "same"],
      ["zazozon gozuyexal.", "zazozon vozuyexol.", "different"],
      ["zazozon gozuyexal.", "zazozon gozuyel.", "different"],
      ["zazozon gozuyel.", "zazozon vozuyel.", "different"],
      ["zazozon gwozeduyoxal.", "zazozon veduyoxal.", "different"],
      ["zazozon dogozel guzemexam vayebel.", "zazozon dogozel gozuyexam vayebel.", "different"],
      // The closed *if* and *only if* hinges make the same claim as thewum (because-and-iff.md#closed-hinges), on /th/,
      // on a noun's /ɡ/ word and as a /ɡ/ predicate; a closed time hinge keeps its own reading.
      ["zazozon vowurol thohel blarl zalazun vezuvel.", "zazozon vowurol thewum blarl zalazun vezuvel.", "same"],
      ["zazozon vowurol thebel blerulal.", "zazozon vowurol thohel blerulal.", "same"],
      ["zalazun dowurol gohel blozulul vayebel.", "zalazun dowurol gewum blozulul vayebel.", "same"],
      ["zerulal gohel blugalal.", "zerulal gewum blugalal.", "same"],
      ["zerulal gebel blugalal.", "zerulal gohel blugalal.", "same"],
      ["zerulal gohel blugalal.", "zerulal gohem blugalal.", "different"],
      ["zazozon vowurol thohel blerulal.", "zazozon vowurol thohem blerulal.", "different"],
      ["zazozon vowurol herol blozulul.", "zazozon vowurol herom blozulul.", "different"],
      // On the meaning view, a join word compares by the values it is read with (clause-sequence.md#clause-sequence).
      ["zazozon vehohel xun zazozor vowurol.", "zazozon vehohel xan zazozor vowurol vul.", "same"],
      // A sentence that starts with `xan` links back as one with `xevewom` does, and `xun` denies its clause as `vul` does; a
      // command keeps the difference, since `xevewom` stops nothing (sentence-linkers.md#sentence-linkers).
      ["zazozon vowurol. xan zalazun vowurol.", "zazozon vowurol. xevewom zalazun vowurol.", "same"],
      ["zazozon vowurol. xun zalazun vowurol.", "zazozon vowurol. xevewom zalazun vowurol vul.", "same"],
      ["zazozon vowurol. xun zalazun theyol vowurol.", "zazozon vowurol. xan zalazun theyol vowurol vul.", "same"],
      ["zazozon vowurol. xan zalazun vowurol.", "zazozon vowurol. zalazun vowurol.", "different"],
      ["zazozon vowurol. xan zalazun vowurol.", "zazozon vowurol. xahom zalazun vowurol.", "different"],
      ["zazozon vowurol. xun zalazun vowurol.", "zazozon vowurol. xevewom zalazun vowurol.", "different"],
      ["yol vehohel. xan vowurol.", "yol vehohel. xevewom vowurol.", "different"],
      ["yol vehohel. xun vowurol.", "yol vehohel. xevewom vowurol vul.", "different"],
      ["yol vehohel. xun vowurol.", "yol vehohel. xan vowurol vul.", "same"],
      ["yol vehohel. xun vowurol.", "yol vehohel. xan vowurol.", "different"],
      // With no verb, `xun` denies the `/ɡ/` word, as `gul` does, in one sentence and past a period.
      ["zahelan vowurol. xun zalazun gwuzarul.", "zahelan vowurol. xan zalazun gwuzarul gul.", "same"],
      ["zahelan vowurol xun zalazun gwuzarul.", "zahelan vowurol xan zalazun gwuzarul gul.", "same"],
      // A sentence that starts with `xul` or `xum` denies its own clause (sentence-linkers.md#sentence-linkers).
      ["zazozon vowurol. xul zalazun vowurol.", "zazozon vowurol. xal zalazun vowurol.", "different"],
      ["zazozon vowurol. xul zalazun vowurol.", "zazozon vowurol. xun zalazun vowurol.", "different"],
      // A tag pair names both tags, not the first alone (tag-pronouns.md#tag-pairs).
      [`${tagged} zwaor veruvol.`, `${tagged} zwar veruvol.`, "different"],
      [`${tagged} zwaor veruvol.`, `${tagged} zwaor veruvol.`, "same"],
      [`${tagged} zwaor veruvol.`, `${tagged} zwar zwor zam veruvol.`, "same"],
      [`${tagged} zwaor veruvol.`, `${tagged} zwaorx veruvol.`, "different"],
      // wubam on either list or both pairs the same lists (list-structure.md#respectively).
      [second, "zazozon zalazun wubam zal dogozel dodozel dal vayebel.", "same"],
      [second, "zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel.", "same"],
      [second, "zazozon zalazun zal dodozel dogozel wubam dal vayebel.", "different"],
      [second, "zazozon zalazun zal dogozel dodozel dal vayebel.", "different"],
      // A tie's names compare in any order, a rank's in text order (rank-joins.md#rank-joins).
      ["zazozon zalazun zoel gamahum.", "zalazun zazozon zoel gamahum.", "same"],
      ["zazozon zalazun zol gamahum.", "zalazun zazozon zol gamahum.", "different"],
      // Opening hooks compare in text order, a run after a join in any order (discourse-hooks.md#discourse-placements).
      ["zahelan veruvol. er al zalazun vowurol.", "zahelan veruvol. al er zalazun vowurol.", "different"],
      ["zazozon vowurol xam al el zalazun vezuvel.", "zazozon vowurol xam el al zalazun vezuvel.", "same"],
      // `oel`, `uol` and `ual` name the same members in either order, `uel` and `aol` do not (ranges.md#ranges).
      ...["oel", "uol", "ual"].map((hook): Row => [`zazozon ${hook} zahelan vowurol.`, `zahelan ${hook} zazozon vowurol.`, "same"]),
      ...["uel", "aol"].map((hook): Row => [`zazozon ${hook} zahelan vowurol.`, `zahelan ${hook} zazozon vowurol.`, "different"]),
      ["zazozon al blurahal g_3 oel g_5 vowurol.", "zazozon al blurahal g_5 oel g_3 vowurol.", "same"],
      ["zazozon al blurahal g_3 uel g_5 vowurol.", "zazozon al blurahal g_5 uel g_3 vowurol.", "different"],
      ["zazozon oel zahelan vowurol.", "zazozon oel zalazun vowurol.", "different"],
      // A cite's words that are no sentence compare by spelling, in order (spans.md#exact-approximate-proper).
      ["zahelan d[ onuren alazun ] vozuyel.", "zahelan d[onuren alazun] vozuyel.", "same"],
      ["zahelan d[onuren alazun] vozuyel.", "zahelan d[alazun onuren] vozuyel.", "different"],
      // A /ɡ/ span describes its noun alike from either side (spans-as-words.md#gl-spans), but not another noun.
      ["zodozel g<rouge> vowurol.", "gl<rouge> zodozel vowurol.", "same"],
      ["zodozel g[odoze] vowurol.", "gl[odoze] zodozel vowurol.", "same"],
      ["zodozel g(gerulol) vowurol.", "gl(gerulol) zodozel vowurol.", "same"],
      ["zodozel g<rouge> vowurol.", "gl<petit> zodozel vowurol.", "different"],
      ["zodozel dogozel g<rouge> vayebel.", "gl<rouge> zodozel dogozel vayebel.", "different"],
      // A resumed linker is the same linker again (resume-sense.md#how-english-approximates-r), not the
      // other linker of its root; a topic word on -r returns to the topic its -l sets (topic.md#topic).
      [`${therefore} xahor zahelan vowurol.`, `${therefore} xahom zahelan vowurol.`, "same"],
      [`${follows} xahor zahelan vowurol.`, `${follows} xahol zahelan vowurol.`, "same"],
      [`${follows} xahor zahelan vowurol.`, `${follows} xahom zahelan vowurol.`, "different"],
      // A second resume in a row is still the first linker.
      [`${therefore} xahor zahelan vowurol. xahor zazozon veruvol.`, `${therefore} xahor zahelan vowurol. xahom zazozon veruvol.`, "same"],
      ["xodozel. zazozon vowurol. xodozer zahelan vowurol.", "xodozel. zazozon vowurol. xodozel zahelan vowurol.", "different"],
      // A citation answer reads as the lettered one (fill-ask-jobs.md#short-replies); a citation said alone, or after
      // an adjective blank, does not.
      ["yel zar vowurol. azozon.", "yel zar vowurol. zazozon.", "same"],
      ["yel bar zazozon vezuyol. alazun.", "yel bar zazozon vezuyol. balazun.", "same"],
      ["yel zar vowurol. azozon.", "yel zar vowurol. bazozon.", "different"],
      ["azozon.", "zazozon.", "different"],
      ["yel gar zodozel. azozon.", "yel gar zodozel. zazozon.", "different"],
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
    assert.deepEqual(order("dadal thevemem vumewel."), ["slot:newMember>slot:stance"]);
    // *I doubt that a jar was found*: the attitude comes first and covers the new member.
    assert.deepEqual(order("thevemem dadal vumewel."), ["slot:stance>slot:newMember"]);
  });
});

describe("diffCanonical: the frames missing, extra and changed", () => {
  const tables = loadDefaultTables();
  const canon = (text: string): CanonicalReadings => canonicalReadings(readText(text, tables), tables);
  const diff = (a: string, b: string): ReadingsDiff => diffCanonical(canon(a), canon(b));
  const none = (result: ReadingsDiff): void => {
    assert.deepEqual([result.missing, result.extra, result.changed, result.sentences], [[], [], [], []]);
  };

  it("a dropped condition is a missing hinge frame (causation.md: thohem)", () => {
    const result = diff("zazozon vowurol thohem blerulal.", "zazozon vowurol.");
    assert.deepEqual(
      [result.verdict, result.missing.map((f) => [f.sentence, f.family, f.values["gloss"]]), result.extra, result.changed],
      ["different", [[0, "hinge", "if"]], [], []],
    );
  });

  it("a say word's other answer is a changed frame, by its values (permission-consent.md#say-words)", () => {
    const result = diff("zazozon vowurol hwuvam.", "zazozon vowurol hwuvum.");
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
    const result = diff("zazozon vowurol.", "zazozon theyum vowurol.");
    assert.deepEqual(
      [result.verdict, result.extra.map((f) => f.family), result.missing, result.changed],
      ["different", ["notional"], [], []],
    );
  });

  it("a number written two ways differs in nothing (number-markers.md#writing-preferred-shorthand)", () => {
    const result = diff("zogozel gragel vezuvel.", "zogozel g+3 vezuvel.");
    assert.equal(result.verdict, "same");
    none(result);
    // A count written with an exponent and groups, against one run of its digits (digitless-exponents.md#group-separator).
    const count = diff("zogozelx g+5e3,860 vuzuvem.", "zogozelx g+5860 vuzuvem.");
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
  const text = "zexual blohahal vezuvel.";

  it("returns from its memo what a fresh read returns", () => {
    const first = canonicalText(text, tables);
    assert.equal(canonicalText(text, tables), first);
    assert.deepEqual(first, canonicalReadings(readText(text, tables), tables));
  });

  it("keeps each text apart", () => {
    assert.notDeepEqual(canonicalText("zexal blohahal vezuvel.", tables), canonicalText(text, tables));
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
