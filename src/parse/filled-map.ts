/**
 * A map whose entries are filled the first time a lookup or a walk needs them, for the gloss indexes (gloss-inverse.ts):
 * a lookup settles its one key, and a walk or a count settles every key first, so a reader sees the whole map either
 * way. Entries are never removed.
 */
export abstract class FilledMap<T> extends Map<string, Set<T>> {
  /** `key`'s entry, filled now if it is not yet; `undefined` when it has none. */
  protected abstract settle(key: string): Set<T> | undefined;
  /** Fills every key, in the map's own order. */
  protected abstract settleAll(): void;

  /** An entry already filled, with no filling. */
  protected filled(key: string): Set<T> | undefined {
    return super.get(key);
  }

  /** Every entry already filled, with no filling. */
  protected filledEntries(): [string, Set<T>][] {
    return [...super.entries()];
  }

  /** Files an entry as filled. */
  protected keep(key: string, value: Set<T>): void {
    super.set(key, value);
  }

  /** Files `entries` as the whole map, in their order. */
  protected keepAll(entries: ReadonlyMap<string, Set<T>>): void {
    super.clear();
    for (const [key, value] of entries) super.set(key, value);
  }

  override get size(): number {
    this.settleAll();
    return super.size;
  }

  override get(key: string): Set<T> | undefined {
    return this.settle(key);
  }

  override has(key: string): boolean {
    return this.settle(key) !== undefined;
  }

  override keys(): MapIterator<string> {
    this.settleAll();
    return super.keys();
  }

  override values(): MapIterator<Set<T>> {
    this.settleAll();
    return super.values();
  }

  override entries(): MapIterator<[string, Set<T>]> {
    this.settleAll();
    return super.entries();
  }

  override [Symbol.iterator](): MapIterator<[string, Set<T>]> {
    this.settleAll();
    return super[Symbol.iterator]();
  }

  override forEach(callback: (value: Set<T>, key: string, map: Map<string, Set<T>>) => void, thisArg?: unknown): void {
    this.settleAll();
    super.forEach(callback, thisArg);
  }

  override set(_key: string, _value: Set<T>): this {
    throw new Error("this gloss index is read-only");
  }

  override delete(_key: string): boolean {
    throw new Error("a gloss index drops no entry");
  }

  override clear(): void {
    throw new Error("a gloss index drops no entry");
  }
}
