// Agent summary text the grammar files own (grammar-tables.md#owned-text): each sentence of a stage page's agent
// summaries is a literal on the row that states it (`agentText`), or, where no row does, in the file's
// `summaries.texts` with its kind and why, and a file's order lists put a section's sentences in order.
// `grammar-rows --render --write` writes each heading's summary line on every stage page from them (placeBlocks,
// render.ts), and no hand edit of the line stands. Other pages keep summaries written by hand.
//
// It reads the files as written (`GRAMMAR_SOURCES`): a set row or a folded group owns its text once, not once per
// member row. Pure, with no Node API.
import { bandLessons } from "../../docs/grammar/.vitepress/lib/reading-order.js";
import { stripFormTags } from "../forms/form-tag.js";
import { sidebarPage } from "../lint/learning-order.js";
import { MEMBER, sideString } from "./expand.js";
import { adviceText, homeByName, HomeNameError, type HomeKind } from "./summary-homes.js";
import type { AgentText, ConstructionRow, GrammarFile, NoiseKind, OwnedText, PairException } from "./types.js";

/** Every stage page, by its file name: the pages whose agent summaries are rendered. */
export const STAGE_PAGES: ReadonlySet<string> = new Set(bandLessons.flatMap((band) => band.items.map((item) => sidebarPage(item.link))));

/** A pair exception's row name: `pair OVER/UNDER`. */
export const pairName = (r: Pick<PairException, "over" | "under">): string => `pair ${sideString(r.over)}/${sideString(r.under)}`;

/** One sentence a grammar file owns: the owner (a row's id, `family F`, `pair OVER/UNDER`, `noise` or `pending`), its text with its fragment tags, what a noise sentence is about, and why no row, or no field of the row, states it. */
export type OwnedSentence = OwnedText & { file: string; owner: string; kind: "row" | "noise" | "pending" | HomeKind; about?: NoiseKind; home?: string; why?: string; pending?: string };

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

/** The sentences the rows' reader notes and choice advice give, each under `reader ROW` or `choose ROW` (summary-homes.ts). */
function homeSentences(file: GrammarFile): OwnedSentence[] {
  const of = (owner: string, r: Pick<ConstructionRow, "reader" | "choose">): OwnedSentence[] => [
    ...(typeof r.reader === "object" ? r.reader.says.map((t): OwnedSentence => ({ ...t, file: file.file, owner: `reader ${owner}`, kind: "reader" })) : []),
    ...(r.choose ?? []).map((a): OwnedSentence => ({ anchor: a.anchor, says: adviceText(a), ...(a.name === undefined ? {} : { name: a.name }), file: file.file, owner: `choose ${owner}`, kind: "choose" })),
  ];
  return (file.constructions ?? []).flatMap((r) => [...of(r.id, r), ...Object.entries(r.members ?? {}).flatMap(([key, own]) => of((r.memberId ?? r.id).split(MEMBER).join(key), own))]);
}

/** Every sentence the files own, in file order. */
export function ownedSentences(files: readonly GrammarFile[]): OwnedSentence[] {
  return files.flatMap((f) => [
    ...textOwners(f).flatMap(({ owner, texts }) => texts.flatMap((t): OwnedSentence[] => ("says" in t ? [{ ...t, file: f.file, owner, kind: "row" }] : []))),
    ...homeSentences(f),
    ...(f.summaries?.texts ?? []).map((t): OwnedSentence => ({ ...t, file: f.file, owner: t.kind })),
  ]);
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

/** Why a name gives no sentence of a home, or undefined where it gives one. */
function nameProblem(ref: string, files: readonly GrammarFile[]): string | undefined {
  try {
    return homeByName(ref, files) ? undefined : "no row has it there";
  } catch (e) {
    if (e instanceof HomeNameError) return e.message;
    throw e;
  }
}

export type SummaryTextProblem = { file: string; entry: string; message: string };

const pageOf = (anchor: string): string => anchor.slice(0, Math.max(anchor.indexOf("#"), 0));

/** What is wrong with the files' owned text and order lists; whether an anchor's heading exists is the cite check's and the render's to say. */
export function summaryTextProblems(files: readonly GrammarFile[], stagePages: ReadonlySet<string> = STAGE_PAGES): SummaryTextProblem[] {
  const out: SummaryTextProblem[] = [];
  const sentences = ownedSentences(files);
  const at = Map.groupBy(sentences, (s) => s.anchor);
  for (const s of sentences) {
    const problem = (message: string) => out.push({ file: s.file, entry: textRef(s, s.file), message: `${s.anchor}: ${message}` });
    if (!stagePages.has(pageOf(s.anchor))) problem("owns summary text on a page that is no stage page, whose summaries are written by hand");
    if (!s.says.trim() || s.says !== s.says.trim() || s.says.includes("\n")) problem("`says` is one line with no space at its ends");
    if (s.says.includes("-->") || s.says.includes("<!--")) problem("`says` would end or open the HTML comment");
    if (s.name !== undefined && !/^[\w-]+$/.test(s.name)) problem(`the name \`${s.name}\` is not letters, digits and hyphens`);
    if (s.kind === "row" ? s.pending?.trim() === "" : (s.kind === "noise" || s.kind === "pending") && !s.why?.trim()) problem("says no why");
  }
  for (const f of files) {
    const problem = (entry: string, message: string) => out.push({ file: f.file, entry, message });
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
    const home = orders.find((other) => pageOf(other.anchor) === pageOf(o.anchor))!.file;
    if (home !== o.file) problem(`${home} orders the page's other sections: one file orders a page`);
    const refs = byRef(at.get(o.anchor) ?? [], o.file, (ref) => problem(`two sentences there are ${ref}: give each a \`name\``));
    // A home that is to replace an owned sentence waits outside the list until it does (`UnbackedText.home`).
    const waiting = new Set<string>();
    for (const s of refs.values()) {
      if (s.home === undefined || s.home === "drop") continue;
      waiting.add(s.home);
      const wrong = refs.has(s.home) ? undefined : nameProblem(s.home, files);
      if (wrong) problem(`${textRef(s, o.file)} names the home ${s.home}: ${wrong}`);
    }
    const seen = new Set<string>();
    for (const ref of o.order) {
      const named = refs.has(ref) || !/^(cue|near) /.test(ref) ? undefined : nameProblem(ref, files);
      if (seen.has(ref)) problem(`names ${ref} twice`);
      else if (/^(cue|near) /.test(ref)) {
        if (named) problem(`names ${ref}: ${named}`);
      }
      else if (!refs.has(ref)) problem(`names ${ref}, which owns no one sentence there`);
      seen.add(ref);
    }
    for (const ref of refs.keys()) if (!seen.has(ref) && !waiting.has(ref)) problem(`leaves out ${ref}, which owns a sentence there`);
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
          const home = homeByName(ref, files);
          const s = home ? { ...home, anchor, file: f.file, owner: ref } : refs.get(ref);
          if (!s) throw new Error(`${f.file}: the order list of ${anchor} names ${ref}, which owns no one sentence there`);
          return s;
        }),
      );
    }
  return out;
}

/** A summary line from its sentences. */
export const summaryLine = (sentences: readonly { says: string }[]): string => `<!-- Agent summary: ${sentences.map((s) => s.says).join(" ")} -->`;

/** A stage page's summary lines by anchor id ({@link pageSentences}), a section with no sentence left out; undefined for any other page. */
export function renderedSummaries(page: string, files: readonly GrammarFile[], stagePages: ReadonlySet<string> = STAGE_PAGES): Map<string, string> | undefined {
  if (!stagePages.has(page)) return undefined;
  return new Map([...pageSentences(page, files)].flatMap(([id, own]) => (own.length ? [[id, summaryLine(own)] as const] : [])));
}

/** The text a stamp takes in from a row a stage page shows: each sentence it owns, its fragment tags out. */
export const stampedTexts = (owner: string, texts: readonly AgentText[] | undefined): [string, string, string][] =>
  (texts ?? []).flatMap((t): [string, string, string][] => ("says" in t ? [[owner, t.anchor, stripFormTags(t.says)]] : []));
