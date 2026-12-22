import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { normalizeModelId, openAiCompatibleProvider, resolveLlmConfig } from "./openai-compatible.js";

describe("the OpenAI-compatible config", () => {
  it("strips the LangChain prefix from a model id", () => {
    assert.equal(normalizeModelId("openai:qwen/qwen3.6-27b"), "qwen/qwen3.6-27b");
    assert.equal(normalizeModelId("qwen/qwen3.6-27b"), "qwen/qwen3.6-27b");
  });

  it("reads LM Studio's keys, the legacy ones, and lets LM Studio's base URL win", () => {
    const withLmStudio = resolveLlmConfig({
      LM_STUDIO_BASE_URL: "http://host.docker.internal:1234/v1/",
      LM_STUDIO_MODEL: "openai:qwen/qwen3.6-27b",
      OPENAI_API_KEY: "test-key",
      LLM_REQUEST_TIMEOUT_MS: "120000",
    });
    assert.deepEqual(withLmStudio, { baseUrl: "http://host.docker.internal:1234/v1", apiKey: "test-key", model: "qwen/qwen3.6-27b", requestTimeoutMs: 120000 });
    const legacy = resolveLlmConfig({ OPENAI_BASE_URL: "http://127.0.0.1:1234/v1", METAPHOR_ASSIGN_MODEL: "my-model" });
    assert.equal(legacy.baseUrl, "http://127.0.0.1:1234/v1");
    assert.equal(legacy.model, "my-model");
    const lmStudioWins = resolveLlmConfig({ LM_STUDIO_BASE_URL: "http://host.docker.internal:1234/v1", OPENAI_BASE_URL: "http://127.0.0.1:9999/v1" });
    assert.equal(lmStudioWins.baseUrl, "http://host.docker.internal:1234/v1");
  });
});

describe("the OpenAI-compatible provider", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  /** A fake server answering each request with the next reply, recording each request's body. */
  function fakeServer(replies: Array<{ content: string; usage?: object }>): Array<Record<string, unknown>> {
    const bodies: Array<Record<string, unknown>> = [];
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, unknown>);
      const reply = replies[bodies.length - 1];
      if (!reply) throw new Error("the fake server has no reply left");
      return new Response(JSON.stringify({ model: "answered-id", usage: reply.usage, choices: [{ message: { content: reply.content } }] }), { status: 200 });
    }) as typeof fetch;
    return bodies;
  }
  const config = { baseUrl: "http://fake/v1", apiKey: "k", requestTimeoutMs: 1000 };
  const schema = { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"] };

  it("sends a schema as a json_schema response_format where the server enforces one", async () => {
    const bodies = fakeServer([{ content: '{"ok":true}', usage: { prompt_tokens: 10, completion_tokens: 2, prompt_tokens_details: { cached_tokens: 4 }, cost: 0.001 } }]);
    const reply = await openAiCompatibleProvider(config, { schema: true }).complete({ model: "m", system: "s", prompt: "p", schema });
    assert.deepEqual(bodies[0]!["response_format"], { type: "json_schema", json_schema: { name: "reply", strict: true, schema } });
    assert.deepEqual(reply.structured, { ok: true });
    assert.equal(reply.model, "answered-id");
    assert.deepEqual(reply.tokens, { input: 10, cacheRead: 4, cacheWrite: 0, output: 2 });
    assert.equal(reply.cost, 0.001);
  });

  it("asks for JSON in the prompt elsewhere, and asks again once when the reply does not parse", async () => {
    const bodies = fakeServer([
      { content: "not json", usage: { prompt_tokens: 10, completion_tokens: 2 } },
      { content: '```json\n{"ok":false}\n```', usage: { prompt_tokens: 20, completion_tokens: 3 } },
    ]);
    const reply = await openAiCompatibleProvider(config, { schema: false }).complete({ model: "m", system: "s", prompt: "p", schema });
    assert.equal(bodies.length, 2);
    assert.equal(bodies[0]!["response_format"], undefined);
    const firstMessages = bodies[0]!["messages"] as Array<{ content: string }>;
    assert.match(firstMessages[1]!.content, /matching this JSON schema/);
    assert.equal((bodies[1]!["messages"] as unknown[]).length, 4);
    assert.deepEqual(reply.structured, { ok: false });
    assert.deepEqual(reply.tokens, { input: 30, cacheRead: 0, cacheWrite: 0, output: 5 });
    assert.equal(reply.cost, null);
  });

  it("fails after the one re-ask", async () => {
    fakeServer([{ content: "no" }, { content: "still no" }]);
    await assert.rejects(openAiCompatibleProvider(config, { schema: false }).complete({ model: "m", system: "s", prompt: "p", schema }), /after retry/);
  });
});
