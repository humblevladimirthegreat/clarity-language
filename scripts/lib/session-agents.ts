// One session's subagents, from its transcripts in this repo's project folders, grouped by type (how many ran, their
// dollars and output tokens, the model most of them used) and, for an old run, by the plan unit each worker ran.
// Imports only modules plain node can load, as scripts/token-report.mjs does, so a script run from there can use it.
import fs from "node:fs";
import path from "node:path";

import { listTranscripts, type Transcript, type Usage } from "./token-report-parse.ts";
import { priceTranscript, repoProjectDirs } from "./token-report-story.ts";
import { namesUnit } from "./old-plans.ts";
import type { AgentLine } from "./full-runs-line.ts";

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

/** One subagent transcript of a session, priced: its type, description, parent agent (null for one the session launched itself), dollars (null when unpriced), output tokens and model. */
export type PricedSubagent = { type: string; desc: string; parent: string | null; usd: number | null; output: number; model: string | null };

/**
 * Session `session`'s subagent transcripts, priced, from the first project folder of `repoProjectDirs(mainRoot,
 * projects)` that holds its transcript. [] when it ran no subagent; undefined when no folder holds it (a cloud session).
 */
export function sessionSubagents(session: string, mainRoot: string, projects?: string): PricedSubagent[] | undefined {
  const dir = repoProjectDirs(mainRoot, projects).find((d) => fs.existsSync(path.join(d, `${session}.jsonl`)));
  if (!dir) return undefined;
  const skip = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".jsonl") && f !== `${session}.jsonl`)
    .map((f) => f.slice(0, -6));
  const out: PricedSubagent[] = [];
  for (const t of listTranscripts(dir, { since: null, until: null, skip })) {
    if (!t.sub) continue;
    const priced = priceTranscript(t);
    out.push({ type: t.type, desc: t.desc, parent: t.parent, usd: priced.usd, output: outputTokens(t), model: priced.model || null });
  }
  return out;
}

/** The dollars, output tokens and most used model of a set of subagents; dollars null when one has no price. */
function totals(subs: PricedSubagent[]): { usd: number | null; output: number; model: string | null } {
  let usd: number | null = 0;
  let output = 0;
  const models = new Map<string, number>();
  for (const s of subs) {
    usd = usd === null || s.usd === null ? null : usd + s.usd;
    output += s.output;
    if (s.model) models.set(s.model, (models.get(s.model) ?? 0) + 1);
  }
  let model: string | null = null;
  let most = 0;
  for (const [m, n] of models) {
    if (n > most) {
      model = m;
      most = n;
    }
  }
  return { usd, output, model };
}

/** Subagents grouped by type, sorted by dollars, highest first (unpriced last). */
export function agentsByType(subs: PricedSubagent[]): AgentSummary[] {
  const groups = new Map<string, PricedSubagent[]>();
  for (const s of subs) groups.set(s.type, [...(groups.get(s.type) ?? []), s]);
  const out = [...groups].map(([type, g]): AgentSummary => {
    const t = totals(g);
    return { type, count: g.length, cost_usd: t.usd, output_tokens: t.output, model: t.model };
  });
  return out.sort((a, b) => (b.cost_usd ?? -1) - (a.cost_usd ?? -1) || a.type.localeCompare(b.type));
}

/** An old plan's unit's workers: how many, their dollars (null when none ran or one has no price), output tokens and model. */
export type UnitCost = { id: string; workers: number; cost_usd: number | null; output_tokens: number; model: string | null };

/**
 * Each unit of `ids`, in order: the subagents the session launched itself (not a subagent's own) whose description
 * names the unit (`namesUnit`, so a continuation `X2-B` counts toward `X2`). A unit no worker ran (its conductor did it)
 * has 0 workers and null dollars.
 */
export function unitCosts(subs: PricedSubagent[], ids: readonly string[]): UnitCost[] {
  return ids.map((id) => {
    const mine = subs.filter((s) => s.parent === null && namesUnit(s.desc, id));
    const t = totals(mine);
    return { id, workers: mine.length, cost_usd: mine.length ? t.usd : null, output_tokens: t.output, model: t.model };
  });
}

/** Session `session`'s subagents by type (`agentsByType` of `sessionSubagents`); undefined when no folder holds it. */
export function sessionAgents(session: string, mainRoot: string, projects?: string): AgentSummary[] | undefined {
  const subs = sessionSubagents(session, mainRoot, projects);
  return subs && agentsByType(subs);
}

/**
 * An old phase line's `conductor_usd`, for the backfill: the session's `cost_usd` less its subagents' (`agents`, priced from their transcripts);
 * absent when either is missing or a subagent is unpriced.
 */
export function conductorUsd(cost: unknown, agents: unknown): Record<string, unknown> {
  if (typeof cost !== "number" || !Array.isArray(agents)) return {};
  let subs = 0;
  for (const a of agents as AgentLine[]) {
    if (a.cost_usd === null) return {};
    subs += a.cost_usd;
  }
  return { conductor_usd: Math.round((cost - subs) * 1e6) / 1e6 };
}
