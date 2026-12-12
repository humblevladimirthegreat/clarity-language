// Fails on any link in a stage page that points at material the learner meets later on the
// reading path: the Beginner sidebar group, then Intermediate, then Advanced, and earlier
// lines first within a page ("Teach now; don't preview later" in grammar-docs.md). A link to a
// later section of its own page (`#id` alone, or the page's own file name) is checked too, and
// named as such. It also answers whether one would-be link would point forward.
// The checks are exported for tests; the script below only reads its flags, prints and exits.
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineCli } from "../src/define-cli.mjs";
import { isLevelReview, lessonPages, pageRelPath } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { pageSections, sectionAt, type Band, type PageSections } from "../src/lint/learning-order.js";
import { blankEditorData } from "../src/lint/page-front-matter.js";
import { lineNumberAt } from "../src/retie/tokens.js";

const cli = defineCli({
  summary:
    "Fails on a link in a stage page that points at material the learner meets later on the reading path\n" +
    "(Beginner, then Intermediate, then Advanced; earlier lines first within a page), its own page's later sections included.\n" +
    "With --from and --to it lints no page: it says whether one would-be link would point forward.",
  flags: {
    from: {
      type: "string",
      value: "PAGE[#ID]",
      help: "place a would-be link at the start of this stage page's section (the page's top with no #ID); give --to too",
    },
    to: { type: "string", value: "PAGE[#ID]", help: "the would-be link's target: is it after --from? give --from too" },
    root: {
      type: "string",
      value: "DIR",
      help: "read the stage pages under this folder (default the repo's docs/grammar); pages missing there are skipped",
    },
  },
  exits: {
    0: ["no forward link on any stage page", "--from/--to: the target is not after the link"],
    1: ["a forward link; each is listed on stderr", "--from/--to: the target comes after the link"],
    2: ["a bad argument", "--from/--to: one without the other, a page that is not a stage page, or an unknown anchor"],
  },
});
const orientation = new Set(["index.md", "introduction.md"]);
const levelRank: Record<Band, number> = { beginner: 0, intermediate: 1, advanced: 2 };

type Page = { markdown: string; sections: PageSections };
type Section = PageSections["sections"][number];

/** The stage pages in reading order, each parsed into its sections. */
export interface Stages {
  names: string[];
  pages: Map<string, Page>;
}

/** The repo's own docs/grammar. */
export const GRAMMAR_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../docs/grammar");

/** Reads the stage pages under `grammarDir`; with `skipMissing` (a fixture tree) a page missing there is left out. */
export function readStages(grammarDir: string = GRAMMAR_DIR, skipMissing = false): Stages {
  const names = lessonPages()
    .map((item) => item.page)
    .filter((page) => !orientation.has(page) && !isLevelReview(page))
    .filter((page) => !skipMissing || existsSync(resolve(grammarDir, pageRelPath(page))));
  const pages = new Map<string, Page>();
  for (const name of names) {
    const markdown = blankEditorData(readFileSync(resolve(grammarDir, pageRelPath(name)), "utf8"));
    pages.set(name, { markdown, sections: pageSections(name, markdown) });
  }
  return { names, pages };
}

const isAfter = (a: number[], b: number[]) => (a[0]! - b[0]! || a[1]! - b[1]! || a[2]! - b[2]!) > 0;

// The one comparison the corpus run and the --from/--to query share.
function isForward(stages: Stages, target: string, to: Section, source: string, from: Section): boolean {
  const position = (name: string, section: Section) => [levelRank[section.band ?? "beginner"], stages.names.indexOf(name), section.offset];
  return isAfter(position(target, to), position(source, from));
}

function targetPage(href: string, current: string): string | undefined {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return;
  const path = href.replace(/^\.\//, "").replace(/^\//, "");
  const leaf = path.includes("/") ? path.split("/").pop()! : path;
  if (leaf.includes("/") || leaf === "..") return;
  const stem = leaf.replace(/\.(?:md|html)$/, "");
  return `${stem || current.replace(/\.md$/, "")}.md`;
}

function place(stages: Stages, spec: string): { name: string; section: Section } | { refuse: string } {
  const [name = "", id] = spec.split("#");
  const parsed = stages.pages.get(name);
  if (!parsed) return { refuse: `${name} is not a stage page` };
  if (!id) return { name, section: parsed.sections.sections[0]! };
  const found = parsed.sections.anchors.get(id);
  return found === undefined ? { refuse: `no anchor #${id} in ${name}` } : { name, section: found };
}

/**
 * Whether a would-be link from the start of `from` (`PAGE[#ID]`) to `to` would point forward, with the line the
 * script prints; or what to refuse the pair for (a page that is no stage page, an unknown anchor).
 */
export function wouldBeLink(stages: Stages, from: string, to: string): { forward: boolean; line: string } | { refuse: string } {
  const source = place(stages, from);
  if ("refuse" in source) return source;
  const target = place(stages, to);
  if ("refuse" in target) return target;
  if (!isForward(stages, target.name, target.section, source.name, source.section)) return { forward: false, line: `OK: ${to} is not after ${from}` };
  const band = (section: Section) => section.band ?? "beginner";
  return { forward: true, line: `forward link: ${to} comes after ${from} (${band(target.section)} band, ${target.name}; ${band(source.section)} band, ${source.name})` };
}

/** Each forward link, and each link to an unknown anchor, on the stage pages, as `page:line: what`. */
export function forwardLinks(stages: Stages): string[] {
  const problems: string[] = [];
  for (const name of stages.names) {
    const { markdown, sections } = stages.pages.get(name)!;
    const blanked = markdown
      .replace(/^\s*```[\s\S]*?^\s*```/gm, (m) => " ".repeat(m.length))
      .replace(/`[^`\n]*`/g, (m) => " ".repeat(m.length));
    for (const m of blanked.matchAll(/\]\(([^)\s]*)\)/g)) {
      const [file = "", anchor] = m[1]!.split("#");
      const target = targetPage(file, name);
      if (!target) continue;
      const targetParsed = stages.pages.get(target);
      // fallback: a page outside the stage list (orientation, review, recipe, cheat sheet, lesson) has no place in the
      // reading order, so no link to it is forward; a link to a missing page fails the site build's dead-link check
      if (!targetParsed) continue;
      const from = sectionAt(sections.sections, m.index!);
      if (from.ignored) continue;
      let targetSection = targetParsed.sections.sections[0]!;
      if (anchor) {
        const found = targetParsed.sections.anchors.get(anchor);
        if (found === undefined) {
          problems.push(`${name}:${lineNumberAt(markdown, m.index!)}: no anchor #${anchor} in ${target}`);
          continue;
        }
        targetSection = found;
      }
      if (isForward(stages, target, targetSection, name, from)) {
        const ref = `${target}${anchor ? `#${anchor}` : ""}`;
        const what = target === name ? `link to a later section of this page (${ref})` : `forward link to ${ref}`;
        problems.push(`${name}:${lineNumberAt(markdown, m.index!)}: ${what}`);
      }
    }
  }
  return problems;
}

function main(): void {
  const { flags } = cli.parse(process.argv.slice(2));
  const { from, to } = flags;
  if ((from === undefined) !== (to === undefined)) cli.refuse("give both --from and --to, or neither");
  const stages = flags.root !== undefined ? readStages(resolve(flags.root), true) : readStages();
  if (from !== undefined && to !== undefined) {
    const verdict = wouldBeLink(stages, from, to);
    if ("refuse" in verdict) return cli.refuse(verdict.refuse);
    if (verdict.forward) {
      console.error(verdict.line);
      process.exit(1);
    }
    console.log(verdict.line);
    process.exit(0);
  }
  const problems = forwardLinks(stages);
  if (problems.length) {
    console.error(`Forward links in stage pages (${problems.length}):`);
    for (const p of problems) console.error(`  ${p}`);
    console.error(
      "Fix: teach the section first, move the link to the target's own section, or drop it (docs/meta/grammar-docs.md#teach-now-dont-preview-later).",
    );
    process.exitCode = 1;
  } else {
    console.log("OK: no forward links in stage pages.");
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
