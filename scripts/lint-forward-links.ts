// Fails on any link in a stage page that points at material the learner meets later on the
// reading path: the Beginner sidebar group, then Intermediate, then Advanced, and earlier
// lines first within a page ("Teach now; don't preview later" in grammar-docs.md). A link to a
// later section of its own page (`#id` alone, or the page's own file name) is checked too, and
// named as such. It also answers whether one would-be link would point forward.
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
const { flags } = cli.parse(process.argv.slice(2));

const grammarDir =
  flags.root !== undefined ? resolve(flags.root) : resolve(dirname(fileURLToPath(import.meta.url)), "../docs/grammar");
const orientation = new Set(["index.md", "introduction.md"]);
const stages = lessonPages()
  .map((item) => item.page)
  .filter((page) => !orientation.has(page) && !isLevelReview(page))
  .filter((page) => flags.root === undefined || existsSync(resolve(grammarDir, pageRelPath(page))));

const levelRank: Record<Band, number> = { beginner: 0, intermediate: 1, advanced: 2 };

type Page = { markdown: string; sections: PageSections };

const pages = new Map<string, Page>();
for (const name of stages) {
  const markdown = blankEditorData(readFileSync(resolve(grammarDir, pageRelPath(name)), "utf8"));
  pages.set(name, { markdown, sections: pageSections(name, markdown) });
}

const position = (name: string, sectionBand: Band | undefined, offset: number): [number, number, number] => [
  levelRank[sectionBand ?? "beginner"],
  stages.indexOf(name),
  offset,
];
const isAfter = (a: number[], b: number[]) => (a[0]! - b[0]! || a[1]! - b[1]! || a[2]! - b[2]!) > 0;

type Section = PageSections["sections"][number];

// The one comparison the corpus run and the --from/--to query share.
const isForward = (target: string, to: Section, source: string, from: Section) =>
  isAfter(position(target, to.band, to.offset), position(source, from.band, from.offset));

function targetPage(href: string, current: string): string | undefined {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) return;
  const path = href.replace(/^\.\//, "").replace(/^\//, "");
  const leaf = path.includes("/") ? path.split("/").pop()! : path;
  if (leaf.includes("/") || leaf === "..") return;
  const stem = leaf.replace(/\.(?:md|html)$/, "");
  return `${stem || current.replace(/\.md$/, "")}.md`;
}

function place(spec: string): { name: string; id?: string | undefined; section: Section } {
  const [name = "", id] = spec.split("#");
  const parsed = pages.get(name);
  if (!parsed) {
    return cli.refuse(`${name} is not a stage page`);
  }
  let section = parsed.sections.sections[0]!;
  if (id) {
    const found = parsed.sections.anchors.get(id);
    if (found === undefined) {
      return cli.refuse(`no anchor #${id} in ${name}`);
    }
    section = found;
  }
  return { name, id, section };
}

const { from: fromFlag, to: toFlag } = flags;
if ((fromFlag === undefined) !== (toFlag === undefined)) cli.refuse("give both --from and --to, or neither");
if (fromFlag !== undefined && toFlag !== undefined) {
  const source = place(fromFlag);
  const target = place(toFlag);
  if (isForward(target.name, target.section, source.name, source.section)) {
    console.error(
      `forward link: ${toFlag} comes after ${fromFlag} (${target.section.band ?? "beginner"} band, ${target.name}; ${source.section.band ?? "beginner"} band, ${source.name})`,
    );
    process.exit(1);
  }
  console.log(`OK: ${toFlag} is not after ${fromFlag}`);
  process.exit(0);
}

const problems: string[] = [];
for (const name of stages) {
  const { markdown, sections } = pages.get(name)!;
  const blanked = markdown
    .replace(/^\s*```[\s\S]*?^\s*```/gm, (m) => " ".repeat(m.length))
    .replace(/`[^`\n]*`/g, (m) => " ".repeat(m.length));
  for (const m of blanked.matchAll(/\]\(([^)\s]*)\)/g)) {
    const [file = "", anchor] = m[1]!.split("#");
    const target = targetPage(file, name);
    if (!target) continue;
    const targetParsed = pages.get(target);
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
    if (isForward(target, targetSection, name, from)) {
      const ref = `${target}${anchor ? `#${anchor}` : ""}`;
      const what = target === name ? `link to a later section of this page (${ref})` : `forward link to ${ref}`;
      problems.push(`${name}:${lineNumberAt(markdown, m.index!)}: ${what}`);
    }
  }
}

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
