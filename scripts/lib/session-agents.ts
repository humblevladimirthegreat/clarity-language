// One session's subagents grouped by type, from its transcripts in this repo's project folders: how many ran,
// their dollars and output tokens, and the model most of them used.
// Imports only modules plain node can load, as scripts/token-report.mjs does, so a script run from there can use it.
import fs from "node:fs";
import path from "node:path";

import { listTranscripts, type Transcript, type Usage } from "./token-report-parse.ts";
import { priceTranscript, repoProjectDirs } from "./token-report-story.ts";

/** A session's subagents of one type: how many, their dollars (null when one has no price), output tokens and model. */
export type AgentSummary = { type: string; count: number; cost_usd: number | null; output_tokens: number; model: string | null };

/** A transcript's output tokens: each API call's `message.usage.output_tokens`, a call counted once by `message.id`. */
function outputTokens(t: Transcript): number {
  const calls = new Map<string, Usage>();
  for (const l of t.lines) {
    let o;
    try {
      o = JSON.parse(l);
    } catch {
      continue;
    }
    if (o.type !== "assistant" || !o.message?.id) continue;
    calls.set(o.message.id, o.message.usage ?? {});
  }
  let sum = 0;
  for (const u of calls.values()) sum += u.output_tokens ?? 0;
  return sum;
}

/**
 * Session `session`'s subagents by type, from the first project folder of `repoProjectDirs(mainRoot, projects)` that
 * holds its transcript; sorted by dollars, highest first (unpriced last). [] when it ran no subagent; undefined when
 * no folder holds it (a cloud session).
 */
export function sessionAgents(session: string, mainRoot: string, projects?: string): AgentSummary[] | undefined {
  const dir = repoProjectDirs(mainRoot, projects).find((d) => fs.existsSync(path.join(d, `${session}.jsonl`)));
  if (!dir) return undefined;
  const skip = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".jsonl") && f !== `${session}.jsonl`)
    .map((f) => f.slice(0, -6));
  const groups = new Map<string, { count: number; usd: number | null; output: number; models: Map<string, number> }>();
  for (const t of listTranscripts(dir, { since: null, until: null, skip })) {
    if (!t.sub) continue;
    const priced = priceTranscript(t);
    const g = groups.get(t.type) ?? { count: 0, usd: 0, output: 0, models: new Map<string, number>() };
    g.count++;
    g.usd = g.usd === null || priced.usd === null ? null : g.usd + priced.usd;
    g.output += outputTokens(t);
    if (priced.model) g.models.set(priced.model, (g.models.get(priced.model) ?? 0) + 1);
    groups.set(t.type, g);
  }
  const out = [...groups].map(([type, g]): AgentSummary => {
    let model: string | null = null;
    let most = 0;
    for (const [m, n] of g.models) {
      if (n > most) {
        model = m;
        most = n;
      }
    }
    return { type, count: g.count, cost_usd: g.usd, output_tokens: g.output, model };
  });
  return out.sort((a, b) => (b.cost_usd ?? -1) - (a.cost_usd ?? -1) || a.type.localeCompare(b.type));
}
