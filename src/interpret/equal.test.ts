import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import type { ClassifyTables } from "../parse/classify.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { houseTables } from "../lint/practice-fixtures.js";
import { type CanonicalReadings, canonicalReadings, compareCanonical, diffCanonical, type ReadingsDiff, sameReadings } from "./equal.js";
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

/** Ported from the retired reading-equivalence lint test, with the tables that lint loaded. */
describe("sameReadings: the practice-item cases", () => {
  const tables = houseTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("matches a legal reordering", () => {
    assert.equal(verdict("zahelan dazozon vayebel.", "dazozon vayebel zahelan."), "same");
  });

  it("matches an explicit yal against the omitted one", () => {
    assert.equal(verdict("zahelan dazozon vayebel.", "yal zahelan dazozon vayebel."), "same");
  });

  it("matches an explicit yal beside a cite against the omitted one: a quote is never in a pair (interpreter.md#pair-table)", () => {
    assert.equal(verdict("zalazun v[vezohul].", "yal zalazun v[vezohul]."), "same");
    assert.equal(verdict("zalazun d[zodozel vowurol] varuyol.", "yal zalazun d[zodozel vowurol] varuyol."), "same");
  });

  it("matches a role pointer against a resume of the same one", () => {
    assert.equal(verdict("zazozon vowurol. zwuzer vehohel.", "zazozon vowurol. zazozor vehohel."), "same");
  });

  it("keeps a role pointer's reach other than u (role-parts.md#reach), not its pointer vowel (pronouns.md#whoever-it-was)", () => {
    assert.equal(verdict("zazozon vowurol. zwozer vehohel.", "zazozon vowurol. zwuzer vehohel."), "different");
    assert.equal(verdict("zazozon vowurol. zwozer vehohel.", "zazozon vowurol. zazozor vehohel."), "different");
    assert.equal(verdict("zazozon vowurol. zahelan dwozem vayebel.", "zazozon vowurol. zahelan dwuzem vayebel."), "different");
    assert.equal(verdict("dugedel vayebel. zwuzur veruvol. zwuzer vehohel.", "dugedel vayebel. zwuzur veruvol. zwuzur vehohel."), "same");
  });

  it("matches a hook phrase or an adverb moved as a whole", () => {
    assert.equal(verdict("zazozon vowurol el blalazun.", "el blalazun zazozon vowurol."), "same");
    assert.equal(verdict("zazozon hehohel hayebel vowurol.", "hehohel zazozon hayebel vowurol."), "same");
  });

  it("matches a number's spelled and shorthand writing, not another value or ending (number-markers.md#writing-preferred-shorthand)", () => {
    assert.equal(verdict("zogozel gragel vezuvel.", "zogozel g+3 vezuvel."), "same");
    assert.equal(verdict("zogozel grabadom vezuvel.", "zogozel g~+12 vezuvel."), "same");
    assert.equal(verdict("zragel vezuvel.", "z+3 vezuvel."), "same");
    assert.equal(verdict("zanal grodol.", "zanal g#2."), "same");
    assert.equal(verdict("zogozel gragel vezuvel.", "zogozel gragem vezuvel."), "different");
    assert.equal(verdict("zogozel gragel vezuvel.", "zogozel grodol vezuvel."), "different");
    assert.equal(verdict("zragel vezuvel.", "zrahul vezuvel."), "different");
  });

  it("does not match a digit string's plural label against the bare one (digit-strings.md#plural-labels)", () => {
    assert.equal(verdict("zazozon vowurol herom bl_90x.", "zazozon vowurol herom bl_90x."), "same");
    assert.equal(verdict("zazozon vowurol herom bl_90x.", "zazozon vowurol herom bl_90."), "different");
    assert.equal(verdict("z_90x vowurol.", "z_90 vowurol."), "different");
  });

  it("does not match a resume against a new noun of the same kind", () => {
    assert.equal(verdict("zazozon vehohel. zazozon vayebel.", "zazozon vehohel. zazozor vayebel."), "different");
  });

  it("does not match a pointer in -l or -m against one in -r", () => {
    assert.equal(verdict("zazozon dalazun vayebel. zahelan dwudel vayebel.", "zazozon dalazun vayebel. zahelan dwuder vayebel."), "different");
    assert.equal(verdict("zazozon dalazun vayebel. zahelan dwuzem vayebel.", "zazozon dalazun vayebel. zahelan dwuzer vayebel."), "different");
  });

  it("does not match a hosted -r join against another series (joins.md#unspecified-member-r-phrase)", () => {
    assert.equal(verdict("thahum blar", "thahum bler"), "different");
    assert.equal(verdict("yel thovam blar zawan vowurol.", "yel thovam blur zawan vowurol."), "different");
    assert.equal(verdict("zazozon vowurol huan blar.", "zazozon vowurol huan blur."), "different");
  });

  it("does not match a role compound against the event's own resume", () => {
    assert.equal(verdict("zazozon vehohel. zwuzehoher vowurol.", "zazozon vehohel. zehoher vowurol."), "different");
  });

  it("does not match swapped hook sides or swapped hooks", () => {
    assert.equal(verdict("zazozon el zalazun vayebel.", "zalazun el zazozon vayebel."), "different");
    assert.equal(verdict("ul blalazun zazozon ol blahelan vowurol.", "ol blalazun zazozon ul blahelan vowurol."), "different");
  });

  it("reordered /h/ words before a restrictor: the frame holds its occasion list in text order (restrictors.md#only-when-never-hal)", () => {
    assert.equal(verdict("zazozon hehohel hayebel huol vowurol.", "zazozon hayebel hehohel huol vowurol."), "different");
  });

  it("an /h/ occasion word right before a restrictor is its occasion; after it, a word of the clause (restrictors.md#only-when-never-hal)", () => {
    assert.equal(verdict("zazozon vowurol herulal hual.", "zazozon herulal hual vowurol."), "same");
  });

  it("does not match swapped role letters", () => {
    assert.equal(verdict("zahelan dazozon vayebel.", "zazozon dahelan vayebel."), "different");
  });

  it("does not match a resume in another slot, or a different root", () => {
    assert.equal(verdict("zazozon vehohel. dazozon vayebel.", "zazozon vehohel. zazozor vayebel."), "different");
    assert.equal(verdict("zahelan dazozon vayebel.", "zahelan dalazun vayebel."), "different");
  });

  it("does not match another speech act", () => {
    assert.equal(verdict("zahelan dazozon vayebel.", "yam zahelan dazozon vayebel."), "different");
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

describe("sameReadings: frames, islands and pronouns", () => {
  const tables = loadDefaultTables();
  const index = bareGlossIndex(tables);
  const ageben = (gloss: string): string => glossToAgeben(gloss, tables, index);
  const verdict = (a: string, b: string): string => sameReadings(ageben(a), ageben(b), tables).verdict;
  const read = (gloss: string): Reading[] => readText(ageben(gloss), tables);

  const EVERY = "[[z-everything | g-dog] | z-tag.A] | [d-cat | d-tag.O] | v-see";
  const SINGLE = "[d-cat | d-tag.O] | [[z-everything | g-dog] | z-tag.A] | v-see";

  it("frame order differing is `different` (universals-domains.md: *every dog sees a cat* and *a cat, every dog sees*)", () => {
    assert.equal(verdict(EVERY, SINGLE), "different");
  });

  it("two first mentions by their nouns commute (clause.md#direct-object-d); an *every* phrase or *no dog* keeps its order with each", () => {
    assert.equal(sameReadings("zodozel dogozel vayebel.", "dogozel zodozel vayebel.", tables).verdict, "same");
    assert.equal(sameReadings("zodozel zogozel zal dogozel vayebel.", "dogozel zodozel zogozel zal vayebel.", tables).verdict, "same");
    assert.equal(verdict(EVERY, SINGLE), "different");
    assert.equal(sameReadings("dogozel zal godozel vayebel.", "zal godozel dogozel vayebel.", tables).verdict, "different");
  });

  it("FORMER right before a restrictor is no occasion: it covers the restrictor in either order (residue-and-former.md#former-climate)", () => {
    assert.equal(verdict("z-Azozon | h-always | v-sing | h-FORMER", "z-Azozon | h-FORMER | h-always | v-sing"), "same");
  });

  it("a carried holder compares as a written one (holder.md#naming-a-holder)", () => {
    const held = "zalazun theyomazozon vudurul.";
    const same = (a: string, b: string): string => sameReadings(a, b, tables).verdict;
    assert.equal(same(`${held} zalazun theyomazozon vezuvel.`, `${held} zalazun vezuvel.`), "same");
    assert.equal(same(`${held} zalazun theyom vezuvel.`, `${held} zalazun vezuvel.`), "different");
    assert.equal(same(`${held} yal zalazun vezuvel.`, `${held} zalazun vezuvel.`), "different");
  });

  it("a carried channel compares as a written one, with its offset (evidentiality.md#carry-forward, dated-channel.md#counting-from-now)", () => {
    const same = (a: string, b: string): string => sameReadings(a, b, tables).verdict;
    assert.equal(same("zalazun thebam vudurul. zalazun thebam veruvol.", "zalazun thebam vudurul. zalazun veruvol."), "same");
    const dated = "zalazun thebam blugorum grugel vudurul.";
    assert.equal(same(`${dated} zalazun thebam blugorum grugel veruvol.`, `${dated} zalazun veruvol.`), "same");
    assert.equal(same(`${dated} zalazun thebam veruvol.`, `${dated} zalazun veruvol.`), "different");
    assert.equal(same("zalazun thebam vudurul. yal zalazun veruvol.", "zalazun thebam vudurul. zalazun veruvol."), "different");
  });

  it("a carried notional frame compares as a written one (evidentiality.md#carry-forward)", () => {
    const same = (a: string, b: string): string => sameReadings(a, b, tables).verdict;
    assert.equal(same("zazozon theyum vowurol. zazozon theyum vehohel.", "zazozon theyum vowurol. zazozon vehohel."), "same");
    assert.equal(same("zazozon theyum vowurol. zazozon thebam vehohel.", "zazozon theyum vowurol. zazozon vehohel."), "different");
  });

  it("the omitted act word brings the order `yal` would", () => {
    assert.equal(verdict("z-dog | v-walk | th-not", "y-statement | z-dog | v-walk | th-not"), "same");
    assert.equal(verdict("th-concern | z-dog | th-doubt | v-walk", "y-statement | th-concern | z-dog | th-doubt | v-walk"), "same");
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

  it("a frame inside an island compares inside it, wherever the island sits", () => {
    const island = "z-Ahelan | SCOPE[h-possibility | d-untruth] | v-see";
    assert.equal(verdict(island, "SCOPE[h-possibility | d-untruth] | z-Ahelan | v-see"), "same");
    assert.equal(verdict(island, "z-Ahelan | h-possibility | d-untruth | v-see"), "different");
  });

  it("an `-l` pronoun is its antecedent written out; an `-m` pronoun is a share of it", () => {
    const first = `${ageben("z-Azozon | d-dog | v-see")}.`;
    const l = `${first} zahelan dwudel vayebel.`;
    const r = `${first} zahelan dwuder vayebel.`;
    const m = `${first} zahelan dwudem vayebel.`;
    const written = ageben("z-Azozon | d-dog | v-see . z-Ahelan | d-dog | v-see");
    // An `-l` pointer brings in a new member as the noun it copies would (joins.md#new-member-in-a-statement), so it
    // compares as the first mention written out.
    assert.equal(sameReadings(l, written, tables).verdict, "same");
    // After a name, `-l` is a new thing that name applies to (pronouns.md#a-new-one): a new member, not the one named.
    const named = "zazozon dalazun vayebel.";
    assert.equal(sameReadings(`${named} zahelan dwudel vayebel.`, `${named} zahelan dalazun vayebel.`, tables).verdict, "different");
    assert.equal(sameReadings(r, written, tables).verdict, "different");
    assert.equal(sameReadings(m, r, tables).verdict, "different");
    assert.equal(sameReadings(m, l, tables).verdict, "different");
  });

  it("a speaker attitude and a first-mention noun: the earlier covers the later (feelings.md#speaker-attitude)", () => {
    const order = (text: string): string[] => readText(text, tables)[0]!.order.map((o) => `${o.over.key}>${o.under.key}`);
    // *There is a jar, and I doubt it was found*: the new member comes first and covers the attitude.
    assert.deepEqual(order("dadal thevemem vumewel."), ["slot:newMember>slot:th"]);
    // *I doubt that a jar was found*: the attitude comes first and covers the new member.
    assert.deepEqual(order("thevemem dadal vumewel."), ["slot:th>slot:newMember"]);
    assert.equal(sameReadings("dadal thevemem vumewel.", "thevemem dadal vumewel.", tables).verdict, "different");
  });
});

describe("sameReadings: a link's details", () => {
  const tables = loadDefaultTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("the open stand-in's /ɡ/ word is part of the link, wherever it sits (stand-in-vowels.md#stand-in)", () => {
    const marked = "zazozon vezuyol darm gohevem zalazun vehohel.";
    assert.equal(verdict(marked, "zazozon vezuyol glohevem darm zalazun vehohel."), "same");
    assert.equal(verdict(marked, "zazozon vezuyol darm zalazun vehohel."), "different");
  });
});

describe("sameReadings: a role compound's reach", () => {
  const tables = loadDefaultTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("keeps its reach vowel on -r (roles.md#this-instance-r: zwozeduyor, the one teaching in their practiced role)", () => {
    assert.equal(verdict("zazozon veduyol. zwozeduyor vezuvel.", "zazozon veduyol. zwuzeduyor vezuvel."), "different");
    assert.equal(verdict("zazozon veduyol. zwozeduyor vezuvel.", "zazozon veduyol. zwozeduyor vezuvel."), "same");
  });
});

describe("sameReadings: can on one adjective", () => {
  const tables = loadDefaultTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("matches *can* built into an adjective or role word against oda on /w/ before the plain word, by its vowel (can-and-cant.md#ability-fallback)", () => {
    assert.equal(verdict("zalazun gwuzaruyoxam.", "zalazun wodaxam gwuzaruyom."), "same");
    assert.equal(verdict("zazozon dogozel guzemexam vayebel.", "zazozon dogozel wodaxam guzemem vayebel."), "same");
    assert.equal(verdict("zalazun gwuzaruyoxam.", "zalazun gwuzaruyoxom."), "different");
    assert.equal(verdict("zazozon dogozel guzemexam vayebel.", "zazozon dogozel gozuyexam vayebel."), "different");
  });
});

describe("sameReadings: a whole-clause frame over a term's denial", () => {
  const tables = houseTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("keeps the omitted act over a denied verb, as a written yal is", () => {
    assert.equal(verdict("zazozon vowurol vul.", "yal zazozon vowurol vul."), "same");
    assert.equal(verdict("zazozon hwuvam vowurol vul.", "yal zazozon hwuvam vowurol vul."), "same");
  });

  it("orders a say word over the denied verb wherever the say word sits", () => {
    assert.equal(verdict("zazozon hwuvam vowurol vul.", "hwuvam zazozon vowurol vul."), "same");
    assert.equal(verdict("zazozon hwuvam vowurol vul.", "zazozon vowurol vul hwuvam."), "same");
  });
});

describe("sameReadings: on the meaning view", () => {
  const tables = loadDefaultTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("a join word compares by the values it is read with (clause-sequence.md#clause-sequence)", () => {
    assert.equal(verdict("zazozon vehohel xun zazozor vowurol.", "zazozon vehohel xan zazozor vowurol vul."), "same");
  });

  it("a tag pair names both tags, not the first alone (tag-pronouns.md#tag-pairs)", () => {
    const tagged = "zodozel zwal zogozel zwol zam vowurol.";
    assert.equal(verdict(`${tagged} zwaor veruvol.`, `${tagged} zwar veruvol.`), "different");
    assert.equal(verdict(`${tagged} zwaor veruvol.`, `${tagged} zwaor veruvol.`), "same");
  });
});

describe("sameReadings: lists", () => {
  const tables = loadDefaultTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("wubam on either list or both pairs the same lists (list-structure.md#respectively)", () => {
    const second = "zazozon zalazun zal dogozel dodozel wubam dal vayebel.";
    assert.equal(verdict(second, "zazozon zalazun wubam zal dogozel dodozel dal vayebel."), "same");
    assert.equal(verdict(second, "zazozon zalazun wubam zal dogozel dodozel wubam dal vayebel."), "same");
    assert.equal(verdict(second, "zazozon zalazun zal dodozel dogozel wubam dal vayebel."), "different");
    assert.equal(verdict(second, "zazozon zalazun zal dogozel dodozel dal vayebel."), "different");
  });

  it("a tie's names compare in any order, a rank's in text order (rank-joins.md#rank-joins)", () => {
    assert.equal(verdict("zazozon zalazun zoel gamahum.", "zalazun zazozon zoel gamahum."), "same");
    assert.equal(verdict("zazozon zalazun zol gamahum.", "zalazun zazozon zol gamahum."), "different");
  });
});

describe("sameReadings: hook order and range ends", () => {
  const tables = loadDefaultTables();
  const verdict = (a: string, b: string): string => sameReadings(a, b, tables).verdict;

  it("opening hooks compare in text order, a run after a join in any order (discourse-hooks.md#discourse-placements)", () => {
    assert.equal(verdict("er al zalazun vowurol.", "al er zalazun vowurol."), "different");
    assert.equal(verdict("zazozon vowurol xam al el zalazun vezuvel.", "zazozon vowurol xam el al zalazun vezuvel."), "same");
  });

  it("`oel`, `uol` and `ual` name the same members in either order, `uel` and `aol` do not (ranges.md#ranges)", () => {
    for (const hook of ["oel", "uol", "ual"]) assert.equal(verdict(`zazozon ${hook} zahelan vowurol.`, `zahelan ${hook} zazozon vowurol.`), "same", hook);
    for (const hook of ["uel", "aol"]) assert.equal(verdict(`zazozon ${hook} zahelan vowurol.`, `zahelan ${hook} zazozon vowurol.`), "different", hook);
    assert.equal(verdict("zazozon al blurahal g_3 oel g_5 vowurol.", "zazozon al blurahal g_5 oel g_3 vowurol."), "same");
    assert.equal(verdict("zazozon al blurahal g_3 uel g_5 vowurol.", "zazozon al blurahal g_5 uel g_3 vowurol."), "different");
    assert.equal(verdict("zazozon oel zahelan vowurol.", "zazozon oel zalazun vowurol."), "different");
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
    assert.equal(result.verdict, "different");
    assert.deepEqual(result.missing.map((f) => [f.sentence, f.family, f.values["gloss"]]), [[0, "hinge", "if"]]);
    assert.deepEqual([result.extra, result.changed], [[], []]);
  });

  it("a say word's other answer is a changed frame, by its values (permission-consent.md#say-words)", () => {
    const result = diff("zazozon vowurol hwuvam.", "zazozon vowurol hwuvum.");
    assert.equal(result.verdict, "different");
    assert.deepEqual([result.missing, result.extra], [[], []]);
    // The frame order names its frames by their canonical form, so it differs with the frame.
    assert.deepEqual(result.sentences, [{ sentence: 0, fields: ["order"] }]);
    assert.equal(result.changed.length, 1);
    const changed = result.changed[0]!;
    assert.deepEqual([changed.family, changed.fields, changed.a.values["answer"], changed.b.values["answer"]], ["say", ["values"], "a", "u"]);
    assert.deepEqual(changed.a.party, { kind: "speaker" });
  });

  it("an added frame is extra", () => {
    const result = diff("zazozon vowurol.", "zazozon theyum vowurol.");
    assert.equal(result.verdict, "different");
    assert.deepEqual(result.extra.map((f) => f.family), ["notional"]);
    assert.deepEqual([result.missing, result.changed], [[], []]);
  });

  it("a number written two ways differs in nothing (number-markers.md#writing-preferred-shorthand)", () => {
    const result = diff("zogozel gragel vezuvel.", "zogozel g+3 vezuvel.");
    assert.equal(result.verdict, "same");
    none(result);
  });

  it("`yal` written and omitted differ in nothing", () => {
    const result = diff("zahelan dazozon vayebel.", "yal zahelan dazozon vayebel.");
    assert.equal(result.verdict, "same");
    none(result);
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
