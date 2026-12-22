/** Two stub applications for the generic UI tests, in process: a file store with handles of its own, and a post. */
import { readFileSync } from "node:fs";
import { loadDefaultTables } from "../parse/default-tables.js";
import { inProcessAdapter, type Args, type Found, type Look } from "./adapter.js";
import type { Application } from "./host.js";
import { loadManifest, type BindingFile, type Manifest } from "./manifest.js";

export const tables = loadDefaultTables();

export const fixture = (file: string): string => readFileSync(new URL(`./fixtures/${file}`, import.meta.url), "utf8");
export const bindingOf = (app: string): BindingFile => JSON.parse(fixture(`${app}.json`)) as BindingFile;
export const manifestOf = (app: string): Manifest => loadManifest(fixture(`${app}.txt`), bindingOf(app), tables);

const manifests = { files: manifestOf("files"), post: manifestOf("post") };

/** The files' ids, by who gave them to Azozon. */
const GIFTS = new Map([
  ["alazun", [{ value: "f1", label: "notes" }]],
  ["ahelan", [{ value: "f2", label: "plan" }]],
]);
/** What the post knows by noun: one book (`ana`), two toys (`odoze`). */
const THINGS = new Map<string, Found[]>([
  ["ana", [{ value: "the book's text" }]],
  ["odoze", [{ value: "toy one" }, { value: "toy two" }]],
]);
const PEOPLE = new Set(["alazun", "azozon", "ahelan"]);

/** The applications, and every tool call made, in order. `refuse` names a recipient the post turns away. */
export function stubApplications(options: { refuse?: string } = {}): { files: Application; post: Application; calls: [string, Args][] } {
  const calls: [string, Args][] = [];
  const files = inProcessAdapter(
    {
      delete_file: (args) => (calls.push(["delete_file", args]), { ok: true }),
      list_gifts: async (args) => {
        calls.push(["list_gifts", args]);
        // fallback: a person who gave nothing lists nothing
        return { ok: true, values: GIFTS.get(String(args["from"])) ?? [] };
      },
    },
    (look: Look) => ("noun" in look && look.noun === "avona" && !look.traits.length ? [{ value: "f1", label: "notes", own: true }] : []),
  );
  const post = inProcessAdapter(
    {
      post_text: async (args) => {
        calls.push(["post_text", args]);
        return args["to"] === options.refuse ? { ok: false, reason: "no such box" } : { ok: true };
      },
    },
    async (look: Look) => {
      if ("name" in look) return PEOPLE.has(look.name) ? [{ value: look.name, name: look.name }] : [];
      // fallback: a noun the post does not know finds nothing
      return look.traits.length ? [] : (THINGS.get(look.noun) ?? []);
    },
  );
  return { files: { manifest: manifests.files, adapters: { stub: files } }, post: { manifest: manifests.post, adapters: { stub: post } }, calls };
}
