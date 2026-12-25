// The closed-form retie reads this folder; left as written, since `written` spells each text as the tree does.
// retie: skip
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CLOSED } from "../closed-roots.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { rewriteMarkdown } from "./markdown.js";
import { headingIdRenames, relinkMarkdown, relinkOverlayAnchors } from "./anchors.js";
import {
  buildRootMap,
  checkMapCollisions,
  parseRetieMapJson,
  serializeRetieMap,
  unreadableOldRoots,
  type RetiePair,
} from "./map.js";
import { rewriteSourceLiterals, sourceLiterals } from "./source.js";
import { retieCore, rewriteParsedWord } from "./rebuild.js";
import { parseWord } from "../forms/word.js";
import { written } from "../forms/test-spelling.js";
import { followPairs, followProse } from "./follow.js";
import { lineIndex, lineNumberAt, peelChunk } from "./tokens.js";
import { retieTables as bridgeTables } from "./tables.js";
import { verifyRetiedSpans } from "./verify.js";

function mapOf(...pairs: [string, string][]): Map<string, string> {
  return new Map(pairs);
}

/** The English (and the language's name) in the texts below that is spelled like an Ageben word. */
const ENGLISH = new Set(["ageben", "an", "bagel", "even", "on", "run", "then"]);

/**
 * A text of Ageben, English and marks as the tree spells it. Its words are respelled apart from the marks round them, since
 * `written` leaves a word it cannot reach (in a comment, in quoted code, after a tone mark), and together, so that a
 * resume follows its antecedent.
 */
function spelled(text: string): string {
  const isAgeben = (word: string) => !ENGLISH.has(word);
  const words = written((text.match(/[A-Za-z]+/g) ?? []).filter(isAgeben).join(" ")).split(" ");
  return text.replace(/[A-Za-z]+/g, (word) => (isAgeben(word) ? words.shift()! : word));
}

type RewriteOptions = Parameters<typeof rewriteMarkdown>[3];
/** A row of `rewriteMarkdown` text cases: label, input, map, expected text (the input when omitted), options. */
type MarkdownRow = [label: string, input: string, map: Map<string, string>, expected?: string | undefined, options?: RewriteOptions];

/** Each row's label beside the text `rewriteMarkdown` gives, against the label beside the expected text, both as the tree spells them. */
function assertMarkdownRows(rows: MarkdownRow[]): void {
  assert.deepEqual(
    rows.map(([label, input, map, , options]) => [label, rewriteMarkdown(spelled(input), map, undefined, options).text]),
    rows.map(([label, input, , expected]) => [label, spelled(expected ?? input)]),
  );
}

describe("retie map", () => {
  it("drops unchanged pairs and rejects conflicting old roots", () => {
    const pairs: RetiePair[] = [
      { emoji: "🎣", literal: "fishing", oldRoot: "uhunu", newRoot: "uvuvu" },
      { emoji: "🎣", literal: "fishing", oldRoot: "uhunu", newRoot: "uvuvu" },
      { emoji: "", literal: "same", oldRoot: "azawa", newRoot: "azawa" },
    ];
    const json = serializeRetieMap(pairs, "2026-01-01T00:00:00.000Z");
    assert.deepEqual(JSON.parse(json).pairs, [pairs[0]]);
    assert.deepEqual([...parseRetieMapJson(json).entries()], [["uhunu", "uvuvu"]]);

    assert.throws(
      () =>
        buildRootMap([
          { emoji: "", literal: "a", oldRoot: "uhunu", newRoot: "uvuvu" },
          { emoji: "", literal: "b", oldRoot: "uhunu", newRoot: "aaaaa" },
        ]),
      /Conflicting retie map/,
    );
  });
});

describe("retieCore", () => {
  it("rewrites Ageben tokens and leaves English substrings, join markers and revisers", () => {
    const english = mapOf(["he", "ehere"], ["ev", "edegu"], ["odo", "adoro"]);
    const markers = mapOf([written("al"), "xxxx"], ["a", "e"]);
    const cases: [core: string, map: Map<string, string>, expected: string | null][] = [
      ["the", english, null],
      ["level", english, null],
      ["ahead", english, null],
      ["whatever", english, null],
      ["method", english, null],
      // Overlay and citation forms move by their root fields.
      ["thuhunum", mapOf(["uhunu", "uvuvu"]), "thuvuvum"],
      ["thodom", mapOf(["odo", "adoro"]), "thadorom"],
      // A mapped bare root that parseWord rejects (no ending), and a PoS letter on one.
      ["adoro", mapOf(["adoro", "badoro"]), "badoro"],
      ["thowora", mapOf(["owora", "emaba"]), "themaba"],
      ["zuhur", mapOf(["uhu", "edeme"]), "zedemer"],
      ["gwazedegel", mapOf(["edege", "uzunu"]), "gwazuzunul"],
      ["yol", markers, null],
      ["al", markers, null],
      ["on", markers, null],
      // A resume keeps its -rl / -rm sense when its root moves.
      ["dodogarl", mapOf(["odoga", "awozo"]), "dawozorl"],
      ["dodogarm", mapOf(["odoga", "awozo"]), "dawozorm"],
    ];
    assert.deepEqual(
      cases.map(([core, map]) => [core, retieCore(written(core), map)]),
      cases.map(([core, , expected]) => [core, expected && written(expected)]),
    );
  });
});

describe("peelChunk", () => {
  it("peels backticks, punctuation and tone marks, never writing-span brackets", () => {
    const cases: [string, { prefix: string; core: string; suffix: string }][] = [
      ["`zazawanx`", { prefix: "`", core: "zazawanx", suffix: "`" }],
      ["(hodom).", { prefix: "(", core: "hodom", suffix: ")." }],
      ["?!zazawan.", { prefix: "?!", core: "zazawan", suffix: "." }],
      ["d[azawan]", { prefix: "", core: "d[azawan]", suffix: "" }],
      ["d[azawan].", { prefix: "", core: "d[azawan]", suffix: "." }],
      ["d<sushi>", { prefix: "", core: "d<sushi>", suffix: "" }],
    ];
    assert.deepEqual(
      cases.map(([chunk]) => [chunk, peelChunk(spelled(chunk))]),
      cases.map(([chunk, peeled]) => [chunk, { ...peeled, core: spelled(peeled.core) }]),
    );
  });
});

describe("rewriteParsedWord", () => {
  it("rebuilds content and x families, hook prefixes and hook-compound stems, and emotion tails", () => {
    const families = mapOf(["azawa", "ululo"], ["uzuzu", "azaza"], ["olove", "eleve"]);
    // A hook compound's left root is one the lexicon has, or `written` reads the stem as a root.
    const { swan } = CLOSED;
    const hooks = mapOf(["avuvu", "ababa"], [swan, "obobo"]);
    const cases: [word: string, map: Map<string, string>, expected: string][] = [
      ["zazawan", families, "zululon"],
      ["zuzuzuxogoven", families, "zazazaxogoven"],
      ["zrawaxolovel", families, "zrawaxelevel"],
      ["zrawaxawal", mapOf(["awa", "ebe"]), "zrawaxebel"],
      ["zazawanx", families, "zululonx"],
      ["guexavuvul", hooks, "guexababal"],
      ["guemxavuvuthel", hooks, "guemxababathel"],
      [`guex${swan}lul`, hooks, "guexobobolul"],
      ["wonathumer", mapOf(["ona", "ibibi"]), "wibibithumer"],
    ];
    assert.deepEqual(
      cases.map(([word, map]) => [word, rewriteParsedWord(parseWord(written(word)), map)]),
      cases.map(([word, , expected]) => [word, written(expected)]),
    );
  });
});

describe("rewriteMarkdown", () => {
  it("names each change with the whole form, a cite's brackets included", () => {
    const page = spelled("the level ahead of whatever sees `thuhunum` and **`adoro`**.");
    const { text, changes } = rewriteMarkdown(page, mapOf(["uhunu", "uvuvu"], ["adoro", "badoro"]));
    assert.deepEqual(
      { text, changes },
      {
        text: spelled("the level ahead of whatever sees `thuvuvum` and **`badoro`**."),
        changes: [
          { from: written("thuhunum"), to: written("thuvuvum"), index: 34 },
          { from: "adoro", to: "badoro", index: page.indexOf("adoro") },
        ],
      },
    );
    assert.deepEqual(rewriteMarkdown(spelled("see `d[azawan]` please"), mapOf(["azawa", "ululo"])).changes, [{ from: spelled("d[azawan]"), to: spelled("d[ululon]"), index: 5 }]);
  });

  it("reties code spans, cites, fences and summaries, never link targets or other comments", () => {
    const swan = mapOf(["azawa", "ululo"]);
    const spans = mapOf(["azawa", "ululo"], ["uzunu", "ababa"], ["uwuru", "oworo"]);
    assertMarkdownRows([
      ["multi-word span keeps yol", "English then `yol zazawan vawalal.` still English.", swan, "English then `yol zululon vawalal.` still English."],
      ["link target", "see [`adoro`](adoro.md) please", mapOf(["adoro", "badoro"]), "see [`badoro`](adoro.md) please"],
      ["punctuation on hodom", "call `(hodom).`", mapOf(["odo", "adoro"]), "call `(hadorom).`"],
      ["fenced code keeps its closer", "before\n```\nzazawan\n```\nafter\n", swan, "before\n```\nzululon\n```\nafter\n"],
      ["cite interiors keep the fence", "quote `d~[zazawan vuzunul]` here", spans, "quote `d~[zululon vababal]` here"],
      ["cite holding sentences", "`zazawan d[zazawan vuzunul. zazawan, vuwurul?!] vuzunul.`", spans, "`zululon d[zululon vababal. zululon, voworol?!] vababal.`"],
      ["opaque payloads", "`d<sushi>` and `d@[Hamlet]`", spans],
      ["nested cite around an opaque island", "`d[ vuwurul d<]> ]`", spans, "`d[ voworol d<]> ]`"],
      ["HTML comment", "before <!-- `zazawan` --> after `zazawan`", spans, "before <!-- `zazawan` --> after `zululon`"],
      [
        "agent summary forms",
        "## Names\n\n<!-- Agent summary: a name is `zazawan`;\nthe verb `vuzunul`. -->\n\n`zazawan`",
        spans,
        "## Names\n\n<!-- Agent summary: a name is `zululon`;\nthe verb `vababal`. -->\n\n`zululon`",
      ],
      ["agent summary letter notation", "<!-- Agent summary: names start on `/z/`, verbs on `/v/`. -->", spans],
      ["agent summary quoted payload", "<!-- Agent summary: “zazawan” names. --> `zazawan`", spans, "<!-- Agent summary: “zululon” names. --> `zululon`"],
      ["other HTML comment", "<!-- note: `zazawan` “zazawan” --> `zazawan`", spans, "<!-- note: `zazawan` “zazawan” --> `zululon`"],
      [
        "inline fence marker opens no fence",
        "Fenced blocks need an info string: ` ```ageben ` to check each line, or ` ```text ` for notation.\n\n" +
          "Italics are English, even a word whose letters spell a root (*eye*).\n",
        mapOf(["eye", "uye"]),
      ],
      [
        "real fence and double-backtick span",
        "```ageben\nzazawan vowogal.\n```\n\nSay ``zazawan`` here.\n",
        mapOf(["azawa", "ezewe"]),
        "```ageben\nzezewen vowogal.\n```\n\nSay ``zezewen`` here.\n",
      ],
      [
        "double-backtick span quoting Markdown",
        "Write `` `ahahal` *eye* `` in the table.\n",
        mapOf(["eye", "uye"], ["ahaha", "ohoho"]),
        "Write `` `ohohol` *eye* `` in the table.\n",
      ],
      [
        "payload before an editorial close",
        "`zazawan d[azawam#] vawalal.` `zazawan d[azawam#|] vawalal.`",
        swan,
        "`zululon d[ululom#] vawalal.` `zululon d[ululom#|] vawalal.`",
      ],
      ["template word cut before its ending", "(`gonogotha…`)", mapOf(["onogo", "une"]), "(`gunetha…`)"],
      [
        "kept word",
        "| Surface | `` `ageben.` `` |\n\nFences take ` ```ageben `.\n",
        mapOf(["agaza", "emabo"]),
        undefined,
        { keep: new Set(["ageben", "Ageben"]) },
      ],
    ]);
  });

  it("respells resumes with their antecedents, and leaves role pointers", () => {
    const swan = mapOf(["azawa", "ululo"]);
    const told = [...loadDefaultTables().overlays.values()].find((row) => row.gloss === "REPORTED.weak" && row.pos === "th")!;
    const toldRoot = told.senseForm.slice(0, -1);
    const { swan: host } = CLOSED;
    assertMarkdownRows([
      ["same span", "`zazawan vawalal. zazawar vayul.`", swan, "`zululon vawalal. zululor vayul.`"],
      ["antecedent in another span", "named `zuhubun` then `zuhubur`.", mapOf(["uhubu", "edeme"]), "named `zedemen` then `zedemer`."],
      ["verb resume", "`zululon velebel. zazawan veleber.`", mapOf(["elebe", "ababa"]), "`zululon vababal. zazawan vababar.`"],
      ["hook-compound resume", `\`zazawan v${host}lal. zalahen v${host}lar.\``, mapOf([host, "ababa"]), "`zazawan vababalal. zalahen vababalar.`"],
      ["resume in a writing-span payload", "`zazawan th(zazawar vawalal) vawalal.`", swan, "`zululon th(zululor vawalal) vawalal.`"],
      ["role pointer", "`zazawan vawalal. zwuzer vayul.`", swan, "`zululon vawalal. zwuzer vayul.`"],
      [
        "resume chained to an earlier resume",
        "`zazawan vawalal xon zazawar vuzunul xon zazawar velebel.`",
        swan,
        "`zululon vawalal xon zululor vuzunul xon zululor velebel.`",
      ],
      // Without the parse bind, the page-level guess picks the unmoved `azoba` and leaves `zazor` stale.
      [
        "resume in a sentence that holds SELF",
        "`zazobal` stays.\n\n`zSELFn vowogal dazomx. zazor vehahel.`\n",
        mapOf(["azo", "oze"]),
        "`zazobal` stays.\n\n`zSELFn vowogal dozemx. zozer vehahel.`\n",
      ],
      ["overlay -r with its root", `\`zalahen th${toldRoot}r vedabal.\``, mapOf([toldRoot, "ibibi"]), "`zalahen thibibir vedabal.`"],
    ]);
  });

  it("reties by span class: tone marks, text fences, fragments, templates, HTML code, compounds and overlays", () => {
    const map = mapOf(["azawa", "ululo"], ["obono", "abaga"]);
    const { swan: host } = CLOSED;
    // The map's key and value for a hook compound: its stem less the last letter.
    const mapped = (stem: string) => written(`v${stem}`).slice(1, -1);
    const [using, by] = [mapped(`${host}laol`), mapped(`${host}lael`)];
    assertMarkdownRows([
      ["tone marks", "`!zazawan vawalal.` `&zazawan` `;zazawan vayul.`", map, "`!zululon vawalal.` `&zululon` `;zululon vayul.`"],
      [
        "English that fits the root shape",
        "*one* and *here* / *there*, *bone*, *even though*, *over there*, *a bagel*.",
        mapOf(["one", "ovavo"], ["ere", "edehu"], ["eve", "evevu"], ["age", "ezego"]),
      ],
      [
        "code English that is not a lint candidate",
        "`the level is here`",
        mapOf(["eve", "ababa"], ["ere", "ododo"]),
        undefined,
        { english: new Set(["the", "level", "is", "here"]) },
      ],
      ["text-fence line that reads as Ageben", "```text\nzazawan vawalal.\n```\n", map, "```text\nzululon vawalal.\n```\n"],
      ["marked fragment", "<!-- lint: fragment --> `zazawan vawalal`", map, "<!-- lint: fragment --> `zululon vawalal`"],
      ["template around placeholders", "`zazawan VERB.`", map, "`zululon VERB.`"],
      ["HTML code body in an agent summary, and the code before it", "<!-- Agent summary: `zazawan` then <code>zazawan d[ x ]</code> -->", map, "<!-- Agent summary: `zululon` then <code>zululon d[ x ]</code> -->"],
      ["HTML code body", "see <code>zazawan d&lt;sushi&gt;</code> here", map, "see <code>zululon d&lt;sushi&gt;</code> here"],
      ["fused hook compound host", `\`zazawan dazadol v${host}lul.\``, mapOf([host, "obobo"]), "`zazawan dazadol vobobolul.`"],
      ["hook compound whose hook the map moves", `\`zazawan dazadol v${host}laol.\``, mapOf([using, by], [by, using]), `\`zazawan dazadol v${host}lael.\``],
      ["markdown fence as a page", "```markdown\n> `zazawan vawalal.`\n```\n", map, "```markdown\n> `zululon vawalal.`\n```\n"],
      ["emphasised Ageben sentence in prose", "> 🔊 *zazawan vawalal.*", map, "> 🔊 *zululon vawalal.*"],
      ["overlay spelling through its root", "`thalodom`", mapOf(["alodo", "ibibi"]), "`thibibim`"],
      ["viewpoint lateral read as an emotion shape", "`zobodal gewezathamun.`", mapOf(["amu", "ababa"]), "`zobodal gewezathababan.`"],
    ]);
  });

  it("carries English copies with their Ageben, but not opaque payloads, code or link targets", () => {
    const map = mapOf(["ululo", "alahe"], ["odoga", "uzugo"]);
    const follow = { follow: { names: new Map(), words: new Map([["odoga", "uzugo"]]) } };
    assertMarkdownRows([
      [
        "named word in morph lines, free English and word banks",
        "> `zululon vawalal.`\n>\n> z-Ululon | v-walk\n>\n> \"Ululon walks.\"\n\n| *Ululon* | `ululon` |\n",
        map,
        "> `zalahen vawalal.`\n>\n> z-Alahen | v-walk\n>\n> \"Alahen walks.\"\n\n| *Alahen* | `alahen` |\n",
      ],
      ["opaque loan and its quoted copy", "> `zazawan d<odoga> vahahal.`\n>\n> z-Azawan | d-OPAQUE[\"odoga\"] | v-see\n", map, undefined, follow],
      ["mention's opaque payload", "> `glelel z<odoga> gamazam.`\n>\n> [gl-MENTION | z-OPAQUE[\"odoga\"]] | g-small\n", map, undefined, follow],
      [
        "mention's cite and its quoted copies",
        "> `glelel z[odoga] gamazam.`\n>\n> [gl-MENTION | z-CITE[\"odoga\"]] | g-small\n>\n> \"The word “odoga” is small.\"\n",
        map,
        "> `glelel z[uzugo] gamazam.`\n>\n> [gl-MENTION | z-CITE[\"uzugo\"]] | g-small\n>\n> \"The word “uzugo” is small.\"\n",
      ],
      ["names inside code or link targets", "`zululon vawalal.` see [Ululon](pronouns.md#ululon)", map, "`zalahen vawalal.` see [Alahen](pronouns.md#ululon)"],
    ]);
  });

  it("sends prose words, mixed spans and summary prose to review, but not common English", () => {
    const map = mapOf(["azawa", "ululo"], ["obono", "abaga"]);
    const MIXES = "mixes Ageben and other words; retied word by word, check the English around it";
    const PROSE = "prose word matches an old root; not retied";
    const cases: [input: string, map: Map<string, string>, expected: { text: string; reviews: unknown[] }, options?: RewriteOptions][] = [
      ["<!-- Agent summary: the azawa stem. -->", map, { text: "<!-- Agent summary: the azawa stem. -->", reviews: [{ text: "azawa", index: 24, reason: PROSE }] }],
      [
        "The obono in prose, and *azawa* in italics.",
        map,
        {
          text: "The obono in prose, and *azawa* in italics.",
          reviews: [
            { text: "obono", index: 4, reason: PROSE },
            { text: "*azawa*", index: 24, reason: "emphasised prose word matches an old root; read as English, not retied" },
          ],
        },
      ],
      [
        "`obono is big` and\n```text\nthe obono is here\n```\n",
        map,
        {
          text: "`abaga is big` and\n```text\nthe abaga is here\n```\n",
          reviews: [
            { text: "obono is big", index: 1, reason: MIXES },
            { text: "the obono is here", index: 27, reason: MIXES },
          ],
        },
      ],
      ["`zazawan means swan`", map, { text: "`zululon means swan`", reviews: [{ text: spelled("zazawan means swan"), index: 1, reason: MIXES }] }],
      [
        "Over *there* and here, `zazawan` walks.\n",
        mapOf(["ere", "ule"], ["azawa", "ezewe"]),
        { text: "Over *there* and here, `zezewen` walks.\n", reviews: [] },
        { english: new Set(["there", "here"]) },
      ],
    ];
    assert.deepEqual(
      cases.map(([input, rowMap, , options]) => {
        const { text, reviews } = rewriteMarkdown(spelled(input), rowMap, undefined, options);
        return { text, reviews };
      }),
      cases.map(([, , { text, reviews }]) => ({ text: spelled(text), reviews })),
    );
  });
});

describe("verifyRetiedSpans", () => {
  it("passes a clean or bridged retie and the SELF slot; blocks a stray change, a new tree, a lost parse, a stale resume or root", () => {
    const tables = loadDefaultTables();
    // Live roots through CLOSED (src/retie/ is never retied): swan moves to lion's spelling.
    const live = mapOf([CLOSED.swan, CLOSED.lion]);
    const { swan, walk, wave, lion } = CLOSED;
    const span = (before: string, after: string) => ({ before: spelled(before), after: spelled(after), index: 0, cls: "sentence" });
    const bridged = mapOf(["azawa", "obobo"]);
    const tree = mapOf(["obo", "azava"]);
    const walkMoved = mapOf([walk, "ububu"]);
    const speaker = [...tables.published.values()].find((row) => row.emoji === "🎤")!.root;
    // Before the retie the speaker row was spelled `ululo`.
    const self = mapOf(["ululo", speaker]);
    const cases: [label: string, run: () => ReturnType<typeof verifyRetiedSpans>, expected: { level: string; detail: string }[]][] = [
      ["bridged old and new spellings", () => verifyRetiedSpans(rewriteMarkdown(spelled("`zazawan vawalal.`"), bridged).spans, bridged, bridgeTables(bridged)), []],
      ["clean retie with a respelled resume", () => verifyRetiedSpans(rewriteMarkdown(spelled(`\`z${swan}n v${walk}l. z${swan}r v${wave}l.\``), live).spans, live, tables), []],
      ["SELF slot", () => verifyRetiedSpans([span("zSELFn vowogal.", "zSELFn vowogal.")], self, bridgeTables(self)), []],
      [
        "change the map does not make",
        () => verifyRetiedSpans([span(`z${swan}n v${walk}l.`, `z${lion}n v${wave}l.`)], live, tables),
        [{ level: "blocking", detail: `root ${walk} became ${wave}, expected ${walk}` }],
      ],
      [
        "tree change with no new resume link",
        () => verifyRetiedSpans([span("zazozon vowurol. goyuthol bohohul.", "zazozon vowurol. gazavathol bohohul.")], tree, bridgeTables(tree)),
        [{ level: "blocking", detail: "parse structure changed beyond the mapped roots" }],
      ],
      [
        "rewrite that stops parsing",
        () => verifyRetiedSpans([span("zazawan vowogal.", "zalahen vowogal vowogal zz.")], mapOf(["azawa", "alahe"]), tables),
        [
          {
            level: "blocking",
            detail:
              'parsed before the retie, not after: Expected "#-", "(", "+-", "<", "[", "^@", "_", "_-", "a", "ae", "aem", "aer", "am", "ao", "aom", "aor", "ar", "e", "em", "er", "o", "oe", "oem", "oer", "om", "or", "ra", "re", "ro", "roe", "ru", "rua", "rue", "ruo", "u", "ua", "uam", "uar", "ue", "uem", "uer", "um", "uo", "uom", "uor", "ur", "w", [#+\\-], [=@~], or [@~] but "z" found.',
          },
        ],
      ],
      [
        "resume left on the old root",
        () => verifyRetiedSpans([span(`z${swan}n v${walk}l xan z${lion}n v${walk}r.`, `z${swan}n vububul xan z${lion}n v${walk}r.`)], walkMoved, bridgeTables(walkMoved)),
        [{ level: "blocking", detail: `resume ${written(`v${walk}r`)} binds nothing, expected ububu` }],
      ],
      [
        "span left unretied that still reads a moved root",
        () => verifyRetiedSpans([span("zobodal gewezathamun.", "zobodal gewezathamun.")], mapOf(["amu", "ababa"]), tables),
        [{ level: "blocking", detail: "left unretied, but it reads root amu (now ababa)" }],
      ],
    ];
    assert.deepEqual(
      cases.map(([label, run]) => [label, run().map(({ level, detail }) => ({ level, detail }))]),
      cases.map(([label, , expected]) => [label, expected]),
    );
  });
});

describe("checkMapCollisions", () => {
  it("flags a new root already in use or English-shaped", () => {
    const collisions = checkMapCollisions(mapOf(["azawa", "ululo"], ["obono", "are"], ["uhubu", "azawa"]), {
      rootsInUse: new Set(["ululo", "azawa"]),
      englishWords: new Set(["are"]),
    });
    assert.deepEqual(collisions, [
      { newRoot: "ululo", reason: "already spells a root used in the docs that is not moving" },
      { newRoot: "are", reason: "is an English word the doc lint treats as English in code" },
    ]);
  });
});

describe("lineNumberAt", () => {
  it("counts newlines before the index", () => {
    assert.deepEqual(
      [0, 2, 4].map((index) => lineNumberAt("a\nb\nc", index)),
      [1, 2, 3],
    );
  });

  it("matches lineIndex at every index, past the end too", () => {
    for (const text of ["a\n\n\nb\r\nc\n\nd", "x\n\ny\n"]) {
      const lineOf = lineIndex(text);
      for (let i = 0; i <= text.length + 1; i++) assert.equal(lineOf(i), lineNumberAt(text, i), `${JSON.stringify(text)} at ${i}`);
    }
  });
});

describe("heading anchors", () => {
  it("renames a heading id spelled from Ageben and relinks it", () => {
    const before = "### Ability (`egera`)\n";
    const after = "### Ability (`aze`)\n";
    const renames = headingIdRenames(before, after);
    assert.deepEqual([...renames], [["ability-egera", "ability-aze"]]);
    const page = "/docs/grammar/intention.md";
    const all = new Map([[page, renames]]);
    assert.equal(
      relinkMarkdown("[x](intention.md#ability-egera) [y](#ability-egera)", "/docs/grammar/clause.md", all).text,
      "[x](intention.md#ability-aze) [y](#ability-egera)",
    );
    assert.equal(
      relinkOverlayAnchors("egeral,th,💪,mood,ABIL,x,y,intention.md#ability-egera\n", "/docs/grammar", all).text,
      "egeral,th,💪,mood,ABIL,x,y,intention.md#ability-aze\n",
    );
  });

  it("leaves pinned ids alone", () => {
    assert.deepEqual(headingIdRenames("### Ability (`egera`) {#ability}\n", "### Ability (`aze`) {#ability}\n"), new Map());
  });
});

describe("source literals", () => {
  const tables = loadDefaultTables();
  const empty = { names: new Map<string, string>(), words: new Map<string, string>() };
  const named = {
    map: mapOf(["azawa", "ululo"], ["agala", "agaza"]),
    tables,
    follow: { names: new Map([[written("Azawan"), written("Ululon")]]), words: new Map() },
    english: new Set(["one", "the"]),
    currentRoots: new Set(["ululo", "agaza"]),
  };
  // The English frequency list has single letters and some hooks.
  const hooks = { map: mapOf(["azawa", "ululo"], ["ema", "ibibi"]), tables, follow: empty, english: new Set(["b", written("ol"), "the"]), currentRoots: new Set(["ululo", "ibibi"]) };
  const ctxOf = (map: Map<string, string>) => ({ map, tables, follow: empty, english: new Set(["one", "the", "unused", "root", "use", "here"]), currentRoots: new Set<string>() });
  const lexicon = { map: mapOf(["abede", "abode"], ["ovo", "ovu"], ["eha", "ehu"]), tables, follow: empty, english: new Set(["unused", "root", "use", "here"]), currentRoots: new Set<string>() };
  const fixtures = {
    map: mapOf(["eye", "uye"], ["agada", "agadu"], ["egeva", "egevo"]),
    tables,
    follow: empty,
    english: new Set(["see", "does", "not", "appear"]),
    currentRoots: new Set<string>(),
  };
  const lone = 'parse("zazawan zodogal em blazawar zal vowogal.");\nassert.equal(bound, "bazawar");\n';
  const body = 'term("root=abede");\nkinds("unused ovo");\nmd("Use `theha` here.");\n';
  const LITERAL = (body: string, old: string, now: string) =>
    `string literal "${body}" spells old root ${old} (now ${now}); not retied — name closed roots through src/closed-roots.ts`;

  it("reties a test's Ageben, names, ids, resumes and seams", () => {
    const xMap = mapOf(["azawa", "ozoze"], ["eweza", "elege"], ["uzuhe", "uzudo"], ["agave", "oguda"], ["edehe", "edada"]);
    const bridged = bridgeTables(xMap);
    const xCtx = { map: xMap, tables: bridged.old, current: bridged.current, follow: empty, english: new Set<string>(), currentRoots: new Set<string>() };
    const ululon = { map: mapOf(["ululo", "alahe"]), tables, follow: { names: new Map([[written("Ululon"), written("Alahen")]]), words: new Map() }, english: new Set<string>(), currentRoots: new Set<string>() };
    const cases: [label: string, source: string, ctx: Parameters<typeof rewriteSourceLiterals>[2], expected: string][] = [
      [
        "fixtures and their expected names",
        'parse("zazawan vawalal.");\nassert.equal(gloss("zazawan"), "z-Azawan");\n',
        named,
        'parse("zululon vawalal.");\nassert.equal(gloss("zululon"), "z-Ululon");\n',
      ],
      ["a lone role letter and a hook read as Ageben", 'parse("zazawan vowogal ol b_#22,7.");\n', hooks, 'parse("zululon vowogal ol b_#22,7.");\n'],
      // An overlay construction id names its row's job, which a respelling never moves.
      ["overlay construction id", 'expect("overlay.soThat.stance");\n', hooks, 'expect("overlay.soThat.stance");\n'],
      ["same-role overlay id", 'expect("overlay.before.cite");\n', hooks, 'expect("overlay.before.cite");\n'],
      [
        "lone resume takes its sentence's spelling",
        lone,
        ctxOf(mapOf(["azawa", "ululo"], ["aza", "ozo"])),
        'parse("zululon zodogal em blululor zal vowogal.");\nassert.equal(bound, "bululor");\n',
      ],
      ["lone resume stays when only a shorter root moves", lone, ctxOf(mapOf(["aza", "ozo"])), lone],
      [
        "word change carried into a literal the pass could not read",
        'segment("?! zazawan !!veyel ?{ hal }.");\nexpect({ text: "veyel" });\n',
        ctxOf(mapOf(["eye", "uye"])),
        'segment("?! zazawan !!vuyel ?{ hal }.");\nexpect({ text: "vuyel" });\n',
      ],
      [
        "bare roots, roots beside English and seams in a test that reads the real lexicon",
        `const t = loadDefaultTables();\n${body}`,
        lexicon,
        'const t = loadDefaultTables();\nterm("root=abode");\nkinds("unused ovu");\nmd("Use `thehu` here.");\n',
      ],
      [
        "query term value that spells an English word",
        'const t = loadDefaultTables();\nterm("root=abode");\nterm("raw=abode");\n',
        { ...lexicon, map: mapOf(["abode", "abede"]), english: new Set(["abode", "root"]) },
        'const t = loadDefaultTables();\nterm("root=abede");\nterm("raw=abede");\n',
      ],
      [
        "a root the test defines as its own fixture",
        'const t = createClassifyTablesFromRows([{ root: "eye" }], []);\nlint("| *see* | `veyel` |");\n',
        fixtures,
        'const t = createClassifyTablesFromRows([{ root: "eye" }], []);\nlint("| *see* | `veyel` |");\n',
      ],
      [
        "Ageben quoted in a regex literal",
        'lint("`zagadal` is here");\nassert.match(out, /`zagadal` does not appear/);\n',
        fixtures,
        'lint("`zagadul` is here");\nassert.match(out, /`zagadul` does not appear/);\n',
      ],
      [
        "moved root's English name in other literals",
        'gloss("zegevan vowogal.");\nassert.equal(out, "z-Egevan | v-walk");\n',
        fixtures,
        'gloss("zegevon vowogal.");\nassert.equal(out, "z-Egevon | v-walk");\n',
      ],
      [
        "cite's word into a lone literal",
        'preview("d[zadagal zagadal]");\nassert.deepEqual(spoken, ["zadagal", "zagadal"]);\n',
        fixtures,
        'preview("d[zadagal zagadul]");\nassert.deepEqual(spoken, ["zadagal", "zagadul"]);\n',
      ],
      [
        "names in a regex literal with escapes",
        "assert.match(out, /documented: z-Ululon \\| v-walk\\n/);\n",
        ululon,
        "assert.match(out, /documented: z-Alahen \\| v-walk\\n/);\n",
      ],
      [
        "template pieces, laterals, holder seams and x-compound names",
        [
          "const t = loadDefaultTables();",
          'zoneOf(`zazawan vowogal uem theyomazawal ${held}.`);',
          'assert.deepEqual(binds("zazawan vowogal hewezathazawar."), ["hewezathazawar→zazawan"]);',
          'expectLine("zuzuhexagavexedehen", "z-Uzuhe-x-Agave-x-Edehen");',
          "",
        ].join("\n"),
        xCtx,
        [
          "const t = loadDefaultTables();",
          'zoneOf(`zozozen vowogal uem theyomozozel ${held}.`);',
          'assert.deepEqual(binds("zozozen vowogal helegethozozer."), ["helegethozozer→zozozen"]);',
          'expectLine("zuzudoxogudaxedadan", "z-Uzudo-x-Oguda-x-Edadan");',
          "",
        ].join("\n"),
      ],
    ];
    assert.deepEqual(
      cases.map(([label, source, ctx]) => [label, rewriteSourceLiterals(spelled(source), "x.test.ts", ctx).text]),
      cases.map(([label, , , expected]) => [label, spelled(expected)]),
    );
  });

  it("reties the text of a teaching accept witness in a grammar file, keeping teach: true", () => {
    const source = spelled('accept: [{ text: "zazawan vawalal.", teach: true }, "zazawan vawalal."],\n');
    const expected = spelled('accept: [{ text: "zululon vawalal.", teach: true }, "zululon vawalal."],\n');
    assert.equal(rewriteSourceLiterals(source, "src/grammar/x.ts", named).text, expected);
  });

  it("reties the words of a truth rule's pattern around its gaps", () => {
    const rule = (says: string) => `truth: [{ says: "${spelled(says)}", truth: { does: "P", who: "A" }, cite: { anchor: "p.md#x", quote: "A." } }],\n`;
    assert.equal(rewriteSourceLiterals(rule("{A} zazawan zal {P}. zazawan {K}."), "src/grammar/x.ts", named).text, rule("{A} zululon zal {P}. zululon {K}."));
  });

  it("reties a summary sentence a grammar file owns as the page's summary line, a tagged fragment beside the root kept", () => {
    const says = (text: string) => `agentText: [{ anchor: "p.md#x", says: ${JSON.stringify(text)} }],\n`;
    const line = (text: string) => `<!-- Agent summary: ${text} -->\n`;
    const text = spelled('Subject `zazawan` + `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word (`zazawan vawalal.` = "a claim").');
    const expected = text.replaceAll(written("zazawan"), written("zululon"));
    assert.equal(rewriteSourceLiterals(says(text), "src/grammar/x.ts", named).text, says(expected));
    assert.equal(rewriteMarkdown(line(text), named.map).text, line(expected));
  });

  it("reports one-word literals and root-table keys outside tests, real roots in a test with its own tables, and nothing it respelled", () => {
    const outside = 'const LANGUAGE_ROOT = "agala";\nconst CAST = {\n  azawa: "x",\n};\n// "azawa" in a comment\n';
    const own = `createClassifyTablesFromRows(rows, []);\n${body}`;
    const partial = spelled("yael [[zazawan zam] zazawan zal]");
    const withPartial = (literal: string) => `createClassifyTablesFromRows(rows, []);\nexpect("${literal}");\n`;
    type Expected = { text: string; reviews: unknown[] };
    const cases: [source: string, fileName: string, ctx: Parameters<typeof rewriteSourceLiterals>[2], expected: Expected][] = [
      [
        outside,
        "x.ts",
        named,
        {
          text: outside,
          reviews: [
            { text: "agala", index: 23, reason: LITERAL("agala", "agala", "agaza") },
            { text: "azawa", index: 46, reason: "object key spells old root azawa (now ululo)" },
          ],
        },
      ],
      [
        own,
        "x.test.ts",
        lexicon,
        {
          text: own.replace("`theha`", "`thehu`"),
          reviews: [
            { text: "root=abede", index: 51, reason: LITERAL("root=abede", "abede", "abode") },
            { text: "unused ovo", index: 74, reason: LITERAL("unused ovo", "ovo", "ovu") },
          ],
        },
      ],
      // A word the tokenizer cannot reach is reported, not respelled; one it reaches in the same literal is.
      [
        withPartial(partial),
        "x.test.ts",
        hooks,
        { text: withPartial(spelled("yael [[zazawan zam] zululon zal]")), reviews: [{ text: partial, index: 55, reason: LITERAL(partial, "azawa", "ululo") }] },
      ],
      [
        spelled('const md = "> \\`zazawan vowogal.\\`\\n>\\n> \\"Azawan walks.\\"";\n'),
        "x.test.ts",
        hooks,
        { text: spelled('const md = "> \\`zululon vowogal.\\`\\n>\\n> \\"Ululon walks.\\"";\n'), reviews: [] },
      ],
    ];
    assert.deepEqual(
      cases.map(([source, fileName, ctx]) => {
        const { text, reviews } = rewriteSourceLiterals(source, fileName, ctx);
        return { text, reviews };
      }),
      cases.map(([, , , expected]) => expected),
    );
  });

  it("finds literals past regex literals and apostrophes in comments", () => {
    const source = "const re = /[\"']/; // it's\nconst s = 'zazawan vawalal.';\n";
    assert.deepEqual(sourceLiterals(source).map((l) => l.body), ["zazawan vawalal."]);
  });
});

describe("retie map file", () => {
  it("adds compound stem pairs and flags old spellings the grammar cannot read", () => {
    const json = serializeRetieMap(
      [{ emoji: "🏠", literal: "house", oldRoot: "ohohu", newRoot: "ahaza" }],
      "2026-01-01T00:00:00.000Z",
      [{ emoji: "🛏️", oldStem: "abedelohohu", newStem: "abedelahaza" }],
    );
    const map = parseRetieMapJson(json);
    assert.equal(map.get("abedelohohu"), "abedelahaza");
    const parses = (word: string) => !word.includes("j");
    assert.deepEqual(unreadableOldRoots(mapOf(["oja", "ogodu"], ["ohohu", "ahaza"]), parses), ["oja"]);
  });
});

describe("followProse", () => {
  it("follows names in a markdown fence, plural or shouted, and a house name in code; not a text fence, an ordinary name in code or an opaque payload", () => {
    const names = { names: new Map([[written("Ululon"), written("Alahen")]]), words: new Map() };
    const house = { names: new Map([[written("Ogoron"), written("Agaran")]]), words: new Map(), house: new Map([[written("Ululon"), written("Alahen")]]) };
    const cases: [input: string, pairs: Parameters<typeof followProse>[1], expected: string][] = [
      ["```markdown\n> z-Ululon | v-walk\n```\n\n```text\nUlulon\n```\n", names, "```markdown\n> z-Alahen | v-walk\n```\n\n```text\nUlulon\n```\n"],
      ["*some Ululons*, ULULON, Ululon's\n", names, "*some Alahens*, ALAHEN, Alahen's\n"],
      [
        "`z-Ululon | v-walk` `*Ululons*` `z-Ogoron` `z@<Ululon>` <code>z@&lt;Ululon&gt; Ululon</code>\n",
        house,
        "`z-Alahen | v-walk` `*Alahens*` `z-Ogoron` `z@<Ululon>` <code>z@&lt;Ululon&gt; Alahen</code>\n",
      ],
    ];
    assert.deepEqual(
      cases.map(([input, pairs]) => followProse(spelled(input), pairs).text),
      cases.map(([, , expected]) => spelled(expected)),
    );
  });
});

describe("followPairs", () => {
  it("names a compound by the word with no role letter, where the two glosses do not pair name by name", () => {
    const pairs = followPairs([{ from: written("zohuxaluden"), to: written("zazozon"), index: 0 }], loadDefaultTables());
    assert.deepEqual([...pairs.names], [[written("Ohuxaluden"), written("Azozon")]]);
  });
});
