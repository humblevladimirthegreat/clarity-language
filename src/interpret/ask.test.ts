import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { ask, type Match } from "./ask.js";
import { buildLog, readQuestion, type Turn } from "./log.js";
import { throughAntecedent, type PathFrame } from "./match.js";
import { readText } from "./read.js";
import type { Reading, Term } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const spell = (gloss: string): string => glossToAgeben(gloss, tables, index) + ".";

/** One speaker's turns, one per morph-gloss sentence. */
const turns = (...glosses: string[]): Turn[] => glosses.map((g, at) => ({ speaker: "A", at, text: spell(g) }));
const question = (gloss: string): Reading => readText(spell(gloss), tables, { text: "q" })[0]!;

const nameOf = (term: Term): string => {
  const t = throughAntecedent(term);
  return t.kind === "thing" ? t.root : t.kind;
};
const bound = (m: Match): string => m.binding.blanks.map((b) => `${b.at}=${nameOf(b.term)}`).join(" ");
const pathOf = (m: Match): string[] =>
  m.path.frames.map((pf: PathFrame) => {
    const party = pf.frame.party ? `(${nameOf(pf.frame.party)})` : "";
    const lists = pf.lists.map((l) => ` ${l.standing}${l.rank ? `#${l.rank}` : ""}`).join("");
    return `${pf.how === "carried" ? "carried " : ""}${pf.frame.family}${party}${lists}`;
  });

// The five-sentence *who paid Ana?* example, with the house cast: Ana is Azozon, Sam is Alazun, Lee is Ahelan, and
// Kim is Abodun. *Her* is a resume pointing back to Azozon. *Yesterday* is left out.
const PAID = turns(
  ab("z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), // Sam paid Ana.
  ab("z-Ahelan | b-←Azozon | v-pay | h-never | th-REPORTED-Azozon", "Ahelan", "Azozon"), // Ana says Lee never paid her.
  ab("z-Azozon | v-departure | [th-if | bl-that-clause] | z-Abodun | b-←Azozon | v-pay", "Azozon", "Abodun"), // If Kim pays her, Ana will leave.
  ab("z-Alazun | b-←Azozon | v-pay | h-two | th-REPORTED", "Alazun", "Azozon"), // I heard that Sam paid her twice.
  ab("z-Azozon | b-Alazun | v-pay", "Azozon", "Alazun"), // Ana paid Sam.
);

describe("ask: who paid Ana?", () => {
  const log = buildLog(PAID, tables);
  const matches = ask(question(ab("y-question | z-wh | b-Azozon | v-pay", "Azozon")), log);

  it("four matches, one per sentence that says someone paid Ana; none for the reversed roles", () => {
    assert.deepEqual(
      matches.map((m) => `${m.entry?.at}: ${bound(m)}`),
      ["0: z=alazu", "1: z=ahela", "2: z=abodu", "3: z=alazu"],
    );
    assert.equal(log.rejected.length, 0);
  });

  it("each under its own frame path", () => {
    assert.deepEqual(
      matches.map((m) => pathOf(m)),
      [
        [],
        // Denied (never), reported by Ana (a holder on a REPORTED channel): text order; the scope is the reading's order.
        ["occasion", "holder(azozo)", "stance"],
        // Under a condition, in a sentence that takes Ana's report as a carried frame (evidentiality.md#carry-forward).
        ["carried holder(azozo)", "carried stance", "hinge"],
        // By hearsay.
        ["stance"],
      ],
    );
    const reported = matches[1]!.path.readings[0]!.order.map((o) => `${o.over.family}>${o.under.family}`);
    assert.deepEqual(reported, ["holder>occasion", "stance>occasion", "holder>stance"]);
    assert.equal(matches[2]!.path.readings.length, 2);
    assert.equal(matches[2]!.path.via[0]!.frame?.family, "hinge");
  });

  it("*her* in the hearsay sentence resolves to Ana through the pronoun before it", () => {
    const paid = matches[3]!.reading.claim.roles.extraNoun!;
    assert.equal(paid.kind, "pronoun");
    const ana = throughAntecedent(paid);
    assert.ok(ana.kind === "thing" && ana.named && ana.root === "azozo");
  });

  it("a frame on the question filters: only what was heard by REPORTED with no holder", () => {
    const heard = ask(question(ab("y-question | z-wh | b-Azozon | v-pay | th-REPORTED", "Azozon")), log);
    assert.deepEqual(
      heard.map((m) => m.entry?.at),
      [3],
    );
  });

  it("a holder seam's channel filters: CLUES and REPORTED each match their own claim, and the holder must match", () => {
    const seams = buildLog(turns(ab("z-Alazun | v-walk | th-CLUES-Azozon", "Alazun", "Azozon"), ab("z-Alazun | v-walk | th-REPORTED-Azozon", "Alazun", "Azozon"), ab("z-Alazun | v-walk | th-REPORTED-Alazun", "Alazun")), tables);
    const at = (gloss: string): number[] => ask(question(gloss), seams).map((m) => m.entry?.at ?? -1);
    assert.deepEqual(at(ab("y-question | z-Alazun | v-walk | th-CLUES-Azozon", "Alazun", "Azozon")), [0]);
    assert.deepEqual(at(ab("y-question | z-Alazun | v-walk | th-REPORTED-Azozon", "Alazun", "Azozon")), [1]);
    assert.deepEqual(at(ab("y-question | z-Alazun | v-walk | th-REPORTED-Alazun", "Alazun")), [2]);
  });

  it("holder.md#naming-a-holder: a held channel answers only a question with its holder, or none, and keeps its seam letter", () => {
    const held = buildLog([{ speaker: "a", at: 0, text: ab("zalazun theyomazozon vudurul.") }], tables);
    const asked = (text: string): Match[] => ask(readQuestion(held, text, tables)[0]!, held);
    // No stance on the question: the held reading answers, its path naming the holder.
    const [bare] = asked(ab("yel zalazun vudurul."));
    assert.deepEqual(pathOf(bare!), ["holder(azozo)", "stance"]);
    assert.equal(asked(ab("yel zalazun theyomazozon vudurul.")).length, 1);
    // A resumed holder is the same holder: the ending is the holder's own form.
    assert.equal(asked(ab("yel zalazun theyomazozor vudurul.")).length, 1);
    // Another holder, or none: your own clues are not Azozon's view.
    assert.equal(asked(ab("yel zalazun theyomalazun vudurul.")).length, 0);
    assert.equal(asked(ab("yel zalazun theyom vudurul.")).length, 0);
    // The seam letter is the evidence strength, compared as on a plain channel.
    assert.equal(asked(ab("yel zalazun theyolazozon vudurul.")).length, 0);
    assert.equal(asked(ab("yel zalazun theyorazozon vudurul.")).length, 0);
  });

  it("the host's referent wins when both sides resolve", () => {
    const sameAll = ask(question(ab("y-question | z-wh | b-Azozon | v-pay", "Azozon")), log, { referent: () => "one" });
    assert.deepEqual(
      sameAll.map((m) => m.entry?.at),
      [0, 1, 2, 3, 4],
    );
  });

  it("switches are off by default; widening needs the lexicon", () => {
    assert.ok(matches.every((m) => m.switches.length === 0 && m.unsettled.length === 0));
    assert.throws(() => ask(question(ab("y-question | z-wh | b-Azozon | v-pay", "Azozon")), log, { switches: { widen: true } }), /lexicon/);
  });
});

describe("ask: stance lists on the path", () => {
  const walks = question(ab("y-question | z-Azozon | v-walk", "Azozon"));

  it("verb-and-stance-joins.md#stance-joins: *not because of the rain* keeps the claim and denies its ground", () => {
    const [m] = ask(walks, buildLog(turns(ab("z-Azozon | v-walk | [[th-because | bl-rain] | th-not]", "Azozon")), tables));
    assert.deepEqual(pathOf(m!), ["hinge denied"]);
    assert.equal(m!.path.stanceLists.length, 1);
    const because = ask(question(ab("y-question | z-Azozon | v-walk | [th-because | bl-rain]", "Azozon")), buildLog(turns(ab("z-Azozon | v-walk | [[th-because | bl-rain] | th-not]", "Azozon")), tables));
    // The question's *because of the rain* passes: the target carries that ground, denied, and the path says so.
    assert.equal(because.length, 1);
    assert.deepEqual(pathOf(because[0]!), ["hinge denied"]);
    const plain = ask(question(ab("y-question | z-Azozon | v-walk | [th-because | bl-rain]", "Azozon")), buildLog(turns(ab("z-Azozon | v-walk | [th-because | bl-rain]", "Azozon")), tables));
    assert.equal(plain.length, 1);
  });

  it("verb-and-stance-joins.md#stance-join-before-barl: the grounds sentence sits under the denied hinge", () => {
    const log = buildLog(turns(ab("z-Azozon | v-walk | [th-because | th-not] | bl-that-clause | z-Alazun | v-run", "Azozon", "Alazun")), tables);
    const [m] = ask(question(ab("y-question | z-Alazun | v-run", "Alazun")), log);
    assert.deepEqual(pathOf(m!), ["hinge denied"]);
    assert.equal(m!.path.readings.length, 2);
  });

  it("verb-and-stance-joins.md#stance-join-reach: *and not just maybe* denies the MAY", () => {
    const [m] = ask(walks, buildLog(turns(ab("z-Azozon | v-walk | [th-MAY | th-not]", "Azozon")), tables));
    assert.deepEqual(pathOf(m!), ["stance denied"]);
  });

  it("rank-joins.md#rank-joins: a rank join over grounds ranks them, first is the main one", () => {
    const [m] = ask(walks, buildLog(turns(ab("z-Azozon | v-walk | [[th-because | bl-rain] | [th-if | bl-Alazun] | th-rank/more]", "Azozon", "Alazun")), tables));
    assert.deepEqual(pathOf(m!), ["hinge ranked#1", "hinge ranked#2"]);
  });
});

describe("ask: carried frames and binders on the path", () => {
  it("evidentiality.md#carry-forward: your own attitude sits outside the carried channel", () => {
    const log = buildLog(turns(ab("z-Alazun | th-REPORTED | v-departure", "Alazun"), ab("z-Alazun | th-hostility | v-run", "Alazun")), tables);
    const [m] = ask(question(ab("y-question | z-Alazun | v-run", "Alazun")), log);
    assert.deepEqual(pathOf(m!), ["attitude", "carried stance"]);
    assert.deepEqual(m!.path.frames[1]!.coveredBy, [m!.path.frames[0]!.frame]);
  });

  it("a new member is a binder frame on the path", () => {
    const log = buildLog(turns(ab("z-Azozon | v-see | d-cat", "Azozon")), tables);
    const [m] = ask(question("y-question | z-wh | v-see | d-cat"), log);
    assert.equal(bound(m!), "z=azozo");
    assert.deepEqual(pathOf(m!), ["binder"]);
  });
});

describe("ask: switches", () => {
  /** One speaker's turns, as written text (forms the gloss index cannot spell). */
  const raw = (...texts: string[]): Turn[] => texts.map((text, at) => ({ speaker: "A", at, text }));
  const lexicon = tables;
  const found = (q: string, said: Turn[], switches: Match["switches"] = []): string[][] =>
    ask(question(q), buildLog(said, tables), {
      lexicon,
      switches: Object.fromEntries(switches.map((s) => [s, true])),
    }).map((m) => m.switches);

  it("compounds.md#two-roots-one-word: widen matches a dictionary compound on its head, and says so", () => {
    const said = turns(ab("z-Azozon | d-doorbell | v-see", "Azozon"));
    assert.deepEqual(found(ab("y-question | z-Azozon | d-bell | v-see", "Azozon"), said), []);
    assert.deepEqual(found(ab("y-question | z-Azozon | d-bell | v-see", "Azozon"), said, ["widen"]), [["widen"]]);
    // The head is not the compound: a question about the doorbell does not find a bell.
    assert.deepEqual(found(ab("y-question | z-Azozon | d-doorbell | v-see", "Azozon"), turns(ab("z-Azozon | d-bell | v-see", "Azozon")), ["widen"]), []);
  });

  it("widen: an x compound's last root, a compound inside a compound, and no head for a tail suffix", () => {
    assert.deepEqual(found(ab("y-question | z-Azozon | d-butter | v-see", "Azozon"), raw(ab("zazozon duwedaxubudal vayebel.")), ["widen"]), [["widen"]]);
    assert.deepEqual(found(ab("y-question | z-Azozon | d-house | v-see", "Azozon"), turns(ab("z-Azozon | d-firehouse | v-see", "Azozon")), ["widen"]), [["widen"]]);
    assert.deepEqual(found(ab("y-question | z-Azozon | d-house | v-see", "Azozon"), turns(ab("z-Azozon | d-bedroom | v-see", "Azozon")), ["widen"]), []);
  });

  it("numeric-derivation.md#numeric-derivation: a prefixed kind answers for its root only under widen, and only when its body keeps the kind", () => {
    const foundRaw = (q: string, said: Turn[], switches: Match["switches"] = []): string[][] =>
      ask(readText(q, tables, { text: "q" })[0]!, buildLog(said, tables), {
        lexicon,
        switches: Object.fromEntries(switches.map((s) => [s, true])),
      }).map((m) => m.switches);
    const three = raw(ab("zazozon dragexezuyol vayebel."));
    assert.deepEqual(foundRaw(ab("zazozon dragexezuyol vayebel."), three), [[]]);
    assert.deepEqual(foundRaw(ab("zazozon drazaxezuyol vayebel."), three), []);
    assert.deepEqual(foundRaw(ab("zazozon drazaxezuyol vayebel."), three, ["widen"]), []);
    assert.deepEqual(foundRaw(ab("zazozon dezuyol vayebel."), three), []);
    assert.deepEqual(foundRaw(ab("zazozon dezuyol vayebel."), three, ["widen"]), [["widen"]]);
    // A bare target never answers a prefixed question, the new-member binder on it notwithstanding.
    assert.deepEqual(foundRaw(ab("zazozon dragexezuyol vayebel."), raw(ab("zazozon dezuyol vayebel.")), ["widen"]), []);
    // Quasi- does not keep the kind; nor does the page's quasi-friend answer *is Ahela a friend?*.
    assert.deepEqual(foundRaw(ab("zazozon dezuyol vayebel."), raw(ab("zazozon druwuxezuyol vayebel.")), ["widen"]), []);
    assert.deepEqual(foundRaw(ab("zahelan gahuyayel."), raw(ab("zahelan gruwuxahuyayel.")), ["widen"]), []);
  });

  it("joins.md: infer matches one member of a stated and-list, and says so", () => {
    const said = turns(ab("[z-Azozon | z-Alazun | z-and] | v-walk", "Azozon", "Alazun"));
    assert.deepEqual(found(ab("y-question | z-Azozon | v-walk", "Azozon"), said), []);
    assert.deepEqual(found(ab("y-question | z-Azozon | v-walk", "Azozon"), said, ["infer"]), [["infer"]]);
    assert.deepEqual(found(ab("y-question | z-Ahelan | v-walk", "Ahelan"), said, ["infer"]), []);
    // A blank binds the whole list without a switch.
    assert.deepEqual(found("y-question | z-wh | v-walk", said, ["infer"]), [[]]);
  });

  it(ab("universals-domains.md#universals-domains-generics: infer answers *does a cat sleep?* from closed zual + kind (decision 18 (b))", "zual"), () => {
    // The question's *a cat* is a new member, no filter, so the universal reading answers it through infer.
    const every = turns("[z-everything | g-cat] | v-sleep");
    assert.deepEqual(found("y-question | z-cat | v-sleep", every), []);
    assert.deepEqual(found("y-question | z-cat | v-sleep", every, ["infer"]), [["infer"]]);
    assert.deepEqual(found("y-question | z-dog | v-sleep", every, ["infer"]), []);
  });

  it("list-structure.md#respectively: paired lists give members at the same place; unpaired lists infer nothing", () => {
    const paired = turns(ab("[z-Azozon | z-Alazun | z-and] | [d-cat | d-dog | w-respectively | d-and] | v-see", "Azozon", "Alazun"));
    assert.deepEqual(found(ab("y-question | z-Azozon | d-cat | v-see", "Azozon"), paired, ["infer"]), [["infer"]]);
    assert.deepEqual(found(ab("y-question | z-Alazun | d-dog | v-see", "Alazun"), paired, ["infer"]), [["infer"]]);
    assert.deepEqual(found(ab("y-question | z-Azozon | d-dog | v-see", "Azozon"), paired, ["infer"]), []);
    const unpaired = turns(ab("[z-Azozon | z-Alazun | z-and] | [d-cat | d-dog | d-and] | v-see", "Azozon", "Alazun"));
    assert.deepEqual(found(ab("y-question | z-Azozon | d-cat | v-see", "Azozon"), unpaired, ["infer"]), []);
  });

  // pronouns.md: `uwen` is the speaker in this conversation, so *did I walk?* is about the asker.
  it("a speaker term in the question fits only readings the asker said", () => {
    const log = buildLog(
      [
        { speaker: "A", at: 0, text: ab("zuwen vowurol.") },
        { speaker: "B", at: 1, text: ab("zuwen vezuvel.") },
      ],
      tables,
    );
    const said = (text: string, asker?: string): number[] => ask(readText(text, tables, { text: "q" })[0]!, log, {}, asker === undefined ? {} : { asker }).map((m) => m.entry?.at ?? -1);
    assert.deepEqual(said(ab("yel zuwen vowurol."), "A"), [0]);
    assert.deepEqual(said(ab("yel zuwen vowurol."), "B"), []);
    assert.deepEqual(said(ab("yel zuwen vezuvel."), "B"), [1]);
    // An asker the caller does not name fits any speaker.
    assert.deepEqual(said(ab("yel zuwen vowurol.")), [0]);
  });

  // for-a-sake.md#whose-stake: a noun's sake word is its speaker's, and a short reply's is the asker's it answers.
  it("a question with a noun's sake word fits only what was said of the asker's noun", () => {
    const log = buildLog(
      [
        { speaker: "A", at: 0, text: ab("yel zahelan gawethal.") },
        { speaker: "B", at: 1, text: ab("zalazun.") },
        { speaker: "B", at: 2, text: ab("zazozon gawethal.") },
      ],
      tables,
    );
    const said = (text: string, asker?: string): number[] => ask(readText(text, tables, { text: "q" })[0]!, log, {}, asker === undefined ? {} : { asker }).map((m) => m.entry?.at ?? -1);
    assert.deepEqual(["A", "B", undefined].map((asker) => said(ab("yel zalazun gawethal."), asker)), [[1], [], [1]]);
    assert.deepEqual(["A", "B", undefined].map((asker) => said(ab("yel zazozon gawethal."), asker)), [[], [2], [2]]);
  });

  // R4a-8 (D16), as the solver reads it: `zawan` is the turn's addressee, from the log's persons.
  it("a resume in the question fits only what was said of the latest one of its kind (pronouns.md#resume-r)", () => {
    const log = buildLog([ab("zodozel vezuvel."), ab("zodozel gadamul.")].map((text, at) => ({ speaker: "a", at, text })), tables);
    const hits = (question: string) => ask(readQuestion(log, question, tables)[0]!, log).map((m) => m.reading.id);
    assert.deepEqual([ab("zodozer vezuvel."), ab("zodozer gadamul."), ab("zodozel vezuvel.")].map(hits), [[], ["t:0.1"], ["t:0.0"]]);
  });

  it(ab("a logged zawan after a call to Azozon answers a question about Azozon", "zawan", "Azozon"), () => {
    const log = buildLog(
      [
        { speaker: "Bea", at: 0, text: ab("yazozon. zalazun vudurul.") },
        { speaker: "Bea", at: 1, text: ab("zawan vowurol.") },
      ],
      tables,
    );
    const said = (text: string): number[] => ask(readText(text, tables, { text: "q" })[0]!, log).map((m) => m.entry?.at ?? -1);
    assert.deepEqual(said(ab("yel zazozon vowurol.")), [1]);
    assert.deepEqual(said(ab("yel zalazun vowurol.")), []);
  });

  // The `listener` link, not the turn's addressees: a turn that calls two people still knows who `zawan` is.
  it(ab("a logged zawan in a turn that calls two people is the one its link names", "zawan"), () => {
    const log = buildLog([{ speaker: "Bea", at: 0, text: ab("yalazun. zawan vowurol. yazozon.") }], tables);
    const said = (text: string): number[] => ask(readText(text, tables, { text: "q" })[0]!, log).map((m) => m.entry?.at ?? -1);
    assert.deepEqual(said(ab("yel zalazun vowurol.")), [0]);
    assert.deepEqual(said(ab("yel zazozon vowurol.")), []);
  });
});

describe("ask: say words on `v`", () => {
  it(ab("permission-consent.md#say-words: a hosted `bl-` party leaves the ending counting (`-m` said, `-l` the rule)", "-m", "-l"), () => {
    const said = buildLog(turns(ab("z-Azozon | v-walk | [h-episode-event-ALLOW-said | bl-Alazun]", "Azozon", "Alazun"), ab("z-Azozon | v-walk | [h-episode-event-ALLOW-rule | bl-Alazun]", "Azozon", "Alazun")), tables);
    const at = (gloss: string): number[] => ask(question(gloss), said).map((m) => m.entry?.at ?? -1);
    assert.deepEqual(at(ab("y-question | z-Azozon | v-walk | [h-episode-event-ALLOW-said | bl-Alazun]", "Azozon", "Alazun")), [0]);
    assert.deepEqual(at(ab("y-question | z-Azozon | v-walk | [h-episode-event-ALLOW-rule | bl-Alazun]", "Azozon", "Alazun")), [1]);
  });

  it("permission-consent.md#say-words: the ending tells a said permission from a rule", () => {
    const said = buildLog(turns(ab("z-Azozon | v-walk | h-episode-event-ALLOW-said", "Azozon"), ab("z-Azozon | v-walk | h-episode-event-ALLOW-rule", "Azozon")), tables);
    const at = (gloss: string): number[] => ask(question(gloss), said).map((m) => m.entry?.at ?? -1);
    assert.deepEqual(at(ab("y-question | z-Azozon | v-walk | h-episode-event-ALLOW-said", "Azozon")), [0]);
    assert.deepEqual(at(ab("y-question | z-Azozon | v-walk | h-episode-event-ALLOW-rule", "Azozon")), [1]);
  });
});

describe("ask: a NOTIONAL question's supposition link (D1, reader-solver boundary B5)", () => {
  const said = buildLog(turns(ab("z-Azozon | th-NOTIONAL | v-walk", "Azozon"), ab("z-Azozon | th-NOTIONAL | v-walk", "Azozon")), tables);
  it("read against the log, it fits only the latest supposition", () => {
    const asked = readQuestion(said, spell(ab("y-question | z-Azozon | th-NOTIONAL | v-walk", "Azozon")), tables)[0]!;
    assert.deepEqual(ask(asked, said).map((m) => m.entry?.at), [1]);
  });
  it("with no link, it fits every NOTIONAL reading", () => {
    assert.deepEqual(ask(question(ab("y-question | z-Azozon | th-NOTIONAL | v-walk", "Azozon")), said).map((m) => m.entry?.at), [0, 1]);
  });
});

describe("ask: a blank with an adjective", () => {
  const log = buildLog(
    [ab("zalazun gwuzarul."), ab("zalazun vowurol."), ab("zahelan gwuzarul gul."), ab("zodozel gubulel vowurol.")].map((text, at) => ({ speaker: "A", at, text })),
    tables,
  );
  const found = (text: string): string[] => ask(readQuestion(log, text, tables)[0]!, log).map((m) => [m.reading.id, bound(m), ...m.path.frames.filter((f) => f.term?.kind === "list").map((f) => f.frame.key)].join(" "));

  it("*who is a distributor?* finds who is said to be one, and who is said not to be, as a denial", () => {
    assert.deepEqual(found(ab("yel zar gwuzarul.")), ["t:0.0 z=alazu", "t:0.2 z=ahela joinSeries:not"]);
  });

  it("*which distributor walks?* needs one claim that says both", () => {
    assert.deepEqual(found(ab("yel zar gwuzarul vowurol.")), []);
    assert.deepEqual(found(ab("yel zar gubulel vowurol.")), ["t:0.3 z=odoze"]);
    assert.deepEqual(found(ab("yel zar vowurol.")), ["t:0.1 z=alazu", "t:0.3 z=odoze"]);
  });
});

describe("ask: discourse hooks (discourse-hooks.md#discourse)", () => {
  /** The turns as written, one speaker. */
  const written = (...texts: string[]): Turn[] => texts.map((text, at) => ({ speaker: "A", at, text }));
  const at = (log: ReturnType<typeof buildLog>, text: string): string[] => ask(readQuestion(log, text, tables)[0]!, log).map((m) => m.reading.id);

  it("a reading fits only a question under the same hook, or none on both sides", () => {
    const hooked = buildLog(written(ab("zahelan veruvol. al zalazun vowurol.")), tables);
    assert.deepEqual(at(hooked, ab("yel zalazun vowurol.")), []);
    assert.deepEqual(at(hooked, ab("yel al zalazun vowurol.")), ["t:1.0"]);
    assert.deepEqual(at(hooked, ab("yel el zalazun vowurol.")), []);
    const plain = buildLog(written(ab("zalazun vowurol.")), tables);
    assert.deepEqual(at(plain, ab("yel al zalazun vowurol.")), []);
    assert.deepEqual(at(plain, ab("yel zalazun vowurol.")), ["t:0.0"]);
  });

  it(ab("a run of hooks compares in text order: `er al` is not `al er`"), () => {
    const run = buildLog(written(ab("zahelan veruvol. er al zalazun vowurol.")), tables);
    assert.deepEqual(at(run, ab("yel er al zalazun vowurol.")), ["t:1.0"]);
    assert.deepEqual(at(run, ab("yel al er zalazun vowurol.")), []);
  });

  it("a later clause's hook is on that clause; a sentence's hook covers each clause in it", () => {
    const later = buildLog(written(ab("zazozon vowurol xam al zalazun vezuvel.")), tables);
    assert.deepEqual(at(later, ab("yel zazozon vowurol.")), ["t:0.0/m0"]);
    assert.deepEqual(at(later, ab("yel zalazun vezuvel.")), []);
    assert.deepEqual(at(later, ab("yel al zalazun vezuvel.")), ["t:0.0/m1"]);
    const front = buildLog(written(ab("zahelan veruvol. al zazozon vowurol xam zalazun vezuvel.")), tables);
    assert.deepEqual(at(front, ab("yel zazozon vowurol.")), []);
    assert.deepEqual(at(front, ab("yel al zazozon vowurol.")), ["t:1.0/m0"]);
  });
});
