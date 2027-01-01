/** What a session's watch hears of a call, and the answer it may give in place of one (docs/meta/generic-ui.md#watch). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { CallAnswer } from "../interpret/host.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { inProcessAdapter, type CallResult } from "./adapter.js";
import { createUiHost, type Application, type CallMade } from "./host.js";
import { manifestOf, stubApplications, tables } from "./test-apps.js";
import { ab } from "../ageben-marks.js";

type Stub = { applications: Application[]; calls: unknown[] };

/** Two files that Azozon gave: the query gives them as handles, with no `lines` in its binding. */
function gifts(): Stub {
  const { files, post, calls } = stubApplications({ gifts: { [ab("azozon")]: [{ value: "f1", label: "notes" }, { value: "f2", label: "plan" }] }, refuse: ab("ahelan") });
  return { applications: [files, post], calls };
}

/** A folder of two files: the query gives one text, which its binding's `lines` split. */
function folder(listing = "[FILE] a.txt\n[DIR] old\n[FILE] b.txt"): Stub {
  const calls: unknown[] = [];
  const tool = (name: string, answer: CallResult) => (args: object) => (calls.push([name, args]), answer);
  const adapter = inProcessAdapter({ list_directory: tool("list", { ok: true, values: [{ value: listing }] }), read_text_file: tool("read", { ok: true, text: "hello" }) });
  return { applications: [{ manifest: manifestOf("filesystem"), adapters: { mcp: adapter } }], calls };
}

/** Say `texts` with a watch that gives `record` in place of its calls, in order; `answers` is what it heard. */
async function say({ applications, calls }: Stub, texts: readonly string[], { record, policy = [ab("zezuyon vewal hwuval."), ab("zezuyon vovonal hwuval.")] }: { record?: readonly CallAnswer[]; policy?: string[] } = {}) {
  const host = createUiHost({ applications, tables, name: ab("ezuyon"), person: ab("ahelan"), policy: policy.map((text, at) => ({ speaker: "policy", at, text })) });
  const told: string[] = [];
  const answers: CallAnswer[] = [];
  const session = {
    ...createSession(host, tables),
    watch: {
      before: async ({ data }: { data?: unknown }) => {
        told.push((data as CallMade).tool);
        return record?.[told.length - 1];
      },
      answered: (_: unknown, answer: CallAnswer) => void answers.push(answer),
    },
  };
  const turns: TurnResult[] = [];
  for (const text of texts) turns.push(await run(text, session));
  const seen = turns.map((t) => ({
    outcome: t.outcome,
    refused: t.readings.map((r) => r.refused),
    replies: t.replies.map((r) => r.ageben ?? r.english),
    candidates: t.asked?.question.kind === "which" ? t.asked.question.candidates : [],
    made: t.effects.map((e) => e.data),
  }));
  return { seen, told, answers, calls };
}

describe("an answer given in place of a call", () => {
  const cases: [string, () => Stub, string[], string[]][] = [
    ["with no lines", gifts, [ab("zazozon davonal vewal buwen. yol davonar vavulul."), "d<plan>.", ab("yel dar zazozon vewal buwen.")], ["list_gifts", "delete_file", "list_gifts"]],
    ["with lines", folder, [ab("z<notes> davonal vovonal. yol davonar vanalayebel."), "d<notes/b.txt>.", ab("yel dar z<notes> vovonal.")], ["list_directory", "read_text_file", "list_directory"]],
  ];
  for (const [name, stub, texts, tools] of cases)
    it(`makes no call and leads to the same turns, ${name}`, async () => {
      const first = await say(stub(), texts);
      assert.deepEqual([first.told, first.answers.length, first.calls.length], [tools, 3, 3]);
      assert.equal(first.seen[0]!.candidates.length, 2);
      const again = await say(stub(), texts, { record: JSON.parse(JSON.stringify(first.answers)) as CallAnswer[] });
      assert.deepEqual(again.seen, first.seen);
      assert.deepEqual([again.told, again.answers, again.calls], [tools, [], []]);
    });

  it("may be a refusal, which starts the backup as the tool's own does", async () => {
    const texts = [ab("yol danal vobohal bahelan xen danar vobohal balazun.")];
    const first = await say(gifts(), texts);
    assert.deepEqual([first.seen[0]!.outcome, first.answers], ["ok", [{ ok: false, reason: "no such box" }, { ok: true }]]);
    const again = await say(gifts(), texts, { record: first.answers });
    assert.deepEqual([again.seen, again.calls], [first.seen, []]);
  });

  it("does not pass the gate: a banned call is told to nobody", async () => {
    const { seen, told, calls } = await say(gifts(), [ab("yol danal vobohal balazun.")], { record: [{ ok: true }], policy: [ab("zezuyon dual vobohal balazun hwovul.")] });
    assert.match(seen[0]!.refused[0]!, /^forbidden/);
    assert.deepEqual([told, calls], [[], []]);
  });
});

describe("what a watch hears of an answer", () => {
  it("a query's values as its application gave them, though its binding can't read a line", async () => {
    const { seen, answers } = await say(folder("a.txt"), [ab("yel dar z<notes> vovonal.")]);
    assert.deepEqual(answers, [{ ok: true, values: [{ value: "a.txt" }] }]);
    assert.deepEqual(seen[0]!.refused, [ab('ovonan list_directory: it gave the line "a.txt", which its binding does not read', "ovonan")]);
  });

  it("that a call was lost, while the turn's reason is only the adapter's words", async () => {
    const { applications } = gifts();
    const lost: CallResult = { ok: false, reason: "no answer in 30 seconds; it may still have happened", lost: true };
    const post = { ...applications[1]!, adapters: { stub: { ...applications[1]!.adapters["stub"]!, call: () => lost } } };
    const { seen, answers } = await say({ applications: [post], calls: [] }, [ab("yol danal vobohal balazun.")]);
    assert.deepEqual(answers, [lost]);
    assert.deepEqual([seen[0]!.outcome, seen[0]!.refused], ["refused", [ab(`obohan post_text: ${lost.reason}`, "obohan")]]);
  });
});
