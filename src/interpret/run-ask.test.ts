import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import type { Answer, Answered, Handler, HandlerResult, Host, Question, Referent } from "./host.js";
import { throughAntecedent } from "./match.js";
import { whichQuestion } from "./reply.js";
import { createSession, run, type TurnResult } from "./run.js";
import type { Reading, Term } from "./types.js";

const tables = loadDefaultTables();

// The house cast: Ana is Azozon, Sam is Alazun, Lee is Ahelan. The toy's box (`uboga`) refers to Ana and Lee both.
const ANA = CLOSED.swan;
const SAM = CLOSED.lion;
const LEE = CLOSED.hibiscus;
const PEOPLE = new Set([ANA, SAM, LEE]);
const BOX = "uboga";

type Call = { root: string; roles: Record<string, string>; answer?: Answer<string> };

/** A value that comes back after a delay, as a call out of process would. */
const later = <T>(value: T): Promise<T> => new Promise((resolve) => setTimeout(() => resolve(value), 5));

/** A toy host whose `refer` and handlers answer later; `ask` gives a verb's question, asked until the handler has an answer. */
function toy(options: { refuse?: Set<number>; ask?: Record<string, Question<string>> } = {}) {
  const calls: Call[] = [];
  const refer = (term: Term): Promise<Referent<string>> => {
    const t = throughAntecedent(term);
    if (t.kind === "thing" && t.root === BOX) return later({ kind: "several", entities: [ANA, LEE] });
    return later(t.kind === "thing" && PEOPLE.has(t.root) ? { kind: "one", entity: t.root } : { kind: "none" });
  };
  const handler =
    (root: string): Handler<string> =>
    (action) => {
      calls.push({ root, roles: { ...action.roles } as Record<string, string>, ...(action.answer ? { answer: action.answer } : {}) });
      const question = options.ask?.[root];
      const result: HandlerResult<string> =
        question && !action.answer ? { ok: false, ask: question } : options.refuse?.has(calls.length) ? { ok: false, reason: "not now" } : { ok: true, effects: [{ kind: "did", data: root }] };
      return later(result);
    };
  const host: Host = { refer, handler, told: () => [] };
  const session = createSession(host, tables);
  const say = async (...texts: string[]): Promise<TurnResult[]> => {
    const out: TurnResult[] = [];
    for (const text of texts) out.push(await run(text, session));
    return out;
  };
  return { calls, session, say };
}

const roots = (calls: readonly Call[]): string[] => calls.map((c) => c.root);
const shapes = (r: TurnResult): string[] => r.replies.map((x) => x.shape);

describe("run: a host whose refer and handlers answer later", () => {
  it("a role is referred through a refer that answers later", async () => {
    const t = toy();
    const [r] = await t.say("yol balazun varal.");
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(t.calls, [{ root: "ara", roles: { extraNoun: SAM } }]);
  });

  it("a refused step whose handler answers later stops the rest of a sequence", async () => {
    const t = toy({ refuse: new Set([1]) });
    const [r] = await t.say("yol vowurol xan vehohel xan varal.");
    assert.equal(r!.outcome, "refused");
    assert.deepEqual(roots(t.calls), ["owuro"]);
  });

  it("a refused step whose handler answers later starts its backup", async () => {
    const t = toy({ refuse: new Set([1]) });
    const [r] = await t.say("yol vowurol xen vehohel.");
    assert.equal(r!.outcome, "ok");
    assert.deepEqual(roots(t.calls), ["owuro", "ehohe"]);
    assert.deepEqual(r!.steps.map((s) => s.outcome), ["refused", "ok"]);
  });
});

const WHICH_APP: Question<string> = { kind: "which", about: "application: two fit", candidates: [SAM, LEE], role: "subject", english: "Which application?" };
const MAY_I: Question<string> = { kind: "may", about: "may I", english: "May I?" };

describe("run: a step ends the turn with a question, and the person's short reply resumes it", () => {
  it("which one?: a role that refers to several asks, and a short reply naming one runs the step with it", async () => {
    const t = toy();
    const [asked, replied] = await t.say("yol bubogal varal.", "bazozon.");
    assert.equal(asked!.outcome, "refused");
    assert.deepEqual(shapes(asked!), ["whichOne"]);
    assert.equal(asked!.asked?.question.kind, "which");
    assert.deepEqual(asked!.steps, []);
    assert.equal(replied!.outcome, "ok");
    assert.equal(replied!.resumed, asked!.asked!.reading);
    assert.deepEqual(t.calls, [{ root: "ara", roles: { extraNoun: ANA } }]);
    assert.equal(t.session.pending, undefined);
  });

  it("which application?: the handler's question, and a short reply naming one calls it again with the answer", async () => {
    const t = toy({ ask: { ara: WHICH_APP } });
    const [asked, replied] = await t.say("yol bazozon varal.", "zalazun.");
    assert.equal(asked!.outcome, "refused");
    assert.equal(asked!.readings[0]!.refused, "application: two fit");
    assert.deepEqual(asked!.replies.map((x) => [x.shape, x.english]), [["ask", "Which application?"]]);
    assert.equal(replied!.outcome, "ok");
    assert.deepEqual(t.calls.map((c) => c.answer), [undefined, { kind: "which", entity: SAM }]);
    assert.deepEqual(replied!.steps.map((s) => [s.verb, s.outcome]), [["ara", "ok"]]);
  });

  it("may I?: a yes runs the step; a no refuses it without calling the handler, and the backup starts", async () => {
    const yes = toy({ ask: { ara: MAY_I } });
    const [asked, replied] = await yes.say("yol bazozon varal.", "yaol.");
    assert.deepEqual(asked!.replies.map((x) => [x.shape, x.english]), [["ask", "May I?"]]);
    assert.equal(replied!.outcome, "ok");
    assert.deepEqual(yes.calls.map((c) => c.answer), [undefined, { kind: "may", yes: true }]);

    const no = toy({ ask: { ara: MAY_I } });
    const [, refused] = await no.say("yol bazozon varal xen vowurol.", "yuol.");
    assert.equal(refused!.outcome, "ok");
    assert.deepEqual(roots(no.calls), ["ara", "owuro"]);
    assert.deepEqual(refused!.steps.map((s) => [s.verb, s.outcome, s.refused]), [
      ["ara", "refused", "may I: no"],
      ["owuro", "ok", undefined],
    ]);
  });

  it("the rest of the turn waits with the command, and runs once it resumes", async () => {
    const t = toy({ ask: { ara: MAY_I } });
    const [asked, replied] = await t.say("yol bazozon varal. yol vowurol.", "yaol.");
    assert.deepEqual(asked!.steps, []);
    assert.equal(asked!.readings.length, 1);
    assert.deepEqual(roots(t.calls), ["ara", "ara", "owuro"]);
    assert.deepEqual(replied!.steps.map((s) => s.verb), ["ara", "owuro"]);
  });
});

describe("run: a turn that does not reply to the question drops the command", () => {
  const OTHER = "zalazun vowurol.";
  it("which one?", async () => {
    const t = toy();
    const [, other, late] = await t.say("yol bubogal varal.", OTHER, "bazozon.");
    assert.equal(other!.dropped !== undefined, true);
    assert.equal(late!.resumed, undefined);
    assert.equal(t.calls.length, 0);
  });

  it("which application?", async () => {
    const t = toy({ ask: { ara: WHICH_APP } });
    const [, other] = await t.say("yol bazozon varal.", OTHER);
    assert.equal(other!.dropped !== undefined, true);
    assert.deepEqual(t.calls.map((c) => c.answer), [undefined]);
    assert.equal(t.session.pending, undefined);
  });

  it("may I?, and the rest of its turn with it; a turn that does not parse keeps the question open", async () => {
    const t = toy({ ask: { ara: MAY_I } });
    const [, unparsed, other, late] = await t.say("yol bazozon varal. yol vowurol.", "xxq.", OTHER, "yaol.");
    assert.equal(unparsed!.outcome, "parse");
    assert.equal(unparsed!.dropped, undefined);
    assert.equal(other!.dropped !== undefined, true);
    assert.equal(late!.resumed, undefined);
    assert.deepEqual(roots(t.calls), ["ara"]);
  });
});

describe("run: a told statement asks, and the reply tells it again with the answer", () => {
  /** A host whose statements about the box ask which person is meant, and which refuses any statement about Sam. */
  function telling() {
    const told: string[] = [];
    const which = (term: Term | undefined): string => {
      const t = term && throughAntecedent(term);
      return t?.kind === "thing" ? t.root : "none";
    };
    const host: Host = {
      refer: (term) => ({ kind: "one", entity: which(term) }),
      handler: (root) => () => (told.push(`do ${root}`), { ok: true }),
      told: (reading: Reading, _session, answers: readonly Answered<string>[]) => {
        const subject = which(reading.claim.roles.subject);
        const picked = answers.map((a) => (a.answer.kind === "which" ? a.answer.entity : "")).join(" ");
        if (subject === BOX && !answers.length) return { ok: false, ask: whichQuestion("subject", [ANA, SAM, LEE]) };
        if (subject === SAM || picked === SAM) return { ok: false, reason: "not Sam" };
        told.push(picked || subject);
        return [];
      },
    };
    const session = createSession(host, tables);
    const say = async (...texts: string[]): Promise<TurnResult[]> => {
      const out: TurnResult[] = [];
      for (const text of texts) out.push(await run(text, session));
      return out;
    };
    return { told, session, say };
  }

  it("the turn waits outside the log, and enters it with the reply; the rest of the turn runs after it", async () => {
    const t = telling();
    const [asked, replied] = await t.say("yol varal. zubogal vowurol.", "zazozon.");
    assert.deepEqual([asked!.outcome, asked!.asked?.question.kind, asked!.replies.map((r) => r.english), asked!.steps], ["refused", "which", ["Which one?"], []]);
    assert.deepEqual([replied!.outcome, replied!.resumed, t.told], ["ok", asked!.asked!.reading, [ANA, "do ara"]]);
    assert.deepEqual([t.session.log.entries.map((e) => e.at), t.session.at, t.session.pending], [[0, 1], 2, undefined]);
  });

  it("a statement refused after the answer leaves the log as it was", async () => {
    const t = telling();
    const [, replied] = await t.say("zubogal vowurol.", "zalazun.");
    assert.deepEqual([replied!.outcome, replied!.readings[0]!.refused, t.session.log.entries.length, t.told], ["refused", "not Sam", 0, []]);
  });

  it("another turn drops it, and is read as if it had not been said; one that does not parse keeps the question", async () => {
    const t = telling();
    const [, unparsed, other, late] = await t.say("zubogal vowurol.", "xxq.", "zahelan vowurol.", "zazozon.");
    assert.deepEqual([unparsed!.outcome, unparsed!.dropped, other!.outcome, other!.dropped !== undefined], ["parse", undefined, "ok", true]);
    assert.deepEqual([late!.resumed, t.told, t.session.log.entries.map((e) => e.text)], [undefined, [LEE, ANA], ["zahelan vowurol.", "zazozon."]]);
  });
});

describe("run: an adjective in the reply to which one?", () => {
  it("narrows the noun the question is about, said with it or alone", async () => {
    for (const reply of ["bubogar gelazem.", "gelazem."]) {
      const done: unknown[] = [];
      const host: Host = {
        refer: (term) => ("details" in term && term.details?.some((d) => d.kind === "adjective") ? { kind: "one", entity: LEE } : { kind: "several", entities: [ANA, LEE] }),
        handler: () => (action) => (done.push(action.roles.extraNoun), { ok: true }),
      };
      const session = createSession(host, tables);
      assert.equal((await run("yol bubogal varal.", session)).outcome, "refused");
      assert.equal((await run(reply, session)).outcome, "ok", reply);
      assert.deepEqual(done, [LEE], reply);
    }
  });
});

describe("run: a host whose other members answer later", () => {
  /** A host over one box (`uboga`), whose question, statement and check members wait; `calls` is what ran, in order. */
  function waiting(options: { stops?: string; rule?: boolean } = {}) {
    const calls: string[] = [];
    const host: Host = {
      refer: (term) => {
        const t = throughAntecedent(term);
        if (t.kind === "thing" && t.root === BOX) return later({ kind: "several", entities: [ANA, LEE] });
        return later(t.kind === "thing" && PEOPLE.has(t.root) ? { kind: "one", entity: t.root } : { kind: "none" });
      },
      referent: () => undefined,
      handler: (root) => () => (calls.push(root), { ok: true }),
      holds: (_claim, bound, question) => {
        if (bound.subject?.kind === "several") return later({ ok: false, reason: "subject: several referents", which: "subject" });
        return later([{ holds: bound.subject?.kind === "one" && bound.subject.entity === LEE, source: `${question.frames.length}` }]);
      },
      told: (reading) => later(reading.claim.verb ? [{ kind: "told", data: calls.push("told") }] : { ok: false, reason: "says nothing" }),
      accepts: (reading, session, turn) => later(options.stops && turn.includes(reading) && session.at === 0 ? [options.stops] : []),
      onlyLogs: (reading) => !!options.rule && reading.frames.filter((f) => f.family === "force").length > 1,
    };
    return { calls, session: createSession(host, tables) };
  }

  it("holds: live state that comes later answers, and a refusal asks which one?, answered by asking again in short", async () => {
    const { session } = waiting();
    assert.deepEqual(shapes(await run("yel zahelan vowurol.", session)).slice(0, 1), ["yes"]);
    const asked = await run("yel zubogal vowurol.", session);
    assert.deepEqual([asked.outcome, asked.readings[0]!.refused, shapes(asked)], ["refused", "subject: several referents", ["whichOne"]]);
    assert.deepEqual(shapes(await run("yel zazozon.", session)).slice(0, 1), ["no"]);
  });

  it("told: each statement waits for the one before it, and a refusal that comes later keeps the turn out of the log", async () => {
    const { session, calls } = waiting();
    const said = await run("zazozon vowurol. zalazun vowurol.", session);
    assert.deepEqual([said.outcome, said.effects.map((e) => e.data), session.log.entries.length], ["ok", [1, 2], 1]);
    assert.equal((await run("zazozon gelazem.", session)).outcome, "refused");
    assert.deepEqual([calls.length, session.log.entries.length], [2, 1]);
  });

  it("accepts: a part found later keeps the whole turn beyond, and nothing runs", async () => {
    const { session, calls } = waiting({ stops: "no way there" });
    const r = await run("yol vowurol.", session);
    assert.deepEqual([r.outcome, r.beyond.map((b) => b.name), calls], ["beyond", ["no way there"], []]);
  });

  it("onlyLogs: a rule is logged and runs nothing, neither when given nor as a standing order", async () => {
    const { session, calls } = waiting({ rule: true });
    const given = await run("yol yal hual vowurol.", session);
    assert.deepEqual([given.outcome, given.steps, session.log.entries.length], ["ok", [], 1]);
    const next = await run("yol varal.", session);
    assert.deepEqual([next.firings, calls], [[], ["ara"]]);
  });
});
