/** The conversation loop over the generic UI host (docs/meta/interpreter-hosts.md#the-host): two new nouns at once, and a reply to an earlier sentence. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createSession, run, type TurnResult } from "../interpret/run.js";
import { inProcessAdapter, type Args, type Look } from "./adapter.js";
import { createUiHost } from "./host.js";
import { loadManifest, type BindingFile } from "./manifest.js";
import { stubApplications, tables } from "./test-apps.js";
import { ab } from "../ageben-marks.js";

/** One application that says where a thing is: the book (`ana`) is at the house (`ohaha`), and nothing else is told. */
function places() {
  const calls: Args[] = [];
  const nouns: Readonly<Record<string, string>> = { ana: "book", ohaha: "house" };
  const find = (look: Look) => ("noun" in look && nouns[look.noun] ? [{ value: nouns[look.noun]! }] : []);
  const whereabouts = (args: Args) => {
    calls.push(args);
    return { ok: true as const, values: args["what"] === "book" ? [{ value: "house" }] : [] };
  };
  const binding = { application: ab("obohan"), functions: { point: { protocol: "stub", tool: "whereabouts", params: { what: { from: "d", as: "string" } }, returns: "string" } } } as BindingFile;
  const [call, yields] = [ab("theyul zwal dwol voyol."), ab("yel zwol el blar.")];
  const manifest = loadManifest(`@ point.call\n${call}\n\n@ point.yields\n${yields}\n`, binding, tables);
  const host = createUiHost({ applications: [{ manifest, adapters: { stub: inProcessAdapter({ whereabouts }, find) } }], tables, name: ab("ezuyon"), person: ab("azozon"), policy: [] });
  const session = createSession(host, tables);
  return { calls, say: (text: string): Promise<TurnResult> => run(text, session) };
}

describe("the generic UI host: two nouns said for the first time", () => {
  it("is the book at the house? calls the query, as the same question about a name does", async () => {
    const t = places();
    const r = await t.say(ab("yel zanal el blohahal."));
    assert.deepEqual([r.replies[0]?.english, t.calls], ["Yes.", [{ what: "book" }]]);
  });
});

describe("the generic UI host: a reply to a question an earlier clause asked", () => {
  it("a described file is picked in the first clause, though the last one has another verb", async () => {
    const gifts = { [ab("azozon")]: [{ value: "f1", label: "notes" }, { value: "f2", label: "plan" }] };
    const { files, post, calls } = stubApplications({ gifts });
    const policy = [{ speaker: "policy", at: 0, text: ab("zezuyon vewal hwuval.") }];
    const session = createSession(createUiHost({ applications: [files, post], tables, name: ab("ezuyon"), person: ab("ahelan"), policy }), tables);
    const asked = await run(ab("zazozon davonal vewal buwen. yol davonar vavulul xan danal vobohal balazun."), session);
    assert.deepEqual([asked.outcome, asked.asked?.question.kind], ["refused", "which"]);
    const replied = await run("d<plan>.", session);
    assert.deepEqual([replied.outcome, replied.resumed], ["ok", asked.asked!.reading]);
    assert.deepEqual(calls.slice(1), [["delete_file", { file: "f2" }], ["post_text", { text: "the book's text", to: ab("alazun") }]]);
  });
});
