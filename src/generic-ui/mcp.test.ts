import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { connectMcp } from "./mcp.js";
import { refusal, stubServer, text, written, type StubResource, type StubSpec } from "./stub-server.js";
import { ab } from "../ageben-marks.js";

const BOOK: StubResource = { uri: "stub:book", name: "book", title: "The red book", ageben: { noun: "ana", traits: ["erulo"] } };
const LION: StubResource = { uri: "stub:lion", name: ab("Alazun", "Alazun"), ageben: { noun: "agayu", name: ab("alazun"), text: ab("alazun") } };

const connected = async (spec: Partial<StubSpec>, timeout?: number) => {
  const server = stubServer({ tools: {}, ...spec });
  return { ...server, adapter: await connectMcp(server.transport, timeout === undefined ? {} : { timeout }) };
};

describe("the MCP adapter: calls", () => {
  it("an action gives the tool's text, or its refusal", async () => {
    const { adapter, calls } = await connected({
      tools: { open: () => text("You open the box.", "It is empty."), shut: () => text(), burn: () => refusal("It will not burn."), eat: () => ({ content: [], isError: true }) },
    });
    assert.deepEqual(await adapter.call("open", { what: "stub:box", times: 2 }), { ok: true, text: "You open the box.\nIt is empty." });
    assert.deepEqual(calls, [["open", { what: "stub:box", times: 2 }]]);
    assert.deepEqual(await adapter.call("shut", {}), { ok: true });
    assert.deepEqual(await adapter.call("burn", {}), { ok: false, reason: "It will not burn." });
    assert.deepEqual(await adapter.call("eat", {}), { ok: false, reason: "it failed and gave no reason" });
  });

  it("a query gives each text and each linked resource as a value, as its binding says", async () => {
    const { adapter } = await connected({
      tools: {
        texts: () => text("one", "2"),
        links: () => ({ content: [BOOK, LION].map((r) => ({ type: "resource_link", ...written(r) })) }),
        picture: () => ({ content: [{ type: "image", data: "", mimeType: "image/png" }] }),
      },
    });
    assert.deepEqual(await adapter.call("texts", {}, "string"), { ok: true, values: [{ value: "one" }, { value: "2" }] });
    assert.deepEqual(await adapter.call("links", {}, "handle"), { ok: true, values: [{ value: "stub:book", label: "The red book" }, { value: "stub:lion", label: ab("Alazun", "Alazun"), name: ab("alazun") }] });
    assert.deepEqual(await adapter.call("texts", {}, "number"), { ok: false, reason: 'it gave "one" where the binding says a number' });
    assert.deepEqual(await adapter.call("picture", {}, "string"), { ok: false, reason: "it gave a value of type image, which nothing here reads" });
  });

  it("a call with no answer in time is lost; one after the connection closed is refused, and a tool the server lacks throws", async () => {
    const { adapter, transport, calls } = await connected({ tools: { wait: () => new Promise(() => {}) } }, 20);
    assert.deepEqual(await adapter.call("wait", {}), { ok: false, reason: "no answer in 0.02 seconds; it may still have happened", lost: true });
    await assert.rejects(adapter.call("sing", {}), /the MCP server has no tool sing/);
    await transport.close();
    assert.deepEqual(await adapter.call("wait", {}), { ok: false, reason: "Not connected" });
    assert.equal(calls.length, 1);
  });

  it("a server's own error is a refusal, whatever its code, but for the code of a timeout", async () => {
    const failing = (code: number) => () => Promise.reject(Object.assign(new Error("out of order"), { code }));
    const codes = { internal: -32603, params: -32602, request: -32600, closed: -32000, timeout: -32001 };
    const { adapter } = await connected({ tools: Object.fromEntries(Object.entries(codes).map(([name, code]) => [name, failing(code)])) });
    for (const name of ["internal", "params", "request", "closed"] as const) assert.deepEqual(await adapter.call(name, {}), { ok: false, reason: `MCP error ${codes[name]}: Error: out of order` });
    assert.deepEqual(await adapter.call("timeout", {}), { ok: false, reason: "no answer in 30 seconds; it may still have happened", lost: true });
  });

  it("a call is lost when the connection closes during it, or the request can't be written", async () => {
    const closing = await connected({ tools: { stop: () => (void closing.transport.close(), new Promise(() => {})) } });
    assert.deepEqual(await closing.adapter.call("stop", {}), { ok: false, reason: "MCP error -32000: Connection closed", lost: true });
    const broken = await connected({ tools: { open: () => text() } });
    broken.transport.send = () => Promise.reject(new Error("write EPIPE"));
    assert.deepEqual(await broken.adapter.call("open", {}), { ok: false, reason: "write EPIPE", lost: true });
  });

  it("a call whose answer the SDK can't read is lost, though the SDK gives it a server's code", async () => {
    const outputSchema = { type: "object", properties: { size: { type: "number" } }, required: ["size"] };
    const { adapter } = await connected({
      tools: { garbled: () => ({ content: "done" }) as never, bare: () => text("done"), wrong: () => ({ ...text("done"), structuredContent: { size: "big" } }) },
      listed: { bare: { outputSchema }, wrong: { outputSchema } },
    });
    const answers = [];
    for (const tool of ["garbled", "bare", "wrong"]) answers.push(await adapter.call(tool, {}));
    assert.deepEqual(answers.map((a) => !a.ok && a.lost), [true, true, true]);
    const [garbled, bare, wrong] = answers.map((a) => (a.ok ? "" : a.reason));
    assert.deepEqual(JSON.parse(garbled!), [{ expected: "array", code: "invalid_type", path: ["content"], message: "Invalid input: expected array, received string" }]);
    assert.equal(bare, "MCP error -32600: Tool bare has an output schema but did not return structured content");
    assert.match(wrong!, /^MCP error -32602: Structured content does not match the tool's output schema: /);
  });
});

describe("the MCP adapter: lookups", () => {
  it("finds by noun, adjective and name in the resources, over every page, with no tool call", async () => {
    const { adapter, calls } = await connected({ resources: () => [BOOK, { uri: "stub:toy", name: "toy" }, LION], page: 1 });
    const book = { value: "stub:book", own: true, label: "The red book" };
    assert.deepEqual(await adapter.find({ noun: "ana", traits: [] }), [book]);
    assert.deepEqual(await adapter.find({ noun: "ana", traits: ["erulo"] }), [book]);
    assert.deepEqual(await adapter.find({ noun: "ana", traits: ["odoze"] }), []);
    assert.deepEqual(await adapter.find({ name: ab("alazun") }), [{ value: ab("alazun"), label: ab("Alazun", "Alazun"), name: ab("alazun") }]);
    assert.deepEqual(calls, []);
  });

  it("lists once, and again only after the server says that they changed", async () => {
    const now = [BOOK];
    const { adapter, asked } = await connected({ tools: { add: () => (now.push({ ...BOOK, uri: "stub:book2" }), text()) }, resources: () => now });
    const found = async () => (await adapter.find({ noun: "ana", traits: [] })).length;
    assert.deepEqual([await found(), await found()], [1, 1]);
    await adapter.call("add", {});
    assert.equal(await found(), 2);
    assert.deepEqual(asked.filter((m) => m === "resources/list").length, 2);
  });

  it("a server with no resources knows nothing by name, and one that describes a resource wrongly throws", async () => {
    assert.deepEqual(await (await connected({})).adapter.find({ name: ab("alazun") }), []);
    const { adapter } = await connected({ resources: () => [{ uri: "stub:x", name: "x", ageben: { nuon: "ana" } as object }] });
    await assert.rejects(adapter.find({ name: ab("alazun") }), /the resource stub:x describes itself wrongly/);
  });
});

describe("the MCP adapter: a program", () => {
  it("starts the server and speaks to it over its standard input and output", async () => {
    const server = `require("node:readline").createInterface({ input: process.stdin }).on("line", (line) => {
      const { id, method, params } = JSON.parse(line);
      const result = {
        "initialize": () => ({ protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "echo", version: "1" } }),
        "tools/list": () => ({ tools: [{ name: "echo", inputSchema: { type: "object" } }] }),
        "tools/call": () => ({ content: [{ type: "text", text: params.arguments.say }] }),
      }[method];
      if (result) console.log(JSON.stringify({ jsonrpc: "2.0", id, result: result() }));
    })`;
    const adapter = await connectMcp({ command: process.execPath, args: ["-e", server] });
    try {
      assert.deepEqual(await adapter.call("echo", { say: "hello" }), { ok: true, text: "hello" });
    } finally {
      await adapter.close();
    }
  });
});
