import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultFormInventory, membersByJob, movedFormInventory } from "../forms/inventory.js";
import { isRole, ROLE, ROLE_SET, roleCode, roleJob, roleOfCode, roleOfCodeIn, roleSpelling } from "./role-jobs.js";
import { spellingMoves, asCode } from "../forms/spelling.js";

describe("role jobs", () => {
  it("names every job of the role-letter set in the table's order, and each role's job back", () => {
    assert.deepEqual(Object.keys(ROLE), Object.keys(membersByJob(defaultFormInventory(), ROLE_SET)));
    for (const [job, pos] of Object.entries(ROLE)) assert.equal(roleJob(pos), job);
  });

  it("reads a code's letters as a role and spells it back, and throws on letters that are none", () => {
    for (const pos of Object.values(ROLE)) assert.equal(roleOfCode(roleCode(pos)), pos);
    assert.equal(roleOfCodeIn(roleCode(ROLE.stance)), ROLE.stance);
    assert.equal(roleOfCodeIn(asCode("q")), undefined);
    assert.throws(() => roleOfCode(asCode("q")), /spells no role/);
    assert.equal(isRole("q"), false);
  });

  it("spells a role for a learner as the given inventory spells its job", () => {
    const traded = movedFormInventory(defaultFormInventory(), ROLE_SET, spellingMoves([[formOf("subject"), formOf("object")], [formOf("object"), formOf("subject")]]), "traded");
    assert.equal(roleSpelling(ROLE.subject, defaultFormInventory()), formOf("subject"));
    assert.equal(roleSpelling(ROLE.subject, traded), formOf("object"));
    assert.equal(roleSpelling(ROLE.object, traded), formOf("subject"));
  });
});

const formOf = (job: string): string => membersByJob(defaultFormInventory(), ROLE_SET)[job]!;
