/** The git scenes of `runner/src/procedure.ts` (`git-scene.ts`): `--edits` and `--runs` read the meta pages git lists, tracked or not. */
import { runProcedure } from "../../procedure.ts";
import { defineScenes } from "../git-scene.ts";

/** A page with a task table: a core section, a section tagged for a task and `docs/things/**` with a subsection, and one tagged for a task and `sorter`. */
export const THINGS = [
  "# Things",
  "",
  "| Task | When |",
  "|------|------|",
  "| `write` | You write a thing. |",
  "| `sort` | You sort things. |",
  "",
  "## Steps",
  "",
  "Always do this.",
  "",
  "## Writing",
  '<a id="write-it"></a>',
  "<!-- when: task=write; edits=docs/things/** -->",
  "",
  "How to write.",
  "",
  "### Fields",
  "",
  "Field rules.",
  "",
  "## Sorting",
  "<!-- when: task=sort; runs=sorter -->",
  "",
  "How to sort.",
  "",
].join("\n");

/** Tagged with no task table; its last comment is a tag problem on line 13. */
export const OTHER = ["# Other", "", "## Notes", "", "Core notes.", "", "## Tools", "<!-- when: runs=sorter -->", "", "Tool notes.", "", "## Broken", "<!-- when: reads=x -->", "", "Text.", ""].join("\n");

export const PLAIN = ["# Plain", "", "## One", "", "Text.", ""].join("\n");

export const THINGS_FILE = "docs/meta/procedures/things.md";

export const PAGES: Readonly<Record<string, string>> = {
  [THINGS_FILE]: THINGS,
  "docs/meta/other.md": OTHER,
  "docs/meta/plain.md": PLAIN,
  // Not a meta page: `--edits` and `--runs` never read it.
  "docs/guide/stray.md": "# Stray\n\n## Tools\n<!-- when: runs=sorter -->\n\nStray notes.\n",
};

export const SCENES = defineScenes("procedure", {
  /** Every page committed: files and a script, a script alone, and a file no tag matches. */
  listed: {
    repo: { files: PAGES },
    run: ({ root, gitRaw }) => ({
      both: runProcedure(["--edits", "src/a.ts", "docs/things/a.md", "--runs", "sorter"], root, gitRaw),
      script: runProcedure(["--runs", "sorter"], root, gitRaw),
      none: runProcedure(["--edits", "src/a.ts"], root, gitRaw),
    }),
  },
  /** `things.md` committed, and a tagged page beside it that git does not track. */
  untracked: {
    repo: { files: { [THINGS_FILE]: THINGS } },
    setup: ({ write }) => write({ "docs/meta/untracked.md": OTHER }),
    run: ({ root, gitRaw }) => runProcedure(["--runs", "sorter"], root, gitRaw),
  },
});
