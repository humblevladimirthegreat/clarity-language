import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { FRAME_KEYS } from "../parse/scope.js";
import { ask, questionFilters } from "./ask.js";
import { blankSites, COMPOSES, PASS_THROUGH, passThrough, type Effect, type Held, type Host, type Referent } from "./host.js";
import { buildLog, readQuestion, type Turn } from "./log.js";
import { throughAntecedent } from "./match.js";
import { createSession, defaultVerdict, run, type TurnResult } from "./run.js";
import type { Term } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const spell = (gloss: string): string => glossToAgeben(gloss, tables, index);

// The toy host's world: three people from the house cast. Ana is Azozon, Sam is Alazun, Lee is Ahelan.
const ANA = CLOSED.swan;
const SAM = CLOSED.lion;
const LEE = CLOSED.hibiscus;
const PEOPLE = new Set([ANA, SAM, LEE]);

type Toy = { host: Host; calls: { root: string; prohibition: boolean; roles: Record<string, string> }[]; told: string[] };

/** A toy host: names refer to the three people; every verb has a handler that records its call. */
function toy(overrides: Partial<Host> = {}): Toy {
  const calls: Toy["calls"] = [];
  const told: string[] = [];
  const refer = (term: Term): Referent<string> => {
    const t = throughAntecedent(term);
    return t.kind === "thing" && PEOPLE.has(t.root) ? { kind: "one", entity: t.root } : { kind: "none" };
  };
  const host: Host = {
    refer,
    handler: (root) => (action) => {
      calls.push({ root, prohibition: action.prohibition, roles: { ...action.roles } as Record<string, string> });
      return { ok: true, effects: [{ kind: "did", data: root }] };
    },
    told: (reading): Effect[] => {
      told.push(reading.id);
      return [{ kind: "noted" }];
    },
    ...overrides,
  };
  return { host, calls, told };
}

const PAID = ab("z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"); // Sam paid Ana.

const say = async (t: Toy, ...glosses: string[]): Promise<TurnResult[]> => {
  const session = createSession(t.host, tables);
  const out: TurnResult[] = [];
  for (const g of glosses) out.push(await run(spell(g), session));
  return out;
};
const shapes = (r: TurnResult): string[] => r.replies.map((x) => x.shape);

describe("run: statements", () => {
  it("a statement is logged, then told", async () => {
    const t = toy();
    const session = createSession(t.host, tables);
    const r = await run(spell(PAID), session);
    assert.equal(r.outcome, "ok");
    assert.equal(session.log.entries.length, 1);
    assert.deepEqual(t.told, [session.log.readings[0]!.id]);
    assert.deepEqual(r.effects.map((e) => e.kind), ["noted"]);
  });

  it("told can refuse a statement: the turn is refused with its reason and leaves the log as it was", async () => {
    const told: string[] = [];
    const t = toy({ told: (reading) => (told.push(reading.id), reading.claim.roles.subject ? { ok: false, reason: "cannot be found" } : []) });
    const session = createSession(t.host, tables);
    const r = await run(spell(PAID), session);
    assert.equal(r.outcome, "refused");
    assert.equal(r.readings[0]!.refused, "cannot be found");
    assert.equal(told.length, 1);
    assert.equal(session.log.entries.length, 0);
    assert.equal(session.at, 0);
    const ok = await run(spell(ab("v-pay | b-Azozon", "Azozon")), session);
    assert.equal(ok.outcome, "ok");
    assert.equal(session.log.entries.length, 1);
  });

  for (const window of [undefined, 1]) {
    it(`a call-only turn is its own entry; another speaker's statement after it carries no call frame (window ${window ?? "all"})`, async () => {
      const t = toy({ ...(window ? { window } : {}) });
      const session = createSession(t.host, tables);
      const call = await run(spell(ab("y-Ahelan", "Ahelan")), session);
      assert.equal(call.outcome, "ok");
      session.speaker = "other";
      const told = await run(spell(PAID), session);
      assert.equal(told.outcome, "ok", told.error ?? "");
      // The first two entries as they were read then: later turns are logged too, and a window empties the earlier ones.
      const entries = session.log.entries;
      session.speaker = "user";
      const asked = await run(spell(ab("y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon")), session);
      assert.equal(asked.outcome, "ok", asked.error ?? "");
      // A call closed by a period reaches its own turn only (sentence-linkers.md#past-a-period).
      assert.ok(!session.log.entries[1]!.readings[0]!.frames.some((f) => f.family === "call"));
      const [match] = asked.readings[0]!.matches!;
      assert.ok(!match!.path.frames.some((f) => f.frame.family === "call"));
      assert.deepEqual(shapes(asked), ["yes", "why"]);
      const done = await run(spell(ab("y-command | b-Azozon | v-pay", "Azozon")), session);
      assert.equal(done.outcome, "ok", done.error ?? "");
      assert.equal(t.calls.length, 1);
      assert.deepEqual(session.log.entries.map((e) => e.speaker), ["user", "other", "user", "user"]);
      assert.deepEqual(entries.map((e) => e.readings.length), [1, 1]);
      assert.ok(entries[0]!.readings[0]!.frames.some((f) => f.family === "call"));
      assert.ok(entries[1]!.readings[0]!.claim.roles.subject);
      assert.deepEqual(t.told.length, 2);
    });
  }

  it("a call, yes or an interjection before a body in one sentence keeps its frame or link: one reading (sentence-linkers.md#past-a-period)", async () => {
    for (const [word, frame, link] of [
      [ab("y-Ahelan", "Ahelan"), "call", undefined],
      ["y-yes", undefined, "polar"],
      ["y-sleepy", "attitude", undefined],
    ] as const) {
      // *yes* reads the sentence right before it, so each is said after one.
      const joined = (await say(toy(), PAID, `${word} | ${PAID}`))[1]!;
      assert.equal(joined.readings.length, 1, word);
      const one = joined.readings[0]!.reading;
      assert.ok(frame ? one.frames.some((f) => f.family === frame) : one.links.some((l) => l.kind === link), word);
    }
  });

  it("yes / no are statements: logged, then told (sentence-linkers.md#past-a-period)", async () => {
    for (const gloss of ["y-yes", "y-no-soft"]) {
      const t = toy();
      const session = createSession(t.host, tables);
      // With no sentence before it, *yes* or *no* is not a sentence; the result names the rule and its section.
      const first = await run(spell(gloss), session);
      assert.equal(first.outcome, "parse");
      assert.ok(first.rejection, first.error);
      assert.equal(first.anchor, "sentence-linkers.md#past-a-period");
      await run(spell(PAID), session);
      const r = await run(spell(gloss), session);
      assert.equal(r.outcome, "ok", r.error ?? "");
      assert.deepEqual(r.readings.map((x) => x.force), ["statement"]);
      assert.equal(session.log.entries.length, 2);
      assert.equal(t.told.length, 2);
    }
  });

  it("a greeting or an interjection alone makes no claim: logged as said and told; no handler runs, no question is asked", async () => {
    for (const gloss of [ab("Azozon", "Azozon"), "y-sleepy"]) {
      const t = toy();
      const session = createSession(t.host, tables);
      const r = await run(spell(gloss), session);
      assert.equal(r.outcome, "ok", r.error ?? "");
      assert.deepEqual(r.readings.map((x) => x.force), ["said"]);
      assert.deepEqual(r.replies, []);
      assert.equal(session.log.entries.length, 1);
      assert.equal(t.told.length, 1);
      assert.equal(t.calls.length, 0);
    }
  });

  it("the re-parse window is the host's (decision 5)", () => {
    assert.equal(createSession({ window: 2 }, tables).log.options.window, 2);
    assert.equal(createSession({}, tables).log.options.window, undefined);
  });
});

describe("run: questions and shared replies", () => {
  it("yes, with why naming the reading that decided", async () => {
    const [told, r] = await say(toy(), PAID, ab("y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"));
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(shapes(r!), ["yes", "why"]);
    assert.equal(r!.replies[0]!.gloss, "y-yes");
    assert.deepEqual(r!.replies[1]!.because, told!.readings.map((x) => x.reading.id));
  });

  it("cannot say, when nothing logged or held decides", async () => {
    const [, r] = await say(toy(), PAID, ab("y-question | z-Azozon | b-Alazun | v-pay", "Azozon", "Alazun"));
    assert.deepEqual(shapes(r!), ["cannotSay"]);
    assert.ok(r!.replies[0]!.ageben);
  });

  it("yes, from a statement with a first-mention landmark: the claim holds of one such thing (joins.md#new-member-in-a-statement)", async () => {
    const [told, r] = await say(toy(), ab("z-Alazun | v-go | [in | bl-house]", "Alazun"), ab("y-question | z-Alazun | v-go", "Alazun"));
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(shapes(r!), ["yes", "why"]);
    assert.deepEqual(r!.replies[1]!.because, told!.readings.map((x) => x.reading.id));
  });

  it("yes, from a statement with a speaker attitude and a first-mention noun in either order (feelings.md#speaker-attitude)", async () => {
    for (const told of [ab("z-Alazun | th-revelation | d-cat | v-see", "Alazun"), ab("z-Alazun | d-cat | th-revelation | v-see", "Alazun")]) {
      const [, r] = await say(toy(), told, ab("y-question | z-Alazun | v-see", "Alazun"));
      assert.equal(r!.outcome, "ok", told);
      const [match] = r!.readings[0]!.matches!;
      const families = match!.path.frames.map((f) => `${f.frame.family}:${f.frame.key}`);
      assert.ok(families.includes("attitude:slot:stance") && families.includes("binder:slot:newMember"), `${told}: ${families.join(", ")}`);
      assert.deepEqual(shapes(r!), ["yes", "why"], told);
    }
  });

  it("turns handed in without a period are closed by the log: a statement, then a command", async () => {
    const t = toy();
    const session = createSession(t.host, tables);
    const told = await run(spell(PAID), session);
    assert.equal(told.outcome, "ok", told.error ?? "");
    const done = await run(spell(ab("y-command | b-Azozon | v-pay", "Azozon")), session);
    assert.equal(done.outcome, "ok", done.error ?? "");
    assert.equal(t.calls.length, 1);
    assert.equal(session.log.entries.length, 2);
    assert.equal(session.log.rejected.length, 0);
  });

  it("no, from held state that does not hold", async () => {
    const holds = (): Held[] => [{ holds: false, source: "ledger" }];
    const [r] = await say(toy({ holds }), ab("y-question | z-Azozon | b-Alazun | v-pay", "Azozon", "Alazun"));
    assert.deepEqual(shapes(r!), ["no", "why"]);
    assert.deepEqual(r!.replies[1]!.because, ["ledger"]);
  });

  it("a fill answer, as a fragment and as a full clause", async () => {
    const [, r] = await say(toy(), PAID, ab("y-question | z-wh | b-Azozon | v-pay", "Azozon"));
    assert.deepEqual(shapes(r!), ["fillFragment", "fillClause", "why"]);
    assert.equal(r!.replies[0]!.gloss, ab("z-Alazun", "Alazun"));
    assert.equal(r!.replies[1]!.gloss, ab("z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"));
    assert.equal(r!.replies[1]!.ageben, `${spell(PAID)}.`);
  });

  /** The fragment and the full clause of the answer to `question`, asked by `speaker` after `turns`, with the fragment's English. */
  const answered = async (turns: readonly (readonly [speaker: string, text: string])[], question: string, { speaker = "user", host = {} }: { speaker?: string; host?: Host } = {}): Promise<(string | undefined)[]> => {
    const session = createSession(host, tables, { speaker });
    session.log = buildLog(turns.map(([who, text], at): Turn => ({ speaker: who, at, text })), tables);
    session.at = turns.length;
    assert.deepEqual(session.log.rejected, []);
    const r = await run(question, session);
    assert.equal(r.outcome, "ok", r.error ?? "");
    const lines = r.replies.filter((x) => x.shape !== "why");
    return [lines[0]!.english, ...lines.map((x) => x.ageben)];
  };
  const CANNOT_SAY = ["I can't say.", ab("zuwen vanam vul.")];

  for (const [what, said, question, answer] of [
    ["the asker's I is you", ab("zuwen vowurol."), ab("yel zar vowurol."), ["you.", ab("zawan"), ab("zawan vowurol.")]],
    ["the asker's you is the host's I", ab("zawan vehohel."), ab("yel zar vehohel."), ["me.", ab("zuwen"), ab("zuwen vehohel.")]],
    ["in the object role", ab("zazozon duwen vayebel."), ab("yel zazozon dar vayebel."), ["you.", ab("dawan"), ab("zazozon dawan vayebel.")]],
    ["in the extra-noun role", ab("zazozon dodozel buwen vezuvel."), ab("yel zazozon dodozel bar vezuvel."), ["you.", ab("bawan"), ab("zazozon dodozel bawan vezuvel.")]],
    ["as a landmark", ab("zazozon vehohel em bluwen."), ab("yel zazozon vehohel em blar."), ["near you.", ab("em blawan"), ab("zazozon vehohel em blawan.")]],
    ["I and others", ab("zuwenx vowurol."), ab("yel zar vowurol."), ["you.", ab("zawanx"), ab("zawanx vowurol.")]],
    ["you all", ab("zawanx vowurol."), ab("yel zar vowurol."), ["me.", ab("zuwenx"), ab("zuwenx vowurol.")]],
    ["we stays", ab("zayan vowurol."), ab("yel zar vowurol."), ["us.", ab("zayan"), ab("zayan vowurol.")]],
    ["a name stays", ab("zazozon vowurol."), ab("yel zar vowurol."), [ab("Azozon.", "Azozon"), ab("zazozon"), ab("zazozon vowurol.")]],
    ["one the asker called is their name", ab("yazozon zawan vehohel."), ab("yel zar vehohel."), [ab("Azozon.", "Azozon"), ab("zazozon"), ab("zazozon vehohel.")]],
  ] as const) {
    it(`a fill answer that names a person is said by the host: ${what}`, async () => {
      assert.deepEqual(await answered([["user", said]], question), answer);
    });
  }

  it("two speakers: each one's I and you is who they are to the asker, the second one", async () => {
    const both = [[ab("ahelan"), ab("zuwen vowurol.")], ["user", ab("zuwen vehohel.")]] as const;
    assert.deepEqual(await answered(both, ab("yel zar vehohel.")), ["you.", ab("zawan"), ab("zawan vehohel.")]);
    assert.deepEqual(await answered(both, ab("yel zar vowurol.")), [ab("Ahelan.", "Ahelan"), ab("zahelan"), ab("zahelan vowurol.")]);
    assert.deepEqual(await answered([["Bea", ab("yahelan zawan vehohel.")]], ab("yel zar vehohel."), { speaker: ab("ahelan") }), ["you.", ab("zawan"), ab("zawan vehohel.")]);
    // The first speaker's word, resumed in the asker's turn, is still theirs.
    assert.deepEqual(await answered([[ab("ahelan"), ab("zuwen vowurol.")], ["user", ab("zuwer vehohel.")]], ab("yel zar vehohel.")), [ab("Ahelan.", "Ahelan"), ab("zahelan"), ab("zahelan vehohel.")]);
  });

  it("someone the log has no name for is left out, never the host's I or you", async () => {
    assert.deepEqual(await answered([["Bea", ab("zuwen vowurol.")], ["user", ab("zuwen vehohel.")]], ab("yel zar vowurol.")), CANNOT_SAY);
    assert.deepEqual(await answered([["Bea", ab("zayan vowurol.")]], ab("yel zar vowurol.")), CANNOT_SAY);
    assert.deepEqual(await answered([["Bea", ab("zuwen vowurol.")], ["user", ab("zalazun vowurol.")]], ab("yel zar vowurol.")), [ab("Alazun.", "Alazun"), ab("zalazun"), ab("zalazun vowurol.")]);
  });

  it("a host's own verdict: a log term is said by the host, a quote's I is its teller, and a held leaf stays", async () => {
    const framed: Host = { verdict: (_q, matches) => ({ kind: "fill", because: [], answers: matches.flatMap((m) => m.binding.blanks) }) };
    assert.deepEqual(await answered([["user", ab("zalazun d[zuwen vowurol] vezuyol.")]], ab("yel zar vowurol."), { host: framed }), [ab("Alazun.", "Alazun"), ab("zalazun"), ab("zalazun vowurol.")]);
    assert.deepEqual(await answered([["user", ab("zalazun vezuyol darl zuwen vowurol.")]], ab("yel zar vowurol."), { host: framed }), ["you.", ab("zawan"), ab("zawan vowurol.")]);
    const held: Host = { holds: () => [{ holds: true, source: "self", answers: { z: { leaf: "z-speaker", english: "me" } } }] };
    assert.deepEqual(await answered([], ab("yel zar vowurol."), { host: held }), ["me.", ab("zuwen"), ab("zuwen vowurol.")]);
  });

  const WHERE = ab("y-question | [at | bl-wh] | z-Azozon | v-sit", "Azozon");
  const placeReplies = (r: TurnResult, landmark = "bl-house"): void => {
    assert.equal(r.outcome, "ok");
    assert.deepEqual(shapes(r).slice(0, 2), ["fillFragment", "fillClause"]);
    assert.equal(r.replies[0]!.gloss, `[at | ${landmark}]`);
    assert.equal(r.replies[1]!.gloss, ab(`[at | ${landmark}] | z-Azozon | v-sit`, "Azozon"));
    assert.equal(r.replies[0]!.ageben, spell(`[at | ${landmark}]`));
    assert.equal(r.replies[1]!.ageben, `${spell(ab(`[at | ${landmark}] | z-Azozon | v-sit`, "Azozon"))}.`);
  };

  it("a where blank answered from the log (a named landmark): the question's hook and the landmark, as a fragment and a full clause", async () => {
    const [, r] = await say(toy(), ab("z-Azozon | v-sit | [at | bl-Ahelan]", "Azozon", "Ahelan"), WHERE);
    placeReplies(r!, ab("bl-Ahelan", "Ahelan"));
  });

  it("a where blank in a detail, answered from held state keyed by its at", async () => {
    const holds: Host["holds"] = (claim) => {
      const where = blankSites(claim).find((b) => b.detail);
      return where ? [{ holds: true, source: "map", answers: { [where.at]: { leaf: "[at | bl-house]", english: "at the house" } } }] : [];
    };
    const [r] = await say(toy({ holds }), WHERE);
    assert.deepEqual(blankSites(r!.readings[0]!.reading.claim).map((b) => b.at), ["claim/detail.0/hosted"]);
    placeReplies(r!);
    assert.deepEqual(r!.replies.slice(2).map((x) => [x.shape, x.because]), [["why", ["map"]]]);
  });

  it("a where blank answered from held state that names the landmark alone", async () => {
    const holds: Host["holds"] = (claim) => {
      const where = blankSites(claim).find((b) => b.detail);
      return where ? [{ holds: true, source: "map", answers: { [where.at]: { leaf: "b-house", english: "the house" } } }] : [];
    };
    const [r] = await say(toy({ holds }), WHERE);
    placeReplies(r!);
  });

  for (const [what, question, at, leaf] of [
    [ab("a what-kind blank (gar)", "gar"), ab("y-question | z-Azozon | g-wh", "Azozon"), "predicate.0", "g-lion"],
    [ab("a verb blank (var)", "var"), ab("y-question | z-Azozon | v-wh", "Azozon"), "verb", "v-sit"],
  ] as const) {
    it(`${what}: blankSites keys it by the matcher's at, and a held answer reaches a fill reply`, async () => {
      const holds: Host["holds"] = (claim) => {
        const site = blankSites(claim).find((b) => b.at === at);
        return site ? [{ holds: true, source: "map", answers: { [site.at]: { leaf, english: leaf } } }] : [];
      };
      const [r] = await say(toy({ holds }), question);
      assert.equal(r!.outcome, "ok", r!.error ?? "");
      assert.deepEqual(blankSites(r!.readings[0]!.reading.claim).map((b) => b.at), [at]);
      assert.equal(r!.replies[0]!.shape, "fillFragment");
      assert.equal(r!.replies[0]!.gloss, leaf);
      assert.deepEqual(r!.replies.at(-1)!.because, ["map"]);
    });
  }

  it("a fill question between other sentences is answered with its own clause", async () => {
    const session = createSession(toy().host, tables);
    await run(ab("zazozon balazun varal."), session);
    const r = await run(ab("zuwen vowurol. yel zar balazun varal. yel zahelan vehohel."), session);
    assert.deepEqual(r.replies.filter((x) => x.shape === "fillClause").map((x) => x.ageben), [ab("zazozon balazun varal.")]);
  });

  it("a held answer that no line spells shows its English alone, not I can't say", async () => {
    const holds: Host["holds"] = () => [{ holds: true, source: "files", answers: { object: { leaf: "d<a>b.txt>", english: "a>b.txt" }, d: { leaf: "d<a>b.txt>", english: "a>b.txt" } } }];
    const [r] = await say(toy({ holds }), ab("y-question | z-Azozon | v-carry | d-wh", "Azozon"));
    assert.deepEqual([r!.outcome, r!.replies[0]], ["ok", { shape: "fillFragment", english: "a>b.txt." }]);
  });

  it("the host's verdict can refuse", async () => {
    const [r] = await say(toy({ verdict: () => ({ kind: "refused", reason: "private" }) }), ab("y-question | z-wh | b-Azozon | v-pay", "Azozon"));
    assert.equal(r!.outcome, "refused");
    assert.equal(r!.readings[0]!.refused, "private");
  });

  /** A verdict that answers on a later tick, as a host that asks a model would. */
  const later: Host["verdict"] = (question, matches, held) =>
    new Promise((resolve) => setTimeout(() => resolve(defaultVerdict(question, matches, held)), 5));

  it("the host's verdict can answer later: the loop awaits it", async () => {
    const [told, r] = await say(toy({ verdict: later }), PAID, ab("y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"));
    assert.equal(r!.outcome, "ok", r!.error ?? "");
    assert.deepEqual(r!.readings[0]!.verdict, { kind: "yes", because: told!.readings.map((x) => x.reading.id) });
    assert.deepEqual(shapes(r!), ["yes", "why"]);
  });

  it("turns sent back to back are logged in order: each is awaited before the next is read", async () => {
    const session = createSession(toy({ verdict: later }).host, tables);
    const texts = [PAID, ab("y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), ab("z-Azozon | b-Alazun | v-pay", "Azozon", "Alazun")].map(spell);
    const results: TurnResult[] = [];
    for (const text of texts) results.push(await run(text, session));
    assert.deepEqual(results.map((r) => r.outcome), ["ok", "ok", "ok"]);
    assert.deepEqual(shapes(results[1]!), ["yes", "why"]);
    assert.deepEqual(session.log.entries.map((e) => e.text), texts);
    assert.deepEqual(session.log.entries.map((e) => e.at), [0, 1, 2]);
    assert.equal(session.at, 3);
  });
});

describe("run: commands", () => {
  it("a command resolves its roles and runs the handler", async () => {
    const t = toy();
    const [r] = await say(t, ab("y-command | b-Azozon | v-pay", "Azozon"));
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(t.calls.map((c) => [c.prohibition, c.roles]), [[false, { extraNoun: ANA }]]);
    assert.deepEqual(r!.effects.map((e) => e.kind), ["did"]);
  });

  it("a prohibition reaches the handler as one", async () => {
    const t = toy();
    const [r] = await say(t, ab("y-prohibition | b-Azozon | v-pay", "Azozon"));
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(t.calls.map((c) => c.prohibition), [true]);
  });

  it("pass-through frames: a call, a doubled act word, a speaker attitude", async () => {
    for (const gloss of [ab("y-Azozon | y-command | y-command | b-Azozon | v-pay", "Azozon"), ab("y-command | th-revelation | b-Azozon | v-pay", "Azozon")]) {
      const t = toy();
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "ok", gloss);
      assert.equal(t.calls.length, 1, gloss);
    }
  });

  it("refused: the handler says no, or a role refers to nothing", async () => {
    const no = toy({ handler: () => () => ({ ok: false, reason: "busy" }) });
    assert.equal((await say(no, ab("y-command | b-Azozon | v-pay", "Azozon")))[0]!.outcome, "refused");
    // The step is said back to the one who asked for it (here-there.md#deixis): their *me* is the host's *you*.
    const anyone = toy({ handler: () => () => ({ ok: false, reason: "busy" }), refer: () => ({ kind: "one", entity: ANA }) });
    assert.deepEqual((await say(anyone, "y-command | b-speaker | v-pay"))[0]!.replies.map((x) => [x.english, x.gloss]), [["I didn't pay you.", "z-speaker | [v-pay | v-not] | b-listener"]]);
    assert.equal((await say(anyone, "y-command | b-listener | v-pay"))[0]!.replies[0]!.english, "I didn't pay me.");
    const t = toy({ refer: () => ({ kind: "none" }) });
    const [r] = await say(t, ab("y-command | b-Azozon | v-pay", "Azozon"));
    assert.equal(r!.outcome, "refused");
    assert.equal(t.calls.length, 0);
  });

  it("which one?, when a role refers to several", async () => {
    const t = toy({ refer: () => ({ kind: "several", entities: [ANA, LEE] }) });
    const [r] = await say(t, ab("y-command | b-Azozon | v-pay", "Azozon"));
    assert.equal(r!.outcome, "refused");
    assert.deepEqual(shapes(r!), ["whichOne"]);
    assert.equal(r!.replies[0]!.gloss, "y-question | b-wh");
    assert.equal(t.calls.length, 0);
  });

  it("a command is logged, but a question after it is not answered yes from it: a command claims nothing", async () => {
    for (const [said, asked] of [
      ["y-command | v-walk", ab("y-question | z-Azozon | v-walk", "Azozon")],
      [ab("y-command | z-Azozon | v-walk", "Azozon"), ab("y-question | z-Azozon | v-walk", "Azozon")],
      [ab("y-command | b-Azozon | v-pay", "Azozon"), ab("y-question | b-Azozon | v-pay", "Azozon")],
    ] as const) {
      const t = toy();
      const session = createSession(t.host, tables);
      const done = await run(spell(said), session);
      assert.equal(done.outcome, "ok", said);
      assert.equal(session.log.entries.length, 1, said);
      const r = await run(spell(asked), session);
      assert.equal(r.outcome, "ok", asked);
      assert.deepEqual(shapes(r), ["cannotSay"], `${said} / ${asked}`);
    }
  });
});

describe("run: a framed command fails closed", () => {
  const FRAMED: [string, string][] = [
    // A prohibition under a condition stays beyond (bounded-evaluator: non-goals); a command under one runs (evaluate.test.ts).
    ["hinge", ab("y-prohibition | v-sit | [th-if | bl-that-clause] | z-Abodun | v-departure", "Abodun")],
    // A universal with a kind now runs once per member (evaluate.ts); an -r join stays beyond.
    ["binder", "y-command | v-open | d-something"],
    ["holder", ab("y-command | z-Alazun | v-walk | th-REPORTED-Azozon", "Alazun", "Azozon")],
  ];
  it("under a hinge, a binder or a holder: beyond, names the frame, calls no handler, even when the host accepts everything", async () => {
    for (const [family, gloss] of FRAMED) {
      const t = toy({ accepts: () => [] });
      const session = createSession(t.host, tables);
      const r = await run(spell(gloss), session);
      assert.equal(r.outcome, "beyond", gloss);
      assert.ok(
        r.beyond.some((p) => p.kind === "frame" && p.frame?.family === family),
        `${gloss}: ${r.beyond.map((p) => p.name).join(", ")}`,
      );
      assert.equal(t.calls.length, 0, gloss);
      assert.equal(session.log.entries.length, 0, gloss);
    }
  });

  it("a sake or feeling word on the clause is your remark: the command runs and calls its handler; under a condition, too, the condition asked first (for-a-sake.md#whose-stake, how-you-feel.md#feeling-word)", async () => {
    // The bare sake word is the loop probe's COMMAND_OK row; this one has its `bl-` party.
    const sake = toy();
    const s = await run(spell(ab("y-command | v-walk | [th-relatedness-motive-for-a-while | bl-Alazun]", "Alazun")), createSession(sake.host, tables));
    assert.equal(s.outcome, "ok", s.beyond.map((p) => p.name).join(", "));
    assert.ok(s.readings[0]!.reading.frames.some((f) => f.family === "sake"));
    assert.equal(sake.calls.length, 1);
    const feeling = toy();
    const f = await run(spell("y-command | v-walk | th-relatedness-met-for-a-while-STAYING-LINGERING"), createSession(feeling.host, tables));
    assert.equal(f.outcome, "ok", "a feeling word says how you feel (how-you-feel.md#feeling-word)");
    assert.equal(feeling.calls.length, 1);
    const t = toy({ accepts: () => [] });
    const r = await run(spell(ab("y-command | v-sit | th-physical-met-for-a-while | [th-if | bl-that-clause] | z-Abodun | v-departure", "Abodun")), createSession(t.host, tables));
    // Nothing says the condition holds: can't say, and the act does not run.
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.deepEqual(shapes(r), ["cannotSay"]);
    assert.equal(t.calls.length, 0);
  });

  it("a command under a false condition carries the condition, with its no verdict, in its result", async () => {
    const t = toy({ accepts: () => [], holds: (): Held[] => [{ holds: false, source: "ledger" }] });
    const r = await run(spell(ab("y-command | v-sit | [th-if | bl-that-clause] | z-Abodun | v-departure", "Abodun")), createSession(t.host, tables));
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.calls.length, 0);
    const done = r.readings.find((x) => x.force === "command")!;
    assert.deepEqual(done.steps, []);
    assert.deepEqual(done.replies, []);
    assert.deepEqual(
      done.conditions?.map((c) => c.verdict.kind),
      ["no"],
    );
  });

  it("the pass-through and composing lists cite a grammar section on every row; pass-through holds none of these families", () => {
    for (const row of [...PASS_THROUGH, ...COMPOSES]) assert.ok(row.anchors.length > 0 && row.anchors.every((a) => /^[a-z-]+\.md#[a-z-]+$/.test(a)), row.family);
    for (const [family] of FRAMED) assert.ok(!PASS_THROUGH.some((row) => row.family === family && !row.key && !row.when), family);
  });
});

describe("run: a first-mention noun on a command (joins.md#new-member-in-a-command)", () => {
  const OPEN_A_DOOR = "y-command | v-open | d-door";
  const oneDoor = (): Referent<string> => ({ kind: "one", entity: "door-1" });

  it("a lone first-mention noun passes through; refer picks it and the handler runs", async () => {
    const t = toy({ refer: oneDoor });
    const [r] = await say(t, OPEN_A_DOOR);
    assert.equal(r!.outcome, "ok", r!.beyond.map((p) => p.name).join(", "));
    assert.deepEqual(t.calls.map((c) => c.roles), [{ object: "door-1" }]);
  });
});

describe("run: the other outcomes", () => {
  it("parse: a turn that does not parse", async () => {
    const r = await run(ab("zalazun yol vehohel."), createSession(toy().host, tables));
    assert.equal(r.outcome, "parse");
    assert.ok(r.error);
  });

  it("a read that fails through a bug throws instead of giving the parse outcome", async () => {
    const broken = new Proxy(tables, {
      get() {
        throw new TypeError("stub tables");
      },
    });
    await assert.rejects(run(spell(PAID), createSession(toy().host, broken)), TypeError);
  });

  it("beyond: the host does not accept a part; the log is unchanged", async () => {
    const session = createSession(toy({ accepts: () => ["payment"] }).host, tables);
    const r = await run(spell(PAID), session);
    assert.equal(r.outcome, "beyond");
    assert.deepEqual(r.beyond.map((p) => [p.kind, p.name]), [["accepts", "payment"]]);
    assert.equal(session.log.entries.length, 0);
  });

  it("beyond: no handler for the verb", async () => {
    const r = (await say(toy({ handler: () => undefined }), ab("y-command | b-Azozon | v-pay", "Azozon")))[0]!;
    assert.equal(r.outcome, "beyond");
    assert.deepEqual(r.beyond.map((p) => p.kind), ["handler"]);
  });
});

/**
 * The loop probe (L1): a command and a yes / no question under one frame of every family in FRAME_KEYS, and the
 * turn-boundary cases, with the outcomes the loop gives today. `unknown` (lexReading:unknown) has no sample: it is the
 * parser's fallback for a word it has no reading for, so no well-formed sentence carries it.
 */
describe("run: the loop probe (every frame family, turn boundaries)", () => {
  const anyOne = (): Referent<string> => ({ kind: "one", entity: "it" });

  // [family, gloss]: ok rows pass through (each frame on a PASS_THROUGH row); beyond rows name the family.
  const COMMAND_OK: [string, string][] = [
    ["force", "y-command | y-command | v-walk"],
    ["force", "y-command | y-question | v-walk"],
    ["sake", "y-command | v-walk | th-physical-met-for-a-while"],
    ["attitude", "y-command | th-revelation | v-walk"],
    ["attitude", "y-sleepy | y-command | v-walk"],
    ["binder", "y-command | d-door | v-open"],
    ["binder", "y-command | b-cat | v-pay | d-box"],
    ["call", ab("y-Azozon | y-command | v-walk", "Azozon")],
    ["contrary", "y-command | v-walk | [contrary-to | th-plan-itinerary]"],
  ];
  const COMMAND_BEYOND: [string, string][] = [
    ["polarity", "y-command | v-walk | th-not"],
    ["say", "y-command | v-walk | h-episode-event-ALLOW-said"],
    ["stance", "y-command | v-walk | th-REPORTED"],
    ["holder", ab("y-command | v-walk | th-REPORTED-Azozon", "Azozon")],
    ["hinge", "y-command | v-walk | [th-if | bl-rain]"],
    ["intention", "y-command | v-walk | th-plan-itinerary"],
    ["intention", "y-command | v-walk | th-WANT-these-days"],
    ["intention", "y-command | h-ATTEMPT-trial | v-walk"],
    ["ability", "y-command | h-ABIL-able | v-walk"],
    ["phase", "y-command | h-still | v-walk"],
    ["residue", "y-command | h-RESIDUE | v-walk"],
    ["residue", "y-command | h-always | v-walk | h-FORMER"],
    ["notional", "y-command | th-NOTIONAL | v-walk"],
    ["occasion", "y-command | v-walk | h-never"],
    ["binder", "y-command | v-open | [d-door-x | g-three]"],
    ["binder", "y-command | b-cat | v-pay | [d-door-x | g-three]"],
    [ab("bar"), "y-command | [z-listener | th-plan-itinerary | z-rank/more | b-later] | v-departure"],
    ["quote", "y-command | d-CITE[flaw]# | v-tell"],
  ];

  it("every frame family but unknown has a command and a question sample", () => {
    const families = new Set(Object.values(FRAME_KEYS).map((row) => row.family));
    families.delete("unknown");
    const probed = new Set([...COMMAND_OK, ...COMMAND_BEYOND, ...QUESTIONS].map(([family]) => family));
    assert.deepEqual([...families].filter((f) => !probed.has(f)), []);
  });

  it("a command under each COMMAND_OK family runs: every frame on it is on a pass-through row with a grammar anchor", async () => {
    for (const [family, gloss] of COMMAND_OK) {
      const t = toy({ refer: anyOne });
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "ok", `${gloss}: ${r!.beyond.map((p) => p.name).join(", ")}`);
      assert.equal(t.calls.length, 1, gloss);
      const frames = r!.readings[0]!.reading.frames;
      const own = frames.find((f) => f.family === "force");
      const rest = frames.filter((f) => f !== own);
      assert.ok(frames.some((f) => f.family === family), `${gloss}: ${frames.map((f) => f.family).join(", ")}`);
      for (const f of rest) assert.ok(passThrough(f, rest)?.anchors.length, `${gloss}: ${f.family}:${f.key}`);
    }
  });

  it("a clause join whose clauses each mention a new noun runs each clause", async () => {
    const t = toy({ refer: anyOne });
    const session = createSession(t.host, tables);
    const r = await run(ab("yol dubogal vohel xan dumewel velobal."), session);
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.equal(t.calls.length, 2);
  });

  it("a command under each COMMAND_BEYOND family is beyond and names it; no handler runs", async () => {
    for (const [family, gloss] of COMMAND_BEYOND) {
      const t = toy({ refer: anyOne, accepts: () => [] });
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "beyond", gloss);
      assert.ok(r!.beyond.some((p) => p.kind === "frame" && p.frame?.family === family), `${gloss}: ${r!.beyond.map((p) => p.name).join(", ")}`);
      assert.equal(t.calls.length, 0, gloss);
    }
  });

  // [gloss, anchor]: decision 26, a remark with no reading on a command; the parser rejects it, citing the page.
  const COMMAND_PARSE: [string, string][] = [
    ["y-command | v-walk | th-MIRATIVE", "mirative.md#mirative"],
    ["y-command | v-walk | th-MAY", "knowing.md#may"],
    ["y-command | v-walk | th-LIVE", "evidentiality.md#carry-forward"],
    ["y-prohibition | v-walk | th-CLUES", "evidentiality.md#carry-forward"],
  ];
  it("a command under a remark with no reading does not parse, citing its page; no handler runs", async () => {
    for (const [gloss, anchor] of COMMAND_PARSE) {
      const t = toy({ refer: anyOne, accepts: () => [] });
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "parse", gloss);
      assert.ok(r!.error?.includes(anchor), `${gloss}: ${r!.error ?? "no error"}`);
      assert.equal(t.calls.length, 0, gloss);
    }
  });

  // [family, question, filter today, first reply, decision]: asked after PAID (or after `logged`). A filter must be
  // carried on a match's path, so a plain logged claim gives cannot say. Decision 25 (a): a frame a command passes
  // through, and MIRATIVE, is outside what is asked, so it is no filter and the question answers as the bare one does.
  const QUESTIONS: [string, string, boolean, string, (number | string)?][] = [
    ["polarity", ab("y-question | z-Alazun | b-Azozon | v-pay | th-not", "Alazun", "Azozon"), true, "cannotSay"],
    ["say", ab("y-question | z-Alazun | b-Azozon | v-pay | h-episode-event-ALLOW-said", "Alazun", "Azozon"), true, "cannotSay"],
    ["stance", ab("y-question | z-Alazun | b-Azozon | v-pay | th-MAY", "Alazun", "Azozon"), true, "cannotSay"],
    ["holder", ab("y-question | z-Alazun | b-Azozon | v-pay | th-REPORTED-Ahelan", "Alazun", "Azozon", "Ahelan"), true, "cannotSay"],
    ["hinge", ab("y-question | z-Alazun | b-Azozon | v-pay | [th-if | bl-rain]", "Alazun", "Azozon"), true, "cannotSay"],
    ["intention", ab("y-question | z-Alazun | b-Azozon | v-pay | th-plan-itinerary", "Alazun", "Azozon"), true, "cannotSay"],
    ["ability", ab("y-question | z-Alazun | h-ABIL-able | b-Azozon | v-pay", "Alazun", "Azozon"), true, "cannotSay"],
    ["phase", ab("y-question | z-Alazun | h-still | b-Azozon | v-pay", "Alazun", "Azozon"), true, "cannotSay"],
    ["residue", ab("y-question | h-RESIDUE | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), true, "cannotSay"],
    ["notional", ab("y-question | th-NOTIONAL | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), true, "cannotSay"],
    ["contrary", ab("y-question | z-Alazun | b-Azozon | v-pay | [contrary-to | th-plan-itinerary]", "Alazun", "Azozon"), false, "yes", 25],
    ["occasion", ab("y-question | z-Alazun | h-always | b-Azozon | v-pay", "Alazun", "Azozon"), true, "cannotSay"],
    ["binder", ab("y-question | [z-everything | g-cat] | b-Azozon | v-pay", "Azozon"), true, "cannotSay"],
    ["quote", ab("y-question | z-Alazun | d-CITE[flaw]# | v-tell", "Alazun"), true, "cannotSay"],
    ["force", ab("y-question | y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), false, "yes", 25],
    ["call", ab("y-Ahelan | y-question | z-Alazun | b-Azozon | v-pay", "Ahelan", "Alazun", "Azozon"), false, "yes", 25],
    ["attitude", ab("y-question | th-hope | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), false, "yes", 25],
    ["attitude", ab("y-sleepy | y-question | z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon"), false, "yes", 25],
    ["mirative", ab("y-question | z-Alazun | b-Azozon | v-pay | th-MIRATIVE", "Alazun", "Azozon"), false, "yes", 25],
    ["sake", ab("y-question | z-Alazun | b-Azozon | v-pay | th-physical-met-for-a-while", "Alazun", "Azozon"), false, "yes", 25],
    ["binder", ab("y-question | z-Alazun | d-door | v-open", "Alazun"), false, "yes", ab("z-Alazun | d-door | v-open", "Alazun")],
    [ab("bar"), ab("y-question | [z-Alazun | th-plan-itinerary | z-rank/more | b-later] | v-departure", "Alazun"), false, "cannotSay"],
  ];

  it("a question under each family: a filter or not, and its first reply", async () => {
    for (const [family, gloss, filter, shape, note] of QUESTIONS) {
      const [told, r] = await say(toy(), typeof note === "string" ? note : PAID, gloss);
      assert.equal(told!.outcome, "ok", `${gloss}: ${told!.error ?? ""}`);
      assert.equal(r!.outcome, "ok", `${gloss}: ${r!.error ?? r!.beyond.map((p) => p.name).join(", ")}`);
      const reading = r!.readings[0]!.reading;
      assert.equal(questionFilters(reading).some((f) => f.family === family), filter, `${gloss}: ${questionFilters(reading).map((f) => f.key).join(", ")}`);
      assert.equal(shapes(r!)[0], shape, gloss);
    }
  });

  // [first move, closed by a period, then a bare body or a sentence linker]: two readings, the second carries
  // nothing of the first (sentence-linkers.md#past-a-period).
  const BODY = ab("z-Alazun | b-Azozon | v-pay", "Alazun", "Azozon");
  const LINKED = ab("x-on-the-contrary | z-Azozon | v-walk", "Azozon");
  const MOVES: [string, string, string][] = [
    ["a call", ab("y-Ahelan", "Ahelan"), "statement"],
    ["yes", "y-yes", "statement"],
    ["no", "y-no", "statement"],
    ["an interjection", "y-sleepy", "said"],
  ];
  it("a first move closed by a period, then a bare body or a sentence linker: its own move, logged as one turn", async () => {
    for (const [what, move, force] of MOVES) {
      for (const [after, rest, link] of [["a bare body", BODY, undefined], ["a sentence linker", LINKED, "linker"]] as const) {
        const label = `${what}, then ${after}`;
        const t = toy();
        const session = createSession(t.host, tables);
        // *yes* and *no* read the sentence right before them, so the turn comes after one.
        await run(spell(PAID), session);
        const r = await run(`${spell(move)}. ${spell(rest)}.`, session);
        assert.equal(r.outcome, "ok", `${label}: ${r.error ?? ""}`);
        assert.deepEqual(r.readings.map((x) => x.force), [force, "statement"], label);
        const [lone, next] = r.readings.map((x) => x.reading);
        if (move === "y-yes" || move === "y-no") assert.ok(lone!.links.some((l) => l.kind === "polar"), label);
        assert.ok(!next!.frames.some((f) => f.family === "call" || f.family === "attitude"), label);
        assert.deepEqual(next!.links.map((l) => l.kind), link ? [link] : [], label);
        assert.equal(session.log.entries.length, 2, label);
        assert.equal(t.told.length, 3, label);
        assert.equal(t.calls.length, 0, label);
      }
    }
  });
});

describe("the default verdict", () => {
  it("counts what the speaker claims, never what someone else is said to say, see or deny, nor what ought to happen", () => {
    const kind = (said: string, asked: string): string => {
      const log = buildLog([{ speaker: "A", at: 0, text: said }], tables);
      const question = readQuestion(log, asked, tables)[0]!;
      return defaultVerdict(question, ask(question, log, { lexicon: tables }), []).kind;
    };
    const EATS = ab("yel zodozel vodozel.");
    assert.equal(kind(ab("zuwen vaorn zodozel vodozel."), EATS), "yes");
    for (const said of [ab("zuwen vuorn zodozel vodozel."), ab("zazozon vuorn zodozel vodozel."), ab("zazozon vezuyol darl zodozel vodozel."), ab("zazozon vayebel darl zodozel vodozel."), ab("varn zodozel vodozel.")]) assert.equal(kind(said, EATS), "unknown", said);
    assert.equal(kind(ab("zazozon valewul dohol thobathem."), ab("yel zazozon valewul dohol.")), "unknown");
  });
});
