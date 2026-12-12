import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";

import { PAYLOAD_PATTERN, fireRoutine, routineEnv } from "./run-story-fire.ts";

describe("run-story fire", () => {
  const routine = { id: "trig_01abc", token: "sk-ant-oat01-secret-token" };
  const dir = mkdtempSync(join(tmpdir(), "ageben-fire-"));
  after(() => rmSync(dir, { recursive: true, force: true }));

  type Call = { url: string; init: RequestInit };
  function fakeFetch(reply: () => Response | Promise<Response>): { fetchFn: typeof fetch; calls: Call[] } {
    const calls: Call[] = [];
    const fetchFn = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init: init ?? {} });
      return reply();
    }) as typeof fetch;
    return { fetchFn, calls };
  }
  const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

  it("posts the payload to the routine's fire URL with its headers", async () => {
    const { fetchFn, calls } = fakeFetch(() => json(200, { type: "routine_fire", claude_code_session_id: "s1", claude_code_session_url: "https://claude.ai/code/s1" }));
    await fireRoutine("foo-bar --ceiling 12", routine, fetchFn);
    assert.equal(calls.length, 1);
    const [call] = calls as [Call];
    assert.equal(call.url, "https://api.anthropic.com/v1/claude_code/routines/trig_01abc/fire");
    assert.equal(call.init.method, "POST");
    assert.deepEqual(call.init.headers, {
      Authorization: "Bearer sk-ant-oat01-secret-token",
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    });
    assert.deepEqual(JSON.parse(String(call.init.body)), { text: "foo-bar --ceiling 12" });
  });

  it("returns the session id and url on success", async () => {
    const { fetchFn } = fakeFetch(() => json(200, { type: "routine_fire", claude_code_session_id: "s1", claude_code_session_url: "https://claude.ai/code/s1" }));
    assert.deepEqual(await fireRoutine("foo", routine, fetchFn), { ok: true, session: "s1", url: "https://claude.ai/code/s1" });
  });

  const refusals: [string, () => Response, RegExp[]][] = [
    ["routine_paused", () => json(400, { type: "error", error: { type: "invalid_request_error", reason: "routine_paused", message: "paused" } }), [/HTTP 400/, /routine_paused/, /resume it on claude\.ai/]],
    ["401", () => json(401, { type: "error", error: { type: "authentication_error", message: "bad token sk-ant-oat01-secret-token" } }), [/HTTP 401/, /generate a new token/, /\.env/]],
    ["429", () => json(429, { type: "error", error: { type: "rate_limit_error" } }, { "retry-after": "120" }), [/HTTP 429/, /120/, /30 fires an hour per routine/, /100 an hour per account/]],
  ];
  for (const [name, reply, patterns] of refusals) {
    it(`gives the hint for ${name}, fires once, and never shows the token`, async () => {
      const { fetchFn, calls } = fakeFetch(reply);
      const result = await fireRoutine("foo", routine, fetchFn);
      assert.equal(calls.length, 1);
      assert.equal(result.ok, false);
      if (result.ok) return;
      for (const pattern of patterns) assert.match(result.message, pattern);
      assert.ok(!result.message.includes(routine.token));
    });
  }

  it("refuses a success body with no usable session id and url, quoting it", async () => {
    const bodies: [string, () => Response][] = [
      ["an empty id", () => json(200, { claude_code_session_id: "", claude_code_session_url: "https://claude.ai/code/s1" })],
      ["a number id", () => json(200, { claude_code_session_id: 1, claude_code_session_url: "https://claude.ai/code/s1" })],
      ["no url", () => json(200, { claude_code_session_id: "s1" })],
      ["not JSON", () => new Response("<html>ok</html>", { status: 200 })],
      ["null", () => json(200, null)],
    ];
    for (const [name, reply] of bodies) {
      const result = await fireRoutine("foo", routine, fakeFetch(reply).fetchFn);
      assert.equal(result.ok, false, name);
      if (result.ok) return;
      assert.match(result.message, /^routine fire returned HTTP 200 without a session id and url: /, name);
    }
  });

  it("reads what an error body has of its reason and message, passing over fields of the wrong kind", async () => {
    const bodies: [string, unknown, string][] = [
      ["a top-level reason when the error's is no string", { error: { reason: 5, type: "api_error", message: "down" }, reason: "overloaded" }, "routine fire refused: HTTP 503; reason overloaded; down"],
      ["the error's type when no reason is a string", { error: { type: "api_error", message: 7 } }, "routine fire refused: HTTP 503; reason api_error"],
      ["nothing from an error that is no object", { error: "boom", reason: "overloaded" }, "routine fire refused: HTTP 503; reason overloaded"],
      ["nothing from a body that is no object", ["error"], "routine fire refused: HTTP 503"],
    ];
    for (const [name, body, message] of bodies) {
      assert.deepEqual(await fireRoutine("foo", routine, fakeFetch(() => json(503, body)).fetchFn), { ok: false, message }, name);
    }
    const notJson = await fireRoutine("foo", routine, fakeFetch(() => new Response("bad gateway", { status: 502 })).fetchFn);
    assert.deepEqual(notJson, { ok: false, message: "routine fire refused: HTTP 502" });
  });

  it("reports a network error once, without the token", async () => {
    let n = 0;
    const fetchFn = (async () => {
      n++;
      throw new Error(`connect failed for ${routine.token}`);
    }) as typeof fetch;
    const result = await fireRoutine("foo", routine, fetchFn);
    assert.equal(n, 1);
    assert.equal(result.ok, false);
    if (result.ok) return;
    assert.match(result.message, /network error/);
    assert.ok(!result.message.includes(routine.token));
  });

  it("reads the id and token from the environment, else the .env, naming a missing key", () => {
    const ownEnv = (cwd: string) => join(cwd, ".env");
    assert.deepEqual(routineEnv(dir, { AGEBEN_ROUTINE_ID: "a", AGEBEN_ROUTINE_TOKEN: "b" }, ownEnv), { id: "a", token: "b" });
    assert.match(String(routineEnv(dir, { AGEBEN_ROUTINE_ID: "a" }, ownEnv)), /AGEBEN_ROUTINE_TOKEN/);
    assert.match(String(routineEnv(dir, {}, ownEnv)), /AGEBEN_ROUTINE_ID/);
    writeFileSync(join(dir, ".env"), "AGEBEN_ROUTINE_ID=from-file\nAGEBEN_ROUTINE_TOKEN=\"tok\"\n");
    // The real lookup once: git names no main checkout for a folder outside a repo, so the folder's own .env is read.
    assert.deepEqual(routineEnv(dir, {}), { id: "from-file", token: "tok" });
  });

  it("accepts only a story id with an optional ceiling under 100", () => {
    for (const ok of ["foo-bar", "foo --ceiling 90"]) assert.ok(PAYLOAD_PATTERN.test(ok), ok);
    for (const bad of ["Foo", "foo --ceiling 100", "foo; rm -rf /", "foo --ceiling 9 x", "", "foo\nbar"]) {
      assert.ok(!PAYLOAD_PATTERN.test(bad), JSON.stringify(bad));
    }
  });

  it("quotes the pattern verbatim in the routine's prompt", () => {
    const prompt = readFileSync(new URL("./run-story-routine.md", import.meta.url), "utf8");
    assert.ok(prompt.includes("`" + PAYLOAD_PATTERN.source + "`"));
  });
});
