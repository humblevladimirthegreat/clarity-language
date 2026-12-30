import assert from "node:assert/strict";
import { test } from "node:test";
import { formsNamed, holdsForm, isNamed } from "./named-forms.js";
import { DEFAULT_WORD_PARSER } from "./word.js";

/** Whether a word holds the one form a sentence names. */
const holds = (word: string, sentence: string): boolean => {
  const [form, ...more] = formsNamed(sentence);
  assert.ok(form && more.length === 0, sentence);
  return holdsForm(word, form, DEFAULT_WORD_PARSER);
};
/** Those of the words that hold it. */
const holding = (sentence: string, words: readonly string[]): string[] => words.filter((word) => holds(word, sentence));

test("a role letter is held by a word that stands under it, never by the letter elsewhere", () => {
  // `zahelan` has an `h` in its root alone.
  for (const h of ["`h`{data-form=form.roleLetter.adverb}", "`/h/`"]) assert.deepEqual(holding(h, ["hual", "hazozol", "zahelan"]), ["hual", "hazozol"], h);
  assert.deepEqual(holding("`/ɡ/`", ["gamezem", "glamezem", "zodogal"]), ["gamezem", "glamezem"]);
  assert.deepEqual(holding("`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}", ["blazozon", "bazozon", "gublal"]), ["blazozon"]);
});

test("an ending, a plural, a seam and a series vowel are held where the word has one", () => {
  assert.deepEqual(holding("`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}", ["zowar", "zowarx", "zowal", "zrabal"]), ["zowar", "zowarx"]);
  assert.deepEqual(holding("`-x`{data-form=form.pluralMark.plural}", ["zowalx", "vowogaxal"]), ["zowalx"]);
  assert.deepEqual(holding("`x`{data-form=form.wordMark.compoundSeam}", ["zowalx", "vowogaxal"]), ["vowogaxal"]);
  assert.deepEqual(holding("`e`{data-form=parser.JOIN_SERIES.orExactlyOne}", ["zel", "zuel", "zahelan"]), ["zel"]);
  // A stack of the vowel series holds each of its vowels.
  assert.deepEqual(holding("`u`{data-form=form.vowelSeries.close}", ["zwul", "zwual", "zwal"]), ["zwul", "zwual"]);
});

test("a number's syllable is held by its body, and a word that is none holds a part by its place", () => {
  assert.deepEqual(holding("`yo`{data-form=form.numberWord.percent}", ["zradozayoxunugem", "zrawaxolamal"]), ["zradozayoxunugem"]);
  assert.deepEqual(holding("`/d/`", ["dlazozon", "zldazozon"]), ["dlazozon"]);
});

test("a written number and a pattern are read by the number reader", () => {
  assert.deepEqual(holding("`w#N`", ["wrodol", "zrodol", "wradol"]), ["wrodol"]);
  assert.deepEqual(holding("`+25%`", ["zradozayoxunugem", "zradozal"]), ["zradozayoxunugem"]);
  assert.deepEqual(holding("`±0eK`", ["zrawubayamoxagebel", "zruwubayamoxagebel", "zrumowaxagebel"]), ["zrawubayamoxagebel", "zruwubayamoxagebel"]);
  assert.deepEqual(holding("`_NxROOT`", ["zrebaxubewal", "zrexubewal", "zrebal", "zrobaxubewal"]), ["zrebaxubewal"]);
  assert.deepEqual(holding("`#NxROOT`", ["zrobaxubewal", "zrebaxubewal"]), ["zrobaxubewal"]);
  assert.deepEqual(holding("`_xROOT`", ["zrexubewal", "zrebaxubewal"]), ["zrexubewal"]);
});

test("a word is named by itself, its citation and its root; a part never names one", () => {
  const [root] = formsNamed("`azozo`");
  assert.deepEqual(["zazozon", "azozol", "blazozonx", "zowal"].filter((word) => isNamed(word, root!, DEFAULT_WORD_PARSER)), ["zazozon", "azozol", "blazozonx"]);
  const [part] = formsNamed("`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}");
  assert.equal(isNamed("zazozon", part!, DEFAULT_WORD_PARSER), false);
  assert.deepEqual(holding("`…thom`", ["thuwathom", "zowom"]), ["thuwathom"]);
});

test("a part with no tag is untagged, and a pattern's capital and a mark name no form", () => {
  assert.deepEqual(formsNamed("Write `-r` as in `A xel B` with `@`."), [{ text: "-r", is: "untagged" }, { text: "xel", is: "word" }]);
  assert.equal(holds("zowar", "`-r`"), false);
});
