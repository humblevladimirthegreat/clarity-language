/**
 * What the runner's edit-time hook (.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs) says of an agent summary edited by hand on a
 * stage page. .runner/project.json names this file under `hooks.advice`. No CLI.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const STAGE_PAGE = /^docs\/grammar\/(?:beginner|intermediate|advanced)\/([^/]+\.md)$/;

const summaryLines = (text) => text.split("\n").filter((l) => l.trimStart().startsWith("<!-- Agent summary:"));

/** A file's text before and after an edit tool's call; null for a file that is not there yet. */
function editedText(file, tool, args) {
  if (!existsSync(file)) return null;
  const before = readFileSync(file, "utf8");
  if (tool === "Write") return { before, after: String(args.content ?? "") };
  const edits = tool === "MultiEdit" ? (args.edits ?? []) : [args];
  const after = edits.reduce((text, e) => {
    const [old, now] = [String(e.old_string ?? ""), String(e.new_string ?? "")];
    return old === "" ? text : e.replace_all ? text.split(old).join(now) : text.replace(old, () => now);
  }, before);
  return { before, after };
}

/** The summary sentences the grammar files under `root` own on `page`, each with its file (`says` literals, src/grammar/summary-text.ts). */
function ownedOn(root, page) {
  const out = [];
  const dir = join(root, "src/grammar");
  const sentence = new RegExp(`anchor: "${page.replace(/\./g, "\\.")}#[^"]*", (?:name: "[^"]*", )?says: ("(?:[^"\\\\]|\\\\.)*")`, "g");
  for (const name of readdirSync(dir, { recursive: true })) {
    if (!name.endsWith(".ts") || name.endsWith(".test.ts")) continue;
    for (const m of readFileSync(join(dir, name), "utf8").matchAll(sentence)) out.push({ file: `src/grammar/${name.split("\\").join("/")}`, says: JSON.parse(m[1]) });
  }
  return out;
}

/**
 * A note for each stage page whose agent summary lines a call changes by hand: the line is rendered from the grammar
 * files, so the note names the file that owns each sentence changed, or each sentence of the line when none is lost.
 */
export function notes(call, input) {
  const { tool_name: tool, tool_input: args = {} } = input;
  return call.edits.flatMap((path) => {
    const page = STAGE_PAGE.exec(path)?.[1];
    if (!page) return [];
    const say = (where) => `summary-line: an agent summary on ${path} is rendered from the grammar files, so the build fails a hand edit of it. ${where} Then run \`npm run grammar-rows -- --render --write ${page}\`.`;
    if (tool === "Bash") return /Agent summary:/.test(String(args.command)) ? [say(`Edit the sentence where its owner states it: \`npm run -s grammar-rows -- --summaries ${page}\` lists each with its owner.`)] : [];
    const text = editedText(join(call.root, path), tool, args);
    if (!text) return [];
    const [before, after] = [summaryLines(text.before), summaryLines(text.after)];
    const gone = before.filter((l) => !after.includes(l));
    if (!gone.length && after.every((l) => before.includes(l))) return [];
    const held = ownedOn(call.root, page).filter((s) => gone.some((l) => l.includes(s.says)));
    const lost = held.filter((s) => !after.some((l) => l.includes(s.says)));
    const files = [...new Set((lost.length ? lost : held).map((s) => s.file))];
    return [say(files.length ? `Edit the sentence where its owner states it, in ${files.join(" or ")}.` : "State a new sentence on the row it belongs to, and name it in the section's order list.")];
  });
}
