/**
 * The round trip (docs/meta/realizer.md#round-trip): each doc example read as a one-turn log, every reading projected
 * and realized, the realized sentences joined in order and judged against the original with `sameReadings`.
 */
import { createHash } from "node:crypto";
import { canonicalText, sameReadings, sameText } from "../interpret/equal.js";
import { allReadings } from "../interpret/read.js";
import type { Reading } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { project, type MeaningReading } from "../realize/meaning.js";
import { allGaps, firstKey, realize, type GapKind, type Line, type Realized } from "../realize/realize.js";
import { keepError, type FoundGap } from "../realize/gaps.js";
import { invariant } from "../assert.js";
import { corpus, isPhrase, readTurn, TurnRejected, type CorpusEntry } from "./corpus.js";
import { keptTrip, servedTrip, type TripCache } from "./trip-cache.js";

/** Why an example is not judged: it does not parse, a reading has an `unread` entry, or its readings did not project. */
export type SkipReason = "noParse" | "unread";

/** A trip's outcome: `ok`, `different` readings, `unsettled` (an unordered pair in the other text order), a realizer gap, or skipped. */
export type Verdict ="ok" | "different" | "unsettled" | `gap:${GapKind}` | `skipped:${SkipReason}`;

/**
 * One example's round trip. `key` files it for the counts: a gap's key, else the key (`firstKey`) of the first reading
 * that differs, or of the first reading; `(none)` when nothing was read. `path` is the first differing path of a
 * `different` verdict (`idempotence` when the realized text realizes to another gloss). `partKeys` is the key of every
 * part of every reading, which the ratchet counts: unlike `key`, it does not move as the realizer gets further. A gap
 * trip carries its gap's `error`, non-enumerable (`keepError`), for `gapSite`.
 */
export type Trip = { source: string; ageben: string; verdict: Verdict; key: string; partKeys: string[]; gloss?: string; realized?: string; path?: string; detail?: string | undefined; error?: Error };

/** The key of a trip with no reading to file it under. */
export const NO_KEY = "(none)";

/**
 * The key of every part of a reading: each frame's, claim detail's, stance list's and link's, without repeats; `claim`
 * for a reading with none of these (the bare clause).
 */
export function partKeys(view: MeaningReading): string[] {
  const keys = [...view.frames, ...view.claim.details, ...(view.stanceLists ?? []), ...view.links].map((part) => part.key);
  return keys.length ? [...new Set(keys)] : ["claim"];
}

/** A text's readings projected (`project`) and realized in order (`realizeViews`). */
function realizeAll(readings: Reading[], tables: ClassifyTables, phrase: boolean): Realized {
  return realizeViews(project(readings, tables), tables, phrase);
}

/**
 * A text's projected readings realized in order: the joined glosses and spellings, or the first gap. Each reading is
 * spelled with the lines before it as context (`RealizeOptions.context`). When the text is a phrase (`isPhrase`), its
 * last reading is spelled with no end mark.
 */
export function realizeViews(views: readonly MeaningReading[], tables: ClassifyTables, phrase: boolean): Realized {
  const lines: Line[] = [];
  for (const [index, view] of views.entries()) {
    const out = realize(view, tables, { phrase: phrase && index === views.length - 1, context: lines });
    if ("gap" in out) return out;
    lines.push(out);
  }
  return { gloss: lines.map((line) => line.gloss).join(" | "), ageben: lines.map((line) => line.ageben).join(" ") };
}

/**
 * The first place two canonical forms differ, as a path: the sentence index, then object keys and array indices
 * (`1.claim.roles.z.stem.0`); `sentences` when the counts differ.
 */
export function firstDifference(a: readonly string[], b: readonly string[]): string {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) continue;
    return [String(i), ...(diffPath(JSON.parse(a[i]!), JSON.parse(b[i]!)) ?? [])].join(".");
  }
  return a.length === b.length ? "" : "sentences";
}

/**
 * The index of the reading a `different` trip is filed under: the sentence a `firstDifference` path starts with, or the
 * first reading when the sentence counts differ (`sentences`). Throws on any other path (`""`, two equal forms): a
 * different verdict with no difference is a bug in the judge.
 */
export function differenceIndex(path: string): number {
  if (path === "sentences") return 0;
  const head = path.split(".")[0]!;
  invariant(/^\d+$/.test(head), `a different trip's path starts with no sentence index: "${path}"`);
  return Number(head);
}

/** The path to the first differing value, or undefined when equal. */
function diffPath(x: unknown, y: unknown): string[] | undefined {
  if (JSON.stringify(x) === JSON.stringify(y)) return undefined;
  if (!x || !y || typeof x !== "object" || typeof y !== "object" || Array.isArray(x) !== Array.isArray(y)) return [];
  const xo = x as Record<string, unknown>;
  const yo = y as Record<string, unknown>;
  const keys = Array.isArray(x) ? [...Array(Math.max((x as unknown[]).length, (y as unknown[]).length)).keys()].map(String) : [...new Set([...Object.keys(xo), ...Object.keys(yo)])].sort();
  for (const key of keys) {
    const sub = diffPath(xo[key], yo[key]);
    if (sub) return [key, ...sub];
  }
  return [];
}

/**
 * One example's `Trip`: its readings realized and spelled, the text read back and judged, then realized again for idempotence.
 * A realized text that is the source text byte for byte is read once and not realized again: it reads back as the source did.
 * With a trip cache, a text it holds is served (its `source` the entry's) and its readings are not asked for; a fresh
 * trip is kept.
 */
export function tripEntry(entry: CorpusEntry, tables: ClassifyTables, cache?: TripCache): Trip {
  const kept = cache?.trips.find(entry.ageben);
  if (kept) return servedTrip(entry.source, kept);
  const trip = judgeEntry(entry, tables);
  cache?.trips.keep(entry.ageben, keptTrip(trip));
  return trip;
}

/** {@link tripEntry} with no cache. */
function judgeEntry(entry: CorpusEntry, tables: ClassifyTables): Trip {
  const base = { source: entry.source, ageben: entry.ageben, partKeys: [...new Set(entry.meanings.flatMap(partKeys))] };
  const keyAt = (index: number): string => (entry.meanings[index] ? firstKey(entry.meanings[index]) : NO_KEY);
  if (allReadings(entry.readings).some((r) => r.unread.length)) return { ...base, verdict: "skipped:unread", key: keyAt(0) };
  const out = realizeAll(entry.readings, tables, isPhrase(entry.ageben));
  if ("gap" in out) return keepError({ ...base, verdict: `gap:${out.gap.kind}` as const, key: out.gap.key, detail: out.gap.detail }, out.gap.error);
  const done = { ...base, gloss: out.gloss, realized: out.ageben };
  const judged = out.ageben === entry.ageben ? sameText(entry.ageben, tables) : sameReadings(entry.ageben, out.ageben, tables);
  if (judged.verdict === "unsettled") {
    const detail = judged.pairs?.map((p) => p.join(" / ")).join("; ");
    // No `detail: undefined`, which a kept trip, written as JSON, would not have.
    return { ...done, verdict: "unsettled", key: keyAt(0), ...(detail !== undefined && { detail }) };
  }
  if (judged.verdict === "different") {
    if (judged.error) return { ...done, verdict: "different", key: keyAt(0), path: "parse", detail: judged.error };
    const path = firstDifference(canonicalText(entry.ageben, tables).sentences, canonicalText(out.ageben, tables).sentences);
    return { ...done, verdict: "different", key: keyAt(differenceIndex(path)), path };
  }
  if (out.ageben === entry.ageben) return { ...done, verdict: "ok", key: keyAt(0) };
  let again: ReturnType<typeof realizeAll>;
  try {
    again = realizeAll(readTurn(out.ageben, tables), tables, isPhrase(out.ageben));
  } catch (error) {
    if (!(error instanceof TurnRejected)) throw error;
    return { ...done, verdict: "different", key: keyAt(0), path: "idempotence", detail: error.message };
  }
  if ("gap" in again || again.gloss !== out.gloss) return { ...done, verdict: "different", key: keyAt(0), path: "idempotence", detail: "gap" in again ? again.gap.detail : again.gloss };
  return { ...done, verdict: "ok", key: keyAt(0) };
}

/** Every doc example's round trip, those that did not parse or project included as skipped; with a trip cache, kept trips served. */
export function roundTrip(tables: ClassifyTables, cache?: TripCache): Trip[] {
  const { entries, unparsed } = corpus(tables, cache);
  return [
    ...entries.map((entry) => tripEntry(entry, tables, cache)),
    ...unparsed.map((u): Trip => ({ source: u.source, ageben: u.ageben, verdict: "skipped:noParse", key: NO_KEY, partKeys: [], detail: u.error })),
  ];
}

// ── Counts ──

/**
 * A trip's id in the ok list: its page (the source up to its line number) and a hash of its text, so the id survives the
 * example moving on its page. Editing the text gives the example a new id.
 */
export function tripId(trip: Pick<Trip, "source" | "ageben">): string {
  const page = trip.source.replace(/:\d+.*$/, "") || "-";
  return `${page} ${createHash("sha1").update(trip.ageben).digest("hex").slice(0, 10)}`;
}

/** A trip's line in the ok list: its id, then its text on one line and clipped, so a diff of the list is readable. */
export function okLine(trip: Pick<Trip, "source" | "ageben">): string {
  const text = trip.ageben.replace(/\s+/g, " ").trim();
  return `${tripId(trip)} ${text.length > 60 ? `${text.slice(0, 59)}…` : text}`;
}

/** The id at the head of an ok-list line (`okLine`). */
export const lineId = (line: string): string => line.split(" ", 2).join(" ");

/**
 * The ratchet of a run (`ratchetOf`): the ok list, one `okLine` per id whose trips are all `ok`, sorted; the id of every
 * trip (`seen`); and by part key the failed trips (not `ok`, not skipped) with a reading that has a part with that key. A
 * trip counts once under each of its `partKeys`, so its keys stay put as the realizer gets further into it, and a key
 * with no failures gains one only when an `ok` trip fails.
 */
export type Ratchet = { ok: string[]; seen: string[]; keys: Record<string, number> };

/**
 * The stored ratchet (`ratchet-files.ts`): the ok list, the key counts, and `accepted`, by key, why a key was raised
 * (`was → now (date): reason`). A key that already had failures can be accepted: its rise means trips got further and
 * stop at a later item, while a rise on a key at 0 means an `ok` trip failed. So can a key the file has never held
 * (`new → now`): a new part key (a new link kind or construction) that trips which already failed now carry.
 */
export type StoredRatchet = { ok: string[]; keys: Record<string, number>; accepted?: Record<string, string> };

/**
 * How `now` differs from the stored ratchet. `ok`: the list's sizes (stored, current); `lost`, each stored line whose id
 * was seen and is not `ok`; `gone`, each stored line whose id was not seen (its example was edited or removed);
 * `gained`, each current line the list lacks. Then each key that rose, is new or fell.
 */
export type RatchetDiff = {
  ok: { was: number; now: number; lost: string[]; gone: string[]; gained: string[] };
  rose: { key: string; was: number; now: number }[];
  added: { key: string; now: number }[];
  fell: { key: string; was: number; now: number }[];
};

/** The comparison under both `--lower` and `--check`: stored keys in file order, then the keys `now` adds. */
export function compareRatchet(stored: StoredRatchet, now: Ratchet): RatchetDiff {
  const okNow = new Set(now.ok.map(lineId));
  const seen = new Set(now.seen);
  const listed = new Set(stored.ok.map(lineId));
  const ok = {
    was: stored.ok.length,
    now: now.ok.length,
    lost: stored.ok.filter((line) => seen.has(lineId(line)) && !okNow.has(lineId(line))),
    gone: stored.ok.filter((line) => !seen.has(lineId(line))),
    gained: now.ok.filter((line) => !listed.has(lineId(line))),
  };
  const diff: RatchetDiff = { ok, rose: [], added: [], fell: [] };
  for (const [key, was] of Object.entries(stored.keys)) {
    const count = now.keys[key] ?? 0;
    if (count > was) diff.rose.push({ key, was, now: count });
    if (count < was) diff.fell.push({ key, was, now: count });
  }
  for (const [key, count] of Object.entries(now.keys)) if (!(key in stored.keys)) diff.added.push({ key, now: count });
  return diff;
}

/** What `lowerRatchet` did: the file to write, each change, each rise left in place, or why it refused. */
export type Lowered = { next: StoredRatchet; changes: string[]; rose: string[] } | { error: string };

/** The count a note raised its key to (`3 → 4 (date): …` gives 4), or undefined when the note does not say. */
export function noteCount(note: string): number | undefined {
  const match = /→ (\d+) \(/.exec(note);
  return match ? Number(match[1]) : undefined;
}

/**
 * The notes that still apply: each one whose key is stored at the count the note raised it to. A union merge can bring
 * back a note that a lowering removed; it no longer matches its key's count, so it is dropped here.
 */
export function liveNotes(accepted: Readonly<Record<string, string>> = {}, keys: Readonly<Record<string, number>>): Record<string, string> {
  return Object.fromEntries(Object.entries(accepted).filter(([key, note]) => keys[key] !== undefined && noteCount(note) === keys[key]));
}

/**
 * Lower the stored ratchet to `now` (`npm run round-trip -- --lower`): the ok list gains each `gained` line and drops
 * each `gone` one, but keeps a `lost` one; each key only falls, no key is added. Each key in `accept` is raised to its
 * current count instead, or added at it when the file has never held it, with `reason` recorded under `accepted`; a key
 * that is lowered later loses its note, as does a note that no longer applies (`liveNotes`). Refuses an accepted key
 * stored at 0, one not above its stored count, and a new one with no failed trips. With `zeroFromNew` (the variant
 * ratchet, whose corpus gains texts), a key stored at 0 is accepted when no ok-listed trip failed, since its rise then
 * comes from texts new to the corpus.
 */
export function lowerRatchet(stored: StoredRatchet, now: Ratchet, accept: readonly string[] = [], reason = "", date = "", zeroFromNew = false): Lowered {
  const diff = compareRatchet(stored, now);
  for (const key of accept) {
    const was = stored.keys[key];
    const count = now.keys[key] ?? 0;
    if (was === undefined) {
      if (count === 0) return { error: `Cannot accept ${key}: it has no failed trips; --lower alone handles it.` };
      continue;
    }
    if (was === 0 && !zeroFromNew) return { error: `Cannot accept ${key}: it is stored at 0, so its rise means an ok trip failed (npm run round-trip -- --texts ${key}).` };
    if (was === 0 && diff.ok.lost.length)
      return { error: `Cannot accept ${key}: it is stored at 0 and ${diff.ok.lost.length} ok-listed trip(s) failed, so its rise may be theirs (npm run round-trip -- --texts ${key}).` };
    if (count <= was) return { error: `Cannot accept ${key}: ${count} is not above the stored ${was}; --lower alone handles it.` };
  }
  const changes: string[] = [];
  const accepted = liveNotes(stored.accepted, stored.keys);
  const gone = new Set(diff.ok.gone.map(lineId));
  const lines = new Map<string, string>();
  for (const line of [...stored.ok.filter((l) => !gone.has(lineId(l))), ...diff.ok.gained]) if (!lines.has(lineId(line))) lines.set(lineId(line), line);
  const ok = [...lines.values()].sort();
  if (diff.ok.gained.length || diff.ok.gone.length) changes.push(`ok ${stored.ok.length} → ${ok.length} (${diff.ok.gained.length} new, ${diff.ok.gone.length} gone)`);
  const keys: Record<string, number> = { ...stored.keys };
  for (const key of Object.keys(stored.keys)) {
    const fell = diff.fell.find((f) => f.key === key);
    const rose = diff.rose.find((r) => r.key === key);
    if (fell) {
      keys[key] = fell.now;
      delete accepted[key];
      changes.push(`${key} ${fell.was} → ${fell.now}`);
    } else if (rose && accept.includes(key)) {
      keys[key] = rose.now;
      accepted[key] = `${rose.was} → ${rose.now} (${date}): ${reason}`;
      changes.push(`${key} ${rose.was} → ${rose.now} accepted`);
    }
  }
  for (const { key, now: count } of diff.added) {
    if (!accept.includes(key)) continue;
    keys[key] = count;
    accepted[key] = `new → ${count} (${date}): ${reason}`;
    changes.push(`${key} new (${count}) accepted`);
  }
  const added = diff.added.some((a) => accept.includes(a.key));
  const next: StoredRatchet = { ok, keys: added ? Object.fromEntries(Object.entries(keys).sort(([a], [b]) => a.localeCompare(b))) : keys };
  if (Object.keys(accepted).length) next.accepted = Object.fromEntries(Object.entries(accepted).sort(([a], [b]) => a.localeCompare(b)));
  return { next, changes, rose: risesOf(diff, accept) };
}

/** The rises `--lower` leaves in place and `--check` fails on: a listed `ok` trip fails, a key rose (not in `accept`), a key is new. */
function risesOf(diff: RatchetDiff, accept: readonly string[] = []): string[] {
  return [
    ...diff.ok.lost.map((line) => `ok trip no longer ok: ${line}`),
    ...diff.rose.filter((r) => !accept.includes(r.key)).map((r) => `${r.key} rose ${r.was} → ${r.now}`),
    ...diff.added.filter((a) => !accept.includes(a.key)).map((a) => `${a.key} new (${a.now}): the ratchet test fails on it`),
  ];
}

/**
 * `npm run round-trip -- --check`: `--lower`'s comparison with nothing written. Lines for `ok` (the list's size stored →
 * current), each listed trip that is no longer `ok`, each rise `--lower` would name (with the key's `accepted` note, if
 * it still applies), and what `--lower` would record: each key that fell, and the ok list's new and gone lines;
 * `failed` when there is a rise or a lost trip; `risen`, each key that rose or is new, whose trips the script saves to
 * its log. When it fails, what `--lower` would record goes in `more`, for the log only: a failed build job's every line is
 * a `verify` key (`lintKeys`, scripts/lib/verify.ts), so the printed lines are the ok count, each rise and each lost trip.
 */
export function checkRatchet(stored: StoredRatchet, now: Ratchet): { lines: string[]; more: string[]; failed: boolean; risen: string[] } {
  const diff = compareRatchet(stored, now);
  const notes = liveNotes(stored.accepted, stored.keys);
  const note = (key: string): string => (notes[key] ? `  (accepted: ${notes[key]})` : "");
  const { gained, gone, lost } = diff.ok;
  const lines = [
    `ok ${diff.ok.was} → ${diff.ok.now}`,
    ...(lost.length ? ["listed ok trips that are no longer ok:", ...lost.map((line) => `  ${line}`)] : []),
    ...(diff.rose.length || diff.added.length ? ["rose or new:"] : []),
    ...diff.rose.map((r) => `  ${r.key} ${r.was} → ${r.now}${note(r.key)}`),
    ...diff.added.map((a) => `  ${a.key} new (${a.now})`),
  ];
  const lower = [
    ...(diff.fell.length || gained.length || gone.length ? ["fell (npm run round-trip -- --lower records them):"] : []),
    ...diff.fell.map((f) => `  ${f.key} ${f.was} → ${f.now}`),
    ...(gained.length || gone.length ? [`  ok list: ${gained.length} new, ${gone.length} gone`] : []),
  ];
  const failed = risesOf(diff).length > 0;
  const risen = [...diff.rose, ...diff.added].map((r) => r.key);
  return failed ? { lines, more: lower, failed, risen } : { lines: [...lines, ...lower], more: [], failed, risen };
}

/** `--check`'s last line, after a blank one: where its log is, and whether the ratchet rose. */
export function checkEnd(rose: boolean, file: string): string {
  return rose ? `The ratchet rose: the trips behind each rise are in ${file}.` : `The ratchet holds. Output saved to ${file}`;
}

/** A trip the realizer failed: not `ok`, and not skipped before the realizer ran. */
export const failed = (trip: Trip): boolean => trip.verdict !== "ok" && !trip.verdict.startsWith("skipped:");

/**
 * The ratchet of a run: the ok list (an id is `ok` when every trip with it is), every trip's id, and per part key how
 * many failed trips carry it, keys sorted.
 */
export function ratchetOf(trips: readonly Trip[]): Ratchet {
  const keys = new Map<string, number>();
  for (const trip of trips) if (failed(trip)) for (const key of trip.partKeys) keys.set(key, (keys.get(key) ?? 0) + 1);
  const ids = new Map<string, { line: string; ok: boolean }>();
  for (const trip of trips) {
    const id = tripId(trip);
    ids.set(id, { line: okLine(trip), ok: (ids.get(id)?.ok ?? true) && trip.verdict === "ok" });
  }
  return {
    ok: [...ids.values()].filter((entry) => entry.ok).map((entry) => entry.line).sort(),
    seen: [...ids.keys()].sort(),
    keys: Object.fromEntries([...keys].sort(([a], [b]) => a.localeCompare(b))),
  };
}

// ── Every gap ──

/** One example's gaps in collecting mode (`allGaps`): every gap of every reading, not just the first. */
export type TripGaps = { source: string; ageben: string; gaps: FoundGap[] };

/**
 * Every judged doc example's gaps (`--all-gaps`), or those of `entries` (the variant corpus, `--variants --all-gaps`);
 * an example the default trip skips is left out.
 */
export function allTripGaps(tables: ClassifyTables, entries: readonly CorpusEntry[] = corpus(tables).entries): TripGaps[] {
  return entries
    .filter((entry) => !allReadings(entry.readings).some((r) => r.unread.length))
    .map((entry) => ({ source: entry.source, ageben: entry.ageben, gaps: gapsInTurn(entry.meanings, tables, isPhrase(entry.ageben)) }));
}

/**
 * A turn's gaps, each reading with the lines realized before it as context, until one does not realize. As in
 * `realizeViews`, the last reading of a phrase (`isPhrase`) is spelled with no end mark, so a phrase the default trip
 * judges `ok` has no gap here.
 */
export function gapsInTurn(views: readonly MeaningReading[], tables: ClassifyTables, phrase: boolean): FoundGap[] {
  const context: Line[] = [];
  let whole = true;
  return views.flatMap((view, index) => {
    const last = phrase && index === views.length - 1;
    const gaps = allGaps(view, tables, { phrase: last, context: whole ? [...context] : [] });
    const out = whole && !gaps.length ? realize(view, tables, { phrase: last, context: [...context] }) : undefined;
    if (out && !("gap" in out)) context.push(out);
    else whole = false;
    return gaps;
  });
}

/** One key's row of the `--all-gaps` table: its gaps not nested and nested, the examples it touches, its distinct details. */
export type GapRow = { key: string; gaps: number; nested: number; trips: number; details: number };

/** The `--all-gaps` table by each gap's own key, the most non-nested gaps first. */
export function gapRows(trips: readonly TripGaps[]): GapRow[] {
  const rows = new Map<string, GapRow & { seen: Set<string> }>();
  for (const trip of trips) {
    const touched = new Set<string>();
    for (const gap of trip.gaps) {
      const row = rows.get(gap.key) ?? rows.set(gap.key, { key: gap.key, gaps: 0, nested: 0, trips: 0, details: 0, seen: new Set() }).get(gap.key)!;
      if (gap.nested) row.nested++;
      else row.gaps++;
      row.seen.add(gap.detail);
      if (!touched.has(gap.key)) row.trips++;
      touched.add(gap.key);
    }
  }
  return [...rows.values()]
    .map(({ seen, ...row }) => ({ ...row, details: seen.size }))
    .sort((a, b) => b.gaps - a.gaps || b.nested - a.nested || a.key.localeCompare(b.key));
}
