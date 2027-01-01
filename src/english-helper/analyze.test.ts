import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

import { analyzeEnglish, slotTier, type ClassSuggestion, type DetectorSuggestion, type JobSuggestion, type LiveSuggestion, type RoleSuggestion, type RootSuggestion, type Slot } from "./analyze.js";
import { checkCase, parseCases } from "./cases.js";
import { CLOSED } from "../closed-roots.js";
import { holderHost } from "./detectors.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { lintStaleNames } from "../lint/stale-names.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { lookupLexicon } from "./lexicon.js";
import { loadHelperData } from "./load.js";
import { WORDNET_INDEX_VERSION, type WordnetIndex } from "./wordnet-index.js";
import { ab } from "../ageben-marks.js";

// test-shard-group: english-helper-data

const data = loadHelperData();

const concrete = (stem: string) => onEnding(stem, ENDING.concrete);
const abstract = (stem: string) => onEnding(stem, ENDING.abstract);

function slots(text: string, stage?: "beginner" | "intermediate" | "advanced") {
  return analyzeEnglish(data, text, { stage }).clauses.flatMap((c) => c.slots);
}

describe("cases.tsv", () => {
  it("names nobody on a root the lexicon has not, which the helper reads as any proper name and no retie moves", () => {
    assert.deepEqual(lintStaleNames(readFileSync(new URL("./cases.tsv", import.meta.url), "utf8"), loadDefaultTables()), []);
  });

  it("holds every pinned behavior", () => {
    const cases = parseCases(readFileSync(new URL("./cases.tsv", import.meta.url), "utf8"));
    assert.ok(cases.length > 0);
    const failures = cases.flatMap((c) => {
      const why = checkCase(analyzeEnglish(data, c.english), c);
      return why ? [`cases.tsv:${c.line} ${c.english} [${c.slot}] ${c.expect}: ${why}`] : [];
    });
    assert.deepEqual(failures, []);
  });
});

describe("analyzeEnglish on the real docs and lexicon", () => {
  const holderPhrase = (text: string, slot: string) =>
    slots(text)
      .find((s) => s.text === slot)!
      .suggestions.find((s): s is JobSuggestion => s.kind === "job" && s.link === "want-and-decide.md#whose-intention")!.phrase!;
  const hosts = (phrase: string) => phrase.split(" / ").map((p) => holderHost(p.split(" ")[0]!));
  const channel = (gloss: string) => `th${lookupLexicon(data.lexicon, [gloss]).find((s) => s.tier === "overlay" && s.pos === "th")!.form}`;

  it("spells a holder with the sentence's own owner", () => {
    assert.ok(holderPhrase(ab("Alazun wants to walk.", "Alazun"), "wants to").split(" / ").every((p) => p.split(" ")[0]!.endsWith(onEnding(CLOSED.lion, ENDING.named))));
    assert.ok(holderPhrase(ab("Azozon says that he wants to sing.", "Azozon"), "wants to").split(" / ").every((p) => p.split(" ")[0]!.endsWith(onEnding(CLOSED.swan, ENDING.resume))));
  });

  it("leads a holder with the way of knowing the English names, else CLUES", () => {
    assert.equal(hosts(holderPhrase(ab("Alazun wants to walk.", "Alazun"), "wants to"))[0], channel("CLUES"));
    assert.equal(hosts(holderPhrase(ab("Apparently Alazun wants to walk.", "Alazun"), "wants to"))[0], channel("REPORTED"));
    assert.equal(hosts(holderPhrase(ab("Rumor has it Alazun wants to walk.", "Alazun"), "wants to"))[0], channel("REPORTED.weak"));
  });

  it("suggests a root with the word its role spells", () => {
    const dog = slots(ab("Azozon sees a dog.", "Azozon")).find((s) => s.text === "dog")!;
    const { tier, role, word, roleLink, form } = dog.suggestions.find((s): s is RootSuggestion => s.kind === "lexicon")!;
    assert.deepEqual({ tier, role, word, roleLink }, { tier: "root", role: "d", word: concrete(`d${form}`), roleLink: "clause.md#direct-object-d" });
  });

  it(ab("builds a house-cast name on its root with -n", "-n"), () => {
    const name = slots(ab("Azozon walks.", "Azozon"))[0]!;
    assert.deepEqual(
      name.suggestions.map((s) => (s.kind === "lexicon" ? [s.name, s.word] : s.kind === "detector" && s.id)),
      [[true, ab("zazozon")], "proper-name"],
    );
  });

  it("builds role compounds for a doer noun, practiced role first", () => {
    const teacher = slots("The teacher sings.").find((s) => s.text === "teacher")!;
    const root = teacher.suggestions.find((s): s is RoleSuggestion => s.kind === "role")!.root;
    assert.deepEqual(
      teacher.suggestions.slice(0, 2).map((r) => r.kind === "role" && [r.practiced, r.link, r.form]),
      [
        [true, "roles.md#one-time-or-a-practice", concrete(`zwoz${root}`)],
        [false, "roles.md#role-compounds", concrete(`zwuz${root}`)],
      ],
    );
  });

  it("stacks the noun before a doer into the stem", () => {
    const walker = slots(ab("Azozon sees a dog walker.", "Azozon")).find((s) => s.text === "walker")!;
    const stacked = walker.suggestions.find((s): s is RoleSuggestion => s.kind === "role" && !!s.modifier)!;
    assert.deepEqual([stacked.modifier!.english, stacked.form], ["dog", concrete(`dwoz${stacked.modifier!.root}x${stacked.root}`)]);
  });

  it("lists every job of a multi-job word, in table order", () => {
    const by = slots(ab("Azozon walks by the station.", "Azozon")).find((s) => s.text === "by")!;
    const jobs = by.suggestions.filter((s): s is JobSuggestion => s.kind === "job");
    assert.ok(jobs.length >= 3);
    const recipe = jobs.filter((j) => j.source.startsWith("english.md:"));
    assert.deepEqual(jobs.slice(0, recipe.length), recipe);
    const lines = recipe.map((j) => Number(j.source.split(":")[1]));
    assert.deepEqual(lines, [...lines].sort((a, b) => a - b));
  });

  it("skips articles and bare auxiliaries, and reports gaps", () => {
    const s = slots("The dog is walking.");
    assert.equal(slotTier(s.find((x) => x.text === "The")!), "skip");
    assert.equal(slotTier(s.find((x) => x.text === "is")!), "skip");
    const { gaps } = analyzeEnglish(data, ab("Azozon walks zxqv.", "Azozon"));
    assert.deepEqual(gaps.map((g) => g.lemma), ["zxqv"]);
  });

  it("hides sections above the chosen stage", () => {
    const advanced = (stage?: "beginner") =>
      slots(ab("Azozon walks by the station.", "Azozon"), stage)
        .flatMap((s) => s.suggestions)
        .filter((s) => s.kind === "job" && data.sections.get(s.link)?.band === "intermediate").length;
    assert.ok(advanced() > 0);
    assert.equal(advanced("beginner"), 0);
  });

  it("spells an alias both ways", () => {
    const lucky = slots("I am lucky.").find((s) => s.text === "lucky")!;
    const alias = lucky.suggestions.find((s): s is RootSuggestion => s.kind === "lexicon" && s.tier === "alias")!;
    assert.deepEqual([alias.word, alias.sideWords!.map((w) => [w.side, w.word])], [
      undefined,
      [
        ["concrete", concrete(`g${alias.form}`)],
        ["abstract", abstract(`g${alias.form}`)],
      ],
    ]);
  });

  const numberForms = (text: string) =>
    slots(text).flatMap((s) => s.suggestions.flatMap((one) => (one.kind === "detector" && ["number", "percent", "points", "points-change"].includes(one.id) ? [one.form] : [])));

  it("spells an amount of several words whole, and no piece of a fraction", () => {
    assert.deepEqual(numberForms(ab("Azozon sees twenty one books.", "Azozon")), [concrete("gradoba")]);
    assert.ok(numberForms(ab("Azozon sees one and a half books.", "Azozon")).every((form) => form === undefined));
  });

  it("spells percentage points as points and as a change, never as a plain count or a percent", () => {
    const unit = lookupLexicon(data.lexicon, ["percentage-point"])[0]!.form;
    for (const text of ["The cost rose five percentage points.", "The cost rose 5 percentage points."]) {
      assert.deepEqual(numberForms(text), [concrete("grazayu"), `${abstract(`b${unit}`)} ${concrete("graza")}`], text);
    }
  });

  it("respells a row with the whole amount", () => {
    const phrases = (text: string) => slots(text).flatMap((s) => s.suggestions.flatMap((one) => (one.kind === "job" && one.cue === "5 or more" ? [one.phrase ?? one.form] : [])));
    const firstWords = ["Five or more came.", "Twenty five or more came."].map((text) => phrases(text).map((p) => p.split(" ")[0]));
    assert.deepEqual(firstWords, [[concrete("zraza")], [concrete("zradoza")]]);
  });

  it("spells no plain count for a percent, alone or in a row", () => {
    for (const text of ["30% of the cats sleep.", "Thirty percent of the cats sleep.", "30% or more came.", ab("Uzozen sees 30%.", "Uzozen")]) {
      assert.deepEqual(numberForms(text), [concrete("gragemoyo")], text);
    }
  });

  it("shows a doc example for a detector, through a recipe row's teach link", () => {
    const my = slots("My cat runs.").find((s) => s.text === "My")!;
    const { example } = my.suggestions.find((s) => s.kind === "detector" && s.id === "possessive-pronoun") as DetectorSuggestion;
    assert.deepEqual([example!.link, /\bmy\b/i.test(example!.english)], ["social-ties.md#genitive", true]);
  });

  it("shows a doc example for a grammar row whose form is only a pattern", () => {
    const jobs = slots(ab("Azozon is tired, and Alazun is that too.", "Azozon", "Alazun"))
      .flatMap((s) => s.suggestions)
      .filter((s): s is JobSuggestion => s.kind === "job");
    const exampled = (form: RegExp) => [...new Set(jobs.filter((j) => form.test(j.form)).map((j) => !!j.example))];
    assert.deepEqual([exampled(/^\/[ɡw]\//), exampled(/^[a-z]+$/)], [[true], [false]]);
  });
});

describe("WordNet tiers and routes", () => {
  // A hand-built index, so these tests pin the analyzer, not the generated file.
  const wordnet: WordnetIndex = {
    version: WORDNET_INDEX_VERSION,
    inputs: "",
    entries: {
      automobile: [{ sense: "car", tier: "synonym", pos: "n" }],
      pupper: [{ sense: "dog", tier: "broader", pos: "n" }],
      blarg: [{ sense: "car", tier: "synonym", pos: "v" }],
      "motor carriage": [{ sense: "car", tier: "synonym", pos: "n" }],
      "big dog": [{ sense: "car", tier: "synonym", pos: "n" }],
    },
    routes: { grandnephew: { class: "kin" }, sister: { class: "kin" }, piglet: { class: "young", sense: "dog" } },
  };
  const withWordnet = { ...data, wordnet };
  const slotsOf = (text: string) => analyzeEnglish(withWordnet, text).clauses.flatMap((c) => c.slots);
  const root = (english: string) => lookupLexicon(data.lexicon, [english]).find((s) => s.tier === "root")!.form;
  const lexical = (slot: Slot) => slot.suggestions.filter((s): s is RootSuggestion => s.kind === "lexicon");

  it("falls back to a WordNet synonym, labeled with its lead", () => {
    const { tier, lead, form, word } = lexical(slotsOf(ab("Azozon sees the automobile.", "Azozon")).find((s) => s.text === "automobile")!)[0]!;
    assert.deepEqual({ tier, lead, form, word }, { tier: "synonym", lead: "car", form: root("car"), word: concrete(`d${root("car")}`) });
  });

  it("joins a run on a WordNet phrase lead only when its last noun has no lexicon sense", () => {
    const carriage = slotsOf(ab("Azozon sees the motor carriage.", "Azozon")).find((s) => s.text === "motor carriage")!;
    assert.equal(lexical(carriage)[0]!.lead, "car");
    assert.ok(slotsOf(ab("Azozon sees the big dog.", "Azozon")).some((s) => s.text === "dog"));
  });

  it("offers a broader sense, only for the part of speech WordNet links", () => {
    assert.equal(lexical(slotsOf(ab("Azozon sees a pupper.", "Azozon")).find((s) => s.text === "pupper")!)[0]!.tier, "broader");
    assert.equal(lexical(slotsOf(ab("Azozon sees the blarg.", "Azozon")).find((s) => s.text === "blarg")!).length, 0);
  });

  it("routes a kin term to the kin sections, unless a cue row already does", () => {
    const grandnephew = slotsOf("My grandnephew walks.").find((s) => s.text === "grandnephew")!;
    assert.deepEqual(
      grandnephew.suggestions.filter((s) => s.kind === "class"),
      [{ kind: "class", tier: "route", class: "kin", links: ["generations.md#kin-generations", "say-people-places.md#kin-words"] }],
    );
    const sister = slotsOf("My sister walks.").find((s) => s.text === "sister")!;
    assert.ok(!sister.suggestions.some((s) => s.kind === "class"));
  });

  it("puts the input's rank before a birth-order row's kin number", () => {
    const fourth = slotsOf(ab("Uzozen's fourth child runs.", "Uzozen")).find((s) => s.text === "fourth child")!;
    const row = fourth.suggestions.find((s) => s.kind === "job" && s.link === "say-people-places.md#kin-words");
    assert.ok(row?.kind === "job" && row.phrase?.endsWith(ab(" grohul growabal blazozon")), JSON.stringify(row));
  });

  it("answers *son*, *daughter* and *eldest child* with their own kin rows", () => {
    const rows = { man: ["son", ab("growabal")], woman: ["daughter", ab("growabal")], child: ["eldest child", ab("grobal growabal")] } as const;
    for (const [person, [word, numbers]] of Object.entries(rows)) {
      const slot = slotsOf(`My ${word} walks.`).find((s) => s.text === word)!;
      const jobs = slot.suggestions.filter((s) => s.kind === "job");
      assert.deepEqual(jobs.map((s) => [s.form, s.link]), [[ab(`${concrete(`z${root(person)}`)} ${numbers} blazozon`), "say-people-places.md#kin-words"]], word);
    }
  });

  it("answers a capitalized *Mom* or *Dad* with the name you call a parent by, and no other name with a row", () => {
    for (const [text, word] of [["Mom walks.", "Mom"], [ab("Uzozen called Dad.", "Uzozen"), "Dad"]] as const) {
      const jobs = slotsOf(text).find((s) => s.text === word)!.suggestions.filter((s) => s.kind === "job");
      assert.deepEqual(jobs.map((s) => s.form), [ab("zrowuban")], text);
    }
    assert.ok(!slotsOf(ab("Azozon walks.", "Azozon")).find((s) => s.text === ab("Azozon", "Azozon"))!.suggestions.some((s) => s.kind === "job"));
  });

  it("says a young animal as the animal's root plus a /ɡ/ word", () => {
    const route = slotsOf(ab("Azozon sees a piglet.", "Azozon")).find((s) => s.text === "piglet")!.suggestions.find((s): s is ClassSuggestion => s.kind === "class")!;
    assert.deepEqual([route.class, route.animal!.form, route.qualifier!.form, route.phrase, route.links], [
      "young",
      root("dog"),
      root("child"),
      `${concrete(`d${root("dog")}`)} ${concrete(`g${root("child")}`)}`,
      ["say-people-places.md#young-animals", "clause.md#adjectives-ɡ"],
    ]);
  });
});

describe("hooks", () => {
  const hookSlot = (text: string, word: string) => slots(text).find((s) => s.text === word)!;
  const roleWord = (slot: Slot) => slot.suggestions.find((s): s is RootSuggestion => s.kind === "lexicon")?.word;

  it("spells a preposition's hook with the landmark noun after it", () => {
    const jobs = hookSlot("A dog sleeps in the house.", "in").suggestions.filter((s): s is JobSuggestion => s.kind === "job");
    assert.ok(jobs.some((j) => j.phrase === ab(`al bl${roleWord(hookSlot("A dog sleeps in the house.", "house"))!.slice(1)}`, "al")));
  });

  it("does not spell a range or same-role row as a place phrase", () => {
    const jobs = hookSlot(ab("Azozon walks from the house to the station.", "Azozon"), "to").suggestions.filter((s): s is JobSuggestion => s.kind === "job");
    assert.ok(jobs.some((j) => j.phrase?.startsWith(ab("el "))));
    assert.ok(!jobs.some((j) => j.link.endsWith("#ranges") && j.phrase));
  });

  it(ab("reads both columns of the -l / -m grid as cues", "-l", "-m"), () => {
    assert.ok(hookSlot("A cloth sits over the table.", "over").suggestions.some((s) => s.kind === "job" && s.form.startsWith(ab("aem"))));
    assert.ok(hookSlot(ab("Alazun sits among the guards.", "Alazun"), "among").suggestions.some((s) => s.kind === "job" && s.form.startsWith(ab("am"))));
  });

  it("keeps the role of the phrase before a same-role hook", () => {
    assert.match(roleWord(hookSlot(ab("Azozon drinks coffee instead of tea.", "Azozon"), "tea"))!, /^d/);
    assert.equal(roleWord(hookSlot(ab("The family walks, except Azozon.", "Azozon"), ab("Azozon", "Azozon"))), ab("zazozon"));
    assert.match(roleWord(hookSlot(ab("Azozon sees the dog, except the cat.", "Azozon"), "cat"))!, /^d/);
    assert.ok(hookSlot(ab("The family walks, except Azozon.", "Azozon"), "except").suggestions.some((s) => s.kind === "detector" && s.id === "same-role-hook"));
  });

  it("falls back to an extra-noun hook for a preposition no row names", () => {
    const atop = hookSlot("The dog sleeps atop the house.", "atop");
    assert.deepEqual(atop.suggestions.map((s) => s.kind === "detector" && s.id), ["extra-noun-hook"]);
  });

});

describe("could not", () => {
  it("lists both couldn't jobs for the modal and its negative", () => {
    const slot = slots("She could not swim.").find((s) => s.text === "could not")!;
    assert.deepEqual(
      slot.suggestions.map((s) => s.kind === "job" && s.form),
      [ab("xe / xo / xu / helam", "helam"), ab("howam")],
    );
  });
});

describe("compounds", () => {
  const root = (english: string) => lookupLexicon(data.lexicon, [english]).find((s) => s.tier === "root")!.form;

  it("shows the listed compound first when two words' roots are its parts", () => {
    const book = slots("She read a school book.").find((s) => s.text === "book")!;
    const first = book.suggestions[0] as RootSuggestion;
    assert.deepEqual([first.tier, first.fromParts], ["compound", { left: "school", head: "book" }]);
  });

  it("builds a live x compound from two nouns with roots, ranked last", () => {
    const shop = slots("The cat sat in the tea shop.").find((s) => s.text === "shop")!;
    const { kind, stem, form, link } = shop.suggestions.at(-1) as LiveSuggestion;
    const built = `${root("tea")}x${root("shop")}`;
    assert.deepEqual({ kind, stem, form, link }, { kind: "live", stem: built, form: concrete(`b${built}`), link: "compound-families.md#ordinary-compound-order" });
  });

  it("keeps an adjective and a noun as two words", () => {
    const dog = slots("A blue dog ran.").find((s) => s.text === "dog")!;
    assert.ok(!dog.suggestions.some((s) => s.kind === "live" || (s.kind === "lexicon" && s.fromParts)));
  });
});
