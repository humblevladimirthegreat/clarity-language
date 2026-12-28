/**
 * A project's own rules beside the runner's general procedure pages (docs/meta/meta-docs.md, *A project's rules*).
 * `.runner/rules/<page>.md` holds the project's rules for `docs/meta/procedures/<page>.md`. A section of it names the
 * general section it belongs to with a key of its `when:` tag: `adds=ID` for a rule beside it, `replaces=ID` for a rule
 * in its place. Such a section loads with the tasks, files and scripts of that general section, unless its own tag names
 * some. A replaced section, with its subsections, is printed by nothing.
 */
import { gitRaw, type GitRun } from "./git-run.ts";
import { loadMetaPages } from "./meta-docs-pages.ts";
import type { MetaPage } from "./meta-docs-types.ts";
import { type PageSection, parsePage, type ProcedurePage, type Tag } from "./procedure-sections.ts";

/** Where the general pages are, and where a project's rules for them are. */
export const GENERAL_DIR = "docs/meta/procedures";
export const RULES_DIR = ".runner/rules";

const nameIn = (dir: string, file: string): string | null => {
  const name = file.startsWith(`${dir}/`) ? file.slice(dir.length + 1) : "";
  return name.endsWith(".md") && !name.includes("/") ? name : null;
};

/** The rules file of general page `file`, whether or not the project has one; null for a file that is no procedure page. */
export function rulesFileOf(file: string): string | null {
  const name = nameIn(GENERAL_DIR, file);
  return name === null ? null : `${RULES_DIR}/${name}`;
}

/** The general page rules file `file` belongs to; null for a file that is no rules file. */
export function generalFileOf(file: string): string | null {
  const name = nameIn(RULES_DIR, file);
  return name === null ? null : `${GENERAL_DIR}/${name}`;
}

/** The general sections a rules section names, `replaces` first. */
export const targetsOf = (tag: Tag | null): string[] => (tag ? [...tag.replaces, ...tag.adds] : []);

const scoped = (tag: Tag): boolean => tag.task.length + tag.edits.length + tag.runs.length > 0;

/** The scope of several general sections together: core (null) when one of them is. */
function scopeOf(own: Tag, targets: readonly PageSection[]): Tag | null {
  if (targets.some((section) => section.effective === null)) return null;
  const all = (key: "task" | "edits" | "runs"): string[] => [...new Set(targets.flatMap((section) => section.effective![key]))];
  return { ...own, task: all("task"), edits: all("edits"), runs: all("runs") };
}

/** Rules page `rules` with the task names and the scopes it takes from its general page. */
function scopedRules(rules: ProcedurePage, general: ProcedurePage): ProcedurePage {
  const sections: PageSection[] = [];
  for (const section of rules.sections) {
    const { tag, parent } = section;
    const targets = general.sections.filter((s) => targetsOf(tag).includes(s.id));
    const effective = tag === null ? (parent === null ? null : sections[parent]!.effective) : scoped(tag) || targets.length === 0 ? tag : scopeOf(tag, targets);
    sections.push({ ...section, effective });
  }
  return { ...rules, sections, tasks: general.tasks, tagged: general.tagged || rules.tagged };
}

/** General page `general` with each section a rule of `rules` replaces marked, its subsections too. */
function withReplaced(general: ProcedurePage, rules: ProcedurePage): ProcedurePage {
  const by = new Map(rules.sections.flatMap((s) => (s.tag?.replaces ?? []).map((id) => [id, `${rules.file}#${s.id}`] as const)));
  const sections: PageSection[] = [];
  for (const section of general.sections) {
    const replacedBy = by.get(section.id) ?? (section.parent === null ? null : sections[section.parent]!.replacedBy);
    sections.push({ ...section, replacedBy });
  }
  return { ...general, sections };
}

/** The pages with each general page and its rules file read together, in the order given but each rules file right after its general page. */
export function joinRules(pages: readonly ProcedurePage[]): ProcedurePage[] {
  const byFile = new Map(pages.map((page) => [page.file, page]));
  return pages.flatMap((page) => {
    const general = generalFileOf(page.file);
    if (general !== null) return byFile.has(general) ? [] : [page];
    const rules = byFile.get(rulesFileOf(page.file) ?? "");
    return rules ? [withReplaced(page, rules), scopedRules(rules, page)] : [page];
  });
}

/** The pages parsed, each general page with its rules file ({@link joinRules}), those only that `keep` holds for by their text or their partner's. */
export function parseTogether(pages: readonly MetaPage[], keep: (text: string) => boolean = () => true): ProcedurePage[] {
  const kept = new Set(pages.filter((page) => keep(page.text)).map((page) => page.file));
  const wanted = ({ file }: MetaPage): boolean => kept.has(file) || kept.has(rulesFileOf(file) ?? "") || kept.has(generalFileOf(file) ?? "");
  return joinRules(pages.filter(wanted).map((page) => parsePage(page.file, page.text)));
}

/** The tagged pages of the checkout at `root` that name files or scripts, or whose partner does: what a unit's files and scripts are matched against. */
export function loadScopedPages(root: string, run: GitRun = gitRaw): ProcedurePage[] {
  return parseTogether(loadMetaPages(root, run), (text) => /\b(?:edits|runs)=/.test(text)).filter((page) => page.tagged);
}

/** What is wrong with a rules page's place or a section's target, each with its line: the general page or section it names is not there, or a general page carries a key only a rules page may. */
export function rulesProblems(pages: readonly ProcedurePage[]): { file: string; line: number; span: string; note: string }[] {
  const byFile = new Map(pages.map((page) => [page.file, page]));
  return pages.flatMap((page) => {
    const file = generalFileOf(page.file);
    const general = file === null ? undefined : byFile.get(file);
    if (file !== null && !general) return [{ file: page.file, line: 1, span: page.file, note: `a rules file belongs to a general page, and there is no ${file}` }];
    const ids = new Set(general?.sections.map((s) => s.id));
    return page.sections.flatMap(({ tag }) =>
      targetsOf(tag)
        .filter((id) => !ids.has(id))
        .map((id) => ({ file: page.file, line: tag!.line, span: id, note: general ? `${file} has no section #${id}` : `only a page of ${RULES_DIR}/ adds to a general section or replaces one` })),
    );
  });
}
