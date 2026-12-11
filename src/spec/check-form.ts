/**
 * Checks on form (ageben-spec.md#checks): a sentence that did not read whole, a sentence whose round trip says the
 * reading may miss part of its meaning, and a name used before its glossary sentence. Each is a query over the spec's
 * log of readings and its IR records; none walks the parse tree.
 */
import type { Reading, Term } from "../interpret/types.js";
import type { Check, Finding, SpecFile, SpecSentence } from "./types.js";

/** Keys a reading walk never follows: the parse tree, a pronoun's antecedent and a resumed hook (another sentence's terms), and a short reply's people. */
const SKIP = new Set(["source", "antecedent", "resumed", "people", "head", "word", "words", "join"]);

/** Every object a reading holds, itself included, depth first; each once. */
function walk(root: unknown, visit: (node: Record<string, unknown>) => void, seen = new Set<unknown>()): void {
  if (root === null || typeof root !== "object" || seen.has(root)) return;
  seen.add(root);
  if (Array.isArray(root)) {
    for (const item of root) walk(item, visit, seen);
    return;
  }
  const node = root as Record<string, unknown>;
  visit(node);
  for (const [key, value] of Object.entries(node)) if (!SKIP.has(key)) walk(value, visit, seen);
}

/** The readings of each sentence the log took, by sentence, in file order. */
function readingsBySentence(spec: SpecFile): [SpecSentence, Reading[]][] {
  const byTurn = new Map(spec.log.entries.map((e) => [e.at, e.readings]));
  return spec.sentences.flatMap((s) => {
    const readings = byTurn.get(s.turn);
    return readings ? [[s, readings] as [SpecSentence, Reading[]]] : [];
  });
}

/** A reading and every reading nested in it (a condition, a quote, a clause-join member, an aside). */
function allReadings(readings: readonly Reading[]): Reading[] {
  const out: Reading[] = [];
  walk(readings, (node) => {
    if ("claim" in node && Array.isArray(node["unread"]) && Array.isArray(node["unordered"])) out.push(node as unknown as Reading);
  });
  return out;
}

const frameName = (f: Reading["unordered"][number][number]): string => `${f.family} ${f.construction}`;

/**
 * `unparsed`, fail: a sentence the log rejected; a reading with a construction the reader could not place (`unread`);
 * a reading whose `unordered` holds a pair of frames, two meanings on one tree that no rule orders.
 */
export const unparsed: Check = (spec) => {
  const findings: Finding[] = spec.rejected.map((r) => ({ check: "unparsed", level: "fail", ids: [r.id], message: `does not read: ${r.error}` }));
  for (const [sentence, readings] of readingsBySentence(spec)) {
    for (const reading of allReadings(readings)) {
      for (const u of reading.unread) {
        const word = u.word ? ` \`${u.word.raw}\`` : "";
        findings.push({ check: "unparsed", level: "fail", ids: [sentence.id], message: `unread${word}: ${u.construction} (${u.reason})` });
      }
      for (const [a, b] of reading.unordered) {
        findings.push({ check: "unparsed", level: "fail", ids: [sentence.id], message: `two meanings: ${frameName(a)} and ${frameName(b)} are unordered` });
      }
    }
  }
  return findings;
};

/**
 * `incomplete`: warn when the round trip gives `different` or `gap:missingValue`, so the reading may not hold the
 * sentence's whole meaning; note on another gap or a skipped trip.
 */
export const incomplete: Check = (_spec, records) =>
  records.flatMap((record): Finding[] => {
    const { verdict, detail, path } = record.trip;
    const why = detail ?? path;
    const message = `round trip ${verdict}${why ? `: ${why}` : ""}`;
    if (verdict === "different" || verdict === "gap:missingValue") return [{ check: "incomplete", level: "warn", ids: [record.id], message }];
    if (verdict.startsWith("gap:") || verdict.startsWith("skipped:")) return [{ check: "incomplete", level: "note", ids: [record.id], message }];
    return [];
  });

/** The name a term gives, when it is a name (`-n`), as its root. */
const nameOf = (term: Term | undefined): string | undefined =>
  term?.kind === "thing" && term.named && term.values?.["ending"] === "n" ? term.root : undefined;

/** Every name the readings use, anywhere in them: its root, to the word that first spells it. */
function namesUsed(readings: readonly Reading[]): Map<string, string> {
  const names = new Map<string, string>();
  walk(readings, (node) => {
    const term = node as Term;
    const name = nameOf(term);
    if (name !== undefined && term.kind === "thing" && !names.has(name)) names.set(name, term.head.raw);
  });
  return names;
}

/**
 * The names a reading's claim introduces (predication.md): a name on `/z/` with no verb and a `/ɡ/` predicate, which is
 * classification (`zazozon godozel.`) or, through `gorel`, identity (`zalazun gorel blazozon.`); and the `bl-` label of
 * an identity predicate (`zagayul gorel blalazun.`). The reading gives a kind word and a property word on `/ɡ/` the same
 * shape (`slot:adj`), so a property predicate (`zazozon gelazem.`) counts as an introduction too.
 */
function namesIntroduced(reading: Reading): string[] {
  const { verb, roles, predicate } = reading.claim;
  if (verb || predicate.length === 0) return [];
  const names: string[] = [];
  const subject = nameOf(roles.z);
  if (subject !== undefined) names.push(subject);
  for (const term of predicate) {
    for (const detail of ("details" in term ? term.details : undefined) ?? []) if (detail.key.startsWith("overlay:identity")) names.push(...[nameOf(detail.hosted)].filter((n) => n !== undefined));
  }
  return names;
}

/** `nameBeforeGlossary`, fail: a name (`-n`) used in a sentence before the first sentence that introduces it, in log order. */
export const nameBeforeGlossary: Check = (spec) => {
  const findings: Finding[] = [];
  const introduced = new Set<string>();
  const early = new Map<string, string[]>();
  const spelled = new Map<string, string>();
  for (const [sentence, readings] of readingsBySentence(spec)) {
    const here = readings.flatMap(namesIntroduced);
    for (const [name, word] of namesUsed(readings)) {
      if (!spelled.has(name)) spelled.set(name, word);
      if (introduced.has(name) || here.includes(name)) continue;
      early.set(name, [...(early.get(name) ?? []), sentence.id]);
    }
    for (const name of here) introduced.add(name);
  }
  for (const [name, ids] of early) {
    const word = spelled.get(name) ?? name;
    const message = introduced.has(name)
      ? `the name \`${word}\` is used before its glossary sentence`
      : `the name \`${word}\` has no glossary sentence`;
    findings.push({ check: "nameBeforeGlossary", level: "fail", ids, message });
  }
  return findings;
};

/** The checks on form, in the order of ageben-spec.md#checks. */
export const formChecks: Check[] = [unparsed, incomplete, nameBeforeGlossary];
