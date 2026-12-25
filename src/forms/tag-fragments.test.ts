import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pageFragments, ROOT_TAIL_PAGE, secondReadings, type Fragment, type SectionSets } from "./fragments.js";
import { memberOfText, memberText } from "./set-jobs.js";
import { chooseTag, leftCandidates, pageTags, placeHandTags, readHandTags, writeTags } from "./tag-fragments.js";

// Each member the tests spell, as the tree spells it. The written glyph (`-e-`) and the plain letters of a root tail
// (`b`, `na`) are no closed form's.
const RESUME = memberText("parser.WORD_ENDING_CONSTRUCTIONS", "resume");
const NAMED = memberText("parser.WORD_ENDING_CONSTRUCTIONS", "named");
const ABSTRACT = memberText("parser.WORD_ENDING_CONSTRUCTIONS", "abstract");
const JOINER = memberText("form.roleLetter", "joiner");
const EXTRA_NOUN = memberText("form.roleLetter", "extraNoun");
const HOSTED = memberText("form.wordMark", "hosted");
const NOT = memberText("parser.JOIN_SERIES", "not");
/** An extra noun's onset, whose second letter the hand tags give as the literal `l`. */
const ONSET = `${EXTRA_NOUN}l-`;
/** The job a member's letter has as a letter. */
const letterRef = (letters: string) => `form.letter.${memberOfText("form.letter", letters)}`;

const fragment = (candidates: string[], anySet: string[]): Fragment => ({
  span: `-${RESUME}`,
  letters: RESUME,
  index: 0,
  line: 1,
  section: "s",
  summary: false,
  candidates,
  anySet,
  bucket: candidates.length === 1 ? "resolved" : candidates.length ? "ambiguous" : "other-set",
});

const ENDING = "parser.WORD_ENDING_CONSTRUCTIONS.resume";
const LETTER = letterRef(RESUME);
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
    const seam = { ...fragment(["form.roleLetter.joiner"], ["form.roleLetter.joiner", letterRef(JOINER)]), span: `-${JOINER}`, letters: JOINER };
    assert.equal(chooseTag(seam, "page.md"), undefined);
    const separator = memberText("form.numberWord", "groupSeparator");
    assert.equal(chooseTag({ ...fragment(["form.numberWord.groupSeparator"], ["form.numberWord.groupSeparator"]), span: separator, letters: separator }, "page.md"), undefined);
  });
});

describe("secondReadings", () => {
  const readings = (span: string, page = "page.md") => secondReadings({ span, letters: span.replace(/^-|-$/g, "") }, page);
  it("names the members hidden behind the letter, but no hosted l at a word's end", () => {
    assert.deepEqual(readings(`-${memberText("form.wordMark", "compoundSeam")}`), ["form.wordMark.compoundSeam", "form.pluralMark.plural"]);
    assert.deepEqual(readings(memberText("form.vowelSeries", "open")), ["form.vowelSeries.open"]);
    assert.deepEqual(readings(HOSTED), ["form.wordMark.hosted"]);
    assert.deepEqual(readings(`-${HOSTED}`), []);
    assert.deepEqual(readings(`-${ABSTRACT}`), []);
  });
  it("names two forms in a row that spell a third", () => {
    assert.deepEqual(readings(`${memberText("form.wordMark", "reachSeam")}${memberText("form.vowelSeries", "front")}`), ["form.wordMark.reachSeam+form.vowelSeries.front"]);
    assert.deepEqual(readings(`-${ABSTRACT}${memberText("form.pluralMark", "plural")}`), ["parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural"]);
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
    `<!-- Agent summary: \`-${NAMED}\` names. -->`,
    "",
    `The ending \`-${RESUME}\` resumes, \`-${NAMED}\`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names, and \`${ONSET}\` is an onset.`,
    "",
    "| Ending | Job |",
    "|---|---|",
    `| \`\`-${RESUME}\`\` | resume |`,
    "",
  ].join("\n");

  it("tags what the rules decide, skips a tagged fragment, and leaves the rest", () => {
    const { tags, left } = pageTags(PAGE, "page.md", true, ENDINGS);
    assert.deepEqual(
      tags.map((t) => [t.fragment.span, t.fragment.summary, t.tag, t.rule]),
      [
        [`-${NAMED}`, true, "parser.WORD_ENDING_CONSTRUCTIONS.named", "section"],
        [`-${RESUME}`, false, ENDING, "section"],
        [`-${RESUME}`, false, ENDING, "section"],
      ],
    );
    assert.deepEqual(left.map((f) => f.span), [ONSET]);
    assert.deepEqual(pageTags(PAGE, "page.md", true, NONE).tags.map((t) => t.rule), ["any-set-letter-aside", "any-set-letter-aside", "any-set-letter-aside"]);
  });

  it("tags nothing on a page no family file judges", () => {
    const { tags, left } = pageTags(PAGE, "page.md", false, ENDINGS);
    assert.deepEqual(tags, []);
    assert.deepEqual(left.map((f) => f.span), [`-${NAMED}`, `-${RESUME}`, ONSET, `-${RESUME}`]);
  });

  it("writes each tag right after its closing backticks, so the page reads back tagged", () => {
    const written = writeTags(PAGE, pageTags(PAGE, "page.md", true, ENDINGS).tags);
    assert.ok(written.includes(`<!-- Agent summary: \`-${NAMED}\`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} names. -->`));
    assert.ok(written.includes(`The ending \`-${RESUME}\`{data-form=${ENDING}} resumes,`));
    assert.ok(written.includes(`| \`\`-${RESUME}\`\`{data-form=${ENDING}} | resume |`));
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
    const bl = leftCandidates({ ...fragment([], []), span: `${EXTRA_NOUN}${HOSTED}-`, letters: `${EXTRA_NOUN}${HOSTED}` }, "page.md");
    assert.match(bl, new RegExp(`^spells no member; splits ${EXTRA_NOUN}\\+${HOSTED}: ${EXTRA_NOUN} = form\\.roleLetter\\.extraNoun[= ].*; ${HOSTED} = .*${letterRef(HOSTED)}`));
  });
  it("names with each form the members one form with it, joined by =, so a member same as another shows", () => {
    const bl = leftCandidates({ ...fragment([], []), span: `${EXTRA_NOUN}${HOSTED}-`, letters: `${EXTRA_NOUN}${HOSTED}` }, "page.md");
    assert.match(bl, new RegExp(`; ${HOSTED} = (?:\\S+=)*${letterRef(HOSTED)}=(?:\\S+=)*form\\.wordMark\\.hosted[= ]`));
    const x = leftCandidates({ ...fragment([], [letterRef(JOINER)]), span: `-${JOINER}`, letters: JOINER }, "page.md");
    assert.match(x, new RegExp(`^spells ${letterRef(JOINER)}=\\S*form\\.pluralMark\\.plural`));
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
    `The front \`${ONSET}\` and \`${ONSET}\` again, \`-${RESUME}\` and \`-${RESUME}\`{data-form=${ENDING}}, \`-${RESUME}${JOINER}\`, and \`${NOT}\`.`,
    "",
    "Just short is free `-e-`, and again `-e-`.",
    "",
  ].join("\n");
  const MINUS_DOWN = "form.writtenMarker.minus+form.writtenExponent.exponentDown";
  const read = (page: string) => (page === PAGE_PATH ? PAGE : undefined);
  const place = (file: string) => placeHandTags(readHandTags(file).tags, read);

  it("reads page:line, span and tag, skipping blank and # lines, and names a malformed line", () => {
    const { tags, problems } = readHandTags(`# comment\n\n${PAGE_PATH}:5\t${ONSET}\tnone\n${PAGE_PATH}:5\t${ONSET}\n${PAGE_PATH}\t${NOT}\tnone\n`);
    assert.deepEqual(tags, [{ page: PAGE_PATH, line: 5, span: ONSET, tag: "none", at: 3 }]);
    assert.equal(problems.length, 2);
    assert.match(problems[0]!, /^line 4: not page:line, span and tag/);
  });

  it("tags the fragments of one span on one line in order, a sequence tag and none, and writes them", () => {
    const { pages, problems } = place(`${PAGE_PATH}:5\t${ONSET}\tform.roleLetter.extraNoun+'l'\n${PAGE_PATH}:5\t${ONSET}\tnone\n${PAGE_PATH}:5\t-${RESUME}${JOINER}\t${ENDING}+form.roleLetter.joiner\n`);
    assert.deepEqual(problems, []);
    const { text, tags } = pages.get(PAGE_PATH)!;
    assert.equal(
      writeTags(text, tags).split("\n")[4],
      `The front \`${ONSET}\`{data-form=form.roleLetter.extraNoun+'l'} and \`${ONSET}\`{data-form=none} again, \`-${RESUME}\` and \`-${RESUME}\`{data-form=${ENDING}}, \`-${RESUME}${JOINER}\`{data-form=${ENDING}+form.roleLetter.joiner}, and \`${NOT}\`.`,
    );
  });

  it("takes a sequence whose written parts spell the span's hyphens, joined against the span as written", () => {
    const { pages, problems } = place(`${PAGE_PATH}:7\t-e-\t${MINUS_DOWN}\n${PAGE_PATH}:7\t-e-\tform.writtenExponent.exponentDown\n`);
    assert.deepEqual(problems, [`line 2 (${PAGE_PATH}:7 -e-): data-form=form.writtenExponent.exponentDown is spelled e-, not -e-`]);
    const { text, tags } = pages.get(PAGE_PATH)!;
    assert.equal(writeTags(text, tags).split("\n")[6], `Just short is free \`-e-\`{data-form=${MINUS_DOWN}}, and again \`-e-\`.`);
  });

  it("replaces the tag of the fragment SPAN#N names, tagged or not", () => {
    const { pages, problems } = place(`${PAGE_PATH}:5\t-${RESUME}#2\tnone\n${PAGE_PATH}:5\t${ONSET}#2\tnone\n${PAGE_PATH}:5\t-${RESUME}#3\tnone\n${PAGE_PATH}:5\t${ONSET}#2\tnone\n`);
    assert.deepEqual(problems, [`line 3 (${PAGE_PATH}:5 -${RESUME}#3): the line holds 2 of the span`, `line 4 (${PAGE_PATH}:5 ${ONSET}#2): an earlier line of the file tags that fragment`]);
    const { text, tags } = pages.get(PAGE_PATH)!;
    assert.equal(writeTags(text, tags).split("\n")[4], `The front \`${ONSET}\` and \`${ONSET}\`{data-form=none} again, \`-${RESUME}\` and \`-${RESUME}\`{data-form=none}, \`-${RESUME}${JOINER}\`, and \`${NOT}\`.`);
  });

  it("refuses a span not on its line, a span already tagged, a tag naming no member, parts that do not join, and no grammar page", () => {
    const { problems } = place(
      [
        `${PAGE_PATH}:4\t${NOT}\tnone`,
        `${PAGE_PATH}:5\t-${RESUME}\t${ENDING}`,
        `${PAGE_PATH}:5\t-${RESUME}\tnone`,
        `${PAGE_PATH}:5\t${NOT}\tparser.JOIN_SERIES.noSuchJob`,
        `${PAGE_PATH}:5\t-${RESUME}${JOINER}\tform.roleLetter.joiner+'${RESUME}'`,
        `docs/grammar/beginner/other.md:5\t${NOT}\tnone`,
      ].join("\n"),
    );
    assert.deepEqual(problems, [
      `line 1 (${PAGE_PATH}:4 ${NOT}): the span is no fragment on that line of its page`,
      `line 3 (${PAGE_PATH}:5 -${RESUME}): the span already has a tag (each of its 2 on the line)`,
      `line 4 (${PAGE_PATH}:5 ${NOT}): data-form=parser.JOIN_SERIES.noSuchJob names no member of a spelling set`,
      `line 5 (${PAGE_PATH}:5 -${RESUME}${JOINER}): data-form=form.roleLetter.joiner+'${RESUME}' is spelled ${JOINER}${RESUME}, not ${RESUME}${JOINER}`,
      `line 6 (docs/grammar/beginner/other.md:5 ${NOT}): docs/grammar/beginner/other.md is no grammar page`,
    ]);
  });
});
