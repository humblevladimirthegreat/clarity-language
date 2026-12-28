import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { modelLines } from "../../../../scripts/models.ts";
import { FABLE_OVERRIDE_MAP, isAlias, MODEL_NAMES, UNRECORDED_MODEL } from "./names.js";
import type { CompleteResult, ModelProvider } from "./provider.js";
import { costFrom, costKnown, knownModelNames, loadModels, modelCaller, ModelIdUnsetError, openAiConfigOf, resolveAlias, resolveModelName, serverConfigOf, TIERS, UnknownModelError, type ModelsFile } from "./registry.js";

/** A registry file of its own, so the tests do not move with `models.json`'s prices. */
const file: ModelsFile = loadModels(
  JSON.stringify({
    providers: {
      cli: { kind: "claude-cli", schema: true, reportsCost: true },
      http: { kind: "openai-compatible", baseUrl: "https://api.example.com/v1", apiKeyEnv: ["EXAMPLE_KEY"], schema: false, reportsCost: false },
    },
    aliases: {
      big: { provider: "cli", id: "big-1", price: { input: 4, cacheRead: 0.4, cacheWrite: 8, output: 20 } },
      small: { provider: "http", id: "small-1", price: { input: 1, cacheRead: 0.1, cacheWrite: 2, output: 5 } },
      free: { provider: "http", id: "free-1", price: null },
      envy: { provider: "http", idEnv: ["ENVY_MODEL"], price: { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 } },
    },
    tiers: { frontier: "big", deep: "big", standard: "small", fast: "small" },
  }),
);
const none = { file, env: {}, dotenv: {} };

/** A provider that answers every call with `cost` and records each request's model. */
function fakeProvider(cost: number | null, asked: string[]): ModelProvider {
  return {
    complete: async (req): Promise<CompleteResult> => {
      asked.push(req.model);
      return { text: "ok", model: req.model, cost, tokens: { input: 1_000_000, cacheRead: 500_000, cacheWrite: 0, output: 100_000 } };
    },
  };
}

describe("the model registry", () => {
  it("resolves a tier to its alias, and an alias to itself", () => {
    const deep = resolveModelName("deep", none);
    assert.deepEqual([deep.tier, deep.alias, deep.provider, deep.id, deep.override], ["deep", "big", "cli", "big-1", null]);
    const small = resolveModelName("small", none);
    assert.deepEqual([small.tier, small.alias, small.id], [null, "small", "small-1"]);
  });

  it("moves a tier by MODEL_TIER_<TIER>, the process's env over the main checkout's .env", () => {
    assert.equal(resolveModelName("fast", { file, env: {}, dotenv: { MODEL_TIER_FAST: "big" } }).alias, "big");
    const both = resolveModelName("fast", { file, env: { MODEL_TIER_FAST: "free" }, dotenv: { MODEL_TIER_FAST: "big" } });
    assert.deepEqual([both.alias, both.override], ["free", "MODEL_TIER_FAST"]);
  });

  it("refuses an unknown name, and an override naming one, with the known names", () => {
    assert.throws(() => resolveModelName("claude-opus-5-5", none), (e: Error) => e instanceof UnknownModelError && /frontier, deep, standard, fast, big, small, free, envy/.test(e.message));
    assert.throws(() => resolveModelName("deep", { file, env: { MODEL_TIER_DEEP: "nope" }, dotenv: {} }), (e: Error) => e instanceof UnknownModelError && /MODEL_TIER_DEEP=nope names no alias/.test(e.message));
  });

  it("takes an alias's id from its env key, and refuses when none is set", () => {
    assert.equal(resolveModelName("envy", { file, env: { ENVY_MODEL: "openai:local-7b" }, dotenv: {} }).id, "local-7b");
    assert.throws(() => resolveModelName("envy", none), ModelIdUnsetError);
  });

  it("refuses a models file whose tier names no alias", () => {
    const bad = JSON.parse(JSON.stringify(file)) as ModelsFile;
    bad.tiers.fast = "gone";
    assert.throws(() => loadModels(JSON.stringify(bad)), /tier fast names alias gone/);
  });

  it("names every tier, then every alias", () => {
    assert.deepEqual(knownModelNames(file), [...TIERS, "big", "small", "free", "envy"]);
  });

  it("resolveAlias gives a tier's alias, through MODEL_TIER_<TIER>, and an alias itself, with no id needed", () => {
    assert.deepEqual(
      [resolveAlias("deep", none), resolveAlias("fast", { file, env: { MODEL_TIER_FAST: "big" }, dotenv: {} }), resolveAlias("envy", none)],
      ["big", "big", "envy"],
    );
    assert.throws(() => resolveAlias("huge", none), (e: Error) => e instanceof UnknownModelError && /frontier, deep, standard, fast, big, small, free, envy/.test(e.message));
    assert.throws(() => resolveAlias("deep", { file, env: { MODEL_TIER_DEEP: "nope" }, dotenv: {} }), (e: Error) => e instanceof UnknownModelError && /MODEL_TIER_DEEP=nope names no alias/.test(e.message));
  });

  it("names.ts lists the tiers and the aliases of models.json, which the runner's model words are", () => {
    assert.deepEqual(MODEL_NAMES, knownModelNames());
    assert.ok(MODEL_NAMES.every((n) => /^[^/\s]+$/.test(n)), "each is one word with no `/`");
    assert.ok(Object.entries(FABLE_OVERRIDE_MAP).every(([from, to]) => isAlias(from) && isAlias(to)) && isAlias(UNRECORDED_MODEL), "the legacy names are aliases");
  });

  it("builds an OpenAI-compatible config from the provider's entry and env", () => {
    const config = openAiConfigOf(resolveModelName("small", none), { env: { EXAMPLE_KEY: "secret" }, dotenv: {} });
    assert.deepEqual([config.baseUrl, config.apiKey, config.model], ["https://api.example.com/v1", "secret", "small-1"]);
    assert.throws(() => openAiConfigOf(resolveModelName("small", none), none), /needs EXAMPLE_KEY/);
  });

  it("serverConfigOf gives an alias's server with no model id, and refuses an unknown alias", () => {
    const at = (env: Record<string, string>) => serverConfigOf("local", { env, dotenv: {} });
    assert.deepEqual([at({}).model, at({ LM_STUDIO_BASE_URL: "http://h:2" }).baseUrl], ["", "http://h:2"]);
    assert.throws(() => serverConfigOf("nowhere", none), /no alias nowhere/);
  });
});

describe("a call's cost", () => {
  it("prices tokens: uncached input, cache reads and writes, and output, each at its rate", () => {
    const price = { input: 4, cacheRead: 0.4, cacheWrite: 8, output: 20 };
    assert.equal(costFrom(price, { input: 1_000_000, cacheRead: 250_000, cacheWrite: 250_000, output: 100_000 }), 2 + 0.1 + 2 + 2);
  });

  it("keeps the provider's reported cost, else prices the tokens, else is null", async () => {
    const asked: string[] = [];
    const reported = await modelCaller("deep", { ...none, provider: fakeProvider(0.5, asked) }).complete({ system: "s", prompt: "p" });
    assert.equal(reported.cost, 0.5);
    const priced = await modelCaller("fast", { ...none, provider: fakeProvider(null, asked) }).complete({ system: "s", prompt: "p" });
    assert.equal(priced.cost, costFrom({ input: 1, cacheRead: 0.1, cacheWrite: 2, output: 5 }, priced.tokens));
    const unknown = await modelCaller("free", { ...none, provider: fakeProvider(null, asked) }).complete({ system: "s", prompt: "p" });
    assert.equal(unknown.cost, null);
    assert.deepEqual(asked, ["big-1", "small-1", "free-1"]);
  });

  it("is known before a call when the provider reports it or the alias has a price", () => {
    assert.equal(costKnown(resolveModelName("big", none)), true);
    assert.equal(costKnown(resolveModelName("small", none)), true);
    assert.equal(costKnown(resolveModelName("free", none)), false);
  });
});

describe("npm run models", () => {
  it("prints each tier and alias with what it resolves to, its price and its env keys", () => {
    const lines = modelLines(file, { MODEL_TIER_STANDARD: "big" });
    assert.equal(lines[0], "Tiers:");
    assert.equal(lines[3], "  standard → big (MODEL_TIER_STANDARD): cli big-1; $4 / $0.4 / $8 / $20; env: none needed");
    assert.ok(lines.includes("  free: http free-1; no price (cost unknown unless the provider reports it); env: EXAMPLE_KEY unset"));
    assert.ok(lines.some((l) => l.startsWith("  envy: http, no id (alias envy takes its id from ENVY_MODEL")));
  });

  it("reads the repo's models.json", () => {
    const real = loadModels();
    for (const tier of TIERS) assert.ok(real.tiers[tier] in real.aliases);
  });
});
