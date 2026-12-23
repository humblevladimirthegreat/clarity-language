/** The conversation loop over the generic UI host (docs/meta/interpreter-hosts.md#the-host): two new nouns at once, and a reply to an earlier sentence. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createSession, run, type TurnResult } from "../interpret/run.js";
import { inProcessAdapter, type Args, type Look } from "./adapter.js";
import { createUiHost } from "./host.js";
import { loadManifest, type BindingFile } from "./manifest.js";
import { tables } from "./test-apps.js";

/** One application that says where a thing is: the book (`ana`) is at the house (`ohaha`), and nothing else is told. */
function places() {
  const calls: Args[] = [];
  const nouns: Readonly<Record<string, string>> = { ana: "book", ohaha: "house" };
  const find = (look: Look) => ("noun" in look && nouns[look.noun] ? [{ value: nouns[look.noun]! }] : []);
  const whereabouts = (args: Args) => {
    calls.push(args);
    return { ok: true as const, values: args["what"] === "book" ? [{ value: "house" }] : [] };
  };
  const binding = { application: "obohan", functions: { point: { protocol: "stub", tool: "whereabouts", params: { what: { from: "d", as: "string" } }, returns: "string" } } } as BindingFile;
  const manifest = loadManifest("@ point.call\ntheyul zwal dwol voyol.\n\n@ point.yields\nyel zwol el blar.\n", binding, tables);
  const host = createUiHost({ applications: [{ manifest, adapters: { stub: inProcessAdapter({ whereabouts }, find) } }], tables, name: "ezuyon", person: "azozon", policy: [] });
  const session = createSession(host, tables);
  return { calls, say: (text: string): Promise<TurnResult> => run(text, session) };
}

describe("the generic UI host: two nouns said for the first time", () => {
  it("is the book at the house? calls the query, as the same question about a name does", async () => {
    const t = places();
    const r = await t.say("yel zanal el blohahal.");
    assert.deepEqual([r.replies[0]?.english, t.calls], ["Yes.", [{ what: "book" }]]);
  });
});
