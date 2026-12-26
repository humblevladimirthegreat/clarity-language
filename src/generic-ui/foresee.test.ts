/** One step of a command foreseen by the host: its call, the gate's ruling, its results, or why there is no call, with nothing done (generic-ui.md#foresee). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Silence } from "../agent/permissions/check.js";
import { joinMembers, joinReadings, stepReferents } from "../interpret/evaluate.js";
import { appendTurn } from "../interpret/log.js";
import { createSession, run } from "../interpret/run.js";
import type { Foreseen } from "./foresee.js";
import { createUiHost, type Application, type CallMade } from "./host.js";
import { stubApplications, tables, type StubOptions } from "./test-apps.js";

const GRANT = "zezuyon vewal hwuval.";
const BAN = "zezuyon dual vobohal balazun hwovul.";
const GAVE = "zazozon davonal vewal buwen.";
const GIFT: StubOptions = { giftsAs: "string", gifts: { azozon: [{ value: "f1", label: "notes" }] } };

type Options = StubOptions & { policy?: string[]; silence?: Silence; rename?: boolean };

/** What each step of `text` would do, after the turn `before` when there is one. */
async function ahead(text: string, { policy = [], silence, rename, ...stub }: Options = {}, before?: string): Promise<{ steps: Foreseen[]; calls: unknown[]; lookups: CallMade[] }> {
  const { files, post, calls } = stubApplications(stub);
  const other: Application = { ...post, manifest: { ...post.manifest, application: "ovonan", functions: post.manifest.functions.map((f) => ({ ...f, application: "ovonan" })) } };
  const applications = [files, post, ...(rename ? [other] : [])];
  const host = createUiHost({ applications, tables, name: "ezuyon", person: "ahelan", policy: policy.map((t, at) => ({ speaker: "policy", at, text: t })), ...(silence ? { silence } : {}) });
  const session = createSession(host, tables);
  if (before) assert.equal((await run(before, session)).outcome, "ok");
  const sentence = appendTurn(session.log, { speaker: session.speaker, at: 9, text }, tables).entries.at(-1)!.readings[0]!;
  const group = sentence.claim.clauses && joinMembers(sentence.claim.clauses);
  const referred = new Map();
  const lookups: CallMade[] = [];
  const steps: Foreseen[] = [];
  for (const reading of group ? joinReadings(group) : [sentence]) steps.push(await host.foresee({ reading, sentence, ...(await stepReferents({ reading, sentence }, session, referred)) }, session, lookups));
  return { steps, calls, lookups };
}
const one = async (text: string, options: Options = {}, before?: string): Promise<Foreseen> => (await ahead(text, options, before)).steps[0]!;

describe("a step foreseen", () => {
  it("gives its call with its values, and calls nothing", async () => {
    const { steps, calls } = await ahead("yol danal vobohal balazun.");
    assert.deepEqual(steps, [{
      kind: "call", application: "obohan", name: "send", tool: "post_text", args: { text: "the book's text", to: "alazun" }, with: { text: "the book's text", to: "alazun" },
      ruling: { kind: "silent" }, results: [{ result: "If A sends O to E, that makes E hold O." }],
    }]);
    assert.deepEqual(calls, []);
  });

  it("a ban names the turn that holds it, a permission allows, and a rule the check can't read is named", async () => {
    const ruling = async (...policy: string[]) => {
      const f = await one("yol danal vobohal balazun.", { policy });
      assert.ok(f.kind === "call");
      return [f.ruling, f.unreadRules?.map((r) => r.text)];
    };
    assert.deepEqual(await ruling(BAN), [{ kind: "banned", rules: [BAN] }, undefined]);
    assert.deepEqual(await ruling("zezuyon dual vobohal balazun hwoval."), [{ kind: "allowed" }, undefined]);
    assert.deepEqual(await ruling("yul yal danal vobohal balazun hwovul."), [{ kind: "silent" }, ["yul yal danal vobohal balazun hwovul."]]);
  });

  it("an act no application has, a role it lacks and a value it can't take are named", async () => {
    assert.deepEqual(await one("yol vowurol."), { kind: "unfit", why: ["no application has this act"] });
    assert.deepEqual(await one("yol danal vobohal."), { kind: "unfit", why: ["send needs /b/"] });
    assert.deepEqual(await one("yol davonal vobohal balazun."), { kind: "unfit", why: ["/d/ notes is a handle of avonan: a step that turns it into a string for send is missing"] });
  });

  it("two applications, two things and nothing found each say so, with no ruling", async () => {
    assert.deepEqual(await one("yol danal vobohal balazun.", { rename: true }), { kind: "tied", why: "two applications have this act: obohan send, ovonan send", applications: ["obohan", "ovonan"] });
    assert.deepEqual(await one("yol dodozel vobohal balazun."), { kind: "which", why: "/d/: several referents", candidates: ["toy one", "toy two"] });
    assert.deepEqual(await one("yol dohel vobohal balazun."), { kind: "missing", sites: ["object"] });
  });
});

describe("a step foreseen whose thing a sentence describes", () => {
  it("its query runs on allow, once for every step that holds the thing", async () => {
    const { steps, calls, lookups } = await ahead("yol davonar vobohal balazun xan davonar vobohal bazozon.", { ...GIFT, policy: [GRANT] }, GAVE);
    assert.deepEqual(steps.map((s) => s.kind === "call" && s.args), [{ text: "f1", to: "alazun" }, { text: "f1", to: "azozon" }]);
    assert.deepEqual(calls, [["list_gifts", { from: "azozon", to: "ahelan" }]]);
    assert.deepEqual(lookups.map((l) => [l.tool, l.basis]), [["list_gifts", "allowed"]]);
  });

  it("with no permission it runs for no step, though the first one would have asked", async () => {
    for (const silence of ["deny", "ask"] as const) {
      const { steps, calls } = await ahead("yol davonar vobohal balazun xan davonar vobohal bazozon.", { ...GIFT, silence }, GAVE);
      assert.deepEqual([steps.map((s) => s.kind), calls], [["unfound", "unfound"], []], silence);
    }
  });
});
