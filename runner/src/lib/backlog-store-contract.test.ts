import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe } from "node:test";

import { backlogRules } from "./backlog-commands.ts";
import { createBranchStore } from "./backlog-store-branch.ts";
import { storeContract } from "./backlog-store-contract.ts";
import { memoryStore } from "./backlog-store.ts";

/** A new folder for one branch file, removed by its caller. */
const tempFolder = (): string => mkdtempSync(join(tmpdir(), "backlog-store-contract-"));

// A database file is the same SQLite store as one in memory, so the contract runs on the memory store and the branch file.
describe("the backlog store, in memory and on a branch file", () => {
  const folders: string[] = [];
  after(() => {
    for (const folder of folders) rmSync(folder, { recursive: true, force: true });
  });

  storeContract("in memory", (now) => memoryStore(backlogRules, null, { now }));

  storeContract("on a branch file", (now) => {
    const folder = tempFolder();
    folders.push(folder);
    return createBranchStore(join(folder, "run-state", "record.json"), null, { now });
  });
});
