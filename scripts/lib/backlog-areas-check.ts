/**
 * The areas a story leaves out (`.runner/node_modules/story-runner/docs/backlog.md#areas`): each area that owns a path under one of the
 * story's **Files:** leads, and that neither the story's `areas` nor its epic's **Areas:** line names. It is a warning
 * (`scripts/backlog-data.test.ts`) and no failure, since a minor change names no area. No CLI.
 */
import type { loadFiles } from "../../.runner/node_modules/story-runner/src/exports/backlog.ts";
import { epicFile } from "../../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { areaOf } from "../../.runner/node_modules/story-runner/src/exports/project.ts";
import { TEST_WARNING } from "./test-shard-line.ts";

type Files = ReturnType<typeof loadFiles>;

/** The paths in backticks under the **Files:** leads of a story's `body`, each up to the blank line that ends it, without a line number or a range. */
export function filesOf(body: string): string[] {
  const leads = [...body.matchAll(/^\*\*Files:\*\*(.*(?:\n.+)*)/gm)].map((m) => m[1]!);
  const names = leads.flatMap((text) => [...text.matchAll(/`([^`\s]+)`/g)].map((m) => m[1]!.replace(/:\d+(?:-\d+)?$/, "")));
  return [...new Set(names)];
}

/** A warning line for each area that a story not done leaves out, with the paths it owns there; a story with no areas at all is `validateFiles`' to report. */
export function areaWarnings({ stories, epics }: Pick<Files, "epics"> & { stories: readonly Pick<Files["stories"][number], "id" | "epic" | "areas" | "body" | "done">[] }): string[] {
  return stories.flatMap((story) => {
    const declared = story.areas ?? (story.epic ? epics.get(epicFile(story.epic))?.areas : undefined);
    if (story.done || !declared) return [];
    const left = new Map<string, string[]>();
    for (const path of filesOf(story.body)) {
      const area = areaOf(path);
      if (area !== null && !declared.includes(area)) left.set(area, [...(left.get(area) ?? []), path]);
    }
    return [...left].map(
      ([area, paths]) =>
        `${TEST_WARNING}story ${story.id} leaves out the area ${area}, which owns ${paths.join(", ")} under its **Files:**; if it changes more than a few lines there: npm run backlog -- areas ${story.id} --set ${[...declared, area].join(",")}`,
    );
  });
}
