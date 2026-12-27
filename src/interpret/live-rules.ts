// The rules every program shares that one program can use (docs/meta/solver.md). Most need a term that few logs
// have (a say word, a place on a scale), and Clingo reads and grounds each of them at every call, which was most of
// what a small program cost. A rule that can't fire says nothing, so the program without it has the same worlds.
import { invariant } from "../assert.js";
import { SHARED_RULES } from "./translate.js";

/** What a rule reads and writes: the names (`say` of `say(W, P)`) of its positive premises, and of its head. */
type Rule = { needs: ReadonlySet<string>; gives: ReadonlySet<string> };

/** Every name with arguments in a piece of a program, a predicate or a term. A quoted text only adds names. */
const namesIn = (text: string): string[] => [...text.matchAll(/([a-z_]\w*)\(/g)].map((m) => m[1]!);

/** A body's literals, split at the commas outside every bracket. */
function literalsOf(body: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "(") depth++;
    else if (body[i] === ")") depth--;
    else if (body[i] === "," && depth === 0) {
      out.push(body.slice(from, i).trim());
      from = i + 1;
    }
  }
  return [...out, body.slice(from).trim()];
}

/** A literal with what stands inside brackets left out, to see what kind it is. */
function outsideBrackets(literal: string): string {
  let text = literal;
  for (let last = ""; last !== text; ) {
    last = text;
    text = text.replace(/\([^()]*\)/g, "");
  }
  return text;
}

/** A shared rule as {@link Rule}, or undefined for a line that is none (a comment, a fact). A body of any other shape than atoms, `not` and comparisons throws. */
export function ruleOf(line: string): Rule | undefined {
  if (line.startsWith("%")) return undefined;
  const at = line.indexOf(":- ");
  if (at < 0) return undefined;
  const premises = literalsOf(line.slice(at + 3).replace(/\.$/, "")).filter((literal) => {
    const shape = outsideBrackets(literal);
    if (/^not [a-z_]\w*$/.test(shape) || /^\S+ (?:!=|=|<=|>=|<|>) \S+$/.test(shape)) return false;
    invariant(/^[a-z_]\w*$/.test(shape), () => `a rule every program shares has a premise of a shape live-rules.ts does not read: ${literal}`);
    return true;
  });
  return { needs: new Set(namesIn(premises.join(" "))), gives: new Set(namesIn(line.slice(0, at))) };
}

let shared: ReadonlyMap<string, Rule | undefined> | undefined;

/**
 * A program without the shared rules that can't fire in it: a rule stays when every name its positive premises need is
 * written in the program's other lines or in the head of a rule that stays, since no term comes from nowhere.
 */
export function liveProgram(program: string): string {
  const rules = (shared ??= new Map(SHARED_RULES.map((line) => [line, ruleOf(line)])));
  const lines = program.split("\n");
  const known = new Set(namesIn(lines.filter((line) => !rules.has(line)).join("\n")));
  const waiting = new Map<string, Rule>();
  for (const line of lines) {
    const rule = rules.get(line);
    if (rule) waiting.set(line, rule);
  }
  for (let before = -1; before !== waiting.size; ) {
    before = waiting.size;
    for (const [line, rule] of waiting) {
      if (![...rule.needs].every((name) => known.has(name))) continue;
      waiting.delete(line);
      for (const name of rule.gives) known.add(name);
    }
  }
  return lines.filter((line) => !waiting.has(line)).join("\n");
}
