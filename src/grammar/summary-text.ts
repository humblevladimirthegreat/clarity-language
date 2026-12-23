// Agent summary text the grammar files own (grammar-tables.md#owned-text): each sentence of a page's agent summaries
// is a literal on the row that states it (`agentText`), or on the noise or pending entry that says why no row does
// (`summaries.noise`, `summaries.pending`), and a file's order lists put a section's sentences in order. On a page
// some file lists in `summaries.rendered`, `grammar-rows --render --write` writes each heading's summary line from
// them (placeBlocks, render.ts), and no hand edit of the line stands.
//
// It reads the files as written (`GRAMMAR_SOURCES`): a set row or a folded group owns its text once, not once per
// member row. Pure, with no Node API.
import { stripFormTags } from "../forms/form-tag.js";
import { MEMBER, sideString } from "./expand.js";
import type { AgentText, GrammarFile, OwnedText, PairException } from "./types.js";

/** A pair exception's row name: `pair OVER/UNDER`. */
export const pairName = (r: Pick<PairException, "over" | "under">): string => `pair ${sideString(r.over)}/${sideString(r.under)}`;

/** One sentence a grammar file owns: the owner (a row's id, `family F`, `pair OVER/UNDER`, `noise` or `pending`), and its text with its fragment tags. */
export type OwnedSentence = OwnedText & { file: string; owner: string; kind: "row" | "noise" | "pending"; why?: string };

/** The owners of a file's agent text, by name, each with its entries: its rows as written, a folded group's members, families and pair exceptions. */
export function textOwners(file: GrammarFile): { owner: string; texts: readonly AgentText[] }[] {
  const rows = (file.constructions ?? []).flatMap((r) => [
    { owner: r.id, texts: r.agentText ?? [] },
    ...Object.entries(r.members ?? {}).map(([key, own]) => ({ owner: (r.memberId ?? r.id).split(MEMBER).join(key), texts: own.agentText ?? [] })),
  ]);
  return [
    ...(file.wordRules ?? []).map((r) => ({ owner: r.id, texts: r.agentText ?? [] })),
    ...rows,
    ...(file.families ?? []).map((r) => ({ owner: `family ${r.family}`, texts: r.agentText ?? [] })),
    ...(file.pairExceptions ?? []).map((r) => ({ owner: pairName(r), texts: r.agentText ?? [] })),
  ].filter((o) => o.texts.length > 0);
}

/** Every sentence the files own, in file order. */
export function ownedSentences(files: readonly GrammarFile[]): OwnedSentence[] {
  return files.flatMap((f) => [
    ...textOwners(f).flatMap(({ owner, texts }) => texts.flatMap((t): OwnedSentence[] => ("says" in t ? [{ ...t, file: f.file, owner, kind: "row" }] : []))),
    ...(["noise", "pending"] as const).flatMap((kind) =>
      (f.summaries ? f.summaries[kind] : []).flatMap((v): OwnedSentence[] => ("says" in v ? [{ ...v, file: f.file, owner: kind, kind }] : [])),
    ),
  ]);
}

/** The pages whose agent summaries are rendered, each with the files that list it. */
export function renderedPages(files: readonly GrammarFile[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const f of files) for (const page of f.summaries?.rendered ?? []) out.set(page, [...(out.get(page) ?? []), f.file]);
  return out;
}

/** How a list or a `saidBy` in `from` names a sentence: its owner, `#NAME` where it has a name, and ` (FILE)` where another file holds it. */
export const textRef = (s: Pick<OwnedSentence, "owner" | "name" | "file">, from: string): string => `${s.owner}${s.name === undefined ? "" : `#${s.name}`}${s.file === from ? "" : ` (${s.file})`}`;

/** The sentences of one section as `from` names them; a name two of them share is left out of the map and given to `twice`. */
function byRef(sentences: readonly OwnedSentence[], from: string, twice?: (ref: string) => void): Map<string, OwnedSentence> {
  const out = new Map<string, OwnedSentence>();
  const shared = new Set<string>();
  for (const s of sentences) {
    const ref = textRef(s, from);
    if (out.has(ref)) shared.add(ref);
    out.set(ref, s);
  }
  for (const ref of shared) {
    out.delete(ref);
    twice?.(ref);
  }
  return out;
}

export type SummaryTextProblem = { file: string; entry: string; message: string };

const pageOf = (anchor: string): string => anchor.slice(0, Math.max(anchor.indexOf("#"), 0));

/** What is wrong with the files' owned text, order lists and listed pages; whether an anchor's heading exists is the cite check's and the render's to say. */
export function summaryTextProblems(files: readonly GrammarFile[]): SummaryTextProblem[] {
  const out: SummaryTextProblem[] = [];
  const pages = renderedPages(files);
  const sentences = ownedSentences(files);
  const at = Map.groupBy(sentences, (s) => s.anchor);
  for (const [page, by] of pages) if (by.length > 1) out.push({ file: by[1]!, entry: `rendered ${page}`, message: `${by[0]} lists the page too: one file lists a page` });
  for (const s of sentences) {
    const problem = (message: string) => out.push({ file: s.file, entry: textRef(s, s.file), message: `${s.anchor}: ${message}` });
    if (!pages.has(pageOf(s.anchor))) problem("owns summary text on a page that no file lists in `summaries.rendered`");
    if (!s.says.trim() || s.says !== s.says.trim() || s.says.includes("\n")) problem("`says` is one line with no space at its ends");
    if (s.says.includes("-->") || s.says.includes("<!--")) problem("`says` would end or open the HTML comment");
    if (s.name !== undefined && !/^[\w-]+$/.test(s.name)) problem(`the name \`${s.name}\` is not letters, digits and hyphens`);
    if (s.kind !== "row" && !s.why?.trim()) problem("says no why");
  }
  for (const f of files) {
    const problem = (entry: string, message: string) => out.push({ file: f.file, entry, message });
    for (const page of f.summaries?.judged ?? []) if (pages.has(page)) problem(`judged ${page}`, "the page's summaries are rendered, so none is judged: take it out of `summaries.judged`");
    for (const kind of ["noise", "pending"] as const)
      for (const v of f.summaries ? f.summaries[kind] : []) if ("quote" in v && pages.has(pageOf(v.anchor))) problem(`${kind} ${v.anchor}`, "the page's summaries are rendered: the entry owns its sentence with `says`, it quotes none");
    for (const { owner, texts } of textOwners(f))
      for (const t of texts) {
        if (!("saidBy" in t)) continue;
        const said = byRef((at.get(t.anchor) ?? []).filter((s) => s.kind === "row"), f.file).get(t.saidBy);
        if (!said) problem(owner, `${t.anchor}: \`saidBy\` names ${t.saidBy}, which is no one sentence a row owns there`);
        else if (said.file === f.file && said.owner === owner) problem(owner, `${t.anchor}: \`saidBy\` names the row's own sentence`);
      }
  }
  const orders = files.flatMap((f) => (f.summaries?.order ?? []).map((o) => ({ ...o, file: f.file })));
  for (const o of orders) {
    const problem = (message: string) => out.push({ file: o.file, entry: `order ${o.anchor}`, message });
    if (orders.find((other) => other.anchor === o.anchor) !== o) {
      problem("the section has an order list already: one list names every sentence of a section");
      continue;
    }
    if (!pages.get(pageOf(o.anchor))?.includes(o.file)) problem("the order lists of a page sit in the file that lists it in `summaries.rendered`");
    const refs = byRef(at.get(o.anchor) ?? [], o.file, (ref) => problem(`two sentences there are ${ref}: give each a \`name\``));
    const seen = new Set<string>();
    for (const ref of o.order) {
      if (seen.has(ref)) problem(`names ${ref} twice`);
      else if (!refs.has(ref)) problem(`names ${ref}, which owns no one sentence there`);
      seen.add(ref);
    }
    for (const ref of refs.keys()) if (!seen.has(ref)) problem(`leaves out ${ref}, which owns a sentence there`);
  }
  for (const [anchor, own] of at) if (!orders.some((o) => o.anchor === anchor)) out.push({ file: own[0]!.file, entry: textRef(own[0]!, own[0]!.file), message: `${anchor}: no order list names the section's sentences` });
  return out;
}

/** The sentences of each section of a page by its anchor id, in the order its list gives; a ref the check would fail throws. */
export function pageSentences(page: string, files: readonly GrammarFile[]): Map<string, OwnedSentence[]> {
  const sentences = ownedSentences(files);
  const out = new Map<string, OwnedSentence[]>();
  for (const f of files)
    for (const { anchor, order } of f.summaries?.order ?? []) {
      if (pageOf(anchor) !== page) continue;
      const refs = byRef(sentences.filter((s) => s.anchor === anchor), f.file);
      out.set(
        anchor.slice(page.length + 1),
        order.map((ref) => {
          const s = refs.get(ref);
          if (!s) throw new Error(`${f.file}: the order list of ${anchor} names ${ref}, which owns no one sentence there`);
          return s;
        }),
      );
    }
  return out;
}

/** A summary line from its sentences. */
export const summaryLine = (sentences: readonly { says: string }[]): string => `<!-- Agent summary: ${sentences.map((s) => s.says).join(" ")} -->`;

/** A listed page's summary lines by anchor id ({@link pageSentences}), a section with no sentence left out; undefined for a page no file lists. */
export function renderedSummaries(page: string, files: readonly GrammarFile[]): Map<string, string> | undefined {
  if (!renderedPages(files).has(page)) return undefined;
  return new Map([...pageSentences(page, files)].flatMap(([id, own]) => (own.length ? [[id, summaryLine(own)] as const] : [])));
}

/** The text a stamp takes in from a row a listed page shows: each sentence it owns on a listed page, its fragment tags out. */
export const stampedTexts = (owner: string, texts: readonly AgentText[] | undefined, pages: ReadonlySet<string> | ReadonlyMap<string, unknown>): [string, string, string][] =>
  (texts ?? []).flatMap((t): [string, string, string][] => ("says" in t && pages.has(pageOf(t.anchor)) ? [[owner, t.anchor, stripFormTags(t.says)]] : []));
