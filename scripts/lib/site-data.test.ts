import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, it } from "node:test";

import { madeDataFile, SITE_DATA_ENV } from "../../docs/grammar/.vitepress/lib/made-data.ts";
import { SITE_DATA_LOADERS, writeSiteData } from "./site-data.ts";

// test-shard-group: doc-example-index

describe("the site's data, made before VitePress builds", () => {
  let dir = "";
  beforeEach(() => void (dir = mkdtempSync(join(tmpdir(), "site-data-"))));
  afterEach(() => {
    delete process.env[SITE_DATA_ENV];
    rmSync(dir, { recursive: true, force: true });
  });

  it("holds what each loader gives by itself, which the loader then returns from its file", () => {
    writeFileSync(join(dir, "stale.json"), "{}");
    const own = new Map<string, string>();
    const noting = Object.entries(SITE_DATA_LOADERS).map(([name, loader]) => {
      const load = (): unknown => {
        const data = loader.load();
        own.set(name, JSON.stringify(data));
        return data;
      };
      return [name, { load }] as const;
    });
    writeSiteData(dir, Object.fromEntries(noting));
    assert.deepEqual(readdirSync(dir).sort(), [...own.keys()].map((name) => `${name}.json`).sort(), "a file a loader, and none from before");
    process.env[SITE_DATA_ENV] = dir;
    for (const [name, loader] of Object.entries(SITE_DATA_LOADERS)) {
      // Not assert.equal, whose message would print megabytes.
      assert.ok(readFileSync(madeDataFile(dir, name), "utf8") === own.get(name), `${name}.json differs from its loader's data`);
      assert.ok(JSON.stringify(loader.load()) === own.get(name), `${name}.data.ts returns other data from its file`);
    }
  });

  it("is refused by a loader whose file is missing, and never made while the variable is set", () => {
    process.env[SITE_DATA_ENV] = dir;
    for (const [name, loader] of Object.entries(SITE_DATA_LOADERS)) assert.throws(() => loader.load(), new RegExp(`^Error: ${name}\\.data\\.ts: .*${name}\\.json is missing`));
    assert.throws(() => writeSiteData(dir), new RegExp(`unset ${SITE_DATA_ENV}`));
  });
});
