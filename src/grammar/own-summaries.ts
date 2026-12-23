// The bulk move of a page's agent summaries into the grammar files (grammar-tables.md#owned-text), `grammar-rows
// --own-summaries`: which row or entry owns each present summary sentence, which other rows name it, the order lists,
// and the cites and entries that go (`planOwnText`); what that changes in each file (`ownTextChanges`), which
// write-own-text.ts writes; and the coverage report, the summaries at a base commit beside those the render gives
// (`pairSentences`). Pure, with no Node API.
import { headingSummaries } from "../lint/agent-summaries.js";
import { quotesNormalized, splitTagged } from "../lint/grammar-absolutes.js";
import type { PageSections, Section } from "../lint/learning-order.js";
import { citesIn, normalizeQuote, splitAnchor } from "./check.js";
import { citesOf } from "./expand.js";
import { holders, summaryOnly, type Holder } from "./summary-only.js";
import { textRef, type OwnedSentence } from "./summary-text.js";
import type { AgentText, GrammarFile, OwnedVerdict, SummaryOrder } from "./types.js";

/** A noise or pending entry that quotes a summary, by its place in its file. */
export type SummaryEntry = { file: string; kind: "noise" | "pending"; index: number; anchor: string; quote: string; why: string };

/** A sentence with its owner (`at`, its place in the file) or the entry it comes from where no row owns it, the reasons of the pending entries that quote part of a row's sentence (`pending`), and the places of the other holders that quote it. */
export type PlannedSentence = OwnedSentence & { at?: string; entry?: SummaryEntry; pending?: string; sharedBy: { file: string; at: string }[] };

/** The cites of the `cite` array of the holder at `at` that go, by index, and the one that takes the first one's place when that goes. */
export type CiteDrop = { file: string; at: string; drop: number[]; first?: number };

/** What the move does on one page. */
export type OwnTextPlan = {
  page: string;
  /** The file that lists the page and holds its order lists: the one that judges its summaries now. */
  home: string;
  sections: { anchor: string; sentences: PlannedSentence[] }[];
  /** Sentences no row and no entry quotes: the write is refused while there is one. */
  unowned: { anchor: string; text: string }[];
  /** Entries that go because a row owns every sentence they quote, or another entry does. */
  droppedEntries: SummaryEntry[];
  cites: CiteDrop[];
  /** Quotes only the summary holds that no prose quote in the holder's cites stands in for: the row check fails each until it is rehomed. */
  rehome: { file: string; owner: string; anchor: string; quote: string }[];
};

const covers = (a: Holder, b: Holder): boolean => a === b || (b.file === a.file && b.within === a.owner) || (a.family !== undefined && b.source?.reads?.family === a.family);

/** The holder that owns a sentence: one that covers every other, else the first row that quotes the whole of it, else the first row. */
function ownerOf(quoting: readonly { holder: Holder; whole: boolean }[]): Holder {
  const all = quoting.map((q) => q.holder);
  return all.find((h) => all.every((o) => covers(h, o))) ?? quoting.find((q) => q.holder.row && q.whole)?.holder ?? all.find((h) => h.row) ?? all[0]!;
}

/** A sentence's first English words as a name (`near-misses-if`), so that a list still names it when another sentence comes before it; `taken` are the names its owner's other sentences there have. */
function sentenceName(says: string, taken: ReadonlySet<string>): string {
  const words = (says.replace(/`[^`]*`(?:\{[^}]*\})?/g, " ").toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => !["a", "an", "the"].includes(w));
  const base = words.slice(0, 3).join("-") || "forms";
  for (let n = 1; ; n++) {
    const name = n === 1 ? base : `${base}-${n}`;
    if (!taken.has(name)) return name;
  }
}

/** Plan the move of `page`'s agent summaries; `home` is the file that is to list the page. */
export function planOwnText(page: string, sections: PageSections & { markdown: string }, files: readonly GrammarFile[], home: string): OwnTextPlan {
  const { markdown } = sections;
  const lineAt = markdown.split("\n").reduce<number[]>((at, l) => [...at, at.at(-1)! + l.length + 1], [0]);
  const sectionOf = (anchor: string): Section | undefined => (splitAnchor(anchor).page === page ? sections.anchors.get(splitAnchor(anchor).id) : undefined);
  const all = files.flatMap(holders);
  const quotes = all.filter((h) => h.ownsText).flatMap((holder) =>
    citesIn(holder.value).flatMap((c) => {
      const section = sectionOf(c.anchor);
      return section && c.quote !== undefined ? [{ holder, section, q: normalizeQuote(c.quote) }] : [];
    }),
  );
  const entries = files.flatMap((f) =>
    (["noise", "pending"] as const).flatMap((kind) =>
      (f.summaries ? f.summaries[kind] : []).flatMap((v, index) => {
        const section = sectionOf(v.anchor);
        return section && "quote" in v ? [{ entry: { ...v, file: f.file, kind, index }, section, q: normalizeQuote(v.quote) }] : [];
      }),
    ),
  );
  const plan: OwnTextPlan = { page, home, sections: [], unowned: [], droppedEntries: [], cites: [], rehome: [] };
  const used = new Set<SummaryEntry>();
  const lines = markdown.split("\n");
  for (const h of headingSummaries(markdown)) {
    if (h.line === undefined) continue;
    const anchor = `${page}#${h.heading.id}`;
    const offset = lineAt[h.line]!;
    // The quotes into this section, or one that holds it; one into another section only where none of these matches.
    const nearest = <T extends { section: Section; q: string }>(list: readonly T[], norm: string): T[] => {
      const hits = list.filter((x) => quotesNormalized(x.q, norm));
      const near = hits.filter((x) => x.section.offset <= offset && offset < x.section.end);
      return near.length ? near : hits;
    };
    const sentences: PlannedSentence[] = [];
    for (const { text } of splitTagged(summaryBody(lines[h.line]!))) {
      const norm = normalizeQuote(text);
      const quoting = [...Map.groupBy(nearest(quotes, norm), (x) => x.holder)].map(([holder, qs]) => ({ holder, whole: qs.some((x) => x.q.includes(norm)) }));
      const said = nearest(entries, norm).map((x) => x.entry);
      const entry = said.find((e) => e.kind === "pending") ?? said[0];
      if (quoting.some((q) => q.holder.row) || (quoting.length && !entry)) {
        const own = ownerOf(quoting);
        // A holder of the owner's own name is not told apart by a `saidBy`, which names one.
        const others = quoting.map((q) => q.holder).filter((h) => h.file !== own.file || h.owner !== own.owner);
        const reasons = [...new Set(said.filter((e) => e.kind === "pending").map((e) => e.why))].join("; ");
        sentences.push({ anchor, says: text, file: own.file, owner: own.owner, at: own.at, kind: "row", ...(reasons ? { pending: reasons } : {}), sharedBy: others.map((h) => ({ file: h.file, at: h.at })) });
      } else if (entry) {
        used.add(entry);
        sentences.push({ anchor, says: text, file: entry.file, owner: entry.kind, kind: entry.kind, why: entry.why, entry, sharedBy: [] });
      } else plan.unowned.push({ anchor, text });
    }
    for (const same of Map.groupBy(sentences, (s) => `${s.file}\n${s.owner}`).values()) {
      if (same.length < 2) continue;
      const taken = new Set<string>();
      for (const s of same) taken.add((s.name = sentenceName(s.says, taken)));
    }
    plan.sections.push({ anchor, sentences });
  }
  plan.droppedEntries = entries.map((e) => e.entry).filter((e) => !used.has(e));

  const only = (c: { anchor: string; quote?: string }): boolean => {
    const section = sectionOf(c.anchor);
    return section !== undefined && c.quote !== undefined && summaryOnly(sections, section, c.quote);
  };
  for (const { file, owner, at, value, source, within } of all) {
    const held = "cite" in value && Array.isArray(value.cite) ? (value.cite as { anchor: string; quote?: string }[]) : [];
    // A member's cites follow its row's, so a prose quote of the row's stands in for one of the member's.
    const inherited = within === undefined ? [] : citesOf(source?.cite);
    const prose = (anchor: string) => (c: { anchor: string; quote?: string }): boolean => c.quote !== undefined && !only(c) && sectionOf(c.anchor) === sectionOf(anchor);
    const drop = held.flatMap((c, i) => (only(c) && [...held, ...inherited].some(prose(c.anchor)) ? [i] : []));
    const first = drop[0] === 0 ? held.findIndex(prose(held[0]!.anchor)) : -1;
    if (drop.length) plan.cites.push({ file, at, drop, ...(first < 0 ? {} : { first }) });
    const gone = new Set<object>(drop.map((i) => held[i]!));
    const rest = { ...value, ...(held.length ? { cite: held.filter((c) => !gone.has(c)) } : {}) };
    for (const c of citesIn(rest)) if (only(c)) plan.rehome.push({ file, owner, anchor: c.anchor, quote: c.quote! });
  }
  return plan;
}

/** What the move writes in one file. */
export type FileChange = {
  /** The entries each owner's `agentText` gains, by its place in the file. */
  texts: Map<string, AgentText[]>;
  cites: CiteDrop[];
  /** What each summary entry becomes, by kind and index: its sentences, or nothing. */
  entries: Map<string, OwnedVerdict[]>;
  rendered: string[];
  order: SummaryOrder[];
};

export const entryKey = (e: Pick<SummaryEntry, "kind" | "index">): string => `${e.kind} ${e.index}`;

/** The plans' changes by file. */
export function ownTextChanges(plans: readonly OwnTextPlan[]): Map<string, FileChange> {
  const out = new Map<string, FileChange>();
  const of = (file: string): FileChange => {
    const held = out.get(file) ?? { texts: new Map(), cites: [], entries: new Map(), rendered: [], order: [] };
    out.set(file, held);
    return held;
  };
  const text = (file: string, at: string, t: AgentText) => of(file).texts.set(at, [...(of(file).texts.get(at) ?? []), t]);
  for (const plan of plans) {
    for (const e of plan.droppedEntries) of(e.file).entries.set(entryKey(e), []);
    for (const { sentences } of plan.sections)
      for (const s of sentences) {
        const own = { anchor: s.anchor, says: s.says, ...(s.name === undefined ? {} : { name: s.name }) };
        if (s.entry) of(s.file).entries.set(entryKey(s.entry), [...(of(s.file).entries.get(entryKey(s.entry)) ?? []), { ...own, why: s.entry.why }]);
        else text(s.file, s.at!, { ...own, ...(s.pending === undefined ? {} : { pending: s.pending }) });
        for (const by of s.sharedBy) text(by.file, by.at, { anchor: s.anchor, saidBy: textRef(s, by.file) });
      }
    for (const c of plan.cites) {
      // One drop per owner: a row may quote the summaries of more than one page.
      const { cites } = of(c.file);
      const at = cites.findIndex((x) => x.at === c.at);
      if (at < 0) cites.push(c);
      else cites[at] = { ...cites[at]!, ...c, drop: [...cites[at]!.drop, ...c.drop].sort((a, b) => a - b) };
    }
    of(plan.home).rendered.push(plan.page);
    of(plan.home).order.push(...plan.sections.filter((s) => s.sentences.length).map((s) => ({ anchor: s.anchor, order: s.sentences.map((x) => textRef(x, plan.home)) })));
  }
  return out;
}

/** The text of a summary line, its fragment tags kept. */
export const summaryBody = (line: string): string => line.trim().replace(/^<!-- Agent summary:\s*/, "").replace(/\s*-->$/, "");

/** A page's summary sentences by heading id, tags kept. */
export function sentencesByHeading(markdown: string): Map<string, string[]> {
  const lines = markdown.split("\n");
  return new Map(headingSummaries(markdown).flatMap((h) => (h.line === undefined ? [] : [[h.heading.id, splitTagged(summaryBody(lines[h.line]!)).map((s) => s.text)] as const])));
}

/** One line of the coverage report: a sentence both sides have (`same`), one worded anew (`reworded`), one only at the base (`lost`) or only in the render (`new`). */
export type SentencePair = { kind: "same" | "reworded" | "lost" | "new"; base?: string; now?: string };

const REWORDED = 0.5;
const wordsIn = (text: string): Set<string> => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
/** How far two sentences share their words, from 0 to 1 (Dice). */
function likeness(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  const shared = [...a].filter((w) => b.has(w)).length;
  return a.size + b.size ? (2 * shared) / (a.size + b.size) : 0;
}

/** One section's sentences at the base beside those of the render, compared apart from whitespace: the equal ones, then the likeliest pairs that share half their words. */
export function pairSentences(base: readonly string[], now: readonly string[]): SentencePair[] {
  const plain = (s: string) => s.replace(/\s+/g, " ").trim();
  const left = new Map(now.map((text, i) => [i, plain(text)]));
  const match = new Map<number, number>();
  const take = (b: number, n: number) => {
    match.set(b, n);
    left.delete(n);
  };
  base.forEach((text, b) => {
    const n = [...left].find(([, t]) => t === plain(text))?.[0];
    if (n !== undefined) take(b, n);
  });
  const equal = new Set(match.keys());
  const scored = base
    .flatMap((text, b) => (equal.has(b) ? [] : [...left].map(([n, t]) => ({ b, n, score: likeness(wordsIn(text), wordsIn(t)) }))))
    .filter((x) => x.score >= REWORDED)
    .sort((x, y) => y.score - x.score);
  for (const { b, n } of scored) if (!match.has(b) && left.has(n)) take(b, n);
  return [
    ...base.map((text, b): SentencePair => {
      const n = match.get(b);
      return n === undefined ? { kind: "lost", base: text } : { kind: equal.has(b) ? "same" : "reworded", base: text, now: now[n]! };
    }),
    ...[...left.keys()].map((n): SentencePair => ({ kind: "new", now: now[n]! })),
  ];
}
