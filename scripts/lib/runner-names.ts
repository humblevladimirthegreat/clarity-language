/**
 * What no file of the queue runner's folder may name (docs/meta/code-layout.md#runner-edge): this project, its grammar
 * and its engines, and a file or folder of it outside `runner/`. The pages of the runner are held to more than that
 * (`general-names.ts`), since a tool that any project might have (`npm run build`) is a fair sample in code and in none
 * of a page's rules.
 */
import { posix } from "node:path";

import { FOLDER_DEFAULTS, LEDGER_DEFAULT } from "../../runner/src/exports/project.ts";

/** One name found: where, and what is wrong with it. */
export type NameFinding = { file: string; line: number; message: string };

const RUNNER = "runner/";

/** The one file that names stories of this project: its recorded runs are of real stories, each under its story's name. */
const STORY_NAMES = "runner/src/lib/run-recording-real.ts";
/** The recorded runs themselves, which hold those names and paths. */
const RECORDINGS = "runner/src/lib/run-recordings/recordings/";

/** This project's name, its grammar's words and its engines, tools and agents. */
const NAMES: readonly RegExp[] = [
  /ageben|claritish|clarity-language/gi,
  /\bgrammar\w*|\blexicon\w*|\bretie\w*/gi,
  /\b(?:interpreter|solver|realizer)s?\b|\benglish-helper[\w-]*/gi,
  /\bengine-diff\b|\brun (?:-s )?round-trip\b|\bcheat-sheet[\w-]*|\b(?:parse|reading)\.mjs\b/g,
  /### Practice|\bcheckpoint-writer\b|\bstyle-editor\b|\bdoc-style\b|\bdesign-decisions\b|\bunassigned-reserved\b/g,
  /\bsrc\/(?:interpret|parse|realize|round-trip)\b/g,
];

/** Where every project has files: the settings' default folders, and what Claude Code and the settings keep. */
const EVERY_PROJECT: readonly string[] = [".claude", ".runner", FOLDER_DEFAULTS.backlog, FOLDER_DEFAULTS.plans, LEDGER_DEFAULT];
/** Folders any project has by default, whose files are its own. */
const BARE: readonly string[] = [FOLDER_DEFAULTS.notes, FOLDER_DEFAULTS.procedures];

/** A path of two parts or more, as text writes it. */
const PATH = /(?<![\w./-])(?:\.{1,2}\/)*(?:[\w.-]+\/)+[\w.-]*/g;

/** Whether the paths in `file` are sample text: a test's, a scene's, a fixture's or the sample project's. */
const isSample = (file: string): boolean => /\.test\.ts$|\/git-(?:scenes|answers)\/|-fixture\.|^runner\/sample\//.test(file);

/** The repo path that `text` in `file` names: from the repo's root, or from the file's folder when it starts with a dot and a slash. */
function named(file: string, text: string): string {
  const path = /^\.{1,2}\//.test(text) ? posix.join(posix.dirname(file), text) : text;
  return path.replace(/[./]+$/, "");
}

/** The findings in `texts`, files of `runner/` by path; `tracked` is every file of the repo. */
export function runnerNames(texts: ReadonlyMap<string, string>, tracked: Iterable<string>): NameFinding[] {
  const outside = new Set<string>();
  for (const path of tracked) if (!path.startsWith(RUNNER)) for (let at = path; at.includes("/"); at = posix.dirname(at)) outside.add(at);
  const everywhere = (path: string): boolean => BARE.includes(path) || EVERY_PROJECT.some((own) => path === own || path.startsWith(`${own}/`));
  return [...texts].flatMap(([file, text]) => {
    if (file.startsWith(RECORDINGS)) return [];
    return text.split("\n").flatMap((raw, i): NameFinding[] => {
      const words = file === STORY_NAMES ? [] : NAMES.flatMap((name) => [...raw.matchAll(name)].map((m) => m[0]));
      const paths = isSample(file) ? [] : [...raw.matchAll(PATH)].map((m) => named(file, m[0])).filter((path) => outside.has(path) && !everywhere(path));
      return [
        ...[...new Set(words)].map((word) => ({ file, line: i + 1, message: `\`${word}\` names this project, its grammar or its engines` })),
        ...[...new Set(paths)].map((path) => ({ file, line: i + 1, message: `\`${path}\` is a path of this project's: say it without the path, or make it a setting` })),
      ];
    });
  });
}
