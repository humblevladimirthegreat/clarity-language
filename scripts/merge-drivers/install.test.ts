// The merge drivers' installer: it defines each driver in a checkout's config once, does nothing outside a checkout,
// and names the drivers `.gitattributes` uses; npm's `prepare` script runs it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { replay } from "../lib/git-replay.ts";
import { SCENES } from "../lib/git-scenes/install.ts";
import { DRIVERS } from "./install.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

describe("merge-drivers install", () => {
  it("defines each driver in a fresh checkout's config, and changes nothing on a second run", () => {
    const { result } = replay(SCENES, "fresh");
    const keys = DRIVERS.flatMap((d) => [`merge.${d.name}.name`, `merge.${d.name}.driver`]);
    assert.deepEqual(result.first, keys);
    assert.deepEqual(result.config, {
      "merge.ageben-lexicon.name": "Ageben lexicon CSV rows merged by key\n",
      "merge.ageben-lexicon.driver": "npx --no-install tsx scripts/merge-drivers/lexicon-csv.ts %O %A %B\n",
      "merge.ageben-sidebar.name": "Ageben sidebar reading order merged by unit and item\n",
      "merge.ageben-sidebar.driver": "npx --no-install tsx scripts/merge-drivers/sidebar.ts %O %A %B\n",
    });
    assert.deepEqual(result.second, []);
  });

  it("sets only the keys that differ, and reports a key git would not set", () => {
    const { result } = replay(SCENES, "differs");
    assert.deepEqual(result.changed, ["merge.ageben-lexicon.driver", "merge.ageben-sidebar.name"]);
    const lexicon = DRIVERS[0]!.command;
    const sidebar = DRIVERS[1]!.command;
    assert.deepEqual(result.calls, [
      "rev-parse --is-inside-work-tree",
      "config --get merge.ageben-lexicon.name",
      "config --get merge.ageben-lexicon.driver",
      `config merge.ageben-lexicon.driver ${lexicon}`,
      "config --get merge.ageben-sidebar.name",
      "config merge.ageben-sidebar.name Ageben sidebar reading order merged by unit and item",
      "config --get merge.ageben-sidebar.driver",
      `config merge.ageben-sidebar.driver ${sidebar}`,
    ]);
    assert.deepEqual(result.errors, [["merge-drivers: could not set merge.ageben-sidebar.driver: error: could not lock config file .git/config: File exists"]]);
  });

  it("does nothing outside a git checkout", () => {
    const { result } = replay(SCENES, "noRepo");
    assert.deepEqual({ changed: result.changed, calls: result.calls }, { changed: null, calls: ["rev-parse --is-inside-work-tree"] });
  });

  it("installs every driver .gitattributes names, from npm's prepare script", () => {
    const attributes = readFileSync(join(ROOT, ".gitattributes"), "utf8");
    const named = new Set([...attributes.matchAll(/^[^#\s].*\smerge=([\w-]+)/gm)].map((m) => m[1]!).filter((name) => !["text", "binary", "union"].includes(name)));
    assert.deepEqual([...named].sort(), DRIVERS.map((d) => d.name).sort());
    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as { scripts: Record<string, string> };
    assert.equal(pkg.scripts["prepare"], "node scripts/merge-drivers/install.mjs");
  });
});
