// Prints each failed test of a log of `npm test`: its file, a tab and its name.
import { readFileSync } from "node:fs";

const log: string = readFileSync(process.argv[2]!, "utf8");
for (const [, name, file] of log.matchAll(/^not ok \d+ - (.+)\n(?: .*\n)*? +location: '.*?\b(src\/[^:']+)/gm)) console.log(`${file}\t${name}`);
