/** Parser tests: what a hook's `/b/` pair describes, on the hook unit (`describes`, hook-host.ts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { visitResult, vpUnitLists } from "./ast-walk.js";
import { loadDefaultTables } from "./default-tables.js";
import { markClauseHookHosts } from "./hook-host.js";
import { parse } from "./index.js";
import { wordsInTree } from "./tree-words.js";
import type { ParseResult, Unit } from "./types.js";

const tables = loadDefaultTables();

/** Each hook unit of a parse with the word it describes, a list by its join word: `om list dal`, `el -` for the clause's. */
function hosts(result: ParseResult): string[] {
  const words = new Map(wordsInTree(result.utterances).map(({ word }) => [word.at, word.raw]));
  const out: string[] = [];
  const see = (units: readonly Unit[]): void => {
    for (const unit of units) if (unit.kind === "hook") out.push(`${unit.word.raw} ${unit.describes ? `${unit.describes.kind} ${words.get(unit.describes.at)}` : "-"}`);
  };
  visitResult(result, {
    enter: (node) => {
      if (node.kind === "clause") see(node.clause.units);
      if (node.kind === "island") see(node.island.units);
      if (node.kind === "vp") vpUnitLists(node.coord).forEach(see);
    },
  });
  return out;
}

function check(rows: readonly (readonly [string, ...string[]])[]): void {
  const got = rows.map(([text]) => [text, ...hosts(parse(text, tables))]);
  assert.deepEqual(got, rows);
}

describe("what a hook describes", () => {
  it("social-ties.md#genitive: a genitive is on the nearest noun before it, past the words on that noun", () => {
    check([
      ["zodozel om blahelan vowurol.", "om noun zodozel"],
      ["zodozel gelazem om blahelan vowurol.", "om noun zodozel"],
      ["zodozel zwal om blahelan vowurol.", "om noun zodozel"],
      ["zodozel gegunum blazozon om blahelan vowurol.", "om noun zodozel"],
      ["zazozon vowurol el blohahal gelazem om blahelan.", "el -", "om noun blohahal"],
      ["zazozon vowurol el blohahal om blahelan om blalazun.", "el -", "om noun blohahal", "om noun blahelan"],
      ["zazozon vowurol hewem blalazun gegunum blazozon om blahelan.", "om noun blalazun"],
      ["zexual blohahal om blazozon vowurol.", "om noun blohahal"],
      ["zazozon vowurol vayebel val dodozel om blahelan.", "om noun dodozel"],
      ["xodozel gelazem om blazozon zalen vezuvel.", "om noun xodozel"],
    ]);
  });

  it("list-structure.md#a-word-for-the-whole-list: past a list's join word a genitive is the list's, whatever word stands between", () => {
    check([
      ["zodozel zogozel zal om blahelan vowurol.", "om list zal"],
      ["zodozel zogozel zal gegunum blazozon om blahelan vowurol.", "om list zal"],
      ["zodozel zogozel zol garolem om blahelan vowurol.", "om list zol"],
      ["zodozel zogozel zol hagamum om blahelan vowurol.", "om list zol"],
      ["zodozel zogozel zol hagamum blazozon om blahelan vowurol.", "om list zol"],
      ["zazozon zalazun zoel gelazem hradol om blahelan.", "om list zoel"],
      ["zodozel zogozel zal zwal om blahelan vowurol.", "om list zal"],
      ["zexual blohahal godozel om blazozon vowurol.", "om list zexual"],
      ["zuan godozel om blazozon vowurol.", "om list zuan"],
      ["zazozon vowurol vayebel val dodozel dogozel dal om blahelan.", "om list dal"],
      ["zodozel zogozel zal gelazem zebezel zol garolem om blahelan.", "om list zol"],
    ]);
  });

  it("list-structure.md#a-word-for-the-whole-list: after a list that a word hosts, a genitive is that list's", () => {
    check([
      ["zodozel gewem blodozel blogozel bal om blazozon vowurol.", "om list bal"],
      ["zodozel zogozel zal gewem blebezel bledavol bal om blahelan vowurol.", "om list bal"],
      ["zazozon vowurol hewem blalazun blodozel bal gelazem om blahelan.", "om list bal"],
      ["zazozon gewem blual godozel om blahelan.", "om list blual"],
      // A tag closes the landmark's adjectives, so a list one of them hosts ends before it.
      ["zazozon vowurol hewem blalazun gewem blebezel bledavol bal om blahelan.", "om list bal"],
      ["zazozon vowurol hewem blalazun gewem blebezel bledavol bal bwol om blahelan.", "om noun blalazun"],
      ["zazozon vowurol hewem blalazun gewem blebezel bledavol bal gal om blahelan.", "om noun blalazun"],
    ]);
  });

  it("extra-noun-hooks.md: another hook describes the landmark or the list right before it, or the clause", () => {
    check([
      ["zazozon vowurol el blohahal.", "el -"],
      ["zodozel gorel blogozel al blohahal vowurol.", "al noun blogozel"],
      ["zazozon vowurol vayebel val dodozel gewem blogozel el blohahal.", "el noun blogozel"],
      ["zodozel zogozel zal el blohahal vowurol.", "el list zal"],
      ["zodozel zogozel zal gelazem el blohahal vowurol.", "el -"],
      ["zazozon vowurol el blodozel blogozel bal el blohahal.", "el -", "el list bal"],
      // A tag stands for the landmark or the list it names, which a hook right after the tag describes (tag-pronouns.md#naming-with-a-tag).
      ["zazozon vowurol al blodozel bwal el blohahal.", "al -", "el noun blodozel"],
      ["zazozon vowurol hewem blodozel bwol al blohahal bwal.", "al noun blodozel"],
      ["zazozon vowurol thahum blodozel gelazem bwol al blohahal.", "al noun blodozel"],
      ["zodozel gorel blohahal bwol al blezahol bwel vowurol.", "al noun blohahal"],
      ["zazozon vowurol hewem blodozel gelazem gal bwol al blohahal.", "al noun blodozel"],
      ["zazozon vowurol hewem blodozel gelazem gal al blohahal.", "al -"],
      ["zodozel zogozel zol hewem blazozon bwol al blohahal vowurol.", "al noun blazozon"],
      ["zazozon vowurol hedam blodozel blogozel bal bwol el blohahal.", "el list bal"],
      ["zodozel gedam blodozel blogozel bal bwol el blohahal vowurol.", "el list bal"],
      ["zazozon vowurol bodozel gorel blogozel bwol al blohahal.", "al noun bodozel"],
      ["zazozon vowurol vayebel val dodozel dogozel dal el blohahal.", "el list dal"],
      ["zazozon vowurol ul bl_9 oel bl_17.", "ul -", "oel -"],
    ]);
  });

  it("in-clause-hooks.md: a hook between two phrases is a list's right after the join of a list in a role", () => {
    check([
      ["zodozel zogozel zal ul zebezel vowurol.", "ul list zal"],
      ["zazozon vowurol vayebel val dodozel dogozel dal ul debezel.", "ul list dal"],
      ["zodozel ul zebezel vowurol.", "ul -"],
      // *Every dog except Azozon*: an *except* after a closed set's one kind is the set's; another hook there, or an open set, is not.
      ["zual godozel ul zazozon vowurol.", "ul list zual"],
      ["zual godozel al zazozon vowurol.", "al -"],
      ["zuam godozel ul zazozon vowurol.", "ul -"],
      ["zazozon zalazun zal gelazem ul zahelan vowurol.", "ul -"],
    ]);
  });

  it("works the record out again for a clause whose words moved", () => {
    const { clause } = parse("zodozel zogozel zal om blahelan vowurol.", tables).utterances[0]!.bodies[0]!;
    const [list, hook] = clause.units;
    assert.ok(list?.kind === "np" && hook?.kind === "hook");
    const { items, join } = list.coord.parts[0]!;
    assert.deepEqual(hook.describes, { kind: "list", at: join!.at });
    join!.at = 40;
    markClauseHookHosts(clause);
    assert.deepEqual(hook.describes, { kind: "list", at: 40 });
    list.coord.parts = [{ items: items.slice(0, 1), shared: [] }];
    markClauseHookHosts(clause);
    assert.deepEqual(hook.describes, { kind: "noun", at: 0 });
  });
});
