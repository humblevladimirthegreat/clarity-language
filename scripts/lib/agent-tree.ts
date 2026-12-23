// Where a driver session's subagent transcripts are (docs/meta/procedures/queues.md#sessions-and-costs):
// `<project>/<driver session>/subagents/agent-<id>.jsonl`, each beside a `.meta.json` whose `parentAgentId` names
// the agent that started it, and the tree of an agent's transcripts and those of every agent under it.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

// @ts-expect-error: a plain .mjs hook with no type declarations
import { readHead, REQUEST_SENTENCE } from "../hooks/launch-of.mjs";
import { firstOwnTimestamp, readTranscriptLines, type Transcript } from "./token-report-parse.ts";

/** Where agent `agent`'s transcript is: the project folder and the session (the driver's) whose subagents hold it. */
export type AgentHome = { dir: string; session: string };

/** The session folder of the first of project folders `dirs` whose subagents hold agent `agent`'s transcript; null when none does. */
export function findAgent(dirs: readonly string[], agent: string): AgentHome | null {
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && existsSync(join(dir, entry.name, "subagents", `agent-${agent}.jsonl`))) return { dir, session: entry.name };
    }
  }
  return null;
}

/**
 * The agent that runs launch request `request`, by its transcript: the first `subagents/agent-<id>.jsonl` under a
 * session folder of project folders `dirs` whose head names the request (`REQUEST_SENTENCE`); only files written since
 * `since` (ms) are opened. Null when none does.
 */
export function findRequestAgent(dirs: readonly string[], request: string, since: number): { home: AgentHome; agent: string } | null {
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const folder = join(dir, entry.name, "subagents");
      if (!entry.isDirectory() || !existsSync(folder)) continue;
      for (const name of readdirSync(folder)) {
        const agent = /^agent-(.+)\.jsonl$/.exec(name)?.[1];
        const file = join(folder, name);
        if (agent === undefined || statSync(file).mtimeMs < since) continue;
        const head: string | null = readHead(file);
        if (head !== null && (REQUEST_SENTENCE as RegExp).exec(head)?.[1] === request) return { home: { dir, session: entry.name }, agent };
      }
    }
  }
  return null;
}

/** A subagent transcript's `.meta.json`, the fields read here; Claude Code writes it, and other keys are dropped. */
const metaSchema = z.object({ agentType: z.string().optional(), description: z.string().optional(), parentAgentId: z.string().optional(), spawnDepth: z.number().optional() });

/** Each `.meta.json` of a session's subagents folder, by agent id; a meta file that is not JSON throws, naming it. */
function subagentMetas(folder: string): Map<string, z.infer<typeof metaSchema>> {
  const metas = new Map<string, z.infer<typeof metaSchema>>();
  for (const name of readdirSync(folder)) {
    const m = /^agent-(.+)\.meta\.json$/.exec(name);
    if (!m) continue;
    const file = join(folder, name);
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(file, "utf8"));
    } catch (e) {
      throw new Error(`${file} is not JSON: ${(e as Error).message}`, { cause: e });
    }
    metas.set(m[1]!, metaSchema.parse(raw));
  }
  return metas;
}

/**
 * The ids of agent `agent` and of every agent under it that has a transcript, by the `parentAgentId` of each
 * `.meta.json` in the session's subagents folder, the agent first and each agent after the one that started it. A
 * transcript with no meta file has no known parent and is left out, unless it is the agent's own.
 */
export function agentTreeIds(home: AgentHome, agent: string, metas = subagentMetas(join(home.dir, home.session, "subagents"))): string[] {
  const folder = join(home.dir, home.session, "subagents");
  const ids = [agent];
  for (let i = 0; i < ids.length; i++) for (const [id, meta] of metas) if (meta.parentAgentId === ids[i] && !ids.includes(id)) ids.push(id);
  return ids.filter((id) => existsSync(join(folder, `agent-${id}.jsonl`)));
}

/**
 * Agent `agent`'s transcript and those of every agent under it (`agentTreeIds`), in its order, each starting at its
 * first own line (`firstOwnTimestamp`): a driver's subagent opens with an attachment stamped with the driver's start.
 */
export function agentTree(home: AgentHome, agent: string): Transcript[] {
  const folder = join(home.dir, home.session, "subagents");
  const metas = subagentMetas(folder);
  return agentTreeIds(home, agent, metas)
    .map((id) => {
      const lines = readTranscriptLines(join(folder, `agent-${id}.jsonl`));
      const meta = metas.get(id) ?? {};
      return { session: home.session, sub: true, lines, start: firstOwnTimestamp(lines), id, desc: meta.description ?? "", type: meta.agentType ?? "", parent: meta.parentAgentId ?? null, depth: meta.spawnDepth ?? 1 };
    });
}
