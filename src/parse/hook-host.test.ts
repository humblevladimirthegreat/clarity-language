/** Parser tests: what a hook's `/b/` pair describes, on the hook unit (`describes`, hook-host.ts). */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { visitResult, vpUnitLists } from "./ast-walk.js";
import { loadDefaultTables } from "./default-tables.js";
import { markClauseHookHosts } from "./hook-host.js";
import { parse } from "./index.js";
import { wordsInTree } from "./tree-words.js";
import type { ParseResult, Unit } from "./types.js";
import { ab } from "../ageben-marks.js";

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
      [ab("zodozel om blahelan vowurol."), ab("om noun zodozel", "om", "zodozel")],
      [ab("zodozel gelazem om blahelan vowurol."), ab("om noun zodozel", "om", "zodozel")],
      [ab("zodozel zwal om blahelan vowurol."), ab("om noun zodozel", "om", "zodozel")],
      [ab("zodozel gegunum blazozon om blahelan vowurol."), ab("om noun zodozel", "om", "zodozel")],
      [ab("zazozon vowurol el blohahal gelazem om blahelan."), ab("el -", "el"), ab("om noun blohahal", "om", "blohahal")],
      [ab("zazozon vowurol el blohahal om blahelan om blalazun."), ab("el -", "el"), ab("om noun blohahal", "om", "blohahal"), ab("om noun blahelan", "om", "blahelan")],
      [ab("zazozon vowurol hewem blalazun gegunum blazozon om blahelan."), ab("om noun blalazun", "om", "blalazun")],
      [ab("zexual blohahal om blazozon vowurol."), ab("om noun blohahal", "om", "blohahal")],
      [ab("zazozon vowurol vayebel val dodozel om blahelan."), ab("om noun dodozel", "om", "dodozel")],
      [ab("xodozel gelazem om blazozon zalen vezuvel."), ab("om noun xodozel", "om", "xodozel")],
    ]);
  });

  it("list-structure.md#a-word-for-the-whole-list: past a list's join word a genitive is the list's, whatever word stands between", () => {
    check([
      [ab("zodozel zogozel zal om blahelan vowurol."), ab("om list zal", "om", "zal")],
      [ab("zodozel zogozel zal gegunum blazozon om blahelan vowurol."), ab("om list zal", "om", "zal")],
      [ab("zodozel zogozel zol garolem om blahelan vowurol."), ab("om list zol", "om", "zol")],
      [ab("zodozel zogozel zol hagamum om blahelan vowurol."), ab("om list zol", "om", "zol")],
      [ab("zodozel zogozel zol hagamum blazozon om blahelan vowurol."), ab("om list zol", "om", "zol")],
      [ab("zazozon zalazun zoel gelazem hradol om blahelan."), ab("om list zoel", "om", "zoel")],
      [ab("zodozel zogozel zal zwal om blahelan vowurol."), ab("om list zal", "om", "zal")],
      [ab("zexual blohahal godozel om blazozon vowurol."), ab("om list zexual", "om", "zexual")],
      [ab("zuan godozel om blazozon vowurol."), ab("om list zuan", "om", "zuan")],
      [ab("zazozon vowurol vayebel val dodozel dogozel dal om blahelan."), ab("om list dal", "om", "dal")],
      [ab("zodozel zogozel zal gelazem zebezel zol garolem om blahelan."), ab("om list zol", "om", "zol")],
    ]);
  });

  it("list-structure.md#a-word-for-the-whole-list: after a list that a word hosts, a genitive is that list's", () => {
    check([
      [ab("zodozel gewem blodozel blogozel bal om blazozon vowurol."), ab("om list bal", "om", "bal")],
      [ab("zodozel zogozel zal gewem blebezel bledavol bal om blahelan vowurol."), ab("om list bal", "om", "bal")],
      [ab("zazozon vowurol hewem blalazun blodozel bal gelazem om blahelan."), ab("om list bal", "om", "bal")],
      [ab("zazozon gewem blual godozel om blahelan."), ab("om list blual", "om", "blual")],
      // A tag closes the landmark's adjectives, so a list one of them hosts ends before it.
      [ab("zazozon vowurol hewem blalazun gewem blebezel bledavol bal om blahelan."), ab("om list bal", "om", "bal")],
      [ab("zazozon vowurol hewem blalazun gewem blebezel bledavol bal bwol om blahelan."), ab("om noun blalazun", "om", "blalazun")],
      [ab("zazozon vowurol hewem blalazun gewem blebezel bledavol bal gal om blahelan."), ab("om noun blalazun", "om", "blalazun")],
    ]);
  });

  it("extra-noun-hooks.md: another hook describes the landmark or the list right before it, or the clause", () => {
    check([
      [ab("zazozon vowurol el blohahal."), ab("el -", "el")],
      [ab("zodozel gorel blogozel al blohahal vowurol."), ab("al noun blogozel", "al", "blogozel")],
      [ab("zazozon vowurol vayebel val dodozel gewem blogozel el blohahal."), ab("el noun blogozel", "el", "blogozel")],
      [ab("zodozel zogozel zal el blohahal vowurol."), ab("el list zal", "el", "zal")],
      [ab("zodozel zogozel zal gelazem el blohahal vowurol."), ab("el -", "el")],
      [ab("zazozon vowurol el blodozel blogozel bal el blohahal."), ab("el -", "el"), ab("el list bal", "el", "bal")],
      // A tag stands for the landmark or the list it names, which a hook right after the tag describes (tag-pronouns.md#naming-with-a-tag).
      [ab("zazozon vowurol al blodozel bwal el blohahal."), ab("al -", "al"), ab("el noun blodozel", "el", "blodozel")],
      [ab("zazozon vowurol hewem blodozel bwol al blohahal bwal."), ab("al noun blodozel", "al", "blodozel")],
      [ab("zazozon vowurol thahum blodozel gelazem bwol al blohahal."), ab("al noun blodozel", "al", "blodozel")],
      [ab("zodozel gorel blohahal bwol al blezahol bwel vowurol."), ab("al noun blohahal", "al", "blohahal")],
      [ab("zazozon vowurol hewem blodozel gelazem gal bwol al blohahal."), ab("al noun blodozel", "al", "blodozel")],
      [ab("zazozon vowurol hewem blodozel gelazem gal al blohahal."), ab("al -", "al")],
      [ab("zodozel zogozel zol hewem blazozon bwol al blohahal vowurol."), ab("al noun blazozon", "al", "blazozon")],
      [ab("zazozon vowurol hedam blodozel blogozel bal bwol el blohahal."), ab("el list bal", "el", "bal")],
      [ab("zodozel gedam blodozel blogozel bal bwol el blohahal vowurol."), ab("el list bal", "el", "bal")],
      [ab("zazozon vowurol bodozel gorel blogozel bwol al blohahal."), ab("al noun bodozel", "al", "bodozel")],
      [ab("zazozon vowurol vayebel val dodozel dogozel dal el blohahal."), ab("el list dal", "el", "dal")],
      [ab("zazozon vowurol ul bl_9 oel bl_17.", "zazozon vowurol ul", "oel"), ab("ul -", "ul"), ab("oel -")],
    ]);
  });

  it("in-clause-hooks.md: a hook between two phrases is a list's right after the join of a list in a role", () => {
    check([
      [ab("zodozel zogozel zal ul zebezel vowurol."), ab("ul list zal", "ul", "zal")],
      [ab("zazozon vowurol vayebel val dodozel dogozel dal ul debezel."), ab("ul list dal", "ul", "dal")],
      [ab("zodozel ul zebezel vowurol."), ab("ul -", "ul")],
      // *Every dog except Azozon*: an *except* after a closed set's one kind is the set's; another hook there, or an open set, is not.
      [ab("zual godozel ul zazozon vowurol."), ab("ul list zual", "ul", "zual")],
      [ab("zual godozel al zazozon vowurol."), ab("al -", "al")],
      [ab("zuam godozel ul zazozon vowurol."), ab("ul -", "ul")],
      [ab("zazozon zalazun zal gelazem ul zahelan vowurol."), ab("ul -", "ul")],
    ]);
  });

  it("works the record out again for a clause whose words moved", () => {
    const { clause } = parse(ab("zodozel zogozel zal om blahelan vowurol."), tables).utterances[0]!.bodies[0]!;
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
