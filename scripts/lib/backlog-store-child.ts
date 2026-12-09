/**
 * One writer of the store's two-process tests, run as a child: `backlog-store-child.ts <database file> <by> <commands>`,
 * the commands a JSON array. It opens the store, prints `ready`, waits for a line on stdin, applies the commands in
 * turn and prints one line of JSON per result: `{ "ok": true, "seq": N }` or `{ "ok": false, "refusal": "…" }`.
 * Only a test runs it, on a database in a temp folder; it never names a store itself.
 */
import { backlogRules, type Command } from "./backlog-commands.ts";
import { openStore } from "./backlog-store.ts";

const [file, by, commandsJson] = process.argv.slice(2);
if (file === undefined || by === undefined || commandsJson === undefined) {
  console.error("usage: backlog-store-child.ts <database file> <by> <commands as a JSON array>");
  process.exit(2);
}
// The rules check each value is a command, so nothing is checked here.
const commands = JSON.parse(commandsJson) as Command[];
const store = openStore(file, backlogRules);
try {
  process.stdout.write("ready\n");
  await new Promise<void>((go) => process.stdin.once("data", () => go()));
  process.stdin.pause();
  for (const command of commands) {
    const result = store.apply(command, by);
    process.stdout.write(`${JSON.stringify(result.ok ? { ok: true, seq: result.event.seq } : result)}\n`);
  }
} finally {
  store.close();
}
