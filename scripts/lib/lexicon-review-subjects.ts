import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

import { loadClosedWords, type ClosedWordRow } from "../../src/closed-words.js";
import { parseCompoundCsv } from "../../src/lexicon-compounds.js";
import {
  parseOverlayCsv,
  parsePublishedCsv,
  senseFormRoot,
  type OverlayRow,
  type PublishedRow,
} from "../../src/lexicon-search.js";
import { ROLE } from "../../src/grammar/jobs.generated.js";
import { isMemberJob, memberText } from "../../src/forms/set-jobs.js";
import type { Pos } from "../../src/parse/types.js";
import { invariant } from "../../src/assert.js";
import { REPO_ROOT, dataPath } from "../../src/repo-paths.js";
import type { Subject } from "./lexicon-review-types.js";

export const REVIEW_DIR = join(REPO_ROOT, "data", "lexicon-review");

/** English job of each role, for the `role-english` check. */
export const ROLE_ENGLISH: Record<Pos, string> = {
  [ROLE.subject]: "noun (subject)",
  [ROLE.object]: "noun (object)",
  [ROLE.extraNoun]: "noun (extra)",
  [ROLE.verb]: "verb",
  [ROLE.adjective]: "adjective",
  [ROLE.nextDescriber]: "adverb modifying an adjective or adverb (degree word)",
  [ROLE.adverb]: "adverb",
  [ROLE.stance]: "stance adverb",
  [ROLE.act]: "word",
  [ROLE.joiner]: "word",
};

/** A `data` field the subject's kind always carries; throws, naming the subject, when it is absent. */
export function subjectField(subject: Subject, field: string): string {
  const value = subject.data[field];
  invariant(value !== undefined, () => `review subject ${subject.key} (${subject.kind}) has no ${field}`);
  return value;
}

export type LexiconData = {
  published: PublishedRow[];
  overlays: OverlayRow[];
  compounds: ReturnType<typeof parseCompoundCsv>;
  /** The closed inventory (data/closed-words.csv): the English of compound members with no published row. */
  closedWords: ClosedWordRow[];
};

/** Flag emoji (a regional-indicator pair): countries and territories, which the review never judges. */
export function isCountryRow(row: Pick<PublishedRow, "emoji">): boolean {
  return /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(row.emoji);
}

export function loadLexiconData(): LexiconData {
  const all = parsePublishedCsv(readFileSync(dataPath("lexicon-published.csv"), "utf8"));
  const countryRoots = new Set(all.filter(isCountryRow).map((r) => r.root));
  return {
    published: all.filter((r) => !isCountryRow(r)),
    overlays: parseOverlayCsv(readFileSync(dataPath("lexicon-overlays.csv"), "utf8")),
    compounds: parseCompoundCsv(readFileSync(dataPath("lexicon-compounds.csv"), "utf8")).filter(
      (c) => !countryRoots.has(c.left) && !countryRoots.has(c.right),
    ),
    closedWords: loadClosedWords(),
  };
}

/** Roots and emoji that host at least one overlay row; the closed inventory teaches them. */
export function overlayHosts(overlays: OverlayRow[]): { roots: Set<string>; emoji: Set<string> } {
  const roots = new Set<string>();
  const emoji = new Set<string>();
  for (const o of overlays) {
    roots.add(senseFormRoot(o.senseForm));
    if (o.emoji) emoji.add(o.emoji);
  }
  return { roots, emoji };
}

export function isProtectedRow(row: PublishedRow, hosts: ReturnType<typeof overlayHosts>): boolean {
  return hosts.roots.has(row.root) || hosts.emoji.has(row.emoji);
}

export function rowSubjects(data: LexiconData): Subject[] {
  const hosts = overlayHosts(data.overlays);
  return data.published.map((row) => ({
    kind: "row" as const,
    key: row.emoji,
    label: row.root,
    protected: isProtectedRow(row, hosts),
    data: {
      concrete: row.concrete,
      abstract: row.abstract,
      mnemonic: row.mnemonic,
    },
  }));
}

export function aliasSubjects(data: LexiconData): Subject[] {
  const hosts = overlayHosts(data.overlays);
  const out: Subject[] = [];
  for (const row of data.published) {
    for (const alias of row.englishAliases ?? []) {
      out.push({
        kind: "alias",
        key: `${row.emoji}#${alias}`,
        label: `${row.root}#${alias}`,
        protected: isProtectedRow(row, hosts),
        data: { concrete: row.concrete, abstract: row.abstract, alias },
      });
    }
  }
  return out;
}

export function roleSubjects(data: LexiconData): Subject[] {
  const hosts = overlayHosts(data.overlays);
  const out: Subject[] = [];
  for (const row of data.published) {
    for (const sense of ["concrete", "abstract"] as const) {
      for (const [pos, lemma] of Object.entries(row.posEnglish[sense]) as [Pos, string | undefined][]) {
        if (!lemma) continue;
        out.push({
          kind: "role",
          key: `${row.emoji}#${sense}.${memberText("form.roleLetter", pos)}`,
          label: `${row.root}#${sense}.${memberText("form.roleLetter", pos)}`,
          protected: isProtectedRow(row, hosts),
          data: {
            sense: sense === "concrete" ? row.concrete : row.abstract,
            lemma,
            role: roleEnglish(pos),
          },
        });
      }
    }
  }
  return out;
}

function roleEnglish(pos: Pos): string {
  invariant(isMemberJob("form.roleLetter", pos), () => `english_by_pos has the role ${pos}, which ROLE_ENGLISH does not name`);
  return ROLE_ENGLISH[pos];
}

/**
 * Compounds with the English sense of each member root (abstract when the member has no concrete); a member with no
 * published row takes the English of its closed-inventory row, markup stripped.
 */
export function compoundSubjects(data: LexiconData): Subject[] {
  const hosts = overlayHosts(data.overlays);
  const byRoot = new Map(data.published.map((r) => [r.root, r]));
  const closedEnglish = new Map(data.closedWords.map((w) => [w.form, w.english.replace(/\*/g, "")]));
  const sense = (root: string): string => {
    const row = byRoot.get(root);
    if (row) return row.concrete || row.abstract;
    // fallback: optional data, a member such as `ha` or `ye` is in neither the published nor the closed-words table, so it has no English sense
    return closedEnglish.get(root) ?? "";
  };
  const out: Subject[] = [];
  for (const c of data.compounds) {
    const left = byRoot.get(c.left);
    const right = byRoot.get(c.right);
    out.push({
      kind: "compound",
      key: c.stem,
      label: c.stem,
      protected: Boolean(
        (left && isProtectedRow(left, hosts)) || (right && isProtectedRow(right, hosts)),
      ),
      data: {
        left: sense(c.left),
        right: sense(c.right),
        concrete: c.concrete,
        abstract: c.abstract,
        mnemonic: c.mnemonic,
      },
    });
  }
  return out;
}

export function pairsPath(): string {
  return join(REVIEW_DIR, "pairs.jsonl");
}

export function pairSubjects(): Subject[] {
  const path = pairsPath();
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Subject);
}

export function allSubjects(data: LexiconData): Subject[] {
  return [
    ...rowSubjects(data),
    ...aliasSubjects(data),
    ...roleSubjects(data),
    ...compoundSubjects(data),
    ...pairSubjects(),
  ];
}
