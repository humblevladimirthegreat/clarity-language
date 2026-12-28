/**
 * The kinds of a story's readiness blocks (`docs/meta/procedures/backlog.md#ready-and-next`): what clears each, and an
 * item's kind for the runner UI's badge and `run-queue --status`. No Node APIs: the runner API's schema and the runner
 * UI read it in the browser. `readiness` (`backlog.ts`) gives each block its kind where it writes it; no reader decides
 * a kind from a block's text.
 */

/** The kinds, most urgent first. */
export const BLOCK_KINDS = ["decision", "broken", "incomplete", "waiting", "deferred", "priority", "status"] as const;
export type BlockKind = (typeof BLOCK_KINDS)[number];

/**
 * One block: its kind and its text, the `next --explain` reason without its `blocked` lead. `on` is the story an
 * `after` block names.
 */
export type Block = { kind: BlockKind; text: string; on?: string | undefined };

/** A block of `kind` reading `text`, with the story `on` an `after` block names. */
export function block(kind: BlockKind, text: string, on?: string): Block {
  return on === undefined ? { kind, text } : { kind, text, on };
}

/** Each kind's badge label; `status` is never shown on a badge. */
export const BLOCK_KIND_LABELS: Record<BlockKind, string> = {
  decision: "needs decision",
  broken: "broken ref",
  incomplete: "incomplete",
  waiting: "waiting",
  deferred: "deferred",
  priority: "no priority",
  status: "status",
};

/** The kinds that show even while another story of the item is ready or under way: each needs the user. */
const ALWAYS_SHOWN: readonly BlockKind[] = ["decision", "broken", "incomplete"];

/** What an item's kind reads of the item: its priority and each open story's status, readiness and blocks. */
export type KindItem = { priority: number | null; stories: readonly { status: string; ready: boolean; blocks: readonly Block[] }[] };

/**
 * An item's kinds, most urgent first: each with how many of the item's `todo` stories have a block of it, and its first
 * such block (null for an item's own missing priority with no story block to name it).
 */
export type ItemKinds = { kind: BlockKind; stories: number; first: Block | null }[];

/**
 * The kinds of `item`'s `todo` stories' blocks, most urgent first, as its badge shows them: `status` never, `priority`
 * only for the item's own missing priority (always then, even with no open story), and `waiting` and `deferred` only
 * while no story of the item is ready or under way. Empty when nothing shows.
 */
export function itemKinds(item: KindItem): ItemKinds {
  const busy = item.stories.some((story) => story.status !== "todo" || story.ready);
  const shown = (kind: BlockKind): boolean => {
    if (kind === "status") return false;
    if (kind === "priority") return item.priority === null;
    return !busy || ALWAYS_SHOWN.includes(kind);
  };
  const waiting = item.stories.filter((story) => story.status === "todo" && !story.ready);
  const found: ItemKinds = [];
  for (const kind of BLOCK_KINDS) {
    if (!shown(kind)) continue;
    const of = waiting.flatMap((story) => story.blocks.filter((b) => b.kind === kind).slice(0, 1));
    if (of.length) found.push({ kind, stories: of.length, first: of[0]! });
    else if (kind === "priority") found.push({ kind, stories: 0, first: null });
  }
  return found;
}

/** The most urgent kind `itemKinds` shows for `item`, or null. */
export function itemKind(item: KindItem): BlockKind | null {
  return itemKinds(item)[0]?.kind ?? null;
}
