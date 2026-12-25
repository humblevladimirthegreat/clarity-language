import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createClassifyTables } from "../parse/classify.js";
import { mapPassage, printMap } from "./cli.js";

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
const [DAL, VAL] = ["dal", "val"];

/** Each row: what it pins, the passage, and its depth 2 outline. */
const audit: [string, string, string[]][] = [
  [
    "a SHARED adjective sits on the bracket, with its distribute badge",
    "zodozel zogozel zal gamahum vowurol. zazozon vezuvel.",
    [
      "root passage",
      "  clause vowurol (walk) [new member]",
      "    bracket zal [set] [distribute]: zodozel, zogozel",
      "      shared detail gamahum (challenge)",
      "    role z zodozel (dog)",
      "    role z zogozel (cat)",
      "  clause vezuvel (sleep)",
      "    role z zazozon (Azozon)",
    ],
  ],
  [
    "respectively: both lists pair item by item, ① and ② on each",
    "zazozon zalazun zal dogozel dodozel wubam dal vayebel. zahelan vezuvel.",
    [
      "root passage",
      "  clause vayebel (see) [new member]",
      "    bracket zal [set]: zazozon, zalazun",
      "    ① role z zazozon (Azozon)",
      "    ② role z zalazun (Alazun)",
      `    bracket ${DAL} [set]: dogozel, dodozel`,
      "    ① role d dogozel (cat)",
      "    ② role d dodozel (dog)",
      "  clause vezuvel (sleep)",
      "    role z zahelan (Ahelan)",
    ],
  ],
  [
    "a fill-ask on an adjective and its reply, linked to the blank",
    "yel gar zodozel. gelazem.",
    [
      "root passage",
      "  clause gar (wh) [question] [new member]",
      "    role z zodozel (dog)",
      "  clause gelazem (big) [new member] -> answer gar",
      "    detail gelazem (big)",
    ],
  ],
  [
    "a fill-ask on the object and a list reply, linked to the blank",
    "yel dar zazozon vayebel. dodozel dalazun dal.",
    [
      "root passage",
      "  clause vayebel (see) [question]",
      "    role d dar (wh)",
      "    role z zazozon (Azozon)",
      "  clause vayebel (see) -> answer dar",
      `    bracket ${DAL} [set]: dodozel, dalazun`,
      "    role d dodozel (dog)",
      "    role d dalazun (Alazun)",
    ],
  ],
  [
    "a check question after a claim keeps its force badge",
    "zazozon dodozel vayebel. yel dodozel dar.",
    [
      "root passage",
      "  clause vayebel (see) [new member]",
      "    role z zazozon (Azozon)",
      "    role d dodozel (dog)",
      "  clause vayebel (see) [question]",
      "    bracket dar [set]: dodozel",
      "    role d dodozel (dog)",
    ],
  ],
  [
    "a cross-sentence pronoun in /z/ points at its antecedent",
    "zahelan dagayul vayebel. zwuder veruvol.",
    [
      "root passage",
      "  clause vayebel (see) [new member]",
      "    role z zahelan (Ahelan)",
      "    role d dagayul (guard)",
      "  clause veruvol (run)",
      "    role z dagayul (guard) -> anaphor dagayul",
    ],
  ],
  [
    "a topic with returns over three sentences",
    "xazozon zalen dalazun vayebel. zalazur vezuyol balen. zalen veruvol.",
    [
      "topic 🦢 xazozon (Azozon)",
      "  clause vayebel (see)",
      "    role z xazozon (Azozon) -> anaphor xazozon",
      "    role d dalazun (Alazun)",
      "  clause vezuyol (tell)",
      "    role z dalazun (Alazun) -> anaphor dalazun",
      "    role b xazozon (Azozon) -> anaphor xazozon",
      "  clause veruvol (run)",
      "    role z xazozon (Azozon) -> anaphor xazozon",
    ],
  ],
  [
    "a stance join and a holder's memory stay as badges on each clause",
    "zazozon vowurol thul thevumazozon. zahelan vezuyol thul thevumazozon.",
    [
      "root passage",
      "  clause vowurol (walk) [no judgment] [holder] [memory]",
      "    role z zazozon (Azozon)",
      "    role thevumazozon (MEMORY-Azozon)",
      "  clause vezuyol (tell) [no judgment] [holder] [memory]",
      "    role z zahelan (Ahelan)",
      "    role thevumazozon (MEMORY-Azozon)",
    ],
  ],
  [
    "contrary to a plan, a question, and a reported reply",
    "zazozon vowurol uom thagom. yel zalazun varuyol. thebam.",
    [
      "root passage",
      "  clause vowurol (walk) [contrary to [plan]]",
      "    role z zazozon (Azozon)",
      "  clause varuyol (write) [question]",
      "    role z zalazun (Alazun)",
      "  clause varuyol (write) [reported]",
    ],
  ],
  // Builder and placement failures the audit found (mind-map-view F1), each pinned as fixed.
  [
    "a shared genitive sits on the bracket, with its distribute badge",
    "zodozel zogozel zal om blahelan vowurol.",
    [
      "root passage",
      "  clause vowurol (walk) [new member]",
      "    bracket zal [set] [distribute]: zodozel, zogozel",
      "      shared detail om (used-by) +1",
      "    role z zodozel (dog)",
      "    role z zogozel (cat)",
    ],
  ],
  [
    "an answer whose blank is only a badge points at the question clause",
    "yel heyaham hanurul hor zayan vowurol. hanurul.",
    [
      "root passage",
      "  clause vowurol (walk) [question] [restrictor]",
      "    detail heyaham (weekend)",
      "    detail hanurul (night)",
      "    role z zayan (interlocutors)",
      "  clause vowurol (walk) -> answer vowurol",
      "    detail hanurul (night)",
    ],
  ],
  [
    "an answer to a bare asked har points at its blank, one detail node (fill-ask-jobs.md#when)",
    "yel har zahelan vowurol. hanurul.",
    [
      "root passage",
      "  clause vowurol (walk) [question]",
      "    detail har (when)",
      "    role z zahelan (Ahelan)",
      "  clause vowurol (walk) -> answer har",
      "    detail hanurul (night)",
    ],
  ],
  [
    "respectively over joined verbs: each verb takes its own pair marker",
    "zazozon zalazun zal vowurol veruvol wubam val.",
    [
      "root passage",
      `  clause vowurol veruvol ${VAL} (walk run and)`,
      "    bracket zal [set]: zazozon, zalazun",
      "    ① role z zazozon (Azozon)",
      "    ② role z zalazun (Alazun)",
      `    bracket ${VAL} [set]: vowurol, veruvol`,
      "    ① role v vowurol (walk)",
      "    ② role v veruvol (run)",
    ],
  ],
  [
    "joined verbs sharing an object: the object sits on the verbs' bracket",
    "zazozon vugudol vozedal val dabedal.",
    [
      "root passage",
      `  clause vugudol vozedal ${VAL} (cooking eat and) [new member]`,
      "    role z zazozon (Azozon)",
      `    bracket ${VAL} [set]: vugudol, vozedal`,
      "      shared role d dabedal (popcorn)",
      "    role v vugudol (cooking)",
      "    role v vozedal (eat)",
    ],
  ],
  [
    "a verbless clause over a list is worded by the list's shared detail",
    "zodozel zogozel zal garolemx.",
    [
      "root passage",
      "  clause garolemx (heavy-x) [new member]",
      "    bracket zal [set] [collective]: zodozel, zogozel",
      "      shared detail garolemx (heavy-x)",
      "    role z zodozel (dog)",
      "    role z zogozel (cat)",
    ],
  ],
  [
    "a stand-in draws no marker to the clause it opens, its own child",
    "zazozon vehohel thahum blarl zalazun vowurol halam blarl zahelan vezuvel.",
    [
      "root passage",
      "  clause vehohel (sit) [because]",
      "    role z zazozon (Azozon)",
      "    clause b vowurol (walk) +4",
    ],
  ],
];

describe("mind-map audit", () => {
  it("pins each audited passage's depth 2 outline", () => {
    for (const [what, text, lines] of audit) assert.deepEqual(outline(text), lines, what);
  });
});
