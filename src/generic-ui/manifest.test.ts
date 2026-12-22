import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadManifest, ManifestError, type BindingFile } from "./manifest.js";
import { bindingOf, fixture, manifestOf, tables } from "./test-apps.js";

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
        ["avonan", "burn", "avulu", false, "delete_file"],
        ["avonan", "give", "ewa", true, "list_gifts"],
      ],
    );
  });

  it("refuses a binding with no record and a record with no binding, naming each", () => {
    const file = changed((f) => {
      f.functions["send"] = f.functions["burn"];
      delete f.functions["burn"];
    });
    assert.deepEqual(problems(files, file), ["send: a binding with no action description", "burn: an action description with no binding"]);
  });

  it("refuses a description the convention does not read, naming its line", () => {
    const [gap] = problems(`${files}\n@ burn.needs\nzwal dwol vavulul.\n`, bindingOf("files"));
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
});
