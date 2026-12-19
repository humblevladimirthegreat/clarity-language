/**
 * Watch patterns a data loader needs only in dev, for a reload when the file changes. VitePress globs a loader's
 * `watch` list in a build too, from the folder all of its patterns share: one under `data/` beside one under
 * `docs/grammar/` makes that the checkout's root, and the build walks every folder of the checkout, `tmp/` included,
 * which the build job cache would have to count as inputs (docs/meta/test-caches.md#build-job-cache). No loader reads the
 * list it is given, so a build loses nothing without them.
 */
export function devOnly(patterns: readonly string[]): string[] {
  return process.env['NODE_ENV'] === 'production' ? [] : [...patterns]
}
