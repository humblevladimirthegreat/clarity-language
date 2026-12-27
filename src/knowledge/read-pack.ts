/** Reads a pack's folder (docs/meta/knowledge-store.md#packs). Node only: the browser passes `loadPack` the texts. */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { readRequired } from "../fs-required.js";
import type { ClassifyTables } from "../parse/classify.js";
import { REPO_ROOT } from "../repo-paths.js";
import { loadPack, type Pack, type PackFiles } from "./pack.js";
import type { StoredHashes } from "./stored-hashes.js";

/** The folder of the pack named `name`. */
export const packFolder = (name: string): string => join(REPO_ROOT, "data", "packs", name);

export const packFiles = (folder: string): PackFiles => Object.fromEntries(readdirSync(folder).sort().map((file) => [file, readRequired(join(folder, file))]));

export const readPack = (name: string, tables: ClassifyTables): Pack => loadPack(packFiles(packFolder(name)), tables);

/** The hashes kept beside the packs (docs/meta/knowledge-store.md#hash-version). */
export const readHashes = (): StoredHashes => JSON.parse(readRequired(join(REPO_ROOT, "data", "packs", "hashes.json"))) as StoredHashes;
