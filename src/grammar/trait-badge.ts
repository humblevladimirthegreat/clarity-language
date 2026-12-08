// The plain-words badge (`scope-traits.md#badges`): one visible line under a heading that teaches a scope-taking word,
// rendered from its row's effective traits (traits.ts), such as *Reach: the word after it · Order: takes no part ·
// Yours, outside what a question asks*. A value links to its definition (the glossary, `clause.md#which-covers-which`,
// or `word-reach.md` for *frame* and *intensify*) only when that page is not later than the badge's in the reading
// order; otherwise it is plain words. The badge is a generated region of its own (BADGE_START, the line, BADGE_END)
// after the heading's agent summary and its grammar-rows blocks; `npm run grammar-rows -- --render` places, writes and
// checks it beside the row blocks. Only the headings of BADGE_HEADINGS carry one (a trial; the rollout widens the
// list).
import { lessonPages, pageRelPath } from "../../docs/grammar/.vitepress/lib/reading-order.js";
import { ANCHOR_LINE, BLOCK_END, BLOCK_START, SUMMARY_LINE, blockSite, headingLines } from "./render.js";
import { effectiveTraits, type Traits } from "./traits.js";
import type { FrameFamily, GrammarFile } from "./types.js";

export const BADGE_START = "<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->";
export const BADGE_END = "<!-- /trait-badge -->";

/** A heading that carries a badge, and the row it renders: a family, or one of its members over it. */
export interface BadgeHeading {
  anchor: string;
  family: FrameFamily;
  member?: string;
}

/** The trial list: the headings that carry a badge. */
export const BADGE_HEADINGS: readonly BadgeHeading[] = [
  { anchor: "contrary-to.md#contrary-to-stance", family: "contrary" },
  { anchor: "evidentiality.md#evidence-clause", family: "stance", member: "channel" },
  { anchor: "joins.md#everything-ua", family: "binder" },
];

const GLOSSARY = "clause.md#which-covers-which";

/** A value's plain words and the section that defines it. */
interface Label {
  words: string;
  def: string;
}

const label = (words: string, def = GLOSSARY): Label => ({ words, def });

/** Each trait's name on the badge (none for layer and owner, whose words say it) and each value's label. */
const LABELS: { [K in keyof Traits]-?: { name?: string; values: Record<NonNullable<Traits[K]>, Label | undefined> } } = {
  reach: {
    name: "Reach",
    values: {
      word: label("the one word it's on"),
      operand: label("the word after it"),
      span: label("what its brackets hold"),
      clause: label("the whole claim"),
      onward: label("from its place to the period"),
      sentence: label("the whole sentence"),
      talk: label("past the period"),
    },
  },
  order: {
    name: "Order",
    values: {
      text: label("the earlier covers the later"),
      covers: label("covers all it owns, wherever it sits"),
      free: label("either order"),
      none: label("takes no part"),
    },
  },
  layer: {
    values: {
      act: label("Makes the act"),
      remark: label("Yours, outside what a question asks"),
      ground: label("Backs the claim"),
      claim: label("Part of the claim"),
    },
  },
  // `view` is the default owner (yours, or the view a whose-view word names), so the badge leaves it out.
  owner: { values: { speaker: label("Yours in any view"), view: undefined } },
  carry: {
    name: "Carry",
    values: {
      frame: label("your later statements, until a written statement word", "word-reach.md#past-the-period"),
      thread: label("either speaker takes it up"),
      pointer: label("either speaker points back to it"),
      address: label("each speaker's own"),
    },
  },
  doubling: {
    name: "Doubling",
    values: {
      intensify: label("stronger", "word-reach.md#doubling"),
      nest: label("with another of its kind, the earlier covers the later"),
      free: label("with another of its kind, either order says the same"),
    },
  },
};

const TRAIT_KEYS = ["reach", "order", "layer", "owner", "carry", "doubling"] as const;

const stagePages = lessonPages().map((item) => item.page);
const band = (page: string) => pageRelPath(page).split("/")[0];

/**
 * The link from `page` to a definition (`clause.md#which-covers-which`): a bare page name in the same band, a site-root
 * path across bands (`/clause#which-covers-which`); none when the definition's page comes later in the reading order.
 */
export function definitionLink(def: string, page: string): string | undefined {
  const { page: target, id } = blockSite(def);
  const at = stagePages.indexOf(target);
  if (at < 0 || at > stagePages.indexOf(page)) return undefined;
  return band(target) === band(page) ? def : `/${target.replace(/\.md$/, "")}#${id}`;
}

/** The badge line for traits shown on `page`: each trait's words, linked where the definition is not later. */
export function badgeLine(traits: Partial<Traits>, page: string): string {
  const parts: string[] = [];
  for (const key of TRAIT_KEYS) {
    const value = traits[key];
    if (value === undefined) continue;
    const { name, values } = LABELS[key];
    const found = (values as Record<string, Label | undefined>)[value];
    if (!found) continue;
    const href = definitionLink(found.def, page);
    const words = href ? `[${found.words}](${href})` : found.words;
    parts.push(name ? `${name}: ${words}` : words);
  }
  return `*${parts.join(" · ")}*`;
}

/** One heading's badge: its anchor and its region's lines. */
export interface Badge {
  anchor: string;
  lines: string[];
}

/** Each trial heading's badge, by the page its anchor names. */
export function pageBadges(files: readonly GrammarFile[], headings: readonly BadgeHeading[] = BADGE_HEADINGS): Map<string, Badge[]> {
  const out = new Map<string, Badge[]>();
  for (const h of headings) {
    const family = files.flatMap((f) => f.families ?? []).find((f) => f.family === h.family);
    if (!family) throw new Error(`badge ${h.anchor}: no family row ${h.family}`);
    const member = h.member === undefined ? undefined : family.members?.find((m) => m.id === h.member);
    if (h.member !== undefined && !member) throw new Error(`badge ${h.anchor}: no member ${h.member} in family ${h.family}`);
    const { page } = blockSite(h.anchor);
    const line = badgeLine(effectiveTraits(family, member), page);
    if (line.includes("<!--") || line.includes("-->")) throw new Error(`badge ${h.anchor}: the line would open or end an HTML comment`);
    out.set(page, [...(out.get(page) ?? []), { anchor: h.anchor, lines: [BADGE_START, line, BADGE_END] }]);
  }
  return out;
}

/** A page's Markdown with every badge region taken out. */
export function stripBadges(markdown: string): string {
  const out: string[] = [];
  let inRegion = false;
  for (const line of markdown.split("\n")) {
    if (!inRegion && line === BADGE_START) inRegion = true;
    else if (inRegion) inRegion = line !== BADGE_END;
    else out.push(line);
  }
  return out.join("\n");
}

/**
 * A page's Markdown with its badges in place: the old regions taken out, then each badge under its heading, after the
 * heading's `<a id>` lines, its agent summary and its grammar-rows blocks. `unplaced`: the anchors no heading holds.
 */
export function placeBadges(markdown: string, badges: readonly Badge[]): { markdown: string; unplaced: string[] } {
  const lines = stripBadges(markdown).split("\n");
  const headingLine = headingLines(lines.join("\n"));
  const at = new Map<number, string[]>();
  const unplaced: string[] = [];
  for (const b of badges) {
    const line = headingLine.get(blockSite(b.anchor).id);
    if (line === undefined) {
      unplaced.push(b.anchor);
      continue;
    }
    let i = line + 1;
    for (;;) {
      if (i < lines.length && (ANCHOR_LINE.test(lines[i]!) || SUMMARY_LINE.test(lines[i]!))) i++;
      else if (lines[i] === BLOCK_START) {
        while (i < lines.length && lines[i] !== BLOCK_END) i++;
        i++;
      } else break;
    }
    at.set(i, [...(at.get(i) ?? []), ...b.lines]);
  }
  for (const i of [...at.keys()].sort((x, y) => y - x)) lines.splice(i, 0, ...at.get(i)!);
  return { markdown: lines.join("\n"), unplaced };
}
