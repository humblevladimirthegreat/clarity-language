/**
 * The MCP adapter (docs/meta/generic-ui-adapters.md#mcp): the way to an application behind a Model Context Protocol server. The
 * only code that imports the MCP SDK, and Node only: no browser entry and not the agent bundle reaches it
 * (`src/browser-entries.test.ts`).
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
import { CallToolResultSchema, ErrorCode, McpError, ResourceListChangedNotificationSchema, type CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import type { About, Adapter, CallResult, Found, Look, RawValue, WrittenAs } from "./adapter.js";

/** The protocol's name in a binding file. */
export const MCP = "mcp";

/** How long a server has to answer one request, unless the caller says otherwise. */
export const MCP_TIMEOUT_MS = 30_000;

/**
 * A server: a program to start, spoken to over its standard input and output, or a transport already made. What a program
 * writes to its standard error goes to this process's, unless it is ignored.
 */
export type McpServer = { command: string; args?: string[]; cwd?: string; stderr?: "ignore" } | Transport;
export type McpTransport = Transport;

export type McpAdapter = {
  call: (...args: Parameters<Adapter["call"]>) => Promise<CallResult>;
  find: (look: Look) => Promise<readonly Found[]>;
  close: () => Promise<void>;
};

/**
 * What a resource (or a link to one) says of itself for a lookup, under `ageben` in its `_meta`: the root of its noun,
 * the roots of adjectives that hold of it, its name word, and with `text` the string any application may be given for
 * it. Without `text` its URI is a handle, which only this server takes.
 */
const Known = z.strictObject({ noun: z.string().optional(), traits: z.array(z.string()).default([]), name: z.string().optional(), text: z.string().optional() });
export type KnownMeta = z.input<typeof Known>;
type Resource = { uri: string; name: string; title?: string | undefined; _meta?: Record<string, unknown> | undefined };

function knownOf(resource: Resource): z.output<typeof Known> {
  const known = Known.safeParse(resource._meta?.["ageben"] ?? {});
  if (!known.success) throw new Error(`the resource ${resource.uri} describes itself wrongly: ${z.prettifyError(known.error)}`);
  return known.data;
}

const aboutOf = (resource: Resource, name: string | undefined): About => ({ label: resource.title ?? resource.name, ...(name === undefined ? {} : { name }) });

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));
const textOf = (result: CallToolResult): string => result.content.flatMap((c) => (c.type === "text" ? [c.text] : [])).join("\n");

/** The schema of a call's result, which says so when a result comes, before the SDK holds it to anything. */
const noting = (came: () => void): typeof CallToolResultSchema =>
  z.preprocess((result) => {
    came();
    return result;
  }, CallToolResultSchema) as unknown as typeof CallToolResultSchema;

/** A query's values: each text, and each link to a resource, whose URI is the value. */
function valuesOf(result: CallToolResult, returns: WrittenAs): CallResult {
  const values: RawValue[] = [];
  for (const block of result.content) {
    if (block.type === "resource_link") values.push({ value: block.uri, ...aboutOf(block, knownOf(block).name) });
    else if (block.type !== "text") return { ok: false, reason: `it gave a value of type ${block.type}, which nothing here reads` };
    else if (returns !== "number") values.push({ value: block.text });
    else if (block.text.trim() === "" || !Number.isFinite(Number(block.text))) return { ok: false, reason: `it gave ${JSON.stringify(block.text)} where the binding says a number` };
    else values.push({ value: Number(block.text) });
  }
  return { ok: true, values };
}

/** Connect to a server and list its tools; throws when it does not answer. Close the adapter to end the server. */
export async function connectMcp(server: McpServer, { timeout = MCP_TIMEOUT_MS }: { timeout?: number } = {}): Promise<McpAdapter> {
  const client = new Client({ name: "ageben-generic-ui", version: "1.0.0" });
  const options = { timeout };
  // The resources as last listed; unset once the server says that they changed.
  let resources: Promise<Resource[]> | undefined;
  client.setNotificationHandler(ResourceListChangedNotificationSchema, () => {
    resources = undefined;
  });

  /** Every page of a list. */
  async function pages<R extends { nextCursor?: string | undefined }, T>(list: (params: { cursor?: string }) => Promise<R>, items: (page: R) => T[]): Promise<T[]> {
    const out: T[] = [];
    for (let cursor: string | undefined, more = true; more; more = cursor !== undefined) {
      const page = await list(cursor === undefined ? {} : { cursor });
      out.push(...items(page));
      cursor = page.nextCursor;
    }
    return out;
  }

  const listed = (): Promise<Resource[]> => {
    if (!client.getServerCapabilities()?.resources) return Promise.resolve([]);
    if (resources) return resources;
    const asked = pages((params) => client.listResources(params, options), (page) => page.resources);
    resources = asked;
    asked.catch(() => {
      if (resources === asked) resources = undefined;
    });
    return asked;
  };

  await client.connect("command" in server ? new StdioClientTransport(server) : server, options);
  let tools: Set<string>;
  try {
    tools = new Set(await pages((params) => client.listTools(params, options), (page) => page.tools.map((t) => t.name)));
  } catch (error) {
    await client.close();
    throw error;
  }

  return {
    async call(tool, args, returns) {
      if (!tools.has(tool)) throw new Error(`the MCP server has no tool ${tool}`);
      const open = client.transport !== undefined;
      let answered = false;
      const schema = noting(() => (answered = true));
      let result: CallToolResult;
      try {
        result = (await client.callTool({ name: tool, arguments: { ...args } }, schema, options)) as CallToolResult;
        // fallback: whatever ended the call (a protocol error, a bad answer, a server that has stopped) is told to the person
      } catch (error) {
        const late = error instanceof McpError && error.code === (ErrorCode.RequestTimeout as number);
        // The SDK's own errors share their codes with a server's. An error is the server's when no result came and the connection still stands.
        const refused = !open || (error instanceof McpError && !late && !answered && client.transport !== undefined);
        return { ok: false, reason: late ? `no answer in ${timeout / 1000} seconds; it may still have happened` : messageOf(error), ...(refused ? {} : { lost: true }) };
      }
      const text = textOf(result);
      if (result.isError) return { ok: false, reason: text || "it failed and gave no reason" };
      if (returns) return valuesOf(result, returns);
      return { ok: true, ...(text ? { text } : {}) };
    },
    async find(look) {
      return (await listed()).flatMap((resource): Found[] => {
        const { noun, traits, name, text } = knownOf(resource);
        const fits = "name" in look ? look.name === name : look.noun === noun && look.traits.every((t) => traits.includes(t));
        return fits ? [{ ...(text === undefined ? { value: resource.uri, own: true } : { value: text }), ...aboutOf(resource, name) }] : [];
      });
    },
    close: () => client.close(),
  };
}
