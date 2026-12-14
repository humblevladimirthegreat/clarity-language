// The rejection id each sentence gets, on the default tables: `node scripts/parse.mjs` prints a failed parse's
// message and not its id; this prints the id.
import { defineCli } from "../src/define-cli.mjs";
import type { ClassifyTables } from "../src/parse/classify.js";
import { isParseRejection, parseWithTables } from "../src/parse/index.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { errorShape } from "../src/parse/inspect.js";
import { unknownWordsWith } from "../src/parse/unknown-words.js";
import { parseOne } from "./lib/engine-diff-shard.js";

/** The row id a failed word's shape matches: the parse error's, else the first unknown word's with one. */
function shapeId(text: string, result: unknown, tables: ClassifyTables): string | undefined {
  if (result) return unknownWordsWith(result, tables).find((word) => word.shape)?.shape?.id;
  try {
    parseWithTables(text, tables);
  } catch (error) { // fallback: reported: a throw that is not a rejection already shows as its class name in `parseOne`'s value
    if (!isParseRejection(error)) return undefined;
    return errorShape(error)?.id;
  }
  return undefined;
}

const cli = defineCli({
  summary:
    "Prints one line per sentence: the value `engine-diff` records for it (`reject <id>`, an error's class name, or\n" +
    "`accept <gloss>`), a tab, then the sentence. A word whose shape a reservation row states (after-the-tables.md#words)\n" +
    "adds that row's id after the value, as `reject WordParseError numeric.reserved.onesBand`; `engine-diff` records the\n" +
    "value without it.",
  args: [{ name: "sentence", variadic: true, help: "an Ageben sentence, quoted (such as 'zwuzer vehohel.')" }],
  exits: { 0: "each sentence's value printed" },
});

const texts = cli.parse(process.argv.slice(2)).args.sentence;
const tables = loadDefaultTables();
for (const text of texts) {
  const { value, result } = parseOne(text, tables);
  const id = shapeId(text, result, tables);
  console.log(`${value}${id ? ` ${id}` : ""}\t${text}`);
}
