import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageFragments, ROOT_TAIL_PAGE, secondReadings, type Fragment, type SectionSets } from "./fragments.js";
import { chooseTag, leftCandidates, pageTags, placeHandTags, readHandTags, writeTags } from "./tag-fragments.js";

const fragment = (candidates: string[], anySet: string[]): Fragment => ({
  span: "-r",
  letters: "r",
  index: 0,
  line: 1,
  section: "s",
  summary: false,
  candidates,
  anySet,
  bucket: candidates.length === 1 ? "resolved" : candidates.length ? "ambiguous" : "other-set",
});

const ENDING = "parser.WORD_ENDING_CONSTRUCTIONS.resume";
const LETTER = "form.letter.approximant";
const VOWEL = "parser.JOIN_SERIES.and";

describe("chooseTag", () => {
  it("takes the section's one member, with no review line", () => {
    assert.deepEqual(chooseTag(fragment([ENDING], [LETTER, ENDING]), "page.md"), { tag: ENDING, rule: "section", review: false });
  });
  it("sets the letter aside in the section's candidates and in any set, with a review line", () => {
    assert.deepEqual(chooseTag(fragment([LETTER, ENDING], [LETTER, ENDING]), "page.md"), { tag: ENDING, rule: "section-letter-aside", review: true });
    assert.deepEqual(chooseTag(fragment([], [LETTER, ENDING]), "page.md"), { tag: ENDING, rule: "any-set-letter-aside", review: true });
  });
  it("takes the one form of any set when the section's sets hold none, with a review line", () => {
    assert.deepEqual(chooseTag(fragment([], [VOWEL]), "page.md"), { tag: VOWEL, rule: "any-set", review: true });
  });
  it("leaves a fragment two members other than the letter spell, or none", () => {
    assert.equal(chooseTag(fragment([ENDING, VOWEL], [ENDING, VOWEL]), "page.md"), undefined);
    assert.equal(chooseTag(fragment([], [LETTER, ENDING, VOWEL]), "page.md"), undefined);
    assert.equal(chooseTag(fragment([], []), "page.md"), undefined);
  });
  it("leaves a fragment with a second reading no rule weighs, whatever its section's sets give", () => {
    const seam = { ...fragment(["form.roleLetter.joiner"], ["form.roleLetter.joiner", "form.letter.postalveolarFricative"]), span: "-x", letters: "x" };
    assert.equal(chooseTag(seam, "page.md"), undefined);
    assert.equal(chooseTag({ ...fragment(["form.numberWord.groupSeparator"], ["form.numberWord.groupSeparator"]), span: "the", letters: "the" }, "page.md"), undefined);
  });
});

describe("secondReadings", () => {
  const readings = (span: string, page = "page.md") => secondReadings({ span, letters: span.replace(/^-|-$/g, "") }, page);
  it("names the members hidden behind the letter, but no hosted l at a word's end", () => {
    assert.deepEqual(readings("-x"), ["form.wordMark.compoundSeam", "form.pluralMark.plural"]);
    assert.deepEqual(readings("a"), ["form.vowelSeries.open"]);
    assert.deepEqual(readings("l"), ["form.wordMark.hosted"]);
    assert.deepEqual(readings("-l"), []);
    assert.deepEqual(readings("-m"), []);
  });
  it("names two forms in a row that spell a third", () => {
    assert.deepEqual(readings("the"), ["form.wordMark.reachSeam+form.vowelSeries.front"]);
    assert.deepEqual(readings("-mx"), ["parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural"]);
  });
  it("names the plain letters on the page of root tails", () => {
    assert.deepEqual(readings("b"), []);
    assert.deepEqual(readings("b", ROOT_TAIL_PAGE), ["form.letter.labialStop"]);
    assert.deepEqual(readings("na", ROOT_TAIL_PAGE), ["form.letter.alveolarNasal+form.letter.openVowel"]);
  });
});

describe("pageTags and writeTags", () => {
  const ENDINGS: SectionSets = () => new Set(["parser.WORD_ENDING_CONSTRUCTIONS"]);
  const NONE: SectionSets = () => new Set();
  const PAGE = [
    "# Page",
    "",
    "## Endings {#endings}",
    "<!-- Agent summary: `-n` names. -->",
    "",
    "The ending `-r` resumes, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names, and `bl-` is an onset.",
    "",
    "| Ending | Job |",
    "|---|---|",
    "| ``-r`` | resume |",
    "",
  ].join("\n");

  it("tags what the rules decide, skips a tagged fragment, and leaves the rest", () => {
    const { tags, left } = pageTags(PAGE, "page.md", true, ENDINGS);
    assert.deepEqual(
      tags.map((t) => [t.fragment.span, t.fragment.summary, t.tag, t.rule]),
      [
        ["-n", true, "parser.WORD_ENDING_CONSTRUCTIONS.named", "section"],
        ["-r", false, ENDING, "section"],
        ["-r", false, ENDING, "section"],
      ],
    );
    assert.deepEqual(left.map((f) => f.span), ["bl-"]);
    assert.deepEqual(pageTags(PAGE, "page.md", true, NONE).tags.map((t) => t.rule), ["any-set-letter-aside", "any-set-letter-aside", "any-set-letter-aside"]);
  });

  it("tags nothing on a page no family file judges", () => {
    const { tags, left } = pageTags(PAGE, "page.md", false, ENDINGS);
    assert.deepEqual(tags, []);
    assert.deepEqual(left.map((f) => f.span), ["-n", "-r", "bl-", "-r"]);
  });

  it("writes each tag right after its closing backticks, so the page reads back tagged", () => {
    const written = writeTags(PAGE, pageTags(PAGE, "page.md", true, ENDINGS).tags);
    assert.ok(written.includes("<!-- Agent summary: `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names. -->"));
    assert.ok(written.includes(`The ending \`-r\`{data-form=${ENDING}} resumes,`));
    assert.ok(written.includes(`| \`\`-r\`\`{data-form=${ENDING}} | resume |`));
    assert.deepEqual(pageTags(written, "page.md", true, ENDINGS).tags, []);
    assert.deepEqual(
      pageFragments(written, "page.md", ENDINGS).map((f) => f.tag ?? ""),
      ["parser.WORD_ENDING_CONSTRUCTIONS.named", ENDING, "parser.WORD_ENDING_CONSTRUCTIONS.named", "", ENDING],
    );
  });
});

describe("leftCandidates", () => {
  it("names the members a fragment spells, else its splits into two runs that each spell a member", () => {
    assert.equal(leftCandidates(fragment([ENDING], [LETTER, ENDING]), "page.md"), `spells ${ENDING}`);
    assert.equal(leftCandidates(fragment([], [LETTER, ENDING]), "page.md"), `spells ${LETTER} ${ENDING}`);
    const bl = leftCandidates({ ...fragment([], []), span: "bl-", letters: "bl" }, "page.md");
    assert.match(bl, /^spells no member; splits b\+l: b = form\.roleLetter\.extraNoun[= ].*; l = .*form\.letter\.lateral/);
  });
  it("names with each form the members one form with it, joined by =, so a member same as another shows", () => {
    const bl = leftCandidates({ ...fragment([], []), span: "bl-", letters: "bl" }, "page.md");
    assert.match(bl, /; l = (?:\S+=)*form\.letter\.lateral=(?:\S+=)*form\.wordMark\.hosted[= ]/);
    const x = leftCandidates({ ...fragment([], ["form.letter.postalveolarFricative"]), span: "-x", letters: "x" }, "page.md");
    assert.match(x, /^spells form\.letter\.postalveolarFricative=\S*form\.pluralMark\.plural/);
    assert.match(x, /=form\.wordMark\.compoundSeam/);
  });
});

describe("readHandTags and placeHandTags", () => {
  const PAGE_PATH = "docs/grammar/beginner/page.md";
  const PAGE = [
    "# Page",
    "",
    "## Section {#section}",
    "",
    `The front \`bl-\` and \`bl-\` again, \`-r\` and \`-r\`{data-form=${ENDING}}, \`-rx\`, and \`u\`.`,
    "",
    "Just short is free `-e-`, and again `-e-`.",
    "",
  ].join("\n");
  const MINUS_DOWN = "form.writtenMarker.minus+form.writtenExponent.exponentDown";
  const read = (page: string) => (page === PAGE_PATH ? PAGE : undefined);
  const place = (file: string) => placeHandTags(readHandTags(file).tags, read);

  it("reads page:line, span and tag, skipping blank and # lines, and names a malformed line", () => {
    const { tags, problems } = readHandTags(`# comment\n\n${PAGE_PATH}:5\tbl-\tnone\n${PAGE_PATH}:5\tbl-\n${PAGE_PATH}\tu\tnone\n`);
    assert.deepEqual(tags, [{ page: PAGE_PATH, line: 5, span: "bl-", tag: "none", at: 3 }]);
    assert.equal(problems.length, 2);
    assert.match(problems[0]!, /^line 4: not page:line, span and tag/);
  });

  it("tags the fragments of one span on one line in order, a sequence tag and none, and writes them", () => {
    const { pages, problems } = place(`${PAGE_PATH}:5\tbl-\tform.roleLetter.extraNoun+'l'\n${PAGE_PATH}:5\tbl-\tnone\n${PAGE_PATH}:5\t-rx\t${ENDING}+form.roleLetter.joiner\n`);
    assert.deepEqual(problems, []);
    const { text, tags } = pages.get(PAGE_PATH)!;
    assert.equal(
      writeTags(text, tags).split("\n")[4],
      `The front \`bl-\`{data-form=form.roleLetter.extraNoun+'l'} and \`bl-\`{data-form=none} again, \`-r\` and \`-r\`{data-form=${ENDING}}, \`-rx\`{data-form=${ENDING}+form.roleLetter.joiner}, and \`u\`.`,
    );
  });

  it("takes a sequence whose written parts spell the span's hyphens, joined against the span as written", () => {
    const { pages, problems } = place(`${PAGE_PATH}:7\t-e-\t${MINUS_DOWN}\n${PAGE_PATH}:7\t-e-\tform.writtenExponent.exponentDown\n`);
    assert.deepEqual(problems, [`line 2 (${PAGE_PATH}:7 -e-): data-form=form.writtenExponent.exponentDown is spelled e-, not -e-`]);
    const { text, tags } = pages.get(PAGE_PATH)!;
    assert.equal(writeTags(text, tags).split("\n")[6], `Just short is free \`-e-\`{data-form=${MINUS_DOWN}}, and again \`-e-\`.`);
  });

  it("replaces the tag of the fragment SPAN#N names, tagged or not", () => {
    const { pages, problems } = place(`${PAGE_PATH}:5\t-r#2\tnone\n${PAGE_PATH}:5\tbl-#2\tnone\n${PAGE_PATH}:5\t-r#3\tnone\n${PAGE_PATH}:5\tbl-#2\tnone\n`);
    assert.deepEqual(problems, [`line 3 (${PAGE_PATH}:5 -r#3): the line holds 2 of the span`, `line 4 (${PAGE_PATH}:5 bl-#2): an earlier line of the file tags that fragment`]);
    const { text, tags } = pages.get(PAGE_PATH)!;
    assert.equal(writeTags(text, tags).split("\n")[4], "The front `bl-` and `bl-`{data-form=none} again, `-r` and `-r`{data-form=none}, `-rx`, and `u`.");
  });

  it("refuses a span not on its line, a span already tagged, a tag naming no member, parts that do not join, and no grammar page", () => {
    const { problems } = place(
      [
        `${PAGE_PATH}:4\tu\tnone`,
        `${PAGE_PATH}:5\t-r\t${ENDING}`,
        `${PAGE_PATH}:5\t-r\tnone`,
        `${PAGE_PATH}:5\tu\tparser.JOIN_SERIES.noSuchJob`,
        `${PAGE_PATH}:5\t-rx\tform.roleLetter.joiner+'r'`,
        "docs/grammar/beginner/other.md:5\tu\tnone",
      ].join("\n"),
    );
    assert.deepEqual(problems, [
      `line 1 (${PAGE_PATH}:4 u): the span is no fragment on that line of its page`,
      `line 3 (${PAGE_PATH}:5 -r): the span already has a tag (each of its 2 on the line)`,
      `line 4 (${PAGE_PATH}:5 u): data-form=parser.JOIN_SERIES.noSuchJob names no member of a spelling set`,
      `line 5 (${PAGE_PATH}:5 -rx): data-form=form.roleLetter.joiner+'r' is spelled xr, not rx`,
      "line 6 (docs/grammar/beginner/other.md:5 u): docs/grammar/beginner/other.md is no grammar page",
    ]);
  });
});
