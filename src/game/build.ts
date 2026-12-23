/**
 * The game's data from the docs, built in Node (the site's data loader, the content lint, and the tests):
 * gate data from the learning order and the construction registry, error-table rows from the grammar
 * pages' **Fix it** drills, and the fixed lines spelled from their glosses with the bare gloss index.
 */
import { defaultFormInventory } from "../forms/inventory.js";
import { join } from "node:path";

import { isLevelReview, pageRelPath, pathPages } from "../../docs/grammar/.vitepress/lib/reading-order.js";
import { invariant } from "../assert.js";
import { NOT_CORE_ROOTS } from "../core-vocabulary.js";
import { readRequired } from "../fs-required.js";
import { learningOrder, pageSections, resolveAnchor, sectionAt, type LearningOrder } from "../lint/learning-order.js";
import { practiceItems } from "../lint/practice-items.js";
import type { ClassifyTables } from "../parse/classify.js";
import { constructionRegistry } from "../grammar/registry.js";
import { ConstructionError } from "../parse/enforce.js";
import { isParseRejection, unlessRejected } from "../parse/try-parse.js";
import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { looksLikeMorphLine } from "../parse/morph-gloss-blocks.js";
import { unknownWords } from "../parse/lexicon-check.js";
import { parseWithTables } from "../parse/parse-core.js";
import { DEFAULT_WORD_PARSER, parseWords, WordParseError } from "../forms/word.js";
import { REPO_ROOT } from "../repo-paths.js";
import type { ApplicationData } from "./application.js";
import type { EngineData } from "./engine.js";
import { FIXED } from "./generate.js";
import type { GateData } from "./gating.js";
import type { RecastRule } from "./recast.js";
import { memberText } from "../forms/set-jobs.js";
import { ROLE } from "../grammar/jobs.generated.js";

const GRAMMAR_DIR = join(REPO_ROOT, "docs", "grammar");

/** A path page's markdown; throws when the page is missing. */
export function readPage(page: string): string {
  return readRequired(join(GRAMMAR_DIR, pageRelPath(page)));
}

let order: LearningOrder | undefined;

export function gameLearningOrder(): LearningOrder {
  if (order) return order;
  const pages = new Map<string, ReturnType<typeof pageSections>>();
  for (const page of pathPages()) pages.set(page, pageSections(page, readPage(page)));
  order = learningOrder(pathPages(), pages);
  return order;
}

/** Construction homes and root introductions, as positions on the cross-doc path. */
export function buildGateData(tables: ClassifyTables, learning: LearningOrder = gameLearningOrder()): GateData {
  /** The path position of `anchor`; throws when it does not resolve to a banded section, naming `what` needs it. */
  const position = (anchor: string, what: string): number => {
    const section = resolveAnchor(learning, anchor);
    invariant(section, `${what}: anchor ${anchor} does not resolve to a section on the path`);
    invariant(section.position !== undefined, `${what}: anchor ${anchor} is a section with no band, so it has no path position`);
    return section.position;
  };
  const homes: Record<string, number> = {};
  for (const [id, entry] of constructionRegistry(tables.overlays.values())) homes[id] = position(entry.anchor, `construction ${id}`);
  const coreRoots: Record<string, number> = {};
  for (const row of tables.published.values()) if (row.core) coreRoots[row.root] = position(row.core, `core root ${row.root}`);
  for (const row of tables.compounds.values()) if (row.core) coreRoots[row.stem] = position(row.core, `core compound ${row.stem}`);
  return {
    sections: learning.ordered.map((s) => ({ anchor: `${s.page}#${s.slug}`, title: s.title, band: s.band ?? "" })),
    homes,
    coreRoots,
    grammarRoots: [...NOT_CORE_ROOTS],
  };
}

/** The parser's error kind for a line: a rejection id, `word`, `sentence`, `unknown-root`, or `parses`. */
export function errorKindOf(text: string, tables: ClassifyTables): string {
  try {
    const result = parseWithTables(text, tables);
    return unknownWords(result).length ? "unknown-root" : "parses";
  } catch (error) {
    if (!isParseRejection(error)) throw error;
    if (error instanceof ConstructionError) return error.rejection;
    return error instanceof WordParseError ? "word" : "sentence";
  }
}

function stripEnd(text: string): string[] {
  return text.trim().replace(/[.?!]$/, "").split(/\s+/);
}

/** The prefix, root and ending of a one-root content word, or undefined. */
function wordParts(word: string): { prefix: string; root: string; ending: string } | undefined {
  // default inventory: the game's content is written as the tree spells it
  const words = unlessRejected(() => parseWords(word, DEFAULT_WORD_PARSER, defaultFormInventory()));
  const only = words?.[0];
  if (words?.length !== 1 || only?.family.kind !== "content" || only.family.roots.length !== 1) return undefined;
  const root = only.family.roots[0]!;
  const at = word.indexOf(root);
  return { prefix: word.slice(0, at), root, ending: word.slice(at + root.length) };
}

/** One error-table row from a **Fix it** drill: the slip as a role-letter swap, an ending swap, one word for another, or a word moved to the front. */
export function ruleFromFix(wrong: string, right: string, why: string, source: string, errorKind: string): RecastRule | undefined {
  const w = stripEnd(wrong);
  const r = stripEnd(right);
  const base = { errorKind, source, ...(why ? { why } : {}) };
  if (w.length === r.length) {
    const diff = w.flatMap((word, i) => (word !== r[i] ? [i] : []));
    if (diff.length === 1) {
      const a = wordParts(w[diff[0]!]!);
      const b = wordParts(r[diff[0]!]!);
      if (a && b && a.root === b.root) {
        if (a.ending === b.ending && a.prefix !== b.prefix) return { kind: "prefix", from: a.prefix, to: b.prefix, ...base };
        if (a.prefix === b.prefix && a.ending !== b.ending && a.ending.length === 1 && b.ending.length === 1) {
          return { kind: "ending", from: a.ending, to: b.ending, ...base };
        }
      }
    }
    if (diff.length === 1) return { kind: "word", from: w[diff[0]!]!, to: r[diff[0]!]!, ...base };
    const sorted = (xs: string[]) => [...xs].sort().join(" ");
    const first = r[0]!;
    if (sorted(w) === sorted(r) && w[0] !== first && first.startsWith(memberText("form.roleLetter", ROLE.act))) return { kind: "front", from: memberText("form.roleLetter", ROLE.act), to: "", ...base };
  }
  return undefined;
}

/** Error-table rows from every **Fix it** drill on the path. */
export function fixItRules(tables: ClassifyTables): RecastRule[] {
  const rules: RecastRule[] = [];
  for (const page of pathPages()) {
    const markdown = readPage(page);
    const { sections } = pageSections(page, markdown);
    for (const item of practiceItems(markdown, { review: isLevelReview(page) }).items) {
      if (item.type !== "fix") continue;
      const wrong = item.promptSpans.find((span) => span.marker?.includes("lint: error"))?.text;
      const right = item.spoiler.find((line) => line.kind === "ageben")?.text.replace(/^`|`$/g, "");
      if (!wrong || !right) continue;
      const why = item.spoiler
        .filter((line) => line.kind === "text" && !looksLikeMorphLine(line.text))
        .map((line) => line.text)
        .join(" ");
      const section = sectionAt(sections, item.index);
      const rule = ruleFromFix(wrong, right, why, `${page}#${section.slug}`, errorKindOf(wrong, tables));
      if (rule) rules.push(rule);
    }
  }
  return rules;
}

/** The fixed lines, spelled. Throws on one that does not spell: the content lint reports it. */
export function spellFixed(tables: ClassifyTables): Record<string, string> {
  const index = bareGlossIndex(tables);
  return Object.fromEntries(Object.values(FIXED).map(({ gloss }) => [gloss, glossToAgeben(gloss, tables, index)]));
}

/** The texts of the world's application (application.ts): the verbs' action descriptions, and the binding file. */
export function buildApplicationData(): ApplicationData {
  return {
    descriptions: readRequired(join(REPO_ROOT, "src", "interpret", "fixtures", "actions-wizard.txt")),
    binding: JSON.parse(readRequired(join(REPO_ROOT, "src", "game", "application.json"))) as ApplicationData["binding"],
  };
}

let built: EngineData | undefined;

/** Everything the engine reads from the build. */
export function buildGameData(tables: ClassifyTables = loadDefaultTables()): EngineData {
  built ??= { gate: buildGateData(tables), rules: fixItRules(tables), spelled: spellFixed(tables) };
  return built;
}
