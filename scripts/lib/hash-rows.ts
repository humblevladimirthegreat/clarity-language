/**
 * Hash rows for H3s that changed pages (`a.md#x` → `b.md#x`), without chains. The rows live as `movedFrom`
 * front matter on the page each lands on (src/lint/moved-from.ts): read with `loadHashRows`, written back
 * with `writeHashRows`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import type { HashRedirect } from "../../docs/grammar/.vitepress/lib/hash-redirect.js";
import { loadHashRows, writeHashRows } from "../../src/lint/moved-from.js";
import { GRAMMAR_DIR } from "../../src/repo-paths.js";

/** One id that left `from` and now lives at `into#toId`. */
export type HashMove = { from: string; id: string; into: string; toId: string };

/**
 * Rows after `moves`:
 * - a row on the same old fragment (`from#id`) is replaced, not duplicated;
 * - a row whose old fragment is a destination (`into#toId`) is dropped, since that id is live again;
 * - a row that lands on a moved id (`to: from`, `toHash: id`, or no `toHash` with `hash: id`) is repointed;
 * - one row per move is appended.
 */
export function applyHashMoves(
  rows: readonly HashRedirect[],
  moves: readonly HashMove[],
): { rows: HashRedirect[]; notes: string[] } {
  const notes: string[] = [];
  for (const m of moves) {
    if (m.from === m.into && m.id === m.toId) throw new Error(`${m.from}#${m.id} moves onto itself`);
  }
  const key = (page: string, hash: string) => `${page}#${hash}`;
  const replaced = new Set(moves.map((m) => key(m.from, m.id)));
  const live = new Set(moves.map((m) => key(m.into, m.toId)));
  const out: HashRedirect[] = [];
  for (const row of rows) {
    const k = key(row.page, row.hash);
    if (replaced.has(k)) {
      notes.push(`replace ${describe(row)}`);
      continue;
    }
    if (live.has(k)) {
      notes.push(`drop ${describe(row)} (that id is live again)`);
      continue;
    }
    const move = moves.find(
      (m) => row.to === m.from && (row.toHash === m.id || (row.toHash === undefined && row.hash === m.id)),
    );
    if (move) {
      const next: HashRedirect = { page: row.page, hash: row.hash, to: move.into, toHash: move.toId };
      notes.push(`repoint ${describe(row)} → ${describe(next)}`);
      out.push(next);
      continue;
    }
    out.push({ ...row });
  }
  for (const m of moves) {
    const row: HashRedirect = { page: m.from, hash: m.id, to: m.into, toHash: m.toId };
    notes.push(`add ${describe(row)}`);
    out.push(row);
  }
  return { rows: out, notes };
}

export function describe(row: HashRedirect): string {
  return `${row.page}#${row.hash} → ${row.to}${row.toHash ? `#${row.toHash}` : ""}`;
}

/** The site's hash rows, read from the `movedFrom` of the pages under `grammarDir`, after `moves`. */
export function planHashMoves(
  moves: readonly HashMove[],
  grammarDir: string = GRAMMAR_DIR,
): { rows: HashRedirect[]; notes: string[] } {
  return applyHashMoves(loadHashRows(grammarDir), moves);
}

/** A page to write: its path under the grammar directory and its new text. */
export type PageWrite = { file: string; markdown: string };

/**
 * Write `pages`, then `rows` as the site's hash rows: each lands as `movedFrom` on the page it points to, so a
 * target page in `pages` is written first. Returns the files written, under `grammarDir`, each once.
 */
export function writeMovedPages(
  pages: readonly PageWrite[],
  rows: readonly HashRedirect[],
  grammarDir: string = GRAMMAR_DIR,
): string[] {
  for (const page of pages) {
    mkdirSync(dirname(join(grammarDir, page.file)), { recursive: true });
    writeFileSync(join(grammarDir, page.file), page.markdown);
  }
  return [...new Set([...pages.map((p) => p.file), ...writeHashRows(rows, grammarDir)])];
}
