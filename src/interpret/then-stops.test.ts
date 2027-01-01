import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { plan } from "./evaluate.js";
import type { Host, Question } from "./host.js";
import { appendTurn, emptyLog, readQuestion } from "./log.js";
import { createSession, run, type TurnResult } from "./run.js";
import type { Reading } from "./types.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();

/** The verb a call ran, as written: `xun`'s denied verb is a list of one. */
function verbOf({ claim: { verb } }: Reading): string {
  const own = verb?.kind === "list" ? verb.members[0] : verb;
  return own?.kind === "thing" ? own.head.raw : "none";
}

type Options = { refuse?: string[]; ask?: string; holds?: boolean };

/** A toy host that records each handler call by its verb (`!` for a *don't*), refuses the verbs in `refuse`, asks *may I?* of `ask`, and answers a condition with `holds`. */
function toy({ refuse = [], ask, holds }: Options = {}) {
  const calls: string[] = [];
  const may: Question<string> = { kind: "may", about: "sit", gloss: "z-speaker | v-sit", english: "May I sit?" };
  const host: Host = {
    handler: () => (action) => {
      const verb = verbOf(action.reading);
      calls.push(action.prohibition ? `!${verb}` : verb);
      if (verb === ask && !action.answer) return { ok: false, ask: may };
      return refuse.includes(verb) ? { ok: false, reason: "no" } : { ok: true };
    },
    ...(holds === undefined ? {} : { holds: () => [{ holds, source: "toy" }] }),
  };
  const session = createSession(host, tables);
  return { calls, session, say: (text: string) => run(text, session) };
}

/** Each sentence's result: its outcome, or the place in the turn of the command that stopped it. */
const results = (r: TurnResult): (string | number)[] => r.readings.map((x) => (x.stoppedBy ? r.readings.findIndex((y) => y.reading.id === x.stoppedBy) : x.outcome));

const SIT = ab("vehohel");
const WALK = ab("vowurol");
const RUN = ab("veruvol");

describe(ab("sentence-linkers.md#sentence-linkers: a command that can't be done stops the next one that starts with `xan` or `xun`"), () => {
  const cases: [label: string, text: string, options: Options, calls: string[], results: (string | number)[]][] = [
    ["a chain of three", ab("yol vehohel. yol xan vowurol. yol xan veruvol."), { refuse: [SIT] }, [SIT], ["refused", 0, 0]],
    ["a step already done stays done", ab("yol vehohel. xan vowurol. xan veruvol."), { refuse: [WALK] }, [SIT, WALK], ["ok", "refused", 1]],
    ["a question between two commands is passed over", ab("yol vehohel. yel zazozon vowurol. yol xan veruvol."), { refuse: [SIT] }, [SIT], ["refused", "ok", 0]],
    [ab("`xun`, stopped"), ab("yol vehohel. xun vowurol."), { refuse: [SIT] }, [SIT], ["refused", 0]],
    [ab("`xun`, after a step that was done"), ab("yol vehohel. xun vowurol."), {}, [SIT, `!${WALK}`], ["ok", "ok"]],
    [ab("a *don't* that starts with `xan`"), ab("yol vehohel. yul xan vowurol."), { refuse: [SIT] }, [SIT], ["refused", 0]],
    ["a command with no linker is still done", ab("yol vehohel. yol vowurol."), { refuse: [SIT] }, [SIT, WALK], ["refused", "ok"]],
    [ab("`xevewom` stops nothing"), ab("yol vehohel. yol xevewom vowurol."), { refuse: [SIT] }, [SIT, WALK], ["refused", "ok"]],
    ["a backup catches the refusal", ab("yol vehohel xen vowurol. yol xan veruvol."), { refuse: [SIT] }, [SIT, WALK, RUN], ["ok", "ok"]],
    ["a condition that does not hold", ab("yol vehohel thohem blarl zalazun vezuvel. yol xan vowurol."), { holds: false }, [WALK], ["ok", "ok"]],
    ["a condition that can't be told", ab("yol vehohel thohem blarl zalazun vezuvel. yol xan vowurol."), {}, [WALK], ["ok", "ok"]],
    ["a condition in the next sentence belongs to its command", ab("yol vehohel thohem blarl. zalazun vezuvel. yol xan vowurol."), { refuse: [SIT], holds: true }, [SIT], ["refused", 0]],
    ["a statement between them", ab("yol vehohel. zazozon vezuvel. yol xan vowurol."), { refuse: [SIT] }, [SIT, WALK], ["refused", "ok", "ok"]],
  ];
  for (const [label, text, options, calls, want] of cases) {
    it(label, async () => {
      const t = toy(options);
      const r = await t.say(text);
      assert.deepEqual([r.beyond.map((p) => p.name), t.calls, results(r)], [[], calls, want]);
    });
  }

  it("a stopped command is refused with its reason, and says nothing", async () => {
    const r = await toy({ refuse: [SIT] }).say(ab("yol vehohel. yol xan vowurol."));
    const { outcome, refused, replies, steps } = r.readings[1]!;
    assert.deepEqual([r.outcome, outcome, refused, replies, steps], ["refused", "refused", "the command before it was not done", [], []]);
  });

  it("one after a command that waits on the person runs once the answer lets that one finish", async () => {
    for (const [answer, calls, want] of [
      [ab("yaol."), [SIT, SIT, WALK, RUN], ["ok", "ok", "ok"]],
      [ab("yuol."), [SIT], ["refused", 0, 0]],
    ] as const) {
      const t = toy({ ask: SIT });
      const asked = await t.say(ab("yol vehohel. yol xan vowurol. yol xan veruvol."));
      assert.deepEqual([asked.asked?.question.about, t.calls], ["sit", [SIT]]);
      const r = await t.say(answer);
      const done = r.readings.filter((x) => x.force === "command");
      assert.deepEqual([t.calls, results({ ...r, readings: done })], [calls, want], answer);
    }
  });
});

describe(ab("sentence-linkers.md#past-a-period: a `xan` that opens a turn follows the command of the turn before"), () => {
  it("is stopped by it, past a question, until a command is done", async () => {
    const t = toy({ refuse: [SIT] });
    const first = await t.say(ab("yol vehohel."));
    await t.say(ab("yel zazozon vezuvel."));
    const then = await t.say(ab("yol xan vowurol."));
    assert.deepEqual([then.readings[0]!.stoppedBy, t.calls], [first.readings[0]!.reading.id, [SIT]]);
    await t.say(ab("yol vowurol."));
    await t.say(ab("yol xan veruvol."));
    assert.deepEqual(t.calls, [SIT, WALK, RUN]);
  });

  it("is not stopped once another line is logged between them", async () => {
    const t = toy({ refuse: [SIT] });
    await t.say(ab("yol vehohel."));
    t.session.log = appendTurn(t.session.log, { speaker: ab("ahelan"), at: t.session.at++, text: ab("zazozon vezuvel.") }, tables);
    await t.say(ab("yol xan vowurol."));
    assert.deepEqual(t.calls, [SIT, WALK]);
  });

  it("is stopped by a command that it drops", async () => {
    const t = toy({ ask: SIT });
    const first = await t.say(ab("yol vehohel. yol veruvol."));
    const then = await t.say(ab("yol xan vowurol."));
    assert.deepEqual([then.dropped, then.readings[0]!.stoppedBy, t.calls], [first.asked!.reading, first.asked!.reading, [SIT]]);
  });
});

describe("standing orders: a stopped command is no order and withdraws none", () => {
  it("a stopped order never fires", async () => {
    for (const [refuse, fired] of [[[SIT], 0], [[], 1]] as const) {
      const t = toy({ refuse: [...refuse] });
      await t.say(ab("yol vehohel. yol xan hual vowurol."));
      assert.equal((await t.say(ab("zazozon vezuvel."))).firings.length, fired);
    }
  });

  it("a stopped withdrawal leaves the order standing", async () => {
    for (const [refuse, fired] of [[[SIT], 1], [[], 0]] as const) {
      const t = toy({ refuse: [...refuse] });
      await t.say(ab("yol hual vowurol."));
      await t.say(ab("yol vehohel. yul xan vowurol."));
      assert.equal((await t.say(ab("zazozon vezuvel."))).firings.length, fired);
    }
  });
});

describe("plan: the dry run names the command it follows", () => {
  it(ab("for `xan` and `xun`, past a question, and for no other linker"), async () => {
    const after = async (text: string): Promise<number> => {
      const turn = readQuestion(emptyLog(), text, tables);
      const { after: id } = await plan(turn.at(-1)!, toy().session, { turn });
      return turn.findIndex((r) => r.id === id);
    };
    const texts = [ab("yol vehohel. yol xan vowurol."), ab("yol vehohel. xun vowurol."), ab("yol vehohel. yel zazozon vezuvel. yol xan vowurol."), ab("yol vehohel. yol xevewom vowurol."), ab("yol vehohel. yol vowurol.")];
    assert.deepEqual(await Promise.all(texts.map(after)), [0, 0, 0, -1, -1]);
  });
});
