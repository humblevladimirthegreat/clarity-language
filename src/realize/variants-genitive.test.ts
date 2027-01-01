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
import { ab } from "../ageben-marks.js";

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
    for (const text of [ab("zuwen danal om blawan vanalayebel hwever blawan."), ab("yel zodozel om bler vowurol.")]) assert.deepEqual(realized(text), [text], text);
  });

  it("writes the genitive after a tag on its noun or list", () => {
    for (const text of [ab("zodozel zwal om blahelan vowurol."), ab("zodozel gelazem zwal om blahelan vowurol."), ab("zodozel zogozel zal zwal om blahelan vowurol.")]) assert.deepEqual(realized(text), [text], text);
  });

  it("writes a chain, and a genitive SHARED on a list or on a join with no items, as it is said", () => {
    const texts = [
      ab("zodozel om blazozon om blalazun vowurol."),
      ab("zodozel om blazozon gelazem om blalazun vowurol."),
      ab("zodozel zogozel zal om blazozon om blalazun vowurol."),
      ab("zazozon vowurol el blodozel blogozel bal om blazozon."),
      ab("zazozon hedam bledavol blezahol bal om blazozon vehohel."),
      ab("zodozel gewem blodozel blogozel bal om blazozon vowurol."),
      ab("zodozel zogozel zal gamahum om blahelan vowurol."),
      ab("zazozon dodozel dogozel dal gamahum om blahelan vayebel."),
      ab("zodozel zogozel zal gegunum blazozon om blahelan vowurol."),
      ab("zodozel zogozel zam gegunum blazozon guzemel om blahelan vowurol."),
      ab("zodozel zogozel zal gegunum blazozon blalazun bal om blahelan vowurol."),
      ab("zual godozel gegunum blazozon om blahelan vowurol."),
      ab("zodozel zogozel zol garolem om blahelan vowurol."),
      ab("zal godozel om blazozon vowurol."),
      ab("zual godozel om blazozon vowurol."),
      ab("zuan godozel om blazozon vowurol."),
      ab("zazozon duan godozel om blazozon vobohal."),
      ab("zodozel zogozel zol hagamum om blahelan vowurol."),
      ab("zazozon zalazun zoel gelazem hradol om blahelan."),
      ab("zazozon vowurol vayebel val dodozel dogozel dal om blahelan."),
      ab("zazozon vowurol vayebel val dodozel om blahelan."),
      ab("zexual blohahal godozel om blazozon vowurol."),
      ab("zazozon hewem blalazun gelazem om blahelan vowurol."),
    ];
    for (const text of texts) assert.deepEqual(realized(text), [text], text);
  });
});
