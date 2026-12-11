// Fails on any link in a stage page that points at material the learner meets later on the
// reading path: the Beginner sidebar group, then Intermediate, then Advanced, and earlier
// lines first within a page ("Teach now; don't preview later" in grammar-docs.md). A link to a
// later section of its own page (`#id` alone, or the page's own file name) is checked too, and
// named as such. The flags are in USAGE, which `--help` prints.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isLevelReview, lessonPages, pageRelPath } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { pageSections, sectionAt, type Band, type PageSections } from "../src/lint/learning-order.js";
import { blankEditorData } from "../src/lint/page-front-matter.js";
import { lineNumberAt } from "../src/retie/tokens.js";

const USAGE = [
  "Usage: npm run -s lint:forward-links [-- --from PAGE[#ID] --to PAGE[#ID]]",
  "  (no flag)                       lint every link on every stage page; exits 1 on a forward link",
  "  --from PAGE[#ID] --to PAGE[#ID]  lint no page: place a would-be link at the start of the --from section",
  "                                   (the page's top with no #ID) and say whether the --to target comes after it;",
  "                                   exits 1 when it does, 2 on an unknown page or anchor; give both flags or neither",
  "  --help, -h                      print this text and exit 0",
].join("\n");
if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log(USAGE);
  process.exit(0);
}

const grammarDir = resolve(dirname(fileURLToPath(import.meta.url)), "../docs/grammar");
const orientation = new Set(["index.md", "introduction.md"]);
const stages = lessonPages()
  .map((item) => item.page)
  .filter((page) => !orientation.has(page) && !isLevelReview(page));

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

// The one-link query of `--from` / `--to`: its meaning is in USAGE.
function flagValue(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  if (i < 0) return;
  const value = process.argv[i + 1];
  if (value === undefined || value.startsWith("--")) {
    console.error(`${flag} needs a value: PAGE[#ID]`);
    process.exit(2);
  }
  return value;
}

function place(spec: string): { name: string; id?: string | undefined; section: Section } {
  const [name = "", id] = spec.split("#");
  const parsed = pages.get(name);
  if (!parsed) {
    console.error(`${name} is not a stage page`);
    process.exit(2);
  }
  let section = parsed.sections.sections[0]!;
  if (id) {
    const found = parsed.sections.anchors.get(id);
    if (found === undefined) {
      console.error(`no anchor #${id} in ${name}`);
      process.exit(2);
    }
    section = found;
  }
  return { name, id, section };
}

const fromFlag = flagValue("--from");
const toFlag = flagValue("--to");
if ((fromFlag === undefined) !== (toFlag === undefined)) {
  console.error("usage: lint-forward-links.ts [--from PAGE[#ID] --to PAGE[#ID]]  (give both flags or neither)");
  process.exit(2);
}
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
