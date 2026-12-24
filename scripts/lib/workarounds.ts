/**
 * The `// works around: <file>#<name>: <what it does>` markers (docs/meta/code-layout.md#workarounds), for
 * scripts/lint-workarounds.ts: code shaped around what a function of ours does to its caller names that function, which
 * then has an item in the backlog, and a second marker for it is refused, since by then the function is what to change.
 */
import ts from "typescript";

import { lineMarkers } from "./line-markers.ts";

export const MARKER = "works around";

export type Rule = "shape" | "no-such-name" | "not-logged" | "second";
export type Finding = { file: string; line: number; rule: Rule; message: string };

/** `<file>#<name>: <what it does>`: the file from the repo's root, and a name it declares. */
const SHAPE = /^([\w./-]+)#([A-Za-z_$][\w$]*): \S/;

const parse = (file: string, text: string): ts.SourceFile => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);

/** Whether a file declares `name`: a function, a method, a variable, a class, or an object's member. */
function declares(sf: ts.SourceFile, name: string): boolean {
  const visit = (node: ts.Node): boolean => {
    const named = ts.isFunctionLike(node) || ts.isClassLike(node) || ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node) ? node.name : undefined;
    return (named !== undefined && ts.isIdentifier(named) && named.text === name) || (ts.forEachChild(node, visit) ?? false);
  };
  return visit(sf);
}

/** Whether a text names `key` whole: `a.ts#git` is not in `a.ts#gitRaw`. */
const names = (text: string, key: string): boolean => {
  for (let at = text.indexOf(key); at >= 0; at = text.indexOf(key, at + 1)) if (!/[\w$]/.test(text[at + key.length] ?? "")) return true;
  return false;
};

/**
 * The findings on every marker of `sources` (each code file's text by its path from the repo's root), by file and line.
 * `backlog` holds the text of each Markdown file under docs/backlog/: a story quotes a follow-up's item word for word,
 * so a marker stays logged while its item moves from the follow-ups to a story.
 */
export function workaroundFindings(sources: ReadonlyMap<string, string>, backlog: readonly string[]): Finding[] {
  const out: Finding[] = [];
  const places = new Map<string, { file: string; line: number }[]>();
  for (const [file, text] of sources) {
    if (!text.includes(`${MARKER}:`)) continue;
    for (const [at, reasons] of lineMarkers(parse(file, text), MARKER)) {
      for (const reason of reasons) {
        const place = { file, line: at + 1 };
        const [, target, name] = SHAPE.exec(reason) ?? [];
        if (target === undefined || name === undefined) {
          out.push({ ...place, rule: "shape", message: `write it \`// ${MARKER}: <file>#<name>: <what it does>\`, the file from the repo's root` });
          continue;
        }
        const key = `${target}#${name}`;
        places.set(key, [...(places.get(key) ?? []), place]);
        const declaring = sources.get(target);
        if (declaring === undefined || !declares(parse(target, declaring), name))
          out.push({ ...place, rule: "no-such-name", message: declaring === undefined ? `no code file \`${target}\`` : `\`${target}\` declares no \`${name}\`` });
        else if (!backlog.some((log) => names(log, key)))
          out.push({ ...place, rule: "not-logged", message: `nothing under docs/backlog/ names \`${key}\`: fix the function, or log it in docs/backlog/follow-ups.md; if its item was dropped, take the workaround out` });
      }
    }
  }
  for (const [key, at] of places) {
    if (at.length < 2) continue;
    for (const place of at) out.push({ ...place, rule: "second", message: `${at.length} places work around \`${key}\`: change the function instead, and take the workarounds out` });
  }
  return out.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}
