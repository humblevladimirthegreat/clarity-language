// Strings drawn from a peggy grammar's own parts, for the differential test of two word grammars (word-diff.ts): for
// each alternative of each choice, walks from a start rule that reaches it, each guided to that alternative and random
// elsewhere, with a fixed seed, so a run draws the same strings. A walk ignores lookaheads and predicates, so a drawn
// string may be rejected; a rejection is compared too. The walk reads the AST `peggy.parser.parse` gives.
import { invariant } from "../assert.js";
import { rowSeed, seeded } from "./seeded.js";

/** As much of a node of a peggy grammar's AST as the walk reads. */
export type GrammarNode = {
  type: string;
  name?: string;
  value?: string;
  expression?: GrammarNode;
  alternatives?: GrammarNode[];
  elements?: GrammarNode[];
  parts?: (string | string[] | { value: string })[];
  inverted?: boolean;
  min?: { type: string; value: unknown } | null;
  max?: { type: string; value: unknown };
  delimiter?: GrammarNode | null;
};

/** A grammar's rules as the walk reads them, in the grammar's order. */
export type GrammarRules = readonly { name: string; expression: GrammarNode }[];

/** A string drawn from a grammar, with the alternative its walk was guided to: `<rule>#<choice>.<alternative>`, from 0. */
export type GrammarDraw = { text: string; goal: string };

/** The deepest a walk goes before it takes the shortest way out at each part. */
const MAX_DEPTH = 40;
/** The longest a walk's string grows before it takes the shortest way out. */
const MAX_LENGTH = 48;

const PREDICATES = new Set(["simple_and", "simple_not", "semantic_and", "semantic_not"]);

/** The nodes a walk draws from inside `node`: its parts, with no predicate's. */
function drawnChildren(node: GrammarNode): GrammarNode[] {
  if (PREDICATES.has(node.type)) return [];
  return [...(node.expression ? [node.expression] : []), ...(node.alternatives ?? []), ...(node.elements ?? []), ...(node.delimiter ? [node.delimiter] : [])];
}

/** Each choice a walk can reach in `node`, in pre-order. */
export function drawnChoices(node: GrammarNode): GrammarNode[] {
  return [...(node.type === "choice" ? [node] : []), ...drawnChildren(node).flatMap(drawnChoices)];
}

function refsOf(node: GrammarNode, out = new Set<string>()): Set<string> {
  if (node.type === "rule_ref") out.add(node.name!);
  for (const child of drawnChildren(node)) refsOf(child, out);
  return out;
}

/** What a walk needs of a grammar: its rules, the rules each reaches, and each rule's least depth to a string. */
export type GrammarIndex = { rules: Map<string, GrammarNode>; reach: Map<string, Set<string>>; least: Map<string, number> };

export function indexGrammar(rules: GrammarRules): GrammarIndex {
  const byName = new Map(rules.map((rule) => [rule.name, rule.expression]));
  const reach = new Map(rules.map((rule) => [rule.name, refsOf(rule.expression)]));
  for (let grew = true; grew; ) {
    grew = false;
    for (const set of reach.values()) {
      for (const ref of [...set]) {
        for (const next of reach.get(ref) ?? []) {
          if (set.has(next)) continue;
          set.add(next);
          grew = true;
        }
      }
    }
  }
  const least = new Map(rules.map((rule) => [rule.name, Infinity]));
  const index = { rules: byName, reach, least };
  for (let fell = true; fell; ) {
    fell = false;
    for (const rule of rules) {
      const depth = leastDepth(rule.expression, index);
      if (depth >= least.get(rule.name)!) continue;
      least.set(rule.name, depth);
      fell = true;
    }
  }
  return index;
}

/** The fewest rule entries a walk of `node` needs to end. */
function leastDepth(node: GrammarNode, index: GrammarIndex): number {
  switch (node.type) {
    case "rule_ref":
      return 1 + (index.least.get(node.name!) ?? Infinity);
    case "choice":
      return Math.min(...node.alternatives!.map((alt) => leastDepth(alt, index)));
    case "sequence":
      return Math.max(0, ...node.elements!.map((el) => leastDepth(el, index)));
    case "optional":
    case "zero_or_more":
      return 0;
    case "repeated":
      return repeatBounds(node)[0] > 0 ? leastDepth(node.expression!, index) : 0;
    default:
      return node.expression && !PREDICATES.has(node.type) ? leastDepth(node.expression, index) : 0;
  }
}

function repeatBounds(node: GrammarNode): [number, number] {
  const bound = (b: { type: string; value: unknown } | null | undefined, missing: number) => {
    if (!b) return missing;
    invariant(b.type === "constant", `grammar walk: a repeat with a ${b.type} boundary`);
    return b.value as number;
  };
  const min = bound(node.min, 0);
  return [min, Math.min(bound(node.max, min + 2), min + 2)];
}

type Walk = {
  index: GrammarIndex;
  alphabet: readonly string[];
  random: () => number;
  goal?: { choice: GrammarNode; alt: number; rule: string; leads: Map<GrammarNode, boolean> };
  reached: boolean;
  depth: number;
  out: string[];
  length: number;
};

function pick<T>(walk: Walk, of: readonly T[]): T {
  invariant(of.length > 0, "grammar walk: nothing to pick from");
  return of[Math.floor(walk.random() * of.length)]!;
}

/** How many more times a repeat reads its part: none half the time, at most three. */
function more(walk: Walk): number {
  let n = 0;
  while (n < 3 && walk.random() < 0.5) n++;
  return n;
}

/** Whether a walk of `node` can reach the goal's choice, while the walk has not reached it yet. */
function leads(walk: Walk, node: GrammarNode): boolean {
  const goal = walk.goal;
  if (!goal || walk.reached) return false;
  let known = goal.leads.get(node);
  if (known === undefined) {
    known = node === goal.choice || (node.type === "rule_ref" && (node.name === goal.rule || walk.index.reach.get(node.name!)!.has(goal.rule))) || drawnChildren(node).some((child) => leads(walk, child));
    goal.leads.set(node, known);
  }
  return known;
}

const closing = (walk: Walk) => walk.depth > MAX_DEPTH || walk.length > MAX_LENGTH;

function emit(walk: Walk, text: string): void {
  walk.out.push(text);
  walk.length += text.length;
}

function classMembers(node: GrammarNode): string[] {
  return node.parts!.flatMap((part) => {
    if (typeof part === "string") return [part];
    if (Array.isArray(part)) return Array.from({ length: part[1]!.charCodeAt(0) - part[0]!.charCodeAt(0) + 1 }, (_, i) => String.fromCharCode(part[0]!.charCodeAt(0) + i));
    return [part.value];
  });
}

/** Every character a literal or a class of `rules` names, a class read inverted aside. */
export function grammarCharacters(rules: GrammarRules): Set<string> {
  const chars = new Set<string>();
  const visit = (node: GrammarNode): void => {
    if (node.type === "literal") for (const char of node.value!) chars.add(char);
    if (node.type === "class" && !node.inverted) for (const char of classMembers(node)) chars.add(char);
    for (const child of [...(node.expression ? [node.expression] : []), ...(node.alternatives ?? []), ...(node.elements ?? [])]) visit(child);
  };
  for (const rule of rules) visit(rule.expression);
  return chars;
}

function repeat(walk: Walk, node: GrammarNode, times: number): void {
  for (let i = 0; i < times; i++) {
    if (i > 0 && node.delimiter) drawNode(walk, node.delimiter);
    drawNode(walk, node.expression!);
  }
}

function drawNode(walk: Walk, node: GrammarNode): void {
  switch (node.type) {
    case "rule_ref": {
      const rule = walk.index.rules.get(node.name!);
      invariant(rule, `grammar walk: no rule ${node.name}`);
      walk.depth++;
      drawNode(walk, rule);
      walk.depth--;
      return;
    }
    case "choice": {
      const alts = node.alternatives!;
      if (walk.goal && !walk.reached && node === walk.goal.choice) {
        walk.reached = true;
        return drawNode(walk, alts[walk.goal.alt]!);
      }
      const toward = alts.filter((alt) => leads(walk, alt));
      if (toward.length > 0) return drawNode(walk, pick(walk, toward));
      if (!closing(walk)) return drawNode(walk, pick(walk, alts));
      const depths = alts.map((alt) => leastDepth(alt, walk.index));
      return drawNode(walk, alts[depths.indexOf(Math.min(...depths))]!);
    }
    case "sequence":
      for (const el of node.elements!) drawNode(walk, el);
      return;
    case "optional":
      if (leads(walk, node.expression!) || (!closing(walk) && walk.random() < 0.5)) drawNode(walk, node.expression!);
      return;
    case "zero_or_more":
      return repeat(walk, node, leads(walk, node.expression!) ? 1 + more(walk) : closing(walk) ? 0 : more(walk));
    case "one_or_more":
      return repeat(walk, node, closing(walk) ? 1 : 1 + more(walk));
    case "repeated": {
      const [min, max] = repeatBounds(node);
      return repeat(walk, node, closing(walk) ? min : min + Math.floor(walk.random() * (max - min + 1)));
    }
    case "literal":
      return emit(walk, node.value!);
    case "class": {
      const members = classMembers(node);
      return emit(walk, pick(walk, node.inverted ? walk.alphabet.filter((symbol) => !members.includes(symbol)) : members));
    }
    case "any":
      return emit(walk, pick(walk, walk.alphabet));
    case "library_ref":
      throw new Error("grammar walk: a library reference, which no word grammar holds");
    default:
      if (PREDICATES.has(node.type)) return;
      invariant(node.expression, `grammar walk: a ${node.type} node with no expression`);
      return drawNode(walk, node.expression);
  }
}

export type GrammarDrawOptions = {
  /** The rules a walk starts from: each alternative's walks start from the first that reaches its rule. */
  startRules: readonly string[];
  /** What a class read inverted and `.` draw from. */
  alphabet: readonly string[];
  /** Walks for each alternative. */
  walks: number;
  seed: number;
};

/**
 * The distinct strings drawn from every alternative of every choice of `rules` that a start rule reaches, in the
 * grammar's order: `walks` walks each, seeded by the run's seed and the alternative's goal, so a rule added or moved
 * changes no other rule's strings.
 */
export function drawAlternatives(rules: GrammarRules, options: GrammarDrawOptions): GrammarDraw[] {
  const index = indexGrammar(rules);
  const seen = new Set<string>();
  const draws: GrammarDraw[] = [];
  for (const rule of rules) {
    const start = options.startRules.find((name) => name === rule.name || index.reach.get(name)?.has(rule.name));
    if (!start) continue;
    drawnChoices(rule.expression).forEach((choice, k) => {
      for (let alt = 0; alt < choice.alternatives!.length; alt++) {
        const goal = `${rule.name}#${k}.${alt}`;
        const random = seeded(rowSeed(options.seed, goal));
        const leadsTo = new Map<GrammarNode, boolean>();
        for (let i = 0; i < options.walks; i++) {
          const walk: Walk = { index, alphabet: options.alphabet, random, goal: { choice, alt, rule: rule.name, leads: leadsTo }, reached: false, depth: 0, out: [], length: 0 };
          drawNode(walk, { type: "rule_ref", name: start });
          const text = walk.out.join("");
          if (!seen.has(text)) {
            seen.add(text);
            draws.push({ text, goal });
          }
        }
      }
    });
  }
  return draws;
}
