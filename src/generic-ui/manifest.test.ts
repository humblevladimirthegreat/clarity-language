import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadManifest, ManifestError, type BindingFile } from "./manifest.js";
import { bindingOf, fixture, manifestOf, tables } from "./test-apps.js";
import { ab } from "../ageben-marks.js";

const problems = (text: string, file: BindingFile): readonly string[] => {
  try {
    loadManifest(text, file, tables);
  } catch (error) {
    if (error instanceof ManifestError) return error.problems;
    throw error;
  }
  return [];
};
const files = fixture("files.txt");
const changed = (change: (file: { application: string; functions: Record<string, unknown> }) => void): BindingFile => {
  const file = structuredClone(bindingOf("files")) as unknown as { application: string; functions: Record<string, unknown> };
  change(file);
  return file as unknown as BindingFile;
};

describe("loadManifest", () => {
  it("gives one function per action description, its verb from the record; one that only yields is a query", () => {
    assert.deepEqual(
      manifestOf("files").functions.map((f) => [f.application, f.name, f.root, f.query, f.binding.tool]),
      [
        [ab("avonan"), "burn", "avulu", false, "delete_file"],
        [ab("avonan"), "give", "ewa", true, "list_gifts"],
      ],
    );
  });

  it("takes the rules with the functions, and asks no binding for them", () => {
    const { functions, rules } = loadManifest(ab(`${files}\n@ hold.rule\nzwal dwol vohurol vul thewom thohem blarl zwel dwor vohurol.\n`, "zwal dwol vohurol vul thewom thohem blarl zwel dwor vohurol"), bindingOf("files"), tables);
    assert.deepEqual([functions.length, rules.map((r) => r.entry.label)], [2, ["hold.rule"]]);
  });

  it("refuses a binding with no record and a record with no binding, naming each", () => {
    const file = changed((f) => {
      f.functions["send"] = f.functions["burn"];
      delete f.functions["burn"];
    });
    assert.deepEqual(problems(files, file), ["send: a binding with no action description", "burn: an action description with no binding"]);
  });

  it("refuses a description the convention does not read, naming its line", () => {
    const [gap] = problems(ab(`${files}\n@ burn.needs\nzwal dwol vavulul.\n`, "zwal dwol vavulul"), bindingOf("files"));
    assert.match(gap!, /^burn: burn\.needs: a need is /);
  });

  it("refuses a binding that does not fit its record", () => {
    const params = { file: { from: "b", as: "handle" }, by: { from: "z", as: "string" } };
    assert.deepEqual(problems(files, changed((f) => (f.functions["burn"] = { protocol: "stub", tool: "delete_file", params, returns: "string" }))), [
      "burn: the parameter file takes /b/, which no call gives",
      "burn: no parameter takes the call's /d/",
      "burn: a parameter takes /z/, which is the host in a command",
      "burn: only a query returns values, and this has no yields line",
    ]);
    assert.deepEqual(problems(files, changed((f) => (f.functions["burn"] = { tool: "delete_file" }))), ["burn: a binding gives a protocol, a tool and params"]);
    assert.deepEqual(problems(files, changed((f) => (f.application = "files"))), ["the binding's application is no name word"]);
  });

  it("a query's answered role needs no parameter, and its lines name a parameter and the kinds of a text's values", () => {
    const give = (change: object): readonly string[] => {
      const params = { from: { from: "z", as: "string" }, to: { from: "b", as: "string" } };
      return problems(files, changed((f) => (f.functions["give"] = { protocol: "stub", tool: "list_gifts", params, returns: "string", ...change })));
    };
    assert.deepEqual(give({ lines: { under: "from", kinds: { "- ": "file" } } }), []);
    assert.deepEqual(give({ lines: { under: "folder", kinds: {} } }), ["give: lines are under folder, which is no parameter"]);
    assert.deepEqual(give({ returns: "handle", lines: { kinds: { "- ": "book" } } }), ["give: lines gives kinds, each file, folder or command", "give: lines split a text, so returns is string"]);
    assert.deepEqual(give({ params: { from: { from: "z", as: "string", resource: "book" }, to: { from: "b", as: "string" } } }), ["give: the parameter from's resource is file, folder or command"]);
    assert.deepEqual(give({ params: { from: { from: "z", as: "string", act: { class: "list", role: "z" } }, to: { from: "b", as: "string" } } }), ["give: the parameter from's act gives a class (read, write, run, send) and a role (d or b)"]);
  });

  it("a binding's repeat, and an act's try, is true or left out", () => {
    const given = (name: string, more: object): readonly string[] => problems(files, changed((f) => Object.assign(f.functions[name] as object, more)));
    assert.deepEqual(given("burn", { repeat: true, try: true }), []);
    for (const value of [false, "true", 1, null]) assert.deepEqual(given("burn", { repeat: value, try: value }), ["burn: repeat is true, or is left out", "burn: try is true, or is left out"]);
    assert.deepEqual(given("give", { try: true }), ["give: try is for an act, and this is a query"]);
  });

  it("only a query's input names a second act", () => {
    const params = { file: { from: "d", as: "handle", act: { class: "write", role: "d" } } };
    assert.deepEqual(problems(files, changed((f) => (f.functions["burn"] = { protocol: "stub", tool: "delete_file", params }))), ["burn: the parameter file names an act, and a command is asked about as its own"]);
  });
});
