/**
 * Variant triage of the realizer (docs/meta/realizer.md#variants): a genitive on the noun to its left
 * (`hookJob:genitive`, social-ties.md#genitive) is written as the noun's hook, like a `unit:hook` (terms.ts `adjective`).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadDefaultTables } from "../parse/default-tables.js";
import { readTurn } from "../round-trip/corpus.js";
import { project } from "./meaning.js";
import { realize } from "./realize.js";

const tables = loadDefaultTables();

/** Each reading of a text realized alone: its spelling, or its gap's detail. */
function realized(text: string): string[] {
  return project(readTurn(text, tables), tables).map((view) => {
    const out = realize(view, tables);
    return "ageben" in out ? out.ageben : out.gap.detail;
  });
}

describe("variants: a genitive on a term", () => {
  it("writes the genitive after its noun", () => {
    for (const text of ["zuwen danal om blawan vanalayebel hwever blawan.", "yel zodozel om bler vowurol."]) assert.deepEqual(realized(text), [text], text);
  });

  it("writes the genitive after a tag on its noun or list", () => {
    for (const text of ["zodozel zwal om blahelan vowurol.", "zodozel gelazem zwal om blahelan vowurol.", "zodozel zogozel zal zwal om blahelan vowurol."]) assert.deepEqual(realized(text), [text], text);
  });

  it("writes a chain, and a genitive SHARED on a list or on a join with no items, as it is said", () => {
    const texts = [
      "zodozel om blazozon om blalazun vowurol.",
      "zodozel om blazozon gelazem om blalazun vowurol.",
      "zodozel zogozel zal om blazozon om blalazun vowurol.",
      "zazozon vowurol el blodozel blogozel bal om blazozon.",
      "zazozon hedam bledavol blezahol bal om blazozon vehohel.",
      "zodozel gewem blodozel blogozel bal om blazozon vowurol.",
      "zodozel zogozel zal gamahum om blahelan vowurol.",
      "zazozon dodozel dogozel dal gamahum om blahelan vayebel.",
      "zodozel zogozel zal gegunum blazozon om blahelan vowurol.",
      "zodozel zogozel zam gegunum blazozon guzemel om blahelan vowurol.",
      "zodozel zogozel zal gegunum blazozon blalazun bal om blahelan vowurol.",
      "zual godozel gegunum blazozon om blahelan vowurol.",
      "zodozel zogozel zol garolem om blahelan vowurol.",
      "zal godozel om blazozon vowurol.",
      "zual godozel om blazozon vowurol.",
      "zuan godozel om blazozon vowurol.",
      "zazozon duan godozel om blazozon vobohal.",
      "zodozel zogozel zol hagamum om blahelan vowurol.",
      "zazozon zalazun zoel gelazem hradol om blahelan.",
      "zazozon vowurol vayebel val dodozel dogozel dal om blahelan.",
      "zazozon vowurol vayebel val dodozel om blahelan.",
      "zexual blohahal godozel om blazozon vowurol.",
      "zazozon hewem blalazun gelazem om blahelan vowurol.",
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});
