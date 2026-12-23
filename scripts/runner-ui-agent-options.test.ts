import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { knownModelNames } from "./lib/models/registry.ts";
import { agentEditable, agentOptions } from "./runner-ui/agent-options-view.ts";

/** An option that can be chosen, its label its value. */
const option = (value: string, label = value) => ({ value, label, disabled: false });

describe("the runner UI's agent selects", () => {
  it("offers for a model the default, then exactly the registry's tiers and aliases, with a stored model the registry lacks last", () => {
    const listed = [option("", "default"), ...knownModelNames().map((name) => option(name))];
    assert.deepEqual(agentOptions("model", null), listed);
    assert.deepEqual(agentOptions("model", knownModelNames()[0]!), listed);
    assert.deepEqual(agentOptions("model", "no-such-model"), [...listed, option("no-such-model")]);
  });

  it("offers every effort, after a none that cannot be chosen while the story sets none", () => {
    const efforts = ["low", "medium", "high", "xhigh", "max"].map((effort) => option(effort));
    assert.deepEqual(agentOptions("effort", "high"), efforts);
    assert.deepEqual(agentOptions("effort", null), [{ value: "", label: "none", disabled: true }, ...efforts]);
  });

  it("takes a select only for a todo story that is not in the cloud, in a slot or claimed", () => {
    const todo = { status: "todo", cloud: null } as const;
    assert.equal(agentEditable(todo, false, false), true);
    assert.equal(agentEditable({ ...todo, status: "running" }, false, false), false);
    assert.equal(agentEditable({ ...todo, cloud: "running" }, false, false), false);
    assert.equal(agentEditable(todo, true, false), false);
    assert.equal(agentEditable(todo, false, true), false);
  });
});
