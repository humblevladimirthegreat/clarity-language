/**
 * One writer of the store's two-process tests, run as a child. It opens the store, prints `ready`, waits for a line
 * on stdin, applies the commands in turn and prints one line of JSON per result: `{ "ok": true, "seq": N }` or `{ "ok": false, "refusal": "…" }`.
 * Only a test runs it, on a database in a temp folder; it never names a store itself.
 */
import { defineCli } from "../../src/define-cli.mjs";
import { backlogRules, type Command } from "./backlog-commands.ts";
import { openStore } from "./backlog-store.ts";

const cli = defineCli({
  summary: "One writer of the backlog store's two-process tests: apply commands to a store on a signal, printing each result.",
  args: [
    { name: "FILE", help: "The database file." },
    { name: "BY", help: "Who the commands are applied by." },
    { name: "COMMANDS", help: "The commands, as a JSON array." },
  ],
  exits: {},
});
const { FILE: file, BY: by, COMMANDS: commandsJson } = cli.parse(process.argv.slice(2)).args;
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
