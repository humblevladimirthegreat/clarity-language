/**
 * Setup the realizer tests share (docs/meta/testing.md#test-hooks): the sentence parser and the default tables' gloss
 * index, built once per process.
 */
import { loadDefaultTables } from "../parse/default-tables.js";
import { bareGlossIndex } from "../parse/gloss-inverse.js";
import { parseWithTables } from "../parse/parse-core.js";

/**
 * Builds the sentence parser and the default tables' gloss index, once per process. A file that realizes under the
 * default tables registers `before(warmRealizer)` at its top level, so a shard pays the build once, as setup
 * (docs/meta/testing.md#test-hooks).
 */
export function warmRealizer(): void {
  const tables = loadDefaultTables();
  parseWithTables("zazozon vowurol.", tables);
  bareGlossIndex(tables);
}
