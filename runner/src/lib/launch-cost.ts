// What a launch through the driver session cost (docs/meta/procedures/queues.md#sessions-and-costs): the subagent's
// own transcript and the transcript of every subagent under it, priced as `token-report` prices them
// (`billedTokens` at `INPUT_USD_PER_TOKEN`), as the launch-log fields a `claude -p` result gives (`parseResult` of
// runner/src/conduct.ts). A subagent reports no cost of its own, and a hook sees only its last request, so the
// transcripts are the only record (`agentTree` of runner/src/lib/agent-tree.ts finds them).
import { agentsByType, peakContext, type PricedSubagent } from "./session-agents.ts";
import { isPriced, type Transcript, type Usage } from "./token-report-parse.ts";
import { billedTokens, INPUT_USD_PER_TOKEN, modelFamily, priceTranscript } from "./token-report-story.ts";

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
 * call's model has no price, those models then listed in `unpriced_models`), `turns` (the agent's own API calls), the token counts summed over every transcript,
 * `models` (dollars by model), and `agents`, the subagents under the agent by type (`agentsByType`, with each type's
 * peak context). `cost_usd` is the
 * sum of `priceTranscript` over the tree: the same pricing `token-report` gives each transcript.
 */
export function treeCost(tree: readonly Transcript[]): Record<string, unknown> {
  const sums = { input_tokens: 0, output_tokens: 0, cache_read_tokens: 0, cache_write_tokens: 0 };
  const models: Record<string, number> = {};
  const unpriced = new Set<string>();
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
      if (price === undefined) unpriced.add(c.model);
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
    const peak = peakContext(t.lines);
    return { type: t.type, desc: t.desc, parent: t.parent, usd: p.usd, output, model: p.model || null, ...(peak === undefined ? {} : { peak }) };
  });
  return {
    ...(unpriced.size === 0 && total !== null ? { cost_usd: usd(total) } : {}),
    ...(unpriced.size ? { unpriced_models: [...unpriced].sort() } : {}),
    turns: tree.length ? calls(tree[0]!).length : 0,
    ...sums,
    models: Object.fromEntries(Object.entries(models).map(([m, d]) => [m, usd(d)])),
    agents: agentsByType(subs),
  };
}
