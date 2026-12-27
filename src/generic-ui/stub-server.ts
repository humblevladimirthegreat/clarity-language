/**
 * A stub MCP server for the tests (docs/meta/generic-ui-adapters.md#mcp): it answers the protocol's messages in this process,
 * and tells the adapter that its resources changed after each call. It writes the protocol by hand, since only the
 * adapter imports the MCP SDK; the SDK's client checks each answer against its schemas.
 */
import type { Args } from "./adapter.js";
import type { KnownMeta, McpTransport } from "./mcp.js";

/** What a tool answers: content blocks as the protocol writes them, or with `isError` a refusal. */
export type StubResult = { content: readonly Record<string, unknown>[]; isError?: true };
export type StubTool = (args: Args) => StubResult | Promise<StubResult>;
export type StubResource = { uri: string; name: string; title?: string; ageben?: KnownMeta };

export type StubSpec = {
  /** What a tool throws is the server's own error, with its `code` when it has one. */
  tools: Readonly<Record<string, StubTool>>;
  /** What the list of tools says of a tool beside its name: an output schema, or hints. */
  listed?: Readonly<Record<string, object>>;
  /** The resources as they stand now; unset, the server offers none. */
  resources?: () => readonly StubResource[];
  /** How many items a page of a list holds; unset, all of them. */
  page?: number;
};

/** Every request the server got, by method, and for a tool call the tool and its arguments. */
export type StubServer = { transport: McpTransport; asked: string[]; calls: [tool: string, args: Args][] };

export const text = (...texts: string[]): StubResult => ({ content: texts.map((t) => ({ type: "text", text: t })) });
export const refusal = (why: string): StubResult => ({ ...text(why), isError: true });

/** A resource as a list or a link writes it. */
export const written = ({ ageben, ...resource }: StubResource): Record<string, unknown> => ({ ...resource, ...(ageben ? { _meta: { ageben } } : {}) });

type Message = { id?: string | number; method?: string; params?: Record<string, unknown> };

export function stubServer({ tools, listed = {}, resources, page = Number.POSITIVE_INFINITY }: StubSpec): StubServer {
  const asked: string[] = [];
  const calls: StubServer["calls"] = [];
  const paged = (key: string, items: readonly unknown[], cursor: unknown): Record<string, unknown> => {
    const from = Number(cursor ?? 0);
    return { [key]: items.slice(from, from + page), ...(from + page < items.length ? { nextCursor: String(from + page) } : {}) };
  };
  const post = (message: object): void => transport.onmessage?.(JSON.parse(JSON.stringify({ jsonrpc: "2.0", ...message })) as never);

  async function answer(method: string, params: Record<string, unknown>): Promise<object> {
    switch (method) {
      case "initialize":
        return { protocolVersion: params["protocolVersion"], capabilities: { tools: {}, ...(resources ? { resources: { listChanged: true } } : {}) }, serverInfo: { name: "stub", version: "1" } };
      case "tools/list":
        return paged("tools", Object.keys(tools).map((name) => ({ name, inputSchema: { type: "object" }, ...listed[name] })), params["cursor"]);
      case "resources/list":
        return paged("resources", resources!().map(written), params["cursor"]);
      case "tools/call": {
        const tool = params["name"] as string;
        const args = params["arguments"] as Args;
        calls.push([tool, args]);
        const result = await tools[tool]!(args);
        if (resources) post({ method: "notifications/resources/list_changed" });
        return result;
      }
      default:
        throw new Error(`the stub server does not answer ${method}`);
    }
  }

  const transport: McpTransport = {
    start: async () => {},
    close: async () => transport.onclose?.(),
    send: async (message) => {
      const { id, method, params = {} } = message as Message;
      // A notification (the client is ready, a request is given up) takes no answer.
      if (method === undefined || id === undefined) return;
      asked.push(method);
      void answer(method, params).then(
        (result) => post({ id, result }),
        (error: Error & { code?: number }) => post({ id, error: { code: error.code ?? -32603, message: String(error) } }),
      );
    },
  };
  return { transport, asked, calls };
}
