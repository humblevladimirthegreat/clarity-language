// The rejection id each sentence gets: one line per sentence argument, the value `engine-diff` records for it
// (`reject <id>`, an error's class name, or `accept <gloss>`), a tab, then the sentence. `node scripts/parse.mjs`
// prints a failed parse's message and not its id; this prints the id, on the default tables. A word whose shape a
// reservation row states (after-the-tables.md#words) adds that row's id after the value, as
// `reject WordParseError numeric.reserved.onesBand`; `engine-diff` records the value without it.
//
//   tsx scripts/rejection-of.ts 'zwuzer vehohel.' 'zwuzor vowurol.'
import type { ClassifyTables } from "../src/parse/classify.js";
import { loadDefaultTables, parseWithTables } from "../src/parse/index.js";
import { errorShape } from "../src/parse/inspect.js";
import { unknownWordsWith } from "../src/parse/unknown-words.js";
import { parseOne } from "./lib/engine-diff-shard.js";

/** The row id a failed word's shape matches: the parse error's, else the first unknown word's with one. */
function shapeId(text: string, result: unknown, tables: ClassifyTables): string | undefined {
  if (result) return unknownWordsWith(result, tables).find((word) => word.shape)?.shape?.id;
  try {
    parseWithTables(text, tables);
  } catch (error) {
    return errorShape(error)?.id;
  }
  return undefined;
}

const texts = process.argv.slice(2);
if (texts.length === 0) {
  console.error("usage: npm run -s rejection-of -- '<sentence>' …");
  process.exit(2);
}
const tables = loadDefaultTables();
for (const text of texts) {
  const { value, result } = parseOne(text, tables);
  const id = shapeId(text, result, tables);
  console.log(`${value}${id ? ` ${id}` : ""}\t${text}`);
}
