/** Where a thing is, asked as a query (docs/meta/generic-ui.md#manifests): what fits a yields line with a place and no verb, and what does not. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { memberText } from "../forms/set-jobs.js";
import { readText } from "../interpret/read.js";
import { createSession, run, type TurnResult } from "../interpret/run.js";
import { inProcessAdapter, type Args, type Found, type Look, type RawValue } from "./adapter.js";
import { createUiHost } from "./host.js";
import { loadManifest, ManifestError, type BindingFile } from "./manifest.js";
import { queryFit } from "./query.js";
import { sitesOf } from "./sites.js";
import { tables } from "./test-apps.js";
import { ab } from "../ageben-marks.js";

/** A manifest's text: each section's name and its line. */
function manifestOf(sections: Readonly<Record<string, string>>): string {
  return Object.entries(sections).map(([name, text]) => `@ ${name}\n${text}\n`).join("\n");
}

/** Pointing at O says what O is at; a folder's verb on its own (*hold E*) says what is in E. */
const POINT = manifestOf({ "point.call": ab("theyul zwal dwol voyol."), "point.yields": ab("yel zwol el blar.") });
const HOLD = manifestOf({ "hold.call": ab("theyul zwal bwel vovonal."), "hold.yields": ab("yel zar al blwel.") });
const point = { protocol: "stub", tool: "whereabouts", params: { what: { from: "d", as: "string" } }, returns: "string" };
const hold = { protocol: "stub", tool: "contents", params: { of: { from: "b", as: "string" } }, returns: "string" };
const binding = (functions: object, application: string = ab("obohan")): BindingFile => ({ application, functions }) as BindingFile;

const manifest = loadManifest(`${POINT}\n${HOLD}`, binding({ point, hold }), tables);

const problems = (text: string, functions: object): readonly string[] => {
  try {
    loadManifest(text, binding(functions), tables);
  } catch (error) {
    if (error instanceof ManifestError) return error.problems;
    throw error;
  }
  return [];
};

/** The book (`ana`) is on a table at the house (`ohaha`); a chair (`ehohe`) is there too, and two dogs (`odoze`) are nowhere told. */
const THINGS: Readonly<Record<string, Found[]>> = {
  ana: [{ value: "book" }],
  ohaha: [{ value: "house" }],
  ehohe: [{ value: "chair" }],
  odoze: [{ value: "dog one" }, { value: "dog two" }],
};
const AT: Readonly<Record<string, RawValue[]>> = { book: [{ value: "house" }], [ab("alazun")]: [{ value: "chair" }] };

function ui(policy: string[] = [], names: readonly string[] = [ab("obohan")], needs: Readonly<Record<string, string>> = {}) {
  const calls: [string, Args][] = [];
  const answer = (tool: string, key: string, values: Readonly<Record<string, RawValue[]>>) => (args: Args) => {
    calls.push([tool, args]);
    // fallback: a thing this application was told nothing of has no values
    return { ok: true as const, values: values[String(args[key])] ?? [] };
  };
  const find = (look: Look): Found[] => ("name" in look ? (look.name === ab("alazun") ? [{ value: ab("alazun"), name: ab("alazun") }] : []) : look.traits.length ? [] : (THINGS[look.noun] ?? []));
  const applications = names.map((name) => ({
    manifest: loadManifest(`${POINT}\n${needs[name] ?? ""}\n${HOLD}`, binding({ point, hold }, name), tables),
    adapters: { stub: inProcessAdapter({ whereabouts: answer("whereabouts", "what", AT), contents: answer("contents", "of", { house: [{ value: "book" }] }) }, find) },
  }));
  const session = createSession(createUiHost({ applications, tables, name: ab("ezuyon"), person: ab("azozon"), policy: policy.map((text, at) => ({ speaker: ab("azozon"), at, text })) }), tables);
  return {
    calls,
    say: async (...texts: string[]): Promise<TurnResult> => {
      let last: TurnResult | undefined;
      for (const text of texts) last = await run(text, session);
      return last!;
    },
  };
}
const line = (r: TurnResult) => r.replies[0]?.ageben ?? r.replies[0]?.english;
/** The answer that a thing is at a place. */
const at = (place: string): string => `${memberText("parser.HOOK_EXTRA_NOUN", "at")} bl<${place}>`;
const refusals = (r: TurnResult) => r.readings.map((x) => x.refused);

describe("a query for a place", () => {
  it("where is it? reaches the query, and the answer has the question's hook", async () => {
    const t = ui();
    const r = await t.say(ab("yel zanal el blar."));
    assert.deepEqual([r.outcome, line(r), t.calls], ["ok", at("house"), [["whereabouts", { what: "book" }]]]);
    assert.deepEqual([line(await t.say(ab("yel zalazun el blar."))), t.calls.at(-1)], [at("chair"), ["whereabouts", { what: ab("alazun") }]]);
  });

  it("anywhere? is answered as where?, and a place that is not told is can't say, not nowhere", async () => {
    const t = ui();
    assert.equal(line(await t.say(ab("yel zanal el bler."))), at("house"));
    assert.equal((await t.say(ab("yel zehohel el blar."))).replies[0]?.english, "I can't say.");
    assert.equal(t.calls.length, 2);
    // Nothing is told to be in the chair.
    assert.equal(line(await t.say(ab("yel zar al blehohel."))), ab("zal"));
  });

  it("a place the line takes as an input is looked up and passed", async () => {
    const t = ui();
    assert.deepEqual([line(await t.say(ab("yel zar al blohahal."))), t.calls], ["z<book>", [["contents", { of: "house" }]]]);
  });

  it("a yes / no question is yes when the place is among the values, and never no: a place lies in others", async () => {
    const t = ui();
    const english = async (text: string) => (await t.say(text)).replies[0]?.english;
    assert.equal(await english(ab("yel zalazun el blehohel.")), "Yes.");
    const elsewhere = await english(ab("yel zalazun el blohahal."));
    assert.equal(elsewhere, await english(ab("yel zalazun vewal.")), "as with no query at all");
    assert.equal(t.calls.length, 2);
    // *Exists at a place* says the same as *is at a place*.
    assert.deepEqual([await english(ab("yel zalazun vuzuvem el blehohel.")), await english(ab("yel zalazun vuzuvem el blohahal.")), t.calls.length], ["Yes.", elsewhere, 4]);
  });

  it("another place, another verb or a part the line lacks fits no query, and calls nothing", async () => {
    for (const text of [
      ab("yel zanal al blar."), // in what?
      ab("yel zanal ol blar."), // for whom?
      ab("yel zar el blohahal."), // what is at the house?
      ab("yel zanal el blur."), // where else?
      ab("yel zanal vewal el blar."), // where does it give?
      ab("yel zanal var el blar."), // what does it do, and where?
      ab("yel zalazun el blohahal vul."), // is it not at the house?
      ab("yel zanal hanurul el blar."), // where is it then?
      ab("yel zanal gar."), // what is it like?
    ]) {
      const { claim } = readText(text, tables)[0]!;
      assert.deepEqual(manifest.functions.flatMap((fn) => sitesOf(claim).flatMap((s) => queryFit(fn, claim, s, tables) ?? [])), [], text);
      const t = ui();
      assert.deepEqual([(await t.say(text)).outcome, t.calls], ["ok", []], text);
    }
  });

  it("a blank on the landmark, and a landmark's blank that is described, are no query's", async () => {
    const t = ui();
    // At the house in what? At what big thing?
    for (const text of [ab("yel zalazun el blohahal al blar."), ab("yel zanal el blar guzemel.")]) assert.equal((await t.say(text)).outcome, "ok", text);
    assert.deepEqual(t.calls, []);
  });

  it("a thing or a place that nothing, or more than one thing, fits is refused, and calls nothing", async () => {
    const t = ui();
    assert.deepEqual(refusals(await t.say(ab("yel zelazel el blar."))), ["subject: no referent"]);
    const several = await t.say(ab("yel zar al blodozel."));
    assert.deepEqual([refusals(several), line(several)], [["place: several referents"], "Which one?"]);
    assert.deepEqual(t.calls, []);
  });

  it("a ban on the call's own verb holds the question back", async () => {
    const t = ui([ab("zezuyon voyol hwovul.")]);
    const r = await t.say(ab("yel zanal el blar."));
    assert.equal(r.outcome, "refused");
    assert.match(refusals(r)[0]!, /^forbidden/);
    assert.deepEqual(t.calls, []);
  });

  it("a ban over a set holds the question back by the noun it names, also when the question asks on /z/", async () => {
    // Everything; every book; every house, which a book is not.
    for (const [ban, held] of [[ab("zezuyon dual voyol hwovul."), true], [ab("zezuyon dual ganal voyol hwovul."), true], [ab("zezuyon dual gohahal voyol hwovul."), false]] as const) {
      const t = ui([ban]);
      const r = await t.say(ab("yel zanal el blar."));
      assert.deepEqual([r.outcome, /^forbidden/.test(refusals(r)[0] ?? ""), t.calls.length], held ? ["refused", true, 0] : ["ok", false, 1], ban);
    }
    const t = ui([ab("zezuyon bual gohahal vovonal hwovul.")]);
    const r = await t.say(ab("yel zar al blohahal."));
    assert.match(refusals(r)[0]!, /^forbidden/);
    assert.deepEqual(t.calls, []);
    // A question that asks who is the turn before the check of the next one.
    const free = ui([ab("zezuyon dual ganal voyol hwovul.")]);
    assert.equal((await free.say(ab("yel zar al blohahal."), ab("yel zar al blohahal."))).outcome, "ok");
    assert.equal(free.calls.length, 2);
  });

  it("two applications that both answer are told apart as for any question", async () => {
    const t = ui([], [ab("obohan"), ab("ovonan")]);
    const r = await t.say(ab("yel zanal el blar."));
    assert.match(refusals(r)[0]!, /^two applications have this question/);
    assert.deepEqual(t.calls, []);
    assert.equal((await t.say(ab("yel gwedovonal blobohan."))).outcome, "ok");
    assert.equal(t.calls.length, 1);
  });

  it("a need of the call is asked of the thing the question names, though the question has no verb", async () => {
    // Obohan points only at what is hidden, and the log says that Alazun is not.
    const t = ui([], [ab("obohan"), ab("ovonan")], { [ab("obohan")]: ab("@ point.needs\nzwal dwol voyol thebem blarl zwor gohovam.\n", "zwal dwol voyol thebem blarl zwor gohovam") });
    const r = await t.say(ab("zalazun gohovam gul."), ab("yel zalazun el blar."));
    assert.deepEqual([r.outcome, r.readings[0]!.held?.map((h) => h.source)], ["ok", [ab("ovonan whereabouts", "ovonan")]]);
  });

  it("the verb is not commanded: the function only answers", async () => {
    const r = await ui().say(ab("yol danal voyol."));
    assert.equal(r.outcome, "beyond");
  });
});

describe("loadManifest: a query for a place", () => {
  const second = (yields: string) => ab(`${POINT}\n@ seek.call\ntheyul zwal dwol bwel vumewel.\n\n@ seek.yields\n${yields}\n`, "theyul zwal dwol bwel vumewel");
  const seek = { protocol: "stub", tool: "seek", params: { what: { from: "d", as: "string" }, at: { from: "b", as: "string", optional: true } }, returns: "string" };

  it("refuses two functions that one question fits, whatever their verbs, and not two that ask with another hook", () => {
    const rival = ["seek: a question it answers is point's too"];
    assert.deepEqual(problems(second(ab("yel zwol el blar.")), { point, seek }), rival);
    // *Is the book at the house?* fits both lines.
    assert.deepEqual(problems(second(ab("yel zar el blwel.")), { point, seek }), rival);
    assert.deepEqual(problems(second(ab("yel zwol al blar.")), { point, seek }), []);
    assert.deepEqual(problems(`${POINT}\n${HOLD}`, { point, hold }), []);
  });

  it("refuses a call with no verb, and a query's input in the call's place", () => {
    const [bare] = problems(manifestOf({ "where.call": ab("theyul zwol el blwel."), "where.yields": ab("yel zwol el blar.") }), { where: point });
    assert.match(bare!, /^where: where\.call: the call has no one verb/);
    const place = { ...hold, params: { of: { from: "place", as: "string" } } };
    assert.deepEqual(problems(manifestOf({ "hold.call": ab("theyul zwal vovonal al blwel."), "hold.yields": ab("yel zar al blwel.") }), { hold: place }), ["hold: a query's call gives each input in a role, not in the place"]);
  });
});
