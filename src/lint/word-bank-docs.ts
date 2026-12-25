/**
 * Checkpoint word banks: legacy **Roots used here** tables, and the **New words** / **Review**
 * bank of a converted `### Practice` checkpoint (docs/meta/translation-exercises.md#vocab-table).
 * English must be a lexicon / overlay / morph sense for that Ageben spelling, and a bank lists
 * exactly the content roots its drills use.
 */
import { closedDerived } from "../closed-roots.js";
import { pronounRoot } from "../parse/pronoun-parts.js";
import { classify, lexiconContentRoots, type ClassifyTables } from "../parse/classify.js";
import { derivedHookGloss, hookCompoundCode, readHookCompound } from "../forms/hook-compounds.js";
import { senseFormEnding, senseFormRoot, type OverlayKind } from "../lexicon-search.js";
import { senseLabel } from "../parse/morph-gloss-labels.js";
import { parseWord, WordParseError } from "../forms/word.js";
import { lineNumberAt } from "../retie/tokens.js";
import { fillSelf, hasSelfSlot } from "../learner-name.js";
import { collectPageSpans, CORPUS_PARSER } from "../find/examples.js";
import { practiceRanges } from "./practice-sections.js";
import { normalizeEnglish } from "../lexicon-published-lint.js";
import { bankRows, practiceBank, findRootsTable, decodeEntities, isForeignPayload, foreignPayload, drillStartOf, vocabUses, bankRoots } from "./word-bank-tables.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { memberSpelling } from "../forms/set-jobs.js";

export type WordBankFinding = {
  line: number;
  ageben: string;
  english: string;
  column: "Ageben" | "Same root as";
  expected: string[];
  detail: string;
};

export function lintWordBankMarkdown(
  text: string,
  tables: ClassifyTables,
): WordBankFinding[] {
  const findings: WordBankFinding[] = [];
  const lines = text.split(/\r?\n/);
  for (const range of practiceRanges(lines)) {
    const rows = range.converted
      ? bankRows(practiceBank(lines, range))
      : (findRootsTable(lines, range.start, range.end)?.rows ?? []);
    for (const row of rows) {
      const line = lineNumberAt(text, lineIndexToCharIndex(text, row.lineIndex));
      if (row.ageben && row.english) {
        const hit = checkPair(row.ageben, row.english, tables, "Ageben");
        if (hit) findings.push({ ...hit, line });
      }
      if (row.sameAgeben && row.sameEnglish) {
        const hit = checkPair(row.sameAgeben, row.sameEnglish, tables, "Same root as");
        if (hit) findings.push({ ...hit, line });
      }
    }
  }
  return findings;
}

function checkPair(
  ageben: string,
  english: string,
  tables: ClassifyTables,
  column: "Ageben" | "Same root as",
): Omit<WordBankFinding, "line"> | null {
  const surface = decodeEntities(ageben).replace(/[.,!?]+$/, "");
  const got = normalizeEnglish(english);
  if (!got) return null;

  // The learner's own name (`SELFn`) is not a lexicon word; its English is *your name*.
  if (hasSelfSlot(surface)) {
    if (got === normalizeEnglish("your name")) return null;
    return { ageben: surface, english, column, expected: ["your name"], detail: "SELF row English must be *your name*" };
  }

  let morph;
  try {
    morph = parseWord(surface, tables.wordParser);
  } catch (error) {
    if (error instanceof WordParseError) {
      return {
        ageben: surface,
        english,
        column,
        expected: [],
        detail: "does not parse",
      };
    }
    throw error;
  }

  if (isForeignPayload(morph.family)) {
    const payload = foreignPayload(morph.family);
    if (payload && normalizeEnglish(payload) === got) return null;
    return {
      ageben: surface,
      english,
      column,
      expected: payload ? [payload] : [],
      detail: "foreign English must match the payload",
    };
  }

  const allowed = allowedSenses(morph, tables);
  if (allowed.all.has(got) || allowed.hostLemmas.has(got)) return null;
  if (specialPronounEnglish(morph) === got) return null;
  return {
    ageben: surface,
    english,
    column,
    expected: [...allowed.all].sort(),
    detail: "English is not a lexicon / overlay sense for this spelling",
  };
}

// A bank may give the speaker / listener special as plain *I* / *you* as well as
// *speaker* / *listener* (translation-exercises.md#vocab-table).
const specialBankEnglish = closedDerived(
  (): Record<string, string> => ({
    [pronounRoot("speaker")]: "i",
    [pronounRoot("listener")]: "you",
  }),
);

function specialPronounEnglish(morph: ReturnType<typeof parseWord>): string | undefined {
  if (morph.ending !== ENDING.named || morph.family.kind !== "content" || morph.family.roots.length !== 1) return undefined;
  return specialBankEnglish()[morph.family.roots[0]!];
}

function allowedSenses(
  morph: ReturnType<typeof parseWord>,
  tables: ClassifyTables,
): { all: Set<string>; hostLemmas: Set<string> } {
  const all = new Set<string>();
  const hostLemmas = new Set<string>();
  const word = classify(morph, tables);
  add(all, senseLabel(word, tables)?.split("-x-").join("-"));
  // **-ln** is one thing the name applies to: *an Azawan* (proper-names.md#name-instance--ln).
  if (morph.ending === ENDING.nameInstance) {
    const name = senseLabel(word, tables)?.replace(/\.instance$/, "").split("-x-").join("-");
    add(all, name && `a ${name}`);
    add(all, name && `an ${name}`);
  }

  const roots = lexiconContentRoots(morph);
  const ending = morph.ending;
  for (const root of roots) {
    const pub = tables.published.get(root);
    if (pub) {
      add(all, pub.concrete);
      add(hostLemmas, pub.concrete);
      if (pub.abstract) {
        add(all, pub.abstract);
        add(hostLemmas, pub.abstract);
      }
      const packed =
        ending === ENDING.abstract ? pub.posEnglish.abstract : pub.posEnglish.concrete;
      if (morph.pos) add(all, packed[morph.pos]);
      for (const lemma of Object.values(pub.posEnglish.concrete)) add(all, lemma);
      for (const lemma of Object.values(pub.posEnglish.abstract)) add(all, lemma);
    }
    const compound = tables.compounds.get(root);
    if (compound) {
      add(all, compound.concrete);
      add(all, compound.abstract);
      add(hostLemmas, compound.concrete);
      add(hostLemmas, compound.abstract);
    }
  }
  const hooked = readHookCompound(morph, (root) => tables.published.has(root), tables.inventory);
  if (hooked) {
    add(all, derivedHookGloss(hooked.hook));
    const listed = tables.compounds.get(hookCompoundCode(hooked));
    if (listed) {
      add(all, listed.concrete);
      add(all, listed.abstract);
    }
  }

  // An overlay's sense form as the tables' inventory spells it, as its rows are.
  const senseForm =
    morph.family.kind === "content" && morph.family.roots.length === 1 && ending
      ? morph.family.roots[0]! + memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, tables.inventory)
      : morph.family.kind === "joinMarker" && ending
        ? morph.family.series + memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", ending, tables.inventory)
        : null;

  for (const row of tables.overlays.values()) {
    addOverlay(all, row.kind, row.gloss, row.senseForm, senseForm, roots, morph.pos);
  }

  return { all, hostLemmas };
}

function addOverlay(
  into: Set<string>,
  kind: OverlayKind,
  gloss: string,
  overlayForm: string,
  wordForm: string | null,
  roots: string[],
  pos: string | undefined,
): void {
  if (wordForm && overlayForm === wordForm) {
    add(into, gloss);
    return;
  }
  const host = senseFormRoot(overlayForm);
  if (!roots.includes(host)) return;
  if (kind === "sake") {
    add(into, gloss);
    return;
  }
  if (!pos && senseFormEnding(overlayForm) === (wordForm ? wordForm.at(-1) : null)) {
    add(into, gloss);
  }
}

function add(into: Set<string>, value: string | undefined): void {
  if (!value) return;
  into.add(normalizeEnglish(value));
}

function lineIndexToCharIndex(text: string, lineIndex: number): number {
  let offset = 0;
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lineIndex && i < lines.length; i++) {
    offset += lines[i]!.length + 1;
  }
  return offset;
}

/** A mismatch between a checkpoint's word bank and its drills, from {@link lintWordBankUsage}. */
export type WordBankUsageFinding = {
  /** 1-based line: the drill use, the bank row, or the Practice heading (`no-bank`). */
  line: number;
  /**
   * `missing`: a drill uses a root the bank lacks; `unused`: a bank row no drill uses; `no-bank`: drills
   * use roots but the checkpoint has no bank table.
   */
  kind: "missing" | "unused" | "no-bank";
  /** Lexicon roots the finding is about (empty for `no-bank`). */
  roots: string[];
  /** The word as written: the drill use (`missing`) or the bank cell (`unused`). */
  surface: string;
  /** The checkpoint is a converted `### Practice` (bank is **New words** / **Review**). */
  converted?: boolean;
};

/**
 * Word banks against their drills: every lexicon content root the drills use
 * (answer spoilers and Ageben prompts, under the `####` headings) has a bank row
 * (**Roots used here**, or **New words** / **Review** on a converted checkpoint),
 * and every row is used. Roots match, not spellings (`veyel` in the bank covers
 * `zeyel`, a full-root resume, a role compound's inner root). Overlay words need
 * no row, but a row for one must be used. A **Fix it** wrong form is not a use.
 */
export function lintWordBankUsage(text: string, tables: ClassifyTables): WordBankUsageFinding[] {
  // `SELF` fills as the default learner root, so the `SELFn` row covers `SELF` uses.
  const filled = fillSelf(text);
  const lines = filled.split(/\r?\n/);
  const ranges = practiceRanges(lines);
  if (ranges.length === 0) return [];
  const lineOf = lineIndexer(lines);
  const { examples } = collectPageSpans(filled, tables, CORPUS_PARSER);
  const findings: WordBankUsageFinding[] = [];
  for (const range of ranges) {
    const bank = range.converted ? practiceBank(lines, range) : null;
    const drillStart = bank ? bank.drillStart : drillStartOf(lines, range);
    if (drillStart >= range.end) continue;

    const used = new Set<string>();
    const required = new Map<string, { line: number; surface: string }>();
    for (const example of examples) {
      const at = lineOf(example.index);
      if (at < drillStart || at >= range.end) continue;
      for (const { word } of example.words) {
        // A bound resume's stem is a cut of its antecedent, which counts on its own.
        if (example.boundResumes.has(word)) continue;
        for (const { root, overlay } of vocabUses(word, tables)) {
          used.add(root);
          if (!overlay && !required.has(root)) required.set(root, { line: at + 1, surface: word.raw });
        }
      }
    }

    const rows = bank
      ? bank.newWords || bank.review
        ? bankRows(bank)
        : null
      : (findRootsTable(lines, range.start, drillStart)?.rows ?? null);
    if (!rows) {
      if (required.size > 0) {
        findings.push({ line: range.start + 1, kind: "no-bank", roots: [], surface: "", converted: range.converted });
      }
      continue;
    }

    const banked = new Set<string>();
    for (const row of rows) {
      if (!row.ageben) continue;
      const roots = bankRoots(row.ageben, tables);
      for (const root of roots) banked.add(root);
      if (roots.length > 0 && !roots.some((root) => used.has(root))) {
        findings.push({ line: row.lineIndex + 1, kind: "unused", roots, surface: row.ageben });
      }
    }
    for (const [root, use] of required) {
      if (!banked.has(root)) findings.push({ line: use.line, kind: "missing", roots: [root], surface: use.surface });
    }
  }
  return findings.sort((a, b) => a.line - b.line);
}

export type PracticeBankFinding = { line: number; detail: string };

const NEW_WORDS_COLUMNS = ["English", "Ageben", "Cue"];
const REVIEW_COLUMNS = ["English", "Ageben"];

/**
 * Shape of a converted checkpoint's bank (docs/meta/translation-exercises.md#vocab-table):
 * **New words** is English · Ageben · Cue with a cue on every row, **Review** is English · Ageben,
 * no root is listed twice, and there is no legacy **Roots used here** table.
 */
export function lintPracticeBank(text: string, tables: ClassifyTables): PracticeBankFinding[] {
  const lines = fillSelf(text).split(/\r?\n/);
  const findings: PracticeBankFinding[] = [];
  for (const range of practiceRanges(lines)) {
    if (!range.converted) continue;
    const bank = practiceBank(lines, range);
    if (bank.legacyCaption !== null) {
      findings.push({
        line: bank.legacyCaption + 1,
        detail: "a ### Practice checkpoint has **New words** / **Review**, not **Roots used here**",
      });
    }
    const groups = [
      { name: "New words", table: bank.newWords, columns: NEW_WORDS_COLUMNS },
      { name: "Review", table: bank.review, columns: REVIEW_COLUMNS },
    ];
    const seen = new Map<string, string>();
    for (const { name, table, columns } of groups) {
      if (!table) continue;
      if (table.header.join(" | ").toLowerCase() !== columns.join(" | ").toLowerCase()) {
        findings.push({
          line: table.caption + 1,
          detail: `**${name}** columns are ${table.header.join(" · ") || "(none)"}; use ${columns.join(" · ")}`,
        });
      }
      for (const row of table.rows) {
        if (name === "New words" && row.cue !== null && !row.cue) {
          findings.push({ line: row.lineIndex + 1, detail: `**New words** row \`${row.ageben ?? ""}\` has no Cue` });
        }
        if (!row.ageben) continue;
        for (const root of bankRoots(row.ageben, tables)) {
          const first = seen.get(root);
          if (first) {
            findings.push({ line: row.lineIndex + 1, detail: `root ${root} (\`${row.ageben}\`) is already listed (\`${first}\`); one row per root across **New words** and **Review**` });
          } else seen.set(root, row.ageben);
        }
      }
    }
  }
  return findings;
}

function lineIndexer(lines: readonly string[]): (index: number) => number {
  const lineStarts: number[] = [];
  let offset = 0;
  for (const line of lines) {
    lineStarts.push(offset);
    offset += line.length + 1;
  }
  return (index) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid]! <= index) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
}

export function formatWordBankUsageFinding(relpath: string, finding: WordBankUsageFinding): string {
  switch (finding.kind) {
    case "missing":
      return `${relpath}:${finding.line}  word-bank missing root  \`${finding.surface}\` uses ${finding.roots.join(", ")}, which has no bank row; add it to **New words** (first use) or **Review**`;
    case "unused":
      return `${relpath}:${finding.line}  word-bank unused row  \`${finding.surface}\` (${finding.roots.join(", ")}) is not used in the drills; use it in an item or drop the row`;
    case "no-bank":
      return finding.converted
        ? `${relpath}:${finding.line}  word-bank missing  practice uses content roots but has no **New words** / **Review** table; add one`
        : `${relpath}:${finding.line}  word-bank missing  translation practice uses content roots but has no **Roots used here** table; add one`;
  }
}

export function formatPracticeBankFinding(relpath: string, finding: PracticeBankFinding): string {
  return `${relpath}:${finding.line}  practice-bank  (${finding.detail})`;
}

export function formatWordBankFinding(relpath: string, finding: WordBankFinding): string {
  const expect =
    finding.expected.length > 0 ? finding.expected.map((s) => `*${s}*`).join(" / ") : "(none)";
  return [
    `${relpath}:${finding.line}  word-bank English mismatch (${finding.column})`,
    `  ageben: \`${finding.ageben}\``,
    `  documented: *${finding.english}*`,
    `  lexicon:     ${expect}`,
    `  ${finding.detail}`,
  ].join("\n");
}
