/**
 * The mind map's link layer: what the tree does not hold (mind-map.md#what-the-map-never-does). Each sentence's readings
 * nest as a tree; the words that point elsewhere, the items several members share and the *respectively* pairs are
 * listed here, read only from the readings' links, never from the parse tree. Each link is decided by its
 * classification row (`classOf(link.key)`, a `link` row) and its kind; a link whose key has no `link` row is left out.
 */
import { assertNever } from "../assert.js";
import { classOf } from "../interpret/classes.js";
import { readingTree } from "../interpret/match.js";
import type { Link, LinkKind, Reading, Term } from "../interpret/types.js";
import type { Source } from "./types.js";
import { isClaimRole } from "../interpret/claim-roles.js";
import { ROLE } from "../grammar/jobs.generated.js";

/** What a link names: a reading id, a term or a word (`LexWord`). */
export type { Source } from "./types.js";

/** What a passage's readings link beyond the tree: cross-links, shared items, and *respectively* pairs. */
export type LinkLayer = {
  /**
   * Cross-links, in text order: each from the word or reading the link starts at to the one it names. `orTo` is where
   * the link points when `to` has no node (an answer's question, when its blank is drawn only as a badge).
   */
  links: { kind: LinkKind; from: Source; to: Source; orTo?: Source }[];
  /** Items written once after a join that every member takes: `join` is the join word, `badge` the shared role. */
  shared: { join: object; items: Source[]; badge: string }[];
  /** *Respectively* pairs: one per position, numbered from 1 in text order over the passage. */
  pairs: { marker: number; members: Source[] }[];
};

/** The link layer of the given readings and every reading nested in them. */
export function linkLayer(readings: Reading[]): LinkLayer {
  const layer: LinkLayer = { links: [], shared: [], pairs: [] };
  const seen = new Set<string>();
  const ids = new Map<object, number>();
  const idOf = (source: Source): string => {
    if (typeof source === "string") return `r:${source}`;
    if (!ids.has(source)) ids.set(source, ids.size);
    return `o:${ids.get(source)}`;
  };
  const addLink = (kind: LinkKind, from: Source, to: Source, orTo?: Source): void => {
    const key = `${kind} ${idOf(from)} ${idOf(to)}`;
    if (seen.has(key)) return;
    seen.add(key);
    layer.links.push({ kind, from, to, ...(orTo !== undefined ? { orTo } : {}) });
  };
  const paired = new Set<Term>();
  for (const reading of readingTree(readings).keys()) {
    for (const link of reading.links) {
      if (classOf(link.key)?.cls !== "link") continue;
      switch (link.kind) {
        case "anaphor":
        case "tag":
          bindLinks(link, addLink);
          break;
        case "answer":
          for (const blank of link.answer?.blanks ?? []) addLink("answer", reading.id, blank, link.to);
          break;
        case "shared":
          if (link.shared) layer.shared.push({ join: link.shared.join, items: [link.shared.shared.word], badge: link.shared.role });
          break;
        case "verbShared": {
          const shared = verbShared(link, reading);
          if (shared) layer.shared.push(shared);
          break;
        }
        case "pairing":
          pairs(link, paired, layer.pairs);
          break;
        // A stand-in or a hook word in a role: a cross-link from the link's own word.
        case "standIn":
        case "standInBack":
        case "hookResume":
          if (link.to) addLink(link.kind, link.words[0] ?? reading.id, link.to);
          break;
        // A sentence's linker, grounds, a carried or supposed frame: a cross-link from the reading itself.
        case "linker":
        case "grounds":
        case "carriedFrame":
        case "supposition":
          if (link.to) addLink(link.kind, reading.id, link.to);
          break;
        // Not drawn: the map shows no cross-link for these.
        case "discourse":
        case "covarying":
        case "polar":
        case "sakeAct":
        case "topic":
        case "listener":
        case "speaker":
        case "addressees":
          break;
        default:
          assertNever(link.kind, "link kind");
      }
    }
  }
  return layer;
}

/** A bound pronoun or tag: from the pronoun to each antecedent word, or to the reading `to` names when none is given. */
function bindLinks(link: Link, add: (kind: LinkKind, from: Source, to: Source) => void): void {
  const bind = link.bind;
  if (!bind) return;
  const antecedents = bind.antecedents ?? (bind.antecedent ? [bind.antecedent] : []);
  for (const antecedent of antecedents) add(link.kind, bind.pronoun, antecedent);
  if (antecedents.length === 0 && link.to) add(link.kind, bind.pronoun, link.to);
}

/**
 * Joined verbs that share an argument: the noun of the role `values.part` names, or the `/h/` adverbs the link holds
 * (`part` `adverb`), on the join of the claim's verb list. No badge: the reading states no role for it.
 */
function verbShared(link: Link, reading: Reading): LinkLayer["shared"][number] | undefined {
  const verb = reading.claim.verb;
  if (!verb) return undefined;
  const join = (verb.kind === "list" ? verb.join : undefined) ?? verb;
  const part = link.values?.["part"];
  const role = isClaimRole(part) ? part : undefined;
  const items: Source[] =
    part === ROLE.adverb
      ? (link.details ?? []).map((d) => d.words[0] ?? d)
      : role
        ? [reading.claim.roles[role]].filter((t): t is Term => t !== undefined)
        : [];
  return items.length > 0 ? { join, items, badge: "" } : undefined;
}

/** A *respectively* link: the n-th members of the list and its partners share marker n; both lists' links count once. */
function pairs(link: Link, paired: Set<Term>, out: LinkLayer["pairs"]): void {
  const lists = [link.list, ...(link.partners ?? [])].filter((t): t is Extract<Term, { kind: "list" }> => t?.kind === "list");
  if (lists.length < 2 || lists.every((l) => paired.has(l))) return;
  lists.forEach((l) => paired.add(l));
  lists.sort((a, b) => firstAt(a) - firstAt(b));
  const count = Math.min(...lists.map((l) => l.members.length));
  for (let i = 0; i < count; i++) out.push({ marker: out.length + 1, members: lists.map((l): Source => l.members[i]!) });
}

/** Where a list starts in its sentence, from its join word's place when its members name none. */
function firstAt(list: Extract<Term, { kind: "list" }>): number {
  for (const member of list.members) {
    const word = member.kind === "thing" ? member.head : "word" in member ? member.word : undefined;
    if (word?.at !== undefined) return word.at;
  }
  return list.join?.at ?? Number.MAX_SAFE_INTEGER;
}
