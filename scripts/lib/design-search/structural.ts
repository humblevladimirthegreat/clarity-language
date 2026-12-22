/**
 * The structural audit of the design search (docs/meta/design-search.md#structural): a move that changes order, hosting,
 * reach, or which word class carries a feature, or that merges or splits two paradigms, is not searched. With
 * `--structural` the audit asks a model for such moves on the families that cost most, given each family's rows, its
 * cost terms and its exceptions. A proposal is printed as *unverified* until `--build --structural` builds it and the
 * oracle passes it (build-run.ts). The call goes through
 * the spending guard (spending.ts); the caller is passed in, so the tests call no model.
 */
import { mkdirSync } from "node:fs";

import { familyOf } from "../../../src/grammar/render-reserved.js";
import { slotString } from "../../../src/grammar/render.js";
import type { ConstructionRow, GrammarFile } from "../../../src/grammar/types.js";
import { tmpPath } from "../../../src/tmp-paths.js";
import { grammarExceptions } from "../../grammar-exceptions.js";
import { withRetry, type CompleteResult } from "../models/provider.js";
import { modelCaller, resolveModelName } from "../models/registry.js";
import { RANKED_TERMS, REPORTED_TERMS, type Cost, type Design, type RankedTerm, type Terms } from "./cost.js";
import { callTokens, estimateCallUsd, guardSpend, logCall, replyCost, spentLine } from "./spending.js";

/** The model that proposes, a tier, as the frequency run's. */
export const STRUCTURAL_MODEL = "standard";
/** How many of the costliest families are asked about. */
export const STRUCTURAL_FAMILIES = 3;

const STEP = "design-search --audit --structural";

/** What the model reads about one family: its cost terms, its construction rows, and its exceptions. */
export type FamilyBrief = { family: string; terms: Terms; rows: string; exceptions: string[] };

/** Accept witnesses kept per row: enough to show the form, not every case. */
const WITNESSES = 2;

/**
 * A row trimmed to what a model needs: its id, shape and status, its summary, its slots and positions as the row
 * check writes them, its rejection, whether it is a set row, and its first accepted witnesses. Cites, member entries,
 * solver fields and rejected witnesses are dropped.
 */
function trimRow(row: ConstructionRow): Record<string, unknown> {
  const out: Record<string, unknown> = { id: row.id, shape: row.shape, status: row.status };
  if (row.summary) out["summary"] = row.summary;
  if (row.slots?.length) out["slots"] = row.slots.map(slotString);
  if (row.partner) out["partner"] = `${row.partner.need} ${row.partner.side} ${slotString(row.partner.slot)}`;
  if (row.at?.length) out["at"] = row.at;
  if (row.notAt?.length) out["notAt"] = row.notAt;
  if (row.rejection) out["rejection"] = row.rejection;
  if (row.eachMember) out["eachMember"] = true;
  if (row.members) out["members"] = Object.keys(row.members);
  const accept = row.accept.slice(0, WITNESSES).map((a) => (typeof a === "string" ? a : a.text));
  if (accept.length) out["accept"] = accept;
  return out;
}

const famOf = (path: string): string => familyOf({ file: path } as GrammarFile);

/** A family's brief: its terms, its construction rows trimmed (`trimRow`) as compact JSON, and each exception it states once. */
export function familyBrief(design: Design, cost: Cost): FamilyBrief {
  const rows = design.files.filter((f) => famOf(f.file) === cost.name).flatMap((f) => (f.constructions ?? []).map(trimRow));
  const exceptions = [...new Set(grammarExceptions(design.files).filter((e) => famOf(e.file) === cost.name).map((e) => `${e.kind} ${e.row}: ${e.what}`))];
  return { family: cost.name, terms: cost.terms, rows: JSON.stringify(rows), exceptions };
}

/** The `n` families that cost most by the ranked terms in order, higher first, ties by name. */
export function costliestFamilies(families: readonly Cost[], n = STRUCTURAL_FAMILIES): Cost[] {
  const byCost = (a: Cost, b: Cost): number => {
    for (const t of RANKED_TERMS) if (a.terms[t] !== b.terms[t]) return b.terms[t] - a.terms[t];
    return a.name.localeCompare(b.name);
  };
  return [...families].sort(byCost).slice(0, n);
}

export const STRUCTURAL_SYSTEM =
  "You review one family of the grammar of a constructed language, Ageben, for structural moves: changing word order, " +
  "which word hosts another, how far a word reaches, which word class carries a feature, or merging or splitting two paradigms. " +
  `A design is ranked by its cost terms in this order, never summed: ${RANKED_TERMS.join(", ")}; the first that differs decides, ` +
  "and lower is better. Exceptions are rules a row states to its own rule; rules count rows, word rules and predicates; " +
  "inventory counts closed words and form pairings; speaker is how much speakers say, weighed by frequency. " +
  "Propose only moves that lower an earlier term without raising one before it, keep every meaning the family expresses, " +
  "and do not respell single words: respelling is searched elsewhere. Name the terms each move lowers.";

export const PROPOSALS_SCHEMA = {
  type: "object",
  properties: {
    proposals: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          move: { type: "string" },
          why: { type: "string" },
          lowers: { type: "array", items: { type: "string", enum: [...RANKED_TERMS] }, minItems: 1 },
        },
        required: ["title", "move", "why", "lowers"],
      },
    },
  },
  required: ["proposals"],
};

/** The prompt of one family's call: its terms, its exceptions, and its rows. */
export function structuralPrompt(brief: FamilyBrief): string {
  const terms = [...RANKED_TERMS, ...REPORTED_TERMS].map((t) => `${t} ${brief.terms[t]}${RANKED_TERMS.includes(t as RankedTerm) ? "" : " (reported, ranks nothing)"}`).join(", ");
  const exceptions = brief.exceptions.length ? brief.exceptions.map((e) => `- ${e}`).join("\n") : "(none)";
  return (
    `Propose up to three structural moves for the family ${brief.family}, each lowering its cost.\n\n` +
    `COST TERMS\n${terms}\n\nEXCEPTIONS\n${exceptions}\n\nCONSTRUCTION ROWS (JSON)\n${brief.rows}\n`
  );
}

/** A structural move a model proposed: unverified until it is built and passed. */
export type Proposal = { family: string; title: string; move: string; why: string; lowers: RankedTerm[] };

/** The proposals a reply gives for a family; a reply that does not match `PROPOSALS_SCHEMA` throws, naming the family. */
export function readProposals(reply: CompleteResult, family: string): Proposal[] {
  const fail = (what: string): never => {
    throw new Error(`structural reply for ${family}: ${what}`);
  };
  const proposals = (reply.structured as { proposals?: unknown } | undefined)?.proposals;
  if (!Array.isArray(proposals)) return fail("holds no proposals");
  return proposals.map((p: { title?: unknown; move?: unknown; why?: unknown; lowers?: unknown }) => {
    const text = (k: "title" | "move" | "why"): string => (typeof p?.[k] === "string" && p[k] ? (p[k] as string) : fail(`a proposal with no ${k}: ${JSON.stringify(p)}`));
    const lowers = p?.lowers;
    if (!Array.isArray(lowers) || !lowers.length || !lowers.every((t) => (RANKED_TERMS as readonly unknown[]).includes(t))) fail(`a proposal whose lowers is not a list of ranked terms: ${JSON.stringify(p)}`);
    return { family, title: text("title"), move: text("move"), why: text("why"), lowers: lowers as RankedTerm[] };
  });
}

/** Output tokens one family's reply is allowed. */
const OUTPUT_PER_CALL = 2000;

/** The estimated dollars of one call per brief, an output allowance each, from the shared estimator. */
export function estimateStructural(model: string, briefs: readonly FamilyBrief[]): number {
  return estimateCallUsd(model, briefs.map((b) => ({ promptChars: STRUCTURAL_SYSTEM.length + structuralPrompt(b).length, output: OUTPUT_PER_CALL })));
}

/** One model call: a system prompt, a prompt and a schema in, the reply out. */
export type StructuralCall = (system: string, prompt: string, schema: object) => Promise<CompleteResult>;

/**
 * Asks for structural moves, one call per brief, through the spending guard: the estimate is logged and guarded before
 * any call (so `OverCapError` is thrown with none made), and what was spent is logged beside it after.
 */
export async function structuralProposals(
  briefs: readonly FamilyBrief[],
  options: { call: StructuralCall; model?: string; overCap: boolean; log?: (line: string) => void },
): Promise<{ proposals: Proposal[]; estimate: number; spent: number }> {
  const model = options.model ?? STRUCTURAL_MODEL;
  const log = options.log ?? console.log;
  const id = resolveModelName(model).id;
  const estimate = estimateStructural(model, briefs);
  log(`${STEP}: ${briefs.length} families (${briefs.map((b) => b.family).join(", ")}), one call each, model ${id}`);
  guardSpend(STEP, estimate, options.overCap, log);
  const proposals: Proposal[] = [];
  let spent = 0;
  for (const b of briefs) {
    const reply = await options.call(STRUCTURAL_SYSTEM, structuralPrompt(b), PROPOSALS_SCHEMA);
    spent += replyCost(STEP, reply);
    proposals.push(...readProposals(reply, b.family));
  }
  log(spentLine(STEP, estimate, spent));
  return { proposals, estimate, spent };
}

/** The real caller: the model's one-shot call through the registry (a tier or an alias; the Claude CLI runs from an empty directory), retried on failure. */
export function claudeCall(model: string = STRUCTURAL_MODEL): StructuralCall {
  const empty = tmpPath("state", "design-search-structural", "empty");
  mkdirSync(empty, { recursive: true });
  const caller = modelCaller(model, { cwd: empty });
  return (system, prompt, schema) =>
    withRetry(async (attempt) => {
      const reply = await caller.complete({ system, prompt, schema });
      logCall(STEP, callTokens(system.length + prompt.length, OUTPUT_PER_CALL), reply, attempt);
      return reply;
    });
}

/** A proposal as one printed line: marked unverified unless `--build` built it and the oracle passed it (build-run.ts). */
export function proposalLine(p: Proposal, passed = false): string {
  return `${passed ? "built and passed:" : "unverified"} structural move on ${p.family}: ${p.title}: ${p.move} (lowers ${p.lowers.join(", ")}; ${p.why})`;
}
