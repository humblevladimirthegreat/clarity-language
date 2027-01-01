import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { mapPassage, printMap } from "./cli.js";
import { ab } from "../ageben-marks.js";

// Audit fixtures (mind-map-view A1): doc-example passages whose collapsed view states what the readings say.
// Each pins the default --depth 2 outline; a passage the audit failed is not here (see the plan's A1 report).

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = createClassifyTables(
  readFileSync(join(rootDir, "data", "lexicon-published.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-overlays.csv"), "utf8"),
  readFileSync(join(rootDir, "data", "lexicon-compounds.csv"), "utf8"),
);
const outline = (text: string): string[] => printMap(mapPassage(text, tables), { depth: 2 });

/** The join word of an object list and of a verb list, as an outline shows it. */
const [DAL, VAL] = [ab("dal"), ab("val")];

/** Each row: what it pins, the passage, and its depth 2 outline. */
const audit: [string, string, string[]][] = [
  [
    "a SHARED adjective sits on the bracket, with its distribute badge",
    ab("zodozel zogozel zal gamahum vowurol. zazozon vezuvel."),
    [
      "root passage",
      ab("  clause vowurol (walk) [new member]", "vowurol"),
      ab("    bracket zal [set] [distribute]: zodozel, zogozel", "zal", "zodozel, zogozel"),
      ab("      shared detail gamahum (challenge)", "gamahum"),
      ab("    role z zodozel (dog)", "zodozel"),
      ab("    role z zogozel (cat)", "zogozel"),
      ab("  clause vezuvel (sleep)", "vezuvel"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
    ],
  ],
  [
    "respectively: both lists pair item by item, ① and ② on each",
    ab("zazozon zalazun zal dogozel dodozel wubam dal vayebel. zahelan vezuvel."),
    [
      "root passage",
      ab("  clause vayebel (see) [new member]", "vayebel"),
      ab("    bracket zal [set]: zazozon, zalazun", "zal", "zazozon, zalazun"),
      ab("    ① role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab("    ② role z zalazun (Alazun)", "zalazun", "Alazun"),
      ab(`    bracket ${DAL} [set]: dogozel, dodozel`, "dogozel, dodozel"),
      ab("    ① role d dogozel (cat)", "dogozel"),
      ab("    ② role d dodozel (dog)", "dodozel"),
      ab("  clause vezuvel (sleep)", "vezuvel"),
      ab("    role z zahelan (Ahelan)", "zahelan", "Ahelan"),
    ],
  ],
  [
    "a fill-ask on an adjective and its reply, linked to the blank",
    ab("yel gar zodozel. gelazem."),
    [
      "root passage",
      ab("  clause gar (wh) [question] [new member]", "gar"),
      ab("    role z zodozel (dog)", "zodozel"),
      ab("  clause gelazem (big) [new member] -> answer gar", "gelazem", "gar"),
      ab("    detail gelazem (big)", "gelazem"),
    ],
  ],
  [
    "a fill-ask on the object and a list reply, linked to the blank",
    ab("yel dar zazozon vayebel. dodozel dalazun dal."),
    [
      "root passage",
      ab("  clause vayebel (see) [question]", "vayebel"),
      ab("    role d dar (wh)", "dar"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab("  clause vayebel (see) -> answer dar", "vayebel", "dar"),
      ab(`    bracket ${DAL} [set]: dodozel, dalazun`, "dodozel, dalazun"),
      ab("    role d dodozel (dog)", "dodozel"),
      ab("    role d dalazun (Alazun)", "dalazun", "Alazun"),
    ],
  ],
  [
    "a check question after a claim keeps its force badge",
    ab("zazozon dodozel vayebel. yel dodozel dar."),
    [
      "root passage",
      ab("  clause vayebel (see) [new member]", "vayebel"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab("    role d dodozel (dog)", "dodozel"),
      ab("  clause vayebel (see) [question]", "vayebel"),
      ab("    bracket dar [set]: dodozel", "dar", "dodozel"),
      ab("    role d dodozel (dog)", "dodozel"),
    ],
  ],
  [
    "a cross-sentence pronoun in /z/ points at its antecedent",
    ab("zahelan dagayul vayebel. zwuder veruvol."),
    [
      "root passage",
      ab("  clause vayebel (see) [new member]", "vayebel"),
      ab("    role z zahelan (Ahelan)", "zahelan", "Ahelan"),
      ab("    role d dagayul (guard)", "dagayul"),
      ab("  clause veruvol (run)", "veruvol"),
      ab("    role z dagayul (guard) -> anaphor dagayul", "dagayul"),
    ],
  ],
  [
    "a topic with returns over three sentences",
    ab("xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol."),
    [
      ab("topic 🦢 xazozon (Azozon)", "xazozon", "Azozon"),
      ab("  clause vayebel (see)", "vayebel"),
      ab("    role z xazozon (Azozon) -> anaphor xazozon", "xazozon", "Azozon"),
      ab("    role d dalazun (Alazun)", "dalazun", "Alazun"),
      ab("  clause vezuyol (tell)", "vezuyol"),
      ab("    role z dalazun (Alazun) -> anaphor dalazun", "dalazun", "Alazun"),
      ab("    role b xazozon (Azozon) -> anaphor xazozon", "xazozon", "Azozon"),
      ab("  clause veruvol (run)", "veruvol"),
      ab("    role z xazozon (Azozon) -> anaphor xazozon", "xazozon", "Azozon"),
    ],
  ],
  [
    "a stance join and a holder's memory stay as badges on each clause",
    ab("zazozon vowurol thul thevumazozon. zahelan vezuyol thul thevumazozon."),
    [
      "root passage",
      ab("  clause vowurol (walk) [no judgment] [holder] [memory]", "vowurol"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab("    role thevumazozon (MEMORY-Azozon)", "thevumazozon", "Azozon"),
      ab("  clause vezuyol (tell) [no judgment] [holder] [memory]", "vezuyol"),
      ab("    role z zahelan (Ahelan)", "zahelan", "Ahelan"),
      ab("    role thevumazozon (MEMORY-Azozon)", "thevumazozon", "Azozon"),
    ],
  ],
  [
    "contrary to a plan, a question, and a reported reply",
    ab("zazozon vowurol uom thagom. yel zalazun varuyol. thebam."),
    [
      "root passage",
      ab("  clause vowurol (walk) [contrary to [plan]]", "vowurol"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab("  clause varuyol (write) [question]", "varuyol"),
      ab("    role z zalazun (Alazun)", "zalazun", "Alazun"),
      ab("  clause varuyol (write) [reported]", "varuyol"),
    ],
  ],
  // Builder and placement failures the audit found (mind-map-view F1), each pinned as fixed.
  [
    "a shared genitive sits on the bracket, with its distribute badge",
    ab("zodozel zogozel zal om blahelan vowurol."),
    [
      "root passage",
      ab("  clause vowurol (walk) [new member]", "vowurol"),
      ab("    bracket zal [set] [distribute]: zodozel, zogozel", "zal", "zodozel, zogozel"),
      ab("      shared detail om (used-by) +1", "om"),
      ab("    role z zodozel (dog)", "zodozel"),
      ab("    role z zogozel (cat)", "zogozel"),
    ],
  ],
  [
    "an answer whose blank is only a badge points at the question clause",
    ab("yel heyaham hanurul hor zayan vowurol. hanurul."),
    [
      "root passage",
      ab("  clause vowurol (walk) [question] [restrictor]", "vowurol"),
      ab("    detail heyaham (weekend)", "heyaham"),
      ab("    detail hanurul (night)", "hanurul"),
      ab("    role z zayan (interlocutors)", "zayan"),
      ab("  clause vowurol (walk) -> answer vowurol", "vowurol"),
      ab("    detail hanurul (night)", "hanurul"),
    ],
  ],
  [
    ab("an answer to a bare asked har points at its blank, one detail node (fill-ask-jobs.md#when)", "har"),
    ab("yel har zahelan vowurol. hanurul."),
    [
      "root passage",
      ab("  clause vowurol (walk) [question]", "vowurol"),
      ab("    detail har (when)", "har"),
      ab("    role z zahelan (Ahelan)", "zahelan", "Ahelan"),
      ab("  clause vowurol (walk) -> answer har", "vowurol", "har"),
      ab("    detail hanurul (night)", "hanurul"),
    ],
  ],
  [
    "respectively over joined verbs: each verb takes its own pair marker",
    ab("zazozon zalazun zal vowurol veruvol wubam val."),
    [
      "root passage",
      ab(`  clause vowurol veruvol ${VAL} (walk run and)`, "vowurol veruvol"),
      ab("    bracket zal [set]: zazozon, zalazun", "zal", "zazozon, zalazun"),
      ab("    ① role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab("    ② role z zalazun (Alazun)", "zalazun", "Alazun"),
      ab(`    bracket ${VAL} [set]: vowurol, veruvol`, "vowurol, veruvol"),
      ab("    ① role v vowurol (walk)", "vowurol"),
      ab("    ② role v veruvol (run)", "veruvol"),
    ],
  ],
  [
    "joined verbs sharing an object: the object sits on the verbs' bracket",
    ab("zazozon vugudol vozedal val dabedal."),
    [
      "root passage",
      ab(`  clause vugudol vozedal ${VAL} (cooking eat and) [new member]`, "vugudol vozedal"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab(`    bracket ${VAL} [set]: vugudol, vozedal`, "vugudol, vozedal"),
      ab("      shared role d dabedal (popcorn)", "dabedal"),
      ab("    role v vugudol (cooking)", "vugudol"),
      ab("    role v vozedal (eat)", "vozedal"),
    ],
  ],
  [
    "a verbless clause over a list is worded by the list's shared detail",
    ab("zodozel zogozel zal garolemx."),
    [
      "root passage",
      ab("  clause garolemx (heavy-x) [new member]", "garolemx"),
      ab("    bracket zal [set] [collective]: zodozel, zogozel", "zal", "zodozel, zogozel"),
      ab("      shared detail garolemx (heavy-x)", "garolemx"),
      ab("    role z zodozel (dog)", "zodozel"),
      ab("    role z zogozel (cat)", "zogozel"),
    ],
  ],
  [
    "a stand-in draws no marker to the clause it opens, its own child",
    ab("zazozon vehohel thahum blarl zalazun vowurol halam blarl zahelan vezuvel."),
    [
      "root passage",
      ab("  clause vehohel (sit) [because]", "vehohel"),
      ab("    role z zazozon (Azozon)", "zazozon", "Azozon"),
      ab("    clause b vowurol (walk) +4", "vowurol"),
    ],
  ],
];

describe("mind-map audit", () => {
  it("pins each audited passage's depth 2 outline", () => {
    for (const [what, text, lines] of audit) assert.deepEqual(outline(text), lines, what);
  });
});
