// The rules a list or a group writes into the program, read back as parts (docs/meta/solver-jobs.md): an *and* list's
// member rule with its members, and an *or* list's or a group's rules over its numbered items. A question's list is
// matched by these (solve-questions.ts), since the terms themselves are keyed by the reading's id.
import { unquote } from "./solve-clingo.js";
import { splitAtom } from "./atom-text.js";

/** A rule's body atoms, without the reading's own switch. */
export const bodyOf = (rule: string): string[] => {
  const at = rule.indexOf(" :- ");
  return at < 0 ? [] : splitAtom(`b(${rule.slice(at + 4, -1)})`).args.map((a) => a.trim());
};

const headOf = (rule: string): string => rule.slice(0, Math.max(0, rule.indexOf(" :- ")));

/** The program's rules and facts, without the `fired` and `used` twins and the comments. */
export const programLines = (program: string): string[] => program.split("\n").filter((l) => l && !/^(fired\(|used\(|%)/.test(l));

// ── An *and* list's members ─────────────────────────────────────────────────

/**
 * Row 11's member rule, `holds(T(X)) :- member(ls(Id, P), X, G), on(Id).`: `whole`, T over the list term itself, and the
 * lists it reads together (two for a paired list), each with its variable, its place `G` (a number on a verb list's
 * pair) and the members a hook leaves out.
 */
export type MemberRule = { rule: string; whole: string; lists: { ls: string; place: string; except: string[] }[] };

/** The member rule a goal line is, or undefined for a line that is none or has another condition of its own. */
export function memberRule(rule: string): MemberRule | undefined {
  const head = headOf(rule);
  if (!head.startsWith("holds(")) return undefined;
  const lists: (MemberRule["lists"][number] & { v: string })[] = [];
  let whole = head.slice("holds(".length, -1);
  for (const atom of bodyOf(rule)) {
    if (atom.startsWith("on(")) continue;
    const skip = /^(X\d*)!=(.*)$/.exec(atom);
    const list = skip && lists.find((l) => l.v === skip[1]);
    if (list) {
      list.except.push(skip[2]!);
      continue;
    }
    if (!atom.startsWith("member(")) return undefined;
    const [ls, v, place] = splitAtom(atom).args as [string, string, string];
    lists.push({ ls, v, place, except: [] });
  }
  if (!lists.length) return undefined;
  for (const { ls, v } of lists) whole = whole.replace(new RegExp(`\\b${v}\\b`, "g"), () => ls);
  return { rule, whole, lists: lists.map(({ ls, place, except }) => ({ ls, place, except })) };
}

/** The rule's claim with each member in its list's place, one term for each place; a paired list's members go together. Empty when a hook leaves out every member. */
export function memberTerms({ whole, lists }: MemberRule, lines: readonly string[]): string[] {
  const at = lists.map(({ ls, place, except }) => {
    const out = new Map<string, string>();
    for (const line of lines) {
      if (!line.startsWith(`member(${ls},`)) continue;
      const [, member, k] = splitAtom(line.slice(0, -1)).args as [string, string, string];
      if ((place === "G" || place === k) && !except.includes(member)) out.set(k, member);
    }
    return out;
  });
  const places = [...at[0]!.keys()].filter((k) => at.every((m) => m.has(k)));
  return places.map((k) => lists.reduce((t, l, i) => t.replaceAll(l.ls, at[i]!.get(k)!), whole));
}

// ── An *or* list's and a group's items ──────────────────────────────────────

/** The reading a list's key belongs to: the reading's id, or the id with the list's own number (`"t:0.0/l1"`). */
export const keyReading = (key: string): string => unquote(key).replace(/\/l\d+$/, "");

/** The keys of the lists whose items have a slot `i(Key, K)` and which are no group's: each a reading's id as a string. */
export function listKeys(slots: Iterable<string>): string[] {
  const keys = new Set<string>();
  for (const slot of slots) if (slot.startsWith('i("')) keys.add(splitAtom(slot).args[0]!);
  return [...keys];
}

/** The rules over the items of `key`, a list's key or a group's term: what the list says of them, or when the group holds. */
export function itemRules(lines: readonly string[], key: string): string[] {
  const names = [`i(${key},`, `some(${key})`, `noneof(${key})`, `notone(${key})`, `holds(${key})`, `holds(neg(${key}))`];
  return lines.filter((l) => !l.startsWith("fits(") && names.some((n) => l.includes(n)));
}

/** How many items the rules number. */
export function itemCount(rules: readonly string[], key: string): number {
  const start = `i(${key},`;
  const numbers = rules.flatMap((r) => r.split(start).slice(1).map((rest) => Number.parseInt(rest, 10)));
  return Math.max(0, ...numbers.filter((n) => !Number.isNaN(n)));
}

/**
 * Each rule over the items of `key` as text that names no reading and no claim: the key is `*`, item K is `order(K)`,
 * the switch `on(Id)` is dropped, and a claim the rule concludes is only `holds`, since its item says which. A choice
 * and the claim of the group itself (`holds(grp(..)) :- on(Id).`) are no rule over the items.
 */
export function itemShapes(rules: readonly string[], key: string, order: (k: number) => number = (k) => k): string[] {
  const id = JSON.stringify(key.startsWith('"') ? keyReading(key) : unquote(/"(?:[^"\\]|\\.)*"/.exec(key)?.[0] ?? '""'));
  const plain = (text: string): string =>
    text
      .replaceAll(key, "*")
      .replaceAll(id, "*id")
      .replace(/\bi\(\*,(\d+)\)/g, (_, k) => `i(*,${order(Number(k))})`)
      .replace(/\b([PN])(\d+)\b/g, (_, v, k) => `${v}${order(Number(k))}`);
  const out: string[] = [];
  for (const rule of rules) {
    if (rule.startsWith("{")) continue;
    const head = plain(headOf(rule));
    const body = bodyOf(rule).filter((a) => !a.startsWith("on(")).map(plain).sort();
    const own = head === "holds(*)" || head === "holds(neg(*))";
    if (own && !body.length) continue;
    out.push(`${head.startsWith("holds(") && !own ? "holds" : head} :- ${body.join(", ")}`);
  }
  return out.sort();
}

/** Whether every one of `asked` is among `held`, each as many times. */
export function within(asked: readonly string[], held: readonly string[]): boolean {
  const left = [...held];
  return asked.every((a) => {
    const at = left.indexOf(a);
    if (at >= 0) left.splice(at, 1);
    return at >= 0;
  });
}

/**
 * The items any one of which answers an *and/or* list, each with its sign (a denied clause is held when denied), or
 * undefined for another list: the list needs one of them (`noneof`), and holding one denies none of the rest, as it
 * would in a *pick one* list (set-joins.md#and-or-and-denying-a-whole-list).
 */
export function anyOneOf(rules: readonly string[], key: string): { k: number; sign: 1 | -1 }[] | undefined {
  const shapes = itemShapes(rules, key).map((s) => s.split(" :- ") as [string, string]);
  if (!shapes.some(([head, body]) => head === "clash(noneof(*))" && body === "not some(*)")) return undefined;
  const ones = shapes.filter(([head]) => head === "some(*)").map(([, body]) => body);
  if (!ones.length || shapes.some(([head, body]) => head !== "some(*)" && ones.includes(body))) return undefined;
  const out: { k: number; sign: 1 | -1 }[] = [];
  for (const one of ones) {
    const m = /^fits\((?:i\(\*,(\d+)\),P\d+|N\d+,i\(\*,(\d+)\))\), holds\([^ ]*\)$/.exec(one);
    if (!m) return undefined;
    out.push({ k: Number(m[1] ?? m[2]), sign: m[1] ? 1 : -1 });
  }
  return out;
}
