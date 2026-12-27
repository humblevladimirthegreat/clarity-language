// The plain-words badge (`scope-traits.md#badges`): one visible line under each heading that teaches a scope-taking
// word, rendered from the rows' traits (traits.ts), such as *Reach: the word it attaches to · Order: takes no part · Your own
// comment, outside what a question asks*. The headings are the anchors of every family row, member row and form
// (badgeHeadings), but those BADGE_SKIP names. Each word at a heading has traits: a family row its own, a member row its
// effective traits, a form those of the member it ties to (by the member's overlay kind or its `keys`), else its
// family's; a form whose reach is not `clause` takes its own reach (its member's, where the member states one) and
// order `none` (the epic's restatement 2). A
// heading shows the traits all its words share, key by key, less those BADGE_OMIT leaves out of it, and no badge where
// they share none. A value links to its
// definition (the glossary, `clause.md#which-covers-which`; `evidentiality.md#carry-forward` for *frame*;
// `word-reach.md` for *intensify*) only when that page is not later than the badge's in the reading order, nor the
// section later on the badge's own page; otherwise it is plain words. The badge is a generated region of its own (BADGE_START, the line, BADGE_END) after the heading's
// agent summary and its grammar-rows blocks; `npm run grammar-rows -- --render` places, writes and checks it beside the
// row blocks.
import { lessonPages, pageRelPath } from "../../docs/grammar/.vitepress/lib/reading-order.js";
import { OVERLAY_MEMBER } from "../parse/scope.js";
import { ANCHOR_LINE, BLOCK_END, BLOCK_START, SUMMARY_LINE, blockSite, headingLines } from "./render.js";
import { effectiveTraits, FRAME_REACH_LEVELS, type Traits } from "./traits.js";
import type { FamilyRow, GrammarFile, MemberRow } from "./types.js";

export const BADGE_START = "<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->";
export const BADGE_END = "<!-- /trait-badge -->";

/** The row anchors that carry no badge, each with its reason. A heading added here names its reason the same way. */
export const BADGE_SKIP: readonly { anchor: string; why: string }[] = [
  {
    anchor: "evidentiality.md#carry-forward",
    why: "force.greeting, intention.aim and attitude.speaker-attitude cite it for how they carry, while each word is taught elsewhere; their traits share only order text",
  },
  {
    anchor: "knowing.md#knowing",
    why: "the H1 introduces MAY and the channels without teaching the stance family's traits, which #may teaches; its badge would repeat the #may badge word for word",
  },
];

/**
 * The trait keys a heading's badge leaves out, each with its reason: the section teaches no value for them, or the
 * row's value (held to its other fields by traits.test.ts) says what the section denies. A heading added here names its
 * reason the same way.
 */
export const BADGE_OMIT: readonly { anchor: string; traits: (keyof Traits)[]; why: string }[] = [
  {
    anchor: "speech-moves.md#vocative",
    traits: ["layer"],
    why: "the section teaches that a call only says who you're talking to and doesn't change what the sentence claims, while the act label says it makes the sentence a statement, a question or another act; the call row keeps layer act, held to its other fields",
  },
  {
    anchor: "speech-moves.md#interjections-reactions",
    traits: ["reach"],
    why: "a reaction stands on its own and the section teaches no reach for it, while the attitude family's whole claim is a stance word's",
  },
  {
    anchor: "tone-marks.md#showing-your-tone",
    traits: ["reach"],
    why: "a mark reaches a word, a span or the words after it up to the period, by where it sits, so no one reach is true of it",
  },
  {
    anchor: "word-endings.md#greeting",
    traits: ["carry", "doubling"],
    why: "the section teaches the greeting's form only, and its form row says a greeting turn holds no other frame, so a carry or a doubling has nothing to stand on",
  },
  {
    anchor: "for-a-sake.md#whose-stake",
    traits: ["layer", "doubling"],
    why: "the section teaches whose stake a sake word names on the clause, on /ɡ/ and on /w/, a prescription too, which a question asks about where it leaves the others out, so no one layer is true of its words; and it never puts two sake words together, so a doubling has nothing to stand on",
  },
  {
    anchor: "ought-for-a-sake.md#prescription-the-ought-this-act-for-this-sake",
    traits: ["doubling"],
    why: "the section never puts two sake words together, so a doubling has nothing to stand on",
  },
];

/** One word at a heading: the row or form it is, and its traits. */
export interface BadgeWord {
  /** `family`, `family.member`, or `family:form key`. */
  name: string;
  traits: Partial<Traits>;
}

/** A heading that teaches scope-taking words: its words, and the traits they all share (empty: no badge). */
export interface BadgeHeading {
  anchor: string;
  words: BadgeWord[];
  traits: Partial<Traits>;
}

/** The member row a form ties to: by the member's overlay kind, or by its `keys`. */
function formMember(family: FamilyRow, key: string): MemberRow | undefined {
  const kind = /^overlay:([^:]+):/.exec(key)?.[1];
  const byKind = kind === undefined ? undefined : OVERLAY_MEMBER[kind];
  return family.members?.find((m) => (byKind !== undefined && m.member === byKind) || m.keys?.includes(key));
}

/** The traits every word states with the same value, key by key. */
function sharedTraits(words: readonly BadgeWord[]): Partial<Traits> {
  const [first, ...rest] = words;
  if (!first) return {};
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(first.traits)) {
    if (value !== undefined && rest.every((w) => (w.traits as Record<string, unknown>)[key] === value)) out[key] = value;
  }
  return out as Partial<Traits>;
}

/**
 * Every heading that carries a badge, in row order: each family, member and form anchor but BADGE_SKIP's, its traits
 * those its words share less BADGE_OMIT's keys for it.
 */
export function badgeHeadings(files: readonly GrammarFile[]): BadgeHeading[] {
  const skip = new Set(BADGE_SKIP.map((s) => s.anchor));
  const words = new Map<string, BadgeWord[]>();
  const add = (anchor: string, word: BadgeWord) => {
    if (!anchor || skip.has(anchor)) return;
    words.set(anchor, [...(words.get(anchor) ?? []), word]);
  };
  for (const family of files.flatMap((f) => f.families ?? [])) {
    add(family.anchor, { name: family.family, traits: effectiveTraits(family) });
    for (const member of family.members ?? []) add(member.anchor, { name: `${family.family}.${member.id}`, traits: effectiveTraits(family, member) });
    for (const form of family.forms) {
      const member = formMember(family, form.key);
      const traits = effectiveTraits(family, member);
      // A member that states its own reach keeps it on its form (the bar: its form nests, its badge reaches the ranking).
      const own: Partial<Traits> =
        form.reach === "clause" ? traits : { ...traits, reach: member?.traits?.reach ?? FRAME_REACH_LEVELS[form.reach], order: "none" };
      add(form.anchor, { name: `${family.family}:${form.key}`, traits: own });
    }
  }
  const omit = new Map(BADGE_OMIT.map((o) => [o.anchor, o.traits]));
  return [...words].map(([anchor, ws]) => {
    const traits: Partial<Traits> = sharedTraits(ws);
    for (const key of omit.get(anchor) ?? []) delete traits[key];
    return { anchor, words: ws, traits };
  });
}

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
      operand: label("the word it attaches to"),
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
      covers: label("covers its whole clause, wherever it sits"),
      free: label("either order says the same"),
      none: label("takes no part"),
    },
  },
  layer: {
    values: {
      act: label("Makes the sentence a statement, a question or another act"),
      remark: label("Your own comment, outside what a question asks"),
      ground: label("Backs or frames the claim"),
      claim: label("Part of the claim"),
    },
  },
  // `view` is the default owner (yours, or the view a whose-view word names), so the badge leaves it out.
  owner: { values: { speaker: label("Yours in any view"), view: undefined } },
  carry: {
    name: "Carry",
    values: {
      frame: label("your later statements, until you write out the statement word", "evidentiality.md#carry-forward"),
      thread: label("either speaker can take it up"),
      pointer: label("either speaker can point back to it"),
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

/** The badge's parts for traits shown on `page`: each trait's words, linked where the definition is not later. */
function badgeParts(traits: Partial<Traits>, page: string): string[] {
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
  return parts;
}

/** The badge line for traits shown on `page`. */
export function badgeLine(traits: Partial<Traits>, page: string): string {
  return `*${badgeParts(traits, page).join(" · ")}*`;
}

/** One heading's badge: its anchor and its region's lines. */
export interface Badge {
  anchor: string;
  lines: string[];
}

/** Each badge heading's badge, by the page its anchor names; a heading whose words share no shown trait has none. */
export function pageBadges(files: readonly GrammarFile[]): Map<string, Badge[]> {
  const out = new Map<string, Badge[]>();
  for (const h of badgeHeadings(files)) {
    const { page } = blockSite(h.anchor);
    const parts = badgeParts(h.traits, page);
    if (!parts.length) continue;
    const line = `*${parts.join(" · ")}*`;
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

/** A badge line with each link to a section of `page` below `line` made plain words. */
function unlinkLater(text: string, page: string, line: number, headingLine: ReadonlyMap<string, number>): string {
  return text.replace(/\[([^\]]+)\]\(([^)#]+)#([^)]+)\)/g, (link, words: string, target: string, id: string) =>
    target === page && (headingLine.get(id) ?? -1) > line ? words : link,
  );
}

/**
 * A page's Markdown with its badges in place: the old regions taken out, then each badge under its heading, after the
 * heading's `<a id>` lines, its agent summary and its grammar-rows blocks. A link to a section later on the same page
 * becomes plain words, as a forward link would (the carry under `evidentiality.md#evidence-clause`). `unplaced`: the
 * anchors no heading holds.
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
    at.set(i, [...(at.get(i) ?? []), ...b.lines.map((l) => unlinkLater(l, blockSite(b.anchor).page, line, headingLine))]);
  }
  for (const i of [...at.keys()].sort((x, y) => y - x)) lines.splice(i, 0, ...at.get(i)!);
  return { markdown: lines.join("\n"), unplaced };
}
