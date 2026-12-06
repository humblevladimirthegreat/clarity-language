// The rejection id each sentence gets: one line per sentence argument, the value `engine-diff` records for it
// (`reject <id>`, an error's class name, or `accept <gloss>`), a tab, then the sentence. `node scripts/parse.mjs`
// prints a failed parse's message and not its id; this prints the id, on the default tables.
//
//   tsx scripts/rejection-of.ts 'zwuzer vehohel.' 'zwuzor vowurol.'
import { loadDefaultTables } from "../src/parse/index.js";
import { parseOne } from "./lib/engine-diff-shard.js";

const texts = process.argv.slice(2);
if (texts.length === 0) {
  console.error("usage: npm run -s rejection-of -- '<sentence>' …");
  process.exit(2);
}
const tables = loadDefaultTables();
for (const text of texts) console.log(`${parseOne(text, tables).value}\t${text}`);
