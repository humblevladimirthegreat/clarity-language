import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AllowlistRow } from "./allowlist.js";
import {
  lintCheckpointInventory,
  practiceSettings,
  recipeBlocks,
  settingKey,
  type SittingCheckpoints,
} from "./checkpoint-inventory.js";

const recipeTable = `## Settings

| File | Practice | Setting | From |
|------|----------|---------|------|
| \`say-x.md\` | \`#x-practice\` | a harbor | \`b.md\` |
`;

const row = (file: string, band: AllowlistRow["band"], status: string, setting = "", notes = "", path = ""): AllowlistRow => ({
  file,
  band,
  status,
  setting,
  introduces: "",
  path,
  notes,
});
const rows: AllowlistRow[] = [
  row("purpose.md", "beginner", "skip", "", "orientation"),
  row("a.md", "beginner", "exists", "a bank", "", "1"),
  row("b.md", "intermediate", "exists", "a harbor", "", "2"),
  row("c.md", "advanced", "skip", "", "no translation", "3"),
];
const withRow = (file: string, change: Partial<AllowlistRow>) => rows.map((r) => (r.file === file ? { ...r, ...change } : r));

const orientation = ["purpose.md"];
const pages: SittingCheckpoints[] = [
  { page: "a.md", band: "beginner", settings: ["a bank"] },
  { page: "b.md", band: "intermediate", settings: ["a harbor"] },
  { page: "c.md", band: "advanced", settings: [] },
];

const recipes = [{ page: "say-x.md", id: "x-practice", setting: "a harbor" }];

const details = (input: Parameters<typeof lintCheckpointInventory>[0]) =>
  lintCheckpointInventory({ orientation, ...input }).map((f) => f.detail);

describe("practiceSettings / recipeBlocks", () => {
  it("reads the setting inside each Practice section", () => {
    const md = "# A\n\n### Teach\n\n**Setting:** not this\n\n### Practice {#beginner-practice}\n\nLead.\n\n**Setting:** a bank.\n";
    assert.deepEqual(practiceSettings(md), ["a bank"]);
    assert.deepEqual(practiceSettings("# A\n\n### Practice\n\nNo setting.\n"), [undefined]);
  });
  it("names a recipe block by its H3", () => {
    const md = "## Practice\n\n### Comparing {#cmp-practice}\n\n**Setting:** a weighing room\n";
    assert.deepEqual(recipeBlocks("say-x.md", md), [{ page: "say-x.md", id: "cmp-practice", setting: "a weighing room" }]);
  });
  it("ignores case and a leading article", () => {
    assert.equal(settingKey("The Bank."), settingKey("a bank"));
  });
});

describe("lintCheckpointInventory", () => {
  it("passes a consistent inventory", () => {
    assert.deepEqual(details({ rows, recipeTable, pages, recipes }), []);
  });

  it("flags a path that is not the sitting's reading-order position", () => {
    const out = details({ rows: withRow("b.md", { path: "7" }).map((r) => (r.file === "c.md" ? { ...r, path: "" } : r)), recipeTable, pages, recipes });
    assert.deepEqual(out, [
      "`b.md` `path` 7 is not its reading-order position 2: run `npm run allowlist -- --write`",
      "`c.md` `path` (none) is not its reading-order position 3: run `npm run allowlist -- --write`",
    ]);
  });

  it("flags a sitting with no row and a row for no sitting", () => {
    const out = details({ rows, recipeTable, pages: [...pages.filter((p) => p.page !== "c.md"), { page: "d.md", band: "advanced", settings: [] }], recipes });
    assert.ok(out.some((d) => d.startsWith("no allowlist row")));
    assert.ok(out.some((d) => d.includes("`c.md` is not a sidebar sitting")));
  });

  it("checks status and setting against the page", () => {
    const bad: SittingCheckpoints[] = [
      { page: "a.md", band: "beginner", settings: ["a vault"] },
      { page: "b.md", band: "advanced", settings: ["a harbor"] },
      { page: "c.md", band: "advanced", settings: ["a lab"] },
    ];
    const out = details({ rows, recipeTable, pages: bad, recipes });
    assert.ok(out.some((d) => d.includes('"a bank" does not match the page\'s "a vault"')));
    assert.ok(out.some((d) => d.includes("`c.md` is **skip** but has a ### Practice")));
  });

  it("fails generate, an unknown status, and skip with no reason", () => {
    const bad = withRow("a.md", { status: "generate" }).map((r) => (r.file === "c.md" ? { ...r, notes: "" } : r));
    const out = details({ rows: bad, recipeTable, pages, recipes });
    assert.ok(out.some((d) => d.includes("`a.md` is **generate**")));
    assert.ok(out.some((d) => d.includes("`c.md` is **skip** with no reason")));
  });

  it("flags a stage setting used twice, and a recipe reuse with no From", () => {
    const dup: SittingCheckpoints[] = pages.map((p) => (p.page === "a.md" ? { ...p, settings: ["The harbor"] } : p));
    const out = details({ rows: withRow("a.md", { setting: "The harbor" }), recipeTable, pages: dup, recipes });
    assert.ok(out.some((d) => d.includes('setting "harbor" is also used by a.md')));
    const noFrom = recipeTable.replace("| a harbor | `b.md` |", "| a harbor | — |");
    assert.ok(details({ rows, recipeTable: noFrom, pages, recipes }).some((d) => d.includes("name that page in From")));
  });

  it("flags a recipe block with no row", () => {
    const out = details({ rows, recipeTable, pages, recipes: [...recipes, { page: "say-x.md", id: "y-practice", setting: "a mill" }] });
    assert.deepEqual(out, ['practice block #y-practice ("a mill") has no row in the recipe settings table']);
  });
});
