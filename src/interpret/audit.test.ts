// Matcher audit (ageben-interpreter M4): question / passage pairs from doc examples. Each expectation was decided from
// the grammar page named on the pair and from the two readings, not from the matcher's source. A pair the matcher gets
// wrong is written as the right expectation and marked `todo`, so it reports without failing the run. Pairs touched by a
// decision say which. A question is read against the log (`readQuestion`), as the log reads a new turn.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { ask, type Match } from "./ask.js";
import { buildLog, readQuestion, type Turn } from "./log.js";
import { throughAntecedent, type PathFrame } from "./match.js";
import type { Reading, Term } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);

/** A morph gloss (it has a `|` or opens with a role letter) is spelled with gloss-inverse; anything else is doc text. */
const spell = (s: string): string => (s.includes("|") || /^[a-z]+-/.test(s) ? glossToAgeben(s, tables, index) + "." : s);

/** A passage: each item is one speaker's text (doc text may hold several sentences: one turn per sentence). */
type Said = string | [speaker: string, text: string];
const passage = (...said: Said[]): Turn[] => {
  const out: Turn[] = [];
  for (const s of said) {
    const [speaker, text] = Array.isArray(s) ? s : ["A", s];
    for (const sentence of spell(text).split(/(?<=\.)\s+/)) out.push({ speaker, at: out.length, text: sentence });
  }
  return out;
};

const nameOf = (term: Term): string => {
  const t = throughAntecedent(term);
  if (t.kind === "thing") return t.root;
  if (t.kind === "literal") return `<${t.payload}>`;
  if (t.kind === "list") return `list(${t.members.map(nameOf).join(",")})`;
  return t.kind;
};
const pathOf = (m: Match): string => {
  const frames = m.path.frames.map((pf: PathFrame) => {
    const party = pf.frame.party ? `(${nameOf(pf.frame.party)})` : "";
    const lists = pf.lists.map((l) => ` ${l.standing}${l.rank ? `#${l.rank}` : ""}`).join("");
    return `${pf.how === "carried" ? "carried " : ""}${pf.frame.family}${party}${lists}`;
  });
  return frames.join(", ");
};
/** One line per match: turn and speaker, bound blanks, frame path (outermost first), switches. */
const summary = (m: Match): string => {
  const bound = m.binding.blanks.map((b) => `${b.at}=${nameOf(b.term)}`).join(" ");
  const sw = m.switches.length ? ` +${m.switches.join("+")}` : "";
  return `${m.entry?.at}:${m.entry?.speaker} [${bound}] {${pathOf(m)}}${sw}`;
};

type Switches = { widen?: boolean; infer?: boolean };
const asked = (said: Turn[], q: string, switches: Switches = {}): Match[] => {
  const log = buildLog(said, tables);
  assert.deepEqual(log.rejected, []);
  const question: Reading = readQuestion(log, spell(q), tables)[0]!;
  return ask(question, log, { lexicon: tables, switches });
};
const found = (said: Turn[], q: string, switches: Switches = {}): string[] => asked(said, q, switches).map(summary);

describe("audit: roles", () => {
  it("A01 clause.md#role-letters: roles match by letter, not word order (clause.md:213)", () => {
    // Azozon paid Alazun, verb before the /b/. Who paid Alazun? Azozon.
    assert.deepEqual(found(passage(ab("zazozon varal balazun.")), ab("y-question | z-wh | b-Alazun | v-pay", "Alazun")), ["0:A [z=azozo] {}"]);
  });

  it("A02 clause.md#role-letters: no match across reversed roles (clause.md:217)", () => {
    const said = passage(ab("zazozon balazun varal."));
    assert.deepEqual(found(said, ab("y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon")), []);
    assert.deepEqual(found(said, ab("y-question | z-wh | b-Azozon | v-pay", "Azozon")), []);
  });
});

describe("audit: pronouns across sentences", () => {
  it("A03 pronouns.md#resume-r: a chain of resumes binds to the first naming (after pronouns.md:15)", () => {
    const matches = asked(passage(ab("z-Azozon | v-walk", "Azozon"), ab("z-←Azozon | v-sit", "Azozon"), ab("z-←Azozon | v-sleep", "Azozon")), "y-question | z-wh | v-sleep");
    assert.deepEqual(matches.map(summary), ["2:A [z=azozo] {}"]);
    const said = matches[0]!.binding.blanks[0]!.term;
    assert.ok(said.kind === "pronoun" && said.antecedent?.kind === "pronoun", "the third sentence resumes the second");
  });

  it(
    "A04 pronouns.md#resume-r: a resume in the question matches the resumed noun of the log (pronouns.md:23)",
    () => {
      // A dog walks. The dog sits. Does the dog sit? Read against the log, the question's `-r` resumes the log's dog,
      // and the log's dog in sentence 2 is a resume of sentence 1's dog.
      assert.deepEqual(found(passage(ab("zodozel vowurol. zodozer vehohel.")), ab("yel zodozer vehohel.")), ["1:A [] {}"]);
    },
  );
});

describe("audit: negation", () => {
  it(
    ab("A05 joins.md#negation-u: *Azozon does not walk* matches a question about walking, marked denied (verb-and-stance-joins.md:180)", "Azozon"),
    () => {
      // The reading's verb is a one-member `u` list over *walk*; the matcher design gives a denied claim its match with
      // the denial on the path (*Ana says Lee never paid her*).
      assert.deepEqual(found(passage(ab("zazozon vowurol vul.")), ab("y-question | z-Azozon | v-walk", "Azozon")), ["0:A [] {polarity}"]);
    },
  );

  it("A06 restrictors.md: *never* matches with the occasion frame on the path (restrictors.md:24)", () => {
    assert.deepEqual(found(passage(ab("zalazun vowurol hal.")), "y-question | z-wh | v-walk"), ["0:A [z=alazu] {occasion}"]);
  });
});

describe("audit: holder", () => {
  it(ab("A07 holder.md#naming-a-holder: *Azozon says Alazun left* is reported by Azozon (holder.md:18)", "Azozon", "Alazun"), () => {
    assert.deepEqual(
      found(passage(ab("zalazun thebamazozon vudurul.")), "y-question | z-wh | v-departure"),
      ["0:A [z=alazu] {holder(azozo), stance}"],
    );
  });

  const said = passage(ab("zazozon vowurol. zalazun theyomazozor vudurul."));
  it(ab("A08 holder.md#naming-a-holder: a resumed holder is Azozon (holder.md:65)", "Azozon"), () => {
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-departure", "Alazun")), ["1:A [] {holder(azozo), stance}"]);
  });
  it(
    "A08 holder.md#naming-a-holder: a question naming the holder filters through the resumed holder (holder.md:65)",
    () => {
      assert.deepEqual(found(said, ab("y-question | z-Alazun | v-departure | th-CLUES-Azozon", "Alazun", "Azozon")), ["1:A [] {holder(azozo), stance}"]);
    },
  );
});

describe("audit: condition hinge", () => {
  it(ab("A09 causation.md#if: *Azozon walks if it rains* matches under the hinge; a different hinge filters it out (causation.md:14)", "Azozon"), () => {
    const said = passage(ab("zazozon vowurol thohem blerulal."));
    assert.deepEqual(found(said, ab("y-question | z-Azozon | v-walk", "Azozon")), ["0:A [] {hinge}"]);
    assert.deepEqual(found(said, ab("y-question | z-Azozon | v-walk | [th-if | bl-rain]", "Azozon")), ["0:A [] {hinge}"]);
    assert.deepEqual(found(said, ab("y-question | z-Azozon | v-walk | [th-because | bl-rain]", "Azozon")), []);
  });
});

describe("audit: carried evidential frames", () => {
  const story = ab("zalazun thebam vudurul. zalazun veruvol. zalazun vozuyel.");

  it("A10 evidentiality.md#carry-forward: bare claims after a channel carry it; a channel on the question finds them (evidentiality.md:238)", () => {
    const said = passage(story);
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-sing", "Alazun")), ["2:A [] {carried stance}"]);
    assert.deepEqual(found(said, "y-question | z-wh | v-run | th-REPORTED"), ["1:A [z=alazu] {carried stance}"]);
  });

  it("A11 evidentiality.md#carry-forward: a reply by someone else neither takes nor ends the frame (after evidentiality.md:238)", () => {
    const said = passage(["A", ab("zalazun thebam vudurul.")], ["B", ab("zalazun veruvol.")], ["A", ab("zalazun vozuyel.")]);
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-run", "Alazun")), ["1:B [] {}"]);
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-sing", "Alazun")), ["2:A [] {carried stance}"]);
  });

  it("A12 evidentiality.md#carry-forward: a plan takes no frame; an attitude stays outside the carried channel (evidentiality.md:256, :262)", () => {
    const plan = passage(ab("zalazun thebam vudurul. zuwen thagom vowurol. zalazun veruvol."));
    assert.deepEqual(found(plan, "y-question | z-wh | v-walk"), ["1:A [z=speaker] {intention}"]);
    assert.deepEqual(found(plan, ab("y-question | z-Alazun | v-run", "Alazun")), ["2:A [] {carried stance}"]);
    const matches = asked(passage(ab("zalazun thebam vudurul. zalazun thonumum veruvol.")), ab("y-question | z-Alazun | v-run", "Alazun"));
    assert.deepEqual(matches.map(summary), ["1:A [] {attitude, carried stance}"]);
    const { frames } = matches[0]!.path;
    assert.deepEqual(frames[1]!.coveredBy, [frames[0]!.frame]);
  });
});

describe("audit: stance lists", () => {
  it("A13 verb-and-stance-joins.md#stance-joins: a ranked list keeps both grounds, first is main (verb-and-stance-joins.md:162)", () => {
    assert.deepEqual(
      found(passage(ab("zazozon vowurol thahum blerulal thohem blalazun thol.")), ab("y-question | z-Azozon | v-walk | [th-if | bl-Alazun]", "Azozon", "Alazun")),
      ["0:A [] {hinge ranked#1, hinge ranked#2}"],
    );
  });

  it("because-and-iff.md#choosing-a-hinge: a name after the hinge is the named event, asked with its hinge or without", () => {
    const named = passage(ab("zazozon vowurol thahum blalazun."));
    assert.deepEqual(found(named, ab("y-question | z-Azozon | v-walk | [th-because | bl-Alazun]", "Azozon", "Alazun")), ["0:A [] {hinge}"]);
    assert.deepEqual(found(named, ab("y-question | z-Azozon | v-walk", "Azozon")), ["0:A [] {hinge}"]);
  });

  const denied = passage(ab("zazozon vowurol thahum blerulal thul."));
  it("A14 verb-and-stance-joins.md#stance-joins: *not because of the rain* keeps the claim, denies the ground (verb-and-stance-joins.md:154)", () => {
    assert.deepEqual(found(denied, ab("y-question | z-Azozon | v-walk", "Azozon")), ["0:A [] {hinge denied}"]);
  });
  it(
    "A14 verb-and-stance-joins.md#stance-joins: asked *because of the rain?*, the denied ground answers it (verb-and-stance-joins.md:154)",
    () => {
      // The target carries a hinge of the family with equal values; its list denies it. As with *never paid*, the
      // match should come back with the denial on the path, so the consumer can answer *no*.
      assert.deepEqual(found(denied, ab("y-question | z-Azozon | v-walk | [th-because | bl-rain]", "Azozon")), ["0:A [] {hinge denied}"]);
    },
  );

  it("A15 verb-and-stance-joins.md#stance-join-reach: MAY then a standalone join; nothing denied, MAY covers the join (verb-and-stance-joins.md:252)", () => {
    const matches = asked(passage(ab("thomam zazozon vowurol thul.")), ab("y-question | z-Azozon | v-walk", "Azozon"));
    assert.deepEqual(matches.map(summary), ["0:A [] {stance, polarity}"]);
    assert.deepEqual(
      matches[0]!.path.readings[0]!.order.map((o) => `${o.over.family}>${o.under.family}`),
      ["stance>polarity"],
    );
  });
});

describe("audit: scope island", () => {
  const said = passage(ab("zazozon { balazun hogugem } vezuyol."));
  it(ab("A16 scope-islands.md#scope-islands: *possibly* reaches only Alazun, so the talking is not framed (scope-islands.md:54)", "Alazun"), () => {
    assert.deepEqual(found(said, ab("y-question | z-Azozon | v-tell", "Azozon")), ["0:A [] {}"]);
    assert.deepEqual(found(said, ab("y-question | z-Azozon | v-tell | h-possibility", "Azozon")), []);
  });
  it("A16 scope-islands.md#scope-islands: the recipient inside the island is still the clause's /b/ (scope-islands.md:54)", () => {
    const matches = asked(said, ab("y-question | z-Azozon | b-Alazun | v-tell", "Azozon", "Alazun"));
    assert.deepEqual(matches.map(summary), ["0:A [] {}"]);
    // The island, with its *possibly*, is on the match's path.
    const island = matches[0]!.path.islands![0]!;
    assert.deepEqual(island.claim.details.map((d) => d.words.map((w) => w.raw).join(" ")), [ab("hogugem")]);
  });
});

describe("audit: numbers and measures", () => {
  const said = passage(ab("zalazun dragel vayebel. zazozon drager vayebel."));
  it("A17 number-markers.md#number-endings: a written number equals the spoken one; *about three* is not *three* (number-markers.md:85)", () => {
    assert.deepEqual(found(said, ab("yel zalazun d+3 vayebel.")), ["0:A [] {}"]);
    assert.deepEqual(found(passage(ab("zalazun dragem vayebel.")), ab("yel zalazun dragel vayebel.")), []);
    assert.deepEqual(found(said, ab("yel zalazun dragem vayebel.")), ["0:A [] {}"]);
  });
  it("A17 number-markers.md#number-endings: a number resume has the value it resumes (number-markers.md:85)", () => {
    assert.deepEqual(found(said, ab("y-question | z-Azozon | d-three | v-see", "Azozon")), ["1:A [] {}"]);
  });

  it("A18 measures-and-percent.md#measure-phrases: *about two hours* matches about, not exactly two (measures-and-percent.md:222)", () => {
    const walk = passage(ab("zazozon vowurol bugorum gradom."));
    assert.deepEqual(found(walk, ab("yel zazozon vowurol bugorum gradol.")), []);
    assert.deepEqual(found(walk, ab("yel zazozon vowurol bugorum gradom.")), ["0:A [] {}"]);
  });

  it("A24 digitless-exponents.md#how-many: *how many hours?* binds the amount of the measure phrase (measures-and-percent.md:222)", () => {
    const walk = passage(ab("zazozon vowurol bugorum gradom."));
    const matches = asked(walk, ab("yel zazozon vowurol bugorum grar."));
    assert.deepEqual(matches.map(summary), ["0:A [b/detail.0/number=number] {}"]);
    const bound = matches[0]!.binding.blanks[0]!.term;
    assert.equal(bound.kind === "number" ? bound.word.raw : bound.kind, ab("gradom"));
    // A walk with no amount gives the blank nothing to bind.
    assert.deepEqual(found(passage(ab("zazozon vowurol.")), ab("yel zazozon vowurol bugorum grar.")), []);
  });
});

describe("audit: literal", () => {
  it("A19 spans.md#loans: an opaque span matches by exact payload; a blank binds it (spans.md:67)", () => {
    const said = passage(ab("zazozon d<kimchi> vayebel."));
    assert.deepEqual(found(said, ab("yel zazozon d<kimchi> vayebel.")), ["0:A [] {}"]);
    assert.deepEqual(found(said, ab("yel zazozon d<Kimchi> vayebel.")), []);
    // `@` makes it a name, which the food is not.
    assert.deepEqual(found(said, ab("yel zazozon d@<kimchi> vayebel.")), []);
    assert.deepEqual(found(said, ab("y-question | z-Azozon | d-wh | v-see", "Azozon")), ["0:A [d=<kimchi>] {}"]);
  });
});

describe("audit: switches", () => {
  const said = passage(ab("zazozon zalazun zal vowurol. zwuzer vehohel."));
  it("A20 joins.md (and-lists): infer finds a member of a stated list and says so; off, it does not (joins.md:44)", () => {
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-walk", "Alazun")), []);
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-walk", "Alazun"), { infer: true }), ["0:A [] {} +infer"]);
  });
  it("A20 joins.md (and-lists): *they sit* resumes the list, so a blank binds it whole and infer reaches a member (joins.md:44)", () => {
    assert.deepEqual(found(said, "y-question | z-wh | v-sit"), ["1:A [z=list(azozo,alazu)] {}"]);
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-sit", "Alazun"), { infer: true }), ["1:A [] {} +infer"]);
  });

  it("A21 compounds.md#dictionary-compounds: widen finds a doorbell on a question about a bell, and says so", () => {
    // Both phrases are new members, so the binder is on the path; decision 18 does not change this pair's outcome.
    const bell = passage(ab("z-Azozon | d-doorbell | v-see", "Azozon"));
    assert.deepEqual(found(bell, ab("y-question | z-Azozon | d-bell | v-see", "Azozon")), []);
    assert.deepEqual(found(bell, ab("y-question | z-Azozon | d-bell | v-see", "Azozon"), { widen: true }), ["0:A [] {binder} +widen"]);
  });
});

describe("audit: decisions", () => {
  it("A22 decision 18 (b): a new-member phrase on the question is no filter, so it finds a resumed noun (pronouns.md:23)", () => {
    // *Does a dog sit?* The dog that sits is a resume, with no binder; the question's new member matches it by root.
    assert.deepEqual(found(passage(ab("zodozel vowurol. zodozer vehohel.")), "y-question | z-dog | v-sit"), ["1:A [] {}"]);
  });

  it("A23 decision 19: another speaker's goodbye ends your carried frame (word-endings.md#greeting, evidentiality.md#carry-forward)", () => {
    // B greets, then says the same greeting again: a goodbye. Decided (a): it ends A's frame, so the running is
    // A's own claim, with no carried stance.
    const said = passage(["A", ab("zalazun thebam vudurul.")], ["B", ab("ahelan.")], ["B", ab("ahelan.")], ["A", ab("zalazun veruvol.")]);
    assert.deepEqual(found(said, ab("y-question | z-Alazun | v-run", "Alazun")), ["3:A [] {}"]);
  });
});
