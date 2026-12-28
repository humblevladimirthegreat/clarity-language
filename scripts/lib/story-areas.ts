/**
 * The repo's **areas** (`docs/meta/procedures/backlog.md#areas`): the sides of the repo a story changes in substance,
 * which it names in its `areas` key, or its epic on its **Areas:** line, so the runner fills a free slot first with a
 * ready story whose areas are free (`slots.md#slots`); a minor touch (a local addition or fix) names no area. The
 * project's settings give each area its path patterns (`areas`), and name the paths that no area owns
 * (`shared.noArea`), since every run may add to them without a clash or the rebase between phases takes them in. A path
 * that two areas' patterns match belongs to the more specific pattern (`areaOf`).
 */
import { matchesAny, globMatch } from "./path-patterns.ts";
import type { ProjectSettings } from "./project-settings.ts";
import { PROJECT } from "./this-project.ts";

/** An area's name, one of `AREAS`. */
export type Area = string;

/** The project's areas, in the order its settings name them. */
export const AREAS: readonly Area[] = Object.keys(PROJECT.areas);

/** Whether `name` is an area's name. */
export const isArea = (name: string): boolean => AREAS.includes(name);

/**
 * The size limit of the measure (`backlog-areas.ts`, `measureAreas`): a story's change in an area is measured major
 * when its own commits changed more than `MAJOR_LINES` lines there (added plus removed, test files left out), or
 * renamed, deleted or reshaped a path there (`backlog.md#areas`). The calibration over the merged stories dropped a
 * starting limit of 3 files, which every one- or two-line sweep passed, and left test files' lines out, since adding
 * tests is a minor change.
 */
export const MAJOR_LINES = 40;

/** Whether `path` is a file a tool writes (`shared.generated`), which counts toward no criterion of the measure. */
export const isGeneratedPath = (path: string): boolean => matchesAny(PROJECT.shared.generated, path);

/** Whether `path` is a test file (`shared.tests`), whose lines count toward no criterion of the measure. */
export const isTestPath = (path: string): boolean => matchesAny(PROJECT.shared.tests, path);

/** How specific a pattern is: its literal part before the first `*`, then its whole length. */
function specificity(pattern: string): [number, number] {
  const star = pattern.indexOf("*");
  return [star >= 0 ? star : pattern.length, pattern.length];
}

/** Whether pattern `a` is more specific than `b`. */
function moreSpecific(a: string, b: string): boolean {
  const [la, wa] = specificity(a);
  const [lb, wb] = specificity(b);
  return la !== lb ? la > lb : wa > wb;
}

/** Whether no area owns `path` by rule (`shared.noArea`). */
export const isNoAreaPath = (path: string): boolean => matchesAny(PROJECT.shared.noArea, path);

/**
 * The area of `project` that owns the repo path `path`: the area of the most specific pattern that matches it, or null
 * for a path in `shared.noArea` or one no pattern matches.
 */
export function areaOf(path: string, project: Pick<ProjectSettings, "areas" | "shared"> = PROJECT): Area | null {
  if (matchesAny(project.shared.noArea, path)) return null;
  let best: { area: Area; pattern: string } | null = null;
  for (const [area, patterns] of Object.entries(project.areas)) {
    for (const pattern of patterns) {
      if ((best === null || moreSpecific(pattern, best.pattern)) && globMatch(pattern, path)) best = { area, pattern };
    }
  }
  return best?.area ?? null;
}

/** Changed paths sorted by area: each area's paths, the paths no area owns by rule (`none`), and the paths no pattern matches (`unowned`). */
export type AreaBuckets = { areas: Map<Area, string[]>; none: string[]; unowned: string[] };

/** `paths` sorted by area (`areaOf`), the areas in `AREAS` order. */
export function bucketByArea(paths: readonly string[]): AreaBuckets {
  const areas = new Map<Area, string[]>();
  const none: string[] = [];
  const unowned: string[] = [];
  for (const path of paths) {
    if (isNoAreaPath(path)) {
      none.push(path);
      continue;
    }
    const area = areaOf(path);
    if (area === null) unowned.push(path);
    else areas.set(area, [...(areas.get(area) ?? []), path]);
  }
  const ordered = new Map(AREAS.flatMap((a) => (areas.has(a) ? [[a, areas.get(a)!] as const] : [])));
  return { areas: ordered, none, unowned };
}

/** The areas a story's changed `paths` touched that its `declared` areas leave out, each with its paths, in `AREAS` order. */
export function undeclaredAreas(declared: readonly Area[], paths: readonly string[]): { area: Area; paths: string[] }[] {
  return [...bucketByArea(paths).areas].filter(([area]) => !declared.includes(area)).map(([area, p]) => ({ area, paths: p }));
}

/**
 * The names on an epic's **Areas:** header line (`planning.md`, its header lines), each in backticks, as written: an unknown
 * name included, for the story checks to refuse. Null when the epic has no such line.
 */
export function epicAreasLine(text: string): string[] | null {
  const m = text.match(/^\*\*Areas:\*\*(.*)$/m);
  return m ? [...m[1]!.matchAll(/`([^`\s]+)`/g)].map((x) => x[1]!) : null;
}
