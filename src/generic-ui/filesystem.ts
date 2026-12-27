/**
 * The first real application (docs/meta/generic-ui-adapters.md#filesystem): the MCP project's reference filesystem server, held
 * to reads three ways. Its manifest describes only reading functions, the server is started with only its reading tools,
 * and a policy bans the host from writing, sending and running. The server is a development dependency, so only tests
 * and tools, such as the `plan` command, import this.
 */
import { readFileSync } from "node:fs";
import { realpath } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ACTION_SENSES, senseLeaf, type ActionClass } from "../agent/permissions/act.js";
import { invariant } from "../assert.js";
import type { Turn } from "../interpret/log.js";
import { spell } from "../interpret/reply.js";
import type { ClassifyTables } from "../parse/classify.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { nameLeaf } from "../realize/words.js";
import type { Adapter, PathSpellings } from "./adapter.js";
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

const expandHome = (path: string): string => (path === "~" || path.startsWith("~/") ? join(homedir(), path.slice(1)) : path);

/** Whether `path` is `folder` or sits in it, both absolute. */
function isWithin(folder: string, path: string): boolean {
  const way = relative(folder, path);
  return way !== ".." && !way.startsWith(`..${sep}`) && !isAbsolute(way);
}

/** Every folder an absolute path sits in. */
function foldersOver(path: string): string[] {
  const over = dirname(path);
  return over === path ? [] : [over, ...foldersOver(over)];
}

/** The absolute path the server takes `path` for: a relative one is under the first of its folders that it stays inside. */
function absoluteOf(path: string, served: readonly string[]): string {
  const said = expandHome(path);
  const under = served.map((folder) => resolve(folder, said));
  return under.find((p) => served.some((folder) => isWithin(folder, p))) ?? under[0] ?? resolve(said);
}

/** Where a path leads once every link in it is followed; undefined for one that leads nowhere the host can see, which has no other name to give. */
async function realOf(path: string): Promise<string | undefined> {
  try {
    return await realpath(path);
  } catch (error) {
    // fallback: the person may name a file that is not there, and the server's own refusal tells them
    if (UNRESOLVED.has((error as NodeJS.ErrnoException).code)) return undefined;
    throw error;
  }
}
const UNRESOLVED: ReadonlySet<string | undefined> = new Set(["ENOENT", "ENOTDIR", "ELOOP", "EACCES", "ENAMETOOLONG", "ERR_INVALID_ARG_VALUE"]);

/**
 * A path and the folders it sits in, both as written and with its links followed: each absolute, and relative to each
 * folder of `served` that it is in; a folder with a slash at its end too.
 */
async function spellingsOf(path: string, served: readonly string[]): Promise<PathSpellings> {
  const spelled = (p: string): string[] => [p, ...served.filter((folder) => isWithin(folder, p)).map((folder) => relative(folder, p) || ".")];
  const written = absoluteOf(path, served);
  const real = await realOf(written);
  const both = real === undefined ? [written] : [written, real];
  return { paths: [...new Set(both.flatMap(spelled))], folders: [...new Set(both.flatMap(foldersOver).flatMap(spelled).flatMap((f) => (f.endsWith("/") ? [f] : [f, `${f}/`])))] };
}

export type FilesystemAdapter = McpAdapter & Required<Pick<Adapter, "spellings">>;

/** Start the server over some folders. With `writes` it serves its writing tools too, which only a test of the ban wants. */
export async function connectFilesystem(folders: readonly string[], { writes = false }: { writes?: boolean } = {}): Promise<FilesystemAdapter> {
  const program = fileURLToPath(import.meta.resolve("@modelcontextprotocol/server-filesystem/dist/index.js"));
  const server = await connectMcp({ command: process.execPath, args: [program, ...(writes ? [] : ["--read-only"]), "--", ...folders], stderr: "ignore" });
  // As the server keeps them: each folder as given, and where it leads.
  const served = (await Promise.all(folders.map(async (folder) => [resolve(expandHome(folder)), await realOf(resolve(expandHome(folder)))]))).flat().filter((f) => f !== undefined);
  return { ...server, spellings: (path) => spellingsOf(path, served) };
}
