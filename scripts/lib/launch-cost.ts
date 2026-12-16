// What a launch through the driver session cost (docs/meta/procedures/queues.md#sessions-and-costs): the subagent's
// own transcript and the transcript of every subagent under it, priced as `token-report` prices them
// (`billedTokens` at `INPUT_USD_PER_TOKEN`), as the launch-log fields a `claude -p` result gives (`parseResult` of
// scripts/conduct.ts). A subagent reports no cost of its own, and a hook sees only its last request, so the
// transcripts are the only record: `<project>/<driver session>/subagents/agent-<id>.jsonl`, each beside a
// `.meta.json` whose `parentAgentId` names the agent that started it.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { agentsByType, type PricedSubagent } from "./session-agents.ts";
import { firstTimestamp, isPriced, readTranscriptLines, type Transcript, type Usage } from "./token-report-parse.ts";
import { billedTokens, INPUT_USD_PER_TOKEN, modelFamily, priceTranscript } from "./token-report-story.ts";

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

/** A subagent transcript's `.meta.json`, the fields read here; Claude Code writes it, and other keys are dropped. */
const metaSchema = z.object({ agentType: z.string().optional(), description: z.string().optional(), parentAgentId: z.string().optional(), spawnDepth: z.number().optional() });

/**
 * Agent `agent`'s transcript and those of every agent under it, by the `parentAgentId` of each `.meta.json` in the
 * session's subagents folder, the agent first. A transcript with no meta file has no known parent and is left out,
 * unless it is the agent's own; a meta file that is not JSON throws, naming it.
 */
export function agentTree(home: AgentHome, agent: string): Transcript[] {
  const folder = join(home.dir, home.session, "subagents");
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
  const ids = [agent];
  for (let i = 0; i < ids.length; i++) for (const [id, meta] of metas) if (meta.parentAgentId === ids[i] && !ids.includes(id)) ids.push(id);
  return ids
    .filter((id) => existsSync(join(folder, `agent-${id}.jsonl`)))
    .map((id) => {
      const lines = readTranscriptLines(join(folder, `agent-${id}.jsonl`));
      const meta = metas.get(id) ?? {};
      return { session: home.session, sub: true, lines, start: firstTimestamp(lines), id, desc: meta.description ?? "", type: meta.agentType ?? "", parent: meta.parentAgentId ?? null, depth: meta.spawnDepth ?? 1 };
    });
}

/** Each API call of a transcript, once by message id (its last line holds its usage): its usage and model. */
function calls(t: Transcript): { usage: unknown; model: string }[] {
  const byId = new Map<string, { usage: unknown; model: string }>();
  for (const l of t.lines) {
    // Each line is a JSON record (`readTranscriptLines`).
    const o = JSON.parse(l);
    if (o.type !== "assistant" || !o.message?.id) continue;
    byId.set(o.message.id, { usage: o.message.usage, model: typeof o.message.model === "string" ? o.message.model : "" });
  }
  return [...byId.values()];
}

const usd = (n: number) => Math.round(n * 1e6) / 1e6;

/**
 * The launch-log fields of a launch whose transcripts are `tree`, the agent's own first: `cost_usd` (left out when a
 * call's model has no price), `turns` (the agent's own API calls), the token counts summed over every transcript,
 * `models` (dollars by model), and `agents`, the subagents under the agent by type (`agentsByType`). `cost_usd` is the
 * sum of `priceTranscript` over the tree: the same pricing `token-report` gives each transcript.
 */
export function treeCost(tree: readonly Transcript[]): Record<string, unknown> {
  const sums = { input_tokens: 0, output_tokens: 0, cache_read_tokens: 0, cache_write_tokens: 0 };
  const models: Record<string, number> = {};
  let priced = true;
  for (const t of tree) {
    for (const c of calls(t)) {
      if (!isPriced(c.usage)) continue;
      const u: Usage = c.usage;
      sums.input_tokens += u.input_tokens ?? 0;
      sums.output_tokens += u.output_tokens ?? 0;
      sums.cache_read_tokens += u.cache_read_input_tokens ?? 0;
      sums.cache_write_tokens += u.cache_creation_input_tokens ?? 0;
      // As `priceTranscript` does: a call that bills nothing needs no price.
      const billed = billedTokens(u);
      if (!billed) continue;
      const price = INPUT_USD_PER_TOKEN[modelFamily(c.model)];
      if (price === undefined) priced = false;
      else models[c.model] = (models[c.model] ?? 0) + billed * price;
    }
  }
  const total = tree.reduce<number | null>((sum, t) => {
    const p = priceTranscript(t).usd;
    return sum === null || p === null ? null : sum + p;
  }, 0);
  const subs: PricedSubagent[] = tree.slice(1).map((t) => {
    const p = priceTranscript(t);
    const output = calls(t).reduce((n, c) => n + (isPriced(c.usage) ? (c.usage.output_tokens ?? 0) : 0), 0);
    return { type: t.type, desc: t.desc, parent: t.parent, usd: p.usd, output, model: p.model || null };
  });
  return {
    ...(priced && total !== null ? { cost_usd: usd(total) } : {}),
    turns: tree.length ? calls(tree[0]!).length : 0,
    ...sums,
    models: Object.fromEntries(Object.entries(models).map(([m, d]) => [m, usd(d)])),
    agents: agentsByType(subs),
  };
}
