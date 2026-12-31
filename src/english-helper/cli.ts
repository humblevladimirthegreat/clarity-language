/**
 * English → Ageben helper: per-clause root and grammar suggestions for English input (analyze.ts), an LLM prompt that
 * wraps them (llm-prompt.ts), or a draft checked beside each English line (verify.ts): Ageben, or the gloss a model
 * wrote from the prompt, which is spelled first (spell.ts).
 */
import type { Band } from "../lint/learning-order.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex } from "../parse/gloss-inverse.js";
import { loadPromptContext } from "../parse/llm-examples.js";
import { analyzeEnglish, slotTier } from "./analyze.js";
import { cli } from "./cli-args.js";
import { analysisLines } from "./describe.js";
import { promptForEnglish } from "./llm-prompt.js";
import { loadHelperData, loadReference } from "./load.js";
import { isGlossDraft, spellGloss, spellReport, type Spelled } from "./spell.js";
import { verifiedLines, verifyDraft, type Verified } from "./verify.js";

const { flags, args } = cli.parse(process.argv.slice(2));
const inputs = args.english;
const drafts = flags.verify;
const { json } = flags;
const llmPrompt = flags["llm-prompt"];
const examples = flags.examples === undefined ? undefined : Number(flags.examples);
const stage = flags.stage as Band | undefined;
if (examples !== undefined && !llmPrompt) cli.refuse("--examples goes with --llm-prompt");
if (flags.vocabulary && !llmPrompt) cli.refuse("--vocabulary goes with --llm-prompt");
if (drafts.length > 0 && (llmPrompt || stage)) cli.refuse("--verify checks drafts; it does not combine with --llm-prompt or --stage");
if (drafts.length > 0 && drafts.length !== inputs.length) cli.refuse(`give one --verify draft per English line (${inputs.length} English, ${drafts.length} drafts)`);
if (llmPrompt && json) cli.refuse("--llm-prompt prints text; it does not combine with --json");

if (drafts.length > 0) {
  const tables = loadDefaultTables();
  const data = loadHelperData();
  const index = drafts.some(isGlossDraft) ? bareGlossIndex(tables) : undefined;
  type Checked = { draft: string; spelled?: Spelled; verified?: Verified };
  const results = inputs.map((english, k): Checked => {
    const draft = drafts[k]!;
    const spelled = index && isGlossDraft(draft) ? spellGloss(draft, tables, index, data) : undefined;
    if (spelled && "error" in spelled) return { draft, spelled };
    return { draft, ...(spelled ? { spelled } : {}), verified: verifyDraft(english, spelled?.ageben ?? draft, tables, data) };
  });
  if (json) console.log(JSON.stringify(results.map((r) => ({ ...r.verified, ...(r.spelled ? { spelled: r.spelled } : {}) })), null, 2));
  else console.log(results.map((r) => [...(r.spelled ? spellReport(r.draft, r.spelled) : []), ...(r.verified ? verifiedLines(r.verified) : [])].join("\n")).join("\n\n"));
  if (results.some((r) => !r.verified || r.verified.error || r.verified.unknown.length > 0)) process.exit(1);
  process.exit(0);
}

const data = loadHelperData();

if (llmPrompt) {
  const tables = loadDefaultTables();
  const context = loadPromptContext(tables);
  const sources = { data, context, reference: loadReference(tables, context.index), tables };
  process.stdout.write(promptForEnglish(inputs, sources, { stage, ...(examples === undefined ? {} : { examples }), ...(flags.vocabulary === "found" ? { vocabulary: "found" as const } : {}) }));
  process.exit(0);
}

const results = inputs.map((input) => ({ input, analysis: analyzeEnglish(data, input, { stage }) }));

if (json) {
  console.log(JSON.stringify(results, (key, value) => (key === "tags" ? undefined : value), 2));
} else {
  for (const { input, analysis } of results) {
    if (inputs.length > 1) console.log(`== ${input}`);
    for (const line of analysisLines(data, analysis)) console.log(line);
    const tally = new Map<string, number>();
    for (const slot of analysis.clauses.flatMap((c) => c.slots)) tally.set(slotTier(slot), (tally.get(slotTier(slot)) ?? 0) + 1);
    console.log(`tiers: ${[...tally].map(([t, n]) => `${t} ${n}`).join(", ")}`);
    if (inputs.length > 1) console.log();
  }
}
