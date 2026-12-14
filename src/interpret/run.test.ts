import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { FRAME_KEYS } from "../parse/scope.js";
import { questionFilters } from "./ask.js";
import { blankSites, COMPOSES, PASS_THROUGH, passThrough, type Effect, type Held, type Host, type Referent } from "./host.js";
import { throughAntecedent } from "./match.js";
import { createSession, defaultVerdict, run, type TurnResult } from "./run.js";
import type { Term } from "./types.js";
import { loadDefaultTables } from "../parse/default-tables.js";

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

const PAID = "z-Alazun | b-Azozon | v-pay"; // Sam paid Ana.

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
    const t = toy({ told: (reading) => (told.push(reading.id), reading.claim.roles.z ? { ok: false, reason: "cannot be found" } : []) });
    const session = createSession(t.host, tables);
    const r = await run(spell(PAID), session);
    assert.equal(r.outcome, "refused");
    assert.equal(r.readings[0]!.refused, "cannot be found");
    assert.equal(told.length, 1);
    assert.equal(session.log.entries.length, 0);
    assert.equal(session.at, 0);
    const ok = await run(spell("v-pay | b-Azozon"), session);
    assert.equal(ok.outcome, "ok");
    assert.equal(session.log.entries.length, 1);
  });

  for (const window of [undefined, 1]) {
    it(`a call-only turn is its own entry; another speaker's statement after it carries no call frame (window ${window ?? "all"})`, async () => {
      const t = toy({ ...(window ? { window } : {}) });
      const session = createSession(t.host, tables);
      const call = await run(spell("y-Ahelan"), session);
      assert.equal(call.outcome, "ok");
      session.speaker = "other";
      const told = await run(spell(PAID), session);
      assert.equal(told.outcome, "ok", told.error ?? "");
      // The first two entries as they were read then: later turns are logged too, and a window empties the earlier ones.
      const entries = session.log.entries;
      session.speaker = "user";
      const asked = await run(spell("y-question | z-Alazun | b-Azozon | v-pay"), session);
      assert.equal(asked.outcome, "ok", asked.error ?? "");
      // A call closed by a period reaches its own turn only (sentence-linkers.md#past-a-period).
      assert.ok(!session.log.entries[1]!.readings[0]!.frames.some((f) => f.family === "call"));
      const [match] = asked.readings[0]!.matches!;
      assert.ok(!match!.path.frames.some((f) => f.frame.family === "call"));
      assert.deepEqual(shapes(asked), ["yes", "why"]);
      const done = await run(spell("y-command | b-Azozon | v-pay"), session);
      assert.equal(done.outcome, "ok", done.error ?? "");
      assert.equal(t.calls.length, 1);
      assert.deepEqual(session.log.entries.map((e) => e.speaker), ["user", "other", "user", "user"]);
      assert.deepEqual(entries.map((e) => e.readings.length), [1, 1]);
      assert.ok(entries[0]!.readings[0]!.frames.some((f) => f.family === "call"));
      assert.ok(entries[1]!.readings[0]!.claim.roles.z);
      assert.deepEqual(t.told.length, 2);
    });
  }

  it("a call-only turn, then a statement in the same text: the statement has no call frame; a call before a body in one sentence keeps it", async () => {
    const split = await run(`${spell("y-Ahelan")}. ${spell(PAID)}.`, createSession(toy().host, tables));
    assert.equal(split.outcome, "ok", split.error ?? "");
    const [lone, statement] = split.readings.map((r) => r.reading);
    assert.ok(lone!.frames.some((f) => f.family === "call"));
    assert.ok(statement!.claim.roles.z);
    assert.ok(!statement!.frames.some((f) => f.family === "call"));
    const joined = (await say(toy(), `y-Ahelan | ${PAID}`))[0]!;
    assert.equal(joined.readings.length, 1);
    assert.ok(joined.readings[0]!.reading.frames.some((f) => f.family === "call"));
  });

  it("yes or an interjection closed by a period is its own move: the bare body after it has no polar link or interjection frame (sentence-linkers.md#past-a-period)", async () => {
    for (const word of ["y-yes", "y-sleepy"]) {
      const split = await run(`${spell(word)}. ${spell(PAID)}.`, createSession(toy().host, tables));
      assert.equal(split.outcome, "ok", split.error ?? "");
      assert.equal(split.readings.length, 2, word);
      const [lone, statement] = split.readings.map((r) => r.reading);
      assert.ok(lone!.links.some((l) => l.kind === "polar") || lone!.frames.some((f) => f.family === "attitude"), word);
      assert.ok(statement!.claim.roles.z, word);
      assert.deepEqual(statement!.links.filter((l) => l.kind === "polar"), [], word);
      assert.ok(!statement!.frames.some((f) => f.family === "attitude"), word);
      const joined = (await say(toy(), `${word} | ${PAID}`))[0]!;
      assert.equal(joined.readings.length, 1, word);
      const one = joined.readings[0]!.reading;
      assert.ok(one.links.some((l) => l.kind === "polar") || one.frames.some((f) => f.family === "attitude"), word);
    }
  });

  it("yes / no are statements: logged, then told (sentence-linkers.md#past-a-period)", async () => {
    for (const gloss of ["y-yes", "y-no-soft"]) {
      const t = toy();
      const session = createSession(t.host, tables);
      const r = await run(spell(gloss), session);
      assert.equal(r.outcome, "ok", r.error ?? "");
      assert.deepEqual(r.readings.map((x) => x.force), ["statement"]);
      assert.equal(session.log.entries.length, 1);
      assert.equal(t.told.length, 1);
    }
  });

  it("a greeting or an interjection alone makes no claim: logged as said and told; no handler runs, no question is asked", async () => {
    for (const gloss of ["Azozon", "y-sleepy"]) {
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
    const [told, r] = await say(toy(), PAID, "y-question | z-Alazun | b-Azozon | v-pay");
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(shapes(r!), ["yes", "why"]);
    assert.equal(r!.replies[0]!.gloss, "y-yes");
    assert.deepEqual(r!.replies[1]!.because, told!.readings.map((x) => x.reading.id));
  });

  it("cannot say, when nothing logged or held decides", async () => {
    const [, r] = await say(toy(), PAID, "y-question | z-Azozon | b-Alazun | v-pay");
    assert.deepEqual(shapes(r!), ["cannotSay"]);
    assert.ok(r!.replies[0]!.ageben);
  });

  it("yes, from a statement said after a call: a call does not change what it claims (speech-moves.md#vocative)", async () => {
    const [, told, r] = await say(toy(), "y-Ahelan", PAID, "y-question | z-Alazun | b-Azozon | v-pay");
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(shapes(r!), ["yes", "why"]);
    assert.deepEqual(r!.replies[1]!.because, told!.readings.map((x) => x.reading.id));
  });

  it("yes, from a statement with a first-mention landmark: the claim holds of one such thing (joins.md#new-member-in-a-statement)", async () => {
    const [told, r] = await say(toy(), "z-Alazun | v-go | [in | bl-house]", "y-question | z-Alazun | v-go");
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(shapes(r!), ["yes", "why"]);
    assert.deepEqual(r!.replies[1]!.because, told!.readings.map((x) => x.reading.id));
  });

  for (const told of ["z-Alazun | th-revelation | d-cat | v-see", "z-Alazun | d-cat | th-revelation | v-see"]) {
    it(`yes, from a statement with a speaker attitude and a first-mention noun in either order (feelings.md#speaker-attitude): ${told}`, async () => {
      const [, r] = await say(toy(), told, "y-question | z-Alazun | v-see");
      assert.equal(r!.outcome, "ok");
      const [match] = r!.readings[0]!.matches!;
      const families = match!.path.frames.map((f) => `${f.frame.family}:${f.frame.key}`);
      assert.ok(families.includes("attitude:slot:th") && families.includes("binder:slot:newMember"), families.join(", "));
      assert.deepEqual(shapes(r!), ["yes", "why"]);
    });
  }

  it("turns handed in without a period are closed by the log: a statement, then a command", async () => {
    const t = toy();
    const session = createSession(t.host, tables);
    const told = await run(spell(PAID), session);
    assert.equal(told.outcome, "ok", told.error ?? "");
    const done = await run(spell("y-command | b-Azozon | v-pay"), session);
    assert.equal(done.outcome, "ok", done.error ?? "");
    assert.equal(t.calls.length, 1);
    assert.equal(session.log.entries.length, 2);
    assert.equal(session.log.rejected.length, 0);
  });

  it("no, from held state that does not hold", async () => {
    const holds = (): Held[] => [{ holds: false, source: "ledger" }];
    const [r] = await say(toy({ holds }), "y-question | z-Azozon | b-Alazun | v-pay");
    assert.deepEqual(shapes(r!), ["no", "why"]);
    assert.deepEqual(r!.replies[1]!.because, ["ledger"]);
  });

  it("a fill answer, as a fragment and as a full clause", async () => {
    const [, r] = await say(toy(), PAID, "y-question | z-wh | b-Azozon | v-pay");
    assert.deepEqual(shapes(r!), ["fillFragment", "fillClause", "why"]);
    assert.equal(r!.replies[0]!.gloss, "z-Alazun");
    assert.equal(r!.replies[1]!.gloss, "z-Alazun | b-Azozon | v-pay");
    assert.equal(r!.replies[1]!.ageben, `${spell(PAID)}.`);
  });

  it("a where blank in a detail, answered from held state keyed by its at", async () => {
    const WHERE = "y-question | [at | bl-wh] | z-Azozon | v-sit";
    const holds: Host["holds"] = (claim) => {
      const where = blankSites(claim).find((b) => b.detail);
      return where ? [{ holds: true, source: "map", answers: { [where.at]: { leaf: "[at | bl-house]", english: "at the house" } } }] : [];
    };
    const [r] = await say(toy({ holds }), WHERE);
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(blankSites(r!.readings[0]!.reading.claim).map((b) => b.at), ["claim/detail.0/hosted"]);
    assert.deepEqual(shapes(r!), ["fillFragment", "fillClause", "why"]);
    assert.equal(r!.replies[0]!.gloss, "[at | bl-house]");
    assert.ok(r!.replies[0]!.ageben);
    assert.equal(r!.replies[1]!.gloss, "[at | bl-house] | z-Azozon | v-sit");
    assert.deepEqual(r!.replies[2]!.because, ["map"]);
  });

  const WHERE = "y-question | [at | bl-wh] | z-Azozon | v-sit";
  const placeReplies = (r: TurnResult, landmark = "bl-house"): void => {
    assert.equal(r.outcome, "ok");
    assert.deepEqual(shapes(r).slice(0, 2), ["fillFragment", "fillClause"]);
    assert.equal(r.replies[0]!.gloss, `[at | ${landmark}]`);
    assert.equal(r.replies[1]!.gloss, `[at | ${landmark}] | z-Azozon | v-sit`);
    assert.equal(r.replies[0]!.ageben, spell(`[at | ${landmark}]`));
    assert.equal(r.replies[1]!.ageben, `${spell(`[at | ${landmark}] | z-Azozon | v-sit`)}.`);
  };

  it("a where blank answered from the log (a named landmark): the question's hook and the landmark, as a fragment and a full clause", async () => {
    const [, r] = await say(toy(), "z-Azozon | v-sit | [at | bl-Ahelan]", WHERE);
    placeReplies(r!, "bl-Ahelan");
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
    ["a what-kind blank (gar)", "y-question | z-Azozon | g-wh", "predicate.0", "g-lion"],
    ["a verb blank (var)", "y-question | z-Azozon | v-wh", "verb", "v-sit"],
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

  it("the host's verdict can refuse", async () => {
    const [r] = await say(toy({ verdict: () => ({ kind: "refused", reason: "private" }) }), "y-question | z-wh | b-Azozon | v-pay");
    assert.equal(r!.outcome, "refused");
    assert.equal(r!.readings[0]!.refused, "private");
  });

  /** A verdict that answers on a later tick, as a host that asks a model would. */
  const later: Host["verdict"] = (question, matches, held) =>
    new Promise((resolve) => setTimeout(() => resolve(defaultVerdict(question, matches, held)), 5));

  it("the host's verdict can answer later: the loop awaits it", async () => {
    const [told, r] = await say(toy({ verdict: later }), PAID, "y-question | z-Alazun | b-Azozon | v-pay");
    assert.equal(r!.outcome, "ok", r!.error ?? "");
    assert.deepEqual(r!.readings[0]!.verdict, { kind: "yes", because: told!.readings.map((x) => x.reading.id) });
    assert.deepEqual(shapes(r!), ["yes", "why"]);
  });

  it("turns sent back to back are logged in order: each is awaited before the next is read", async () => {
    const session = createSession(toy({ verdict: later }).host, tables);
    const texts = [PAID, "y-question | z-Alazun | b-Azozon | v-pay", "z-Azozon | b-Alazun | v-pay"].map(spell);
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
    const [r] = await say(t, "y-command | b-Azozon | v-pay");
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(t.calls.map((c) => [c.prohibition, c.roles]), [[false, { b: ANA }]]);
    assert.deepEqual(r!.effects.map((e) => e.kind), ["did"]);
  });

  it("a prohibition reaches the handler as one", async () => {
    const t = toy();
    const [r] = await say(t, "y-prohibition | b-Azozon | v-pay");
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(t.calls.map((c) => c.prohibition), [true]);
  });

  it("pass-through frames: a call, a doubled act word, a speaker attitude", async () => {
    for (const gloss of ["y-Azozon | y-command | y-command | b-Azozon | v-pay", "y-command | th-revelation | b-Azozon | v-pay"]) {
      const t = toy();
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "ok", gloss);
      assert.equal(t.calls.length, 1, gloss);
    }
  });

  it("refused: the handler says no, or a role refers to nothing", async () => {
    const no = toy({ handler: () => () => ({ ok: false, reason: "busy" }) });
    assert.equal((await say(no, "y-command | b-Azozon | v-pay"))[0]!.outcome, "refused");
    const t = toy({ refer: () => ({ kind: "none" }) });
    const [r] = await say(t, "y-command | b-Azozon | v-pay");
    assert.equal(r!.outcome, "refused");
    assert.equal(t.calls.length, 0);
  });

  it("which one?, when a role refers to several", async () => {
    const t = toy({ refer: () => ({ kind: "several", entities: [ANA, LEE] }) });
    const [r] = await say(t, "y-command | b-Azozon | v-pay");
    assert.equal(r!.outcome, "refused");
    assert.deepEqual(shapes(r!), ["whichOne"]);
    assert.equal(r!.replies[0]!.gloss, "y-question | b-wh");
    assert.equal(t.calls.length, 0);
  });

  it("a command is logged, but a question after it is not answered yes from it: a command claims nothing", async () => {
    for (const [said, asked] of [
      ["y-command | v-walk", "y-question | z-Azozon | v-walk"],
      ["y-command | z-Azozon | v-walk", "y-question | z-Azozon | v-walk"],
      ["y-command | b-Azozon | v-pay", "y-question | b-Azozon | v-pay"],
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
    ["hinge", "y-prohibition | v-sit | [th-if | bl-that-clause] | z-Abodun | v-departure"],
    // A universal with a kind now runs once per member (evaluate.ts); an -r join stays beyond.
    ["binder", "y-command | v-open | d-something"],
    ["holder", "y-command | z-Alazun | v-walk | th-REPORTED-Azozon"],
  ];
  for (const [family, gloss] of FRAMED) {
    it(`under a ${family}: beyond, names the frame, calls no handler, even when the host accepts everything`, async () => {
      const t = toy({ accepts: () => [] });
      const session = createSession(t.host, tables);
      const r = await run(spell(gloss), session);
      assert.equal(r.outcome, "beyond");
      assert.ok(
        r.beyond.some((p) => p.kind === "frame" && p.frame?.family === family),
        r.beyond.map((p) => p.name).join(", "),
      );
      assert.equal(t.calls.length, 0);
      assert.equal(session.log.entries.length, 0);
    });
  }

  it("a sake or feeling word on the clause is your remark: the command runs and calls its handler; under a condition, too, the condition asked first (for-a-sake.md#whose-stake, how-you-feel.md#feeling-word)", async () => {
    for (const gloss of ["y-command | v-walk | th-physical-met-for-a-while", "y-command | v-walk | [th-relatedness-motive-for-a-while | bl-Alazun]"]) {
      const t = toy();
      const r = await run(spell(gloss), createSession(t.host, tables));
      assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
      assert.ok(r.readings[0]!.reading.frames.some((f) => f.family === "sake"));
      assert.equal(t.calls.length, 1);
    }
    const feeling = toy();
    const f = await run(spell("y-command | v-walk | th-relatedness-met-for-a-while-STAYING-LINGERING"), createSession(feeling.host, tables));
    assert.equal(f.outcome, "ok", "a feeling word says how you feel (how-you-feel.md#feeling-word)");
    assert.equal(feeling.calls.length, 1);
    const t = toy({ accepts: () => [] });
    const r = await run(spell("y-command | v-sit | th-physical-met-for-a-while | [th-if | bl-that-clause] | z-Abodun | v-departure"), createSession(t.host, tables));
    // Nothing says the condition holds: can't say, and the act does not run.
    assert.equal(r.outcome, "ok", r.beyond.map((p) => p.name).join(", "));
    assert.deepEqual(shapes(r), ["cannotSay"]);
    assert.equal(t.calls.length, 0);
  });

  it("a command under a false condition carries the condition, with its no verdict, in its result", async () => {
    const t = toy({ accepts: () => [], holds: (): Held[] => [{ holds: false, source: "ledger" }] });
    const r = await run(spell("y-command | v-sit | [th-if | bl-that-clause] | z-Abodun | v-departure"), createSession(t.host, tables));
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
    assert.deepEqual(t.calls.map((c) => c.roles), [{ d: "door-1" }]);
  });

  it("which one?, when the noun has two candidate referents", async () => {
    const t = toy({ refer: () => ({ kind: "several", entities: ["door-1", "door-2"] }) });
    const [r] = await say(t, OPEN_A_DOOR);
    assert.equal(r!.outcome, "refused");
    assert.deepEqual(shapes(r!), ["whichOne"]);
    assert.equal(t.calls.length, 0);
  });

  const STILL_BEYOND: [string, string][] = [
    // A universal and an and-list now run once per member (evaluate.test.ts).
    ["an -r join", "y-command | v-open | d-something"],
    ["a numbered noun", "y-command | v-open | [d-door-x | g-three]"],
    ["two first-mention nouns", "y-command | b-cat | v-pay | d-box"],
  ];
  for (const [what, gloss] of STILL_BEYOND) {
    it(`${what} stays beyond, names the binder, calls no handler`, async () => {
      const t = toy({ refer: oneDoor, accepts: () => [] });
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "beyond");
      assert.ok(
        r!.beyond.some((p) => p.kind === "frame" && p.frame?.family === "binder"),
        r!.beyond.map((p) => p.name).join(", "),
      );
      assert.equal(t.calls.length, 0);
    });
  }
});

describe("run: the other outcomes", () => {
  it("parse: a turn that does not parse", async () => {
    const r = await run("zalazun yol vehohel.", createSession(toy().host, tables));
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
    const r = (await say(toy({ handler: () => undefined }), "y-command | b-Azozon | v-pay"))[0]!;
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
    ["call", "y-Azozon | y-command | v-walk"],
    ["contrary", "y-command | v-walk | [contrary-to | th-plan-itinerary]"],
  ];
  const COMMAND_BEYOND: [string, string][] = [
    ["polarity", "y-command | v-walk | th-not"],
    ["say", "y-command | v-walk | h-episode-event-ALLOW-said"],
    ["stance", "y-command | v-walk | th-REPORTED"],
    ["holder", "y-command | v-walk | th-REPORTED-Azozon"],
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
    ["binder", "y-command | b-cat | v-pay | d-box"],
    ["bar", "y-command | [z-listener | th-plan-itinerary | z-rank/more | b-later] | v-departure"],
    ["quote", "y-command | d-CITE[flaw]# | v-tell"],
  ];

  it("every frame family but unknown has a command and a question sample", () => {
    const families = new Set(Object.values(FRAME_KEYS).map((row) => row.family));
    families.delete("unknown");
    const probed = new Set([...COMMAND_OK, ...COMMAND_BEYOND, ...QUESTIONS].map(([family]) => family));
    assert.deepEqual([...families].filter((f) => !probed.has(f)), []);
  });

  for (const [family, gloss] of COMMAND_OK) {
    it(`command under ${family} runs: every frame on it is on a pass-through row with a grammar anchor (${gloss})`, async () => {
      const t = toy({ refer: anyOne });
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "ok", r!.beyond.map((p) => p.name).join(", "));
      assert.equal(t.calls.length, 1);
      const frames = r!.readings[0]!.reading.frames;
      const own = frames.find((f) => f.family === "force");
      const rest = frames.filter((f) => f !== own);
      assert.ok(frames.some((f) => f.family === family), frames.map((f) => f.family).join(", "));
      for (const f of rest) assert.ok(passThrough(f, rest)?.anchors.length, `${f.family}:${f.key}`);
    });
  }

  for (const [family, gloss] of COMMAND_BEYOND) {
    it(`command under ${family} is beyond and names it; no handler runs (${gloss})`, async () => {
      const t = toy({ refer: anyOne, accepts: () => [] });
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "beyond");
      assert.ok(r!.beyond.some((p) => p.kind === "frame" && p.frame?.family === family), r!.beyond.map((p) => p.name).join(", "));
      assert.equal(t.calls.length, 0);
    });
  }

  // [gloss, anchor]: decision 26, a remark with no reading on a command; the parser rejects it, citing the page.
  const COMMAND_PARSE: [string, string][] = [
    ["y-command | v-walk | th-MIRATIVE", "mirative.md#mirative"],
    ["y-command | v-walk | th-MAY", "knowing.md#may"],
    ["y-command | v-walk | th-LIVE", "evidentiality.md#carry-forward"],
    ["y-prohibition | v-walk | th-CLUES", "evidentiality.md#carry-forward"],
  ];
  for (const [gloss, anchor] of COMMAND_PARSE) {
    it(`command under a remark with no reading does not parse, citing ${anchor}; no handler runs (${gloss})`, async () => {
      const t = toy({ refer: anyOne, accepts: () => [] });
      const [r] = await say(t, gloss);
      assert.equal(r!.outcome, "parse");
      assert.ok(r!.error?.includes(anchor), r!.error ?? "no error");
      assert.equal(t.calls.length, 0);
    });
  }

  // [family, question, filter today, first reply, decision]: asked after PAID (or after `logged`). A filter must be
  // carried on a match's path, so a plain logged claim gives cannot say. Decision 25 (a): a frame a command passes
  // through, and MIRATIVE, is outside what is asked, so it is no filter and the question answers as the bare one does.
  const QUESTIONS: [string, string, boolean, string, (number | string)?][] = [
    ["polarity", "y-question | z-Alazun | b-Azozon | v-pay | th-not", true, "cannotSay"],
    ["say", "y-question | z-Alazun | b-Azozon | v-pay | h-episode-event-ALLOW-said", true, "cannotSay"],
    ["stance", "y-question | z-Alazun | b-Azozon | v-pay | th-MAY", true, "cannotSay"],
    ["holder", "y-question | z-Alazun | b-Azozon | v-pay | th-REPORTED-Ahelan", true, "cannotSay"],
    ["hinge", "y-question | z-Alazun | b-Azozon | v-pay | [th-if | bl-rain]", true, "cannotSay"],
    ["intention", "y-question | z-Alazun | b-Azozon | v-pay | th-plan-itinerary", true, "cannotSay"],
    ["ability", "y-question | z-Alazun | h-ABIL-able | b-Azozon | v-pay", true, "cannotSay"],
    ["phase", "y-question | z-Alazun | h-still | b-Azozon | v-pay", true, "cannotSay"],
    ["residue", "y-question | h-RESIDUE | z-Alazun | b-Azozon | v-pay", true, "cannotSay"],
    ["notional", "y-question | th-NOTIONAL | z-Alazun | b-Azozon | v-pay", true, "cannotSay"],
    ["contrary", "y-question | z-Alazun | b-Azozon | v-pay | [contrary-to | th-plan-itinerary]", false, "yes", 25],
    ["occasion", "y-question | z-Alazun | h-always | b-Azozon | v-pay", true, "cannotSay"],
    ["binder", "y-question | [z-everything | g-cat] | b-Azozon | v-pay", true, "cannotSay"],
    ["quote", "y-question | z-Alazun | d-CITE[flaw]# | v-tell", true, "cannotSay"],
    ["force", "y-question | y-question | z-Alazun | b-Azozon | v-pay", false, "yes", 25],
    ["call", "y-Ahelan | y-question | z-Alazun | b-Azozon | v-pay", false, "yes", 25],
    ["attitude", "y-question | th-hope | z-Alazun | b-Azozon | v-pay", false, "yes", 25],
    ["attitude", "y-sleepy | y-question | z-Alazun | b-Azozon | v-pay", false, "yes", 25],
    ["mirative", "y-question | z-Alazun | b-Azozon | v-pay | th-MIRATIVE", false, "yes", 25],
    ["sake", "y-question | z-Alazun | b-Azozon | v-pay | th-physical-met-for-a-while", false, "yes", 25],
    ["binder", "y-question | z-Alazun | d-door | v-open", false, "yes", "z-Alazun | d-door | v-open"],
    ["bar", "y-question | [z-Alazun | th-plan-itinerary | z-rank/more | b-later] | v-departure", false, "cannotSay"],
  ];

  for (const [family, gloss, filter, shape, note] of QUESTIONS) {
    it(`question under ${family}: ${filter ? "a filter" : "not a filter"}, replies ${shape}${note === 25 ? " (decision 25)" : ""} (${gloss})`, async () => {
      const t = toy();
      const [told, r] = await say(t, typeof note === "string" ? note : PAID, gloss);
      assert.equal(told!.outcome, "ok", told!.error ?? "");
      assert.equal(r!.outcome, "ok", r!.error ?? r!.beyond.map((p) => p.name).join(", "));
      const reading = r!.readings[0]!.reading;
      assert.equal(questionFilters(reading).some((f) => f.family === family), filter, questionFilters(reading).map((f) => f.key).join(", "));
      assert.equal(shapes(r!)[0], shape);
    });
  }

  it("the same question with no frame: yes from the log; unknown is an ok cannot say reply", async () => {
    const [, yes, unknown] = await say(toy(), PAID, "y-question | z-Alazun | b-Azozon | v-pay", "y-question | z-Azozon | b-Alazun | v-pay");
    assert.deepEqual(shapes(yes!), ["yes", "why"]);
    assert.equal(unknown!.outcome, "ok");
    assert.deepEqual(shapes(unknown!), ["cannotSay"]);
  });

  // [first move, closed by a period, then a bare body or a sentence linker]: two readings, the second carries
  // nothing of the first (sentence-linkers.md#past-a-period).
  const BODY = "z-Alazun | b-Azozon | v-pay";
  const LINKED = "x-on-the-contrary | z-Azozon | v-walk";
  const MOVES: [string, string, string][] = [
    ["a call", "y-Ahelan", "statement"],
    ["yes", "y-yes", "statement"],
    ["no", "y-no", "statement"],
    ["an interjection", "y-sleepy", "said"],
  ];
  for (const [what, move, force] of MOVES) {
    for (const [after, rest, link] of [["a bare body", BODY, undefined], ["a sentence linker", LINKED, "linker"]] as const) {
      it(`${what} closed by a period, then ${after}: its own move, logged as one turn`, async () => {
        const t = toy();
        const session = createSession(t.host, tables);
        const r = await run(`${spell(move)}. ${spell(rest)}.`, session);
        assert.equal(r.outcome, "ok", r.error ?? "");
        assert.deepEqual(r.readings.map((x) => x.force), [force, "statement"]);
        const [lone, next] = r.readings.map((x) => x.reading);
        if (move === "y-yes" || move === "y-no") assert.ok(lone!.links.some((l) => l.kind === "polar"));
        assert.ok(!next!.frames.some((f) => f.family === "call" || f.family === "attitude"));
        assert.deepEqual(next!.links.map((l) => l.kind), link ? [link] : []);
        assert.equal(session.log.entries.length, 1);
        assert.equal(t.told.length, 2);
        assert.equal(t.calls.length, 0);
      });
    }
  }

  it("a lone greeting or interjection is force said", async () => {
    for (const gloss of ["Azozon", "y-sleepy"]) assert.deepEqual((await say(toy(), gloss))[0]!.readings.map((x) => x.force), ["said"]);
  });
});
