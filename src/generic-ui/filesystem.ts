/**
 * The first real application (docs/meta/generic-ui.md#filesystem): the MCP project's reference filesystem server, held
 * to reads three ways. Its manifest describes only reading functions, the server is started with only its reading tools,
 * and a policy bans the host from writing, sending and running. The server is a development dependency, so only tests
 * and tools import this.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ACTION_SENSES, senseLeaf, type ActionClass } from "../agent/permissions/act.js";
import { invariant } from "../assert.js";
import type { Turn } from "../interpret/log.js";
import { spell } from "../interpret/reply.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { nameLeaf } from "../realize/words.js";
import { loadManifest, type BindingFile, type Manifest } from "./manifest.js";
import { connectMcp, type McpAdapter } from "./mcp.js";

const fixture = (file: string): string => readFileSync(new URL(`./fixtures/${file}`, import.meta.url), "utf8");

export const filesystemManifest = (tables: ClassifyTables): Manifest => loadManifest(fixture("filesystem.txt"), JSON.parse(fixture("filesystem.json")) as BindingFile, tables);

const BANNED: readonly ActionClass[] = ["write", "send", "run"];

/** The policy: the host named `host` (a name word) may not write, send or run anything. */
export function filesystemPolicy(host: string, tables: ClassifyTables): Turn[] {
  const doer = nameLeaf(ROLE.subject, host, tables);
  return BANNED.map((action, at) => {
    const verb = senseLeaf(ROLE.verb, ACTION_SENSES[action], `the action class ${action}`, tables);
    const text = spell({ gloss: `${doer} | ${verb} | h-episode-event-FORBID-rule`, english: "" }, tables);
    invariant(doer !== undefined && text !== undefined, () => `no ban on ${action} can be written for ${host}`);
    return { speaker: "policy", at, text };
  });
}

/** Start the server over some folders. With `writes` it serves its writing tools too, which only a test of the ban wants. */
export function connectFilesystem(folders: readonly string[], { writes = false }: { writes?: boolean } = {}): Promise<McpAdapter> {
  const program = fileURLToPath(import.meta.resolve("@modelcontextprotocol/server-filesystem/dist/index.js"));
  return connectMcp({ command: process.execPath, args: [program, ...(writes ? [] : ["--read-only"]), "--", ...folders], stderr: "ignore" });
}
