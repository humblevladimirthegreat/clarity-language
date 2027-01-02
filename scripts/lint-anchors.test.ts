import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";

import { DONE_STORIES_DIR, EPICS_DIR, STORIES_DIR } from "../.runner/node_modules/story-runner/src/exports/backlog-paths.ts";
import { GRAMMAR_DIR, REPO_ROOT } from "../src/repo-paths.ts";
import {
  anchorLinks,
  bandPathLinks,
  deadAnchors,
  deadBacklogCites,
  deadPageLinks,
  githubSlug,
  isLinkSourceDir,
  linkTargetFile,
  pageIds,
} from "./lint-anchors.ts";
import { pageKeyFile } from "./lib/link-rewrite.ts";
import { ab } from "../src/ageben-marks.js";

describe("anchorLinks", () => {
  it("skips links in fenced code and inline code spans", () => {
    const md = ["[a](x.md#one)", "```", "[b](x.md#two)", "```", "see `[c](x.md#three)` and [d](#four)"].join("\n");
    assert.deepEqual(
      anchorLinks(md).map((l) => [l.line, l.href, l.id]),
      [
        [1, "x.md", "one"],
        [5, "", "four"],
      ],
    );
  });

  it("ends a code span at a blank line, so an unpaired backtick hides no later paragraph", () => {
    const md = ["a stray ` tick", "", "[a](x.md#one) and `code`", "spans `two", "lines` [b](#two)"].join("\n");
    assert.deepEqual(
      anchorLinks(md).map((l) => [l.line, l.id]),
      [
        [3, "one"],
        [5, "two"],
      ],
    );
  });
});

describe("pageIds", () => {
  it("publishes heading slugs, custom ids and <a id> tags", () => {
    const ids = pageIds(ab('## Rather (`ol`)\n### Two {#custom}\n<a id="tag"></a>'));
    assert.deepEqual([...ids].sort(), ["custom", ab("rather-ol", "ol"), "tag"]);
  });
  it("adds GitHub slugs for pages outside the site", () => {
    assert.equal(githubSlug("Stage 4 — resolve (AST → discourse sidecar)"), "stage-4--resolve-ast--discourse-sidecar");
    const ids = pageIds("### 6. Self-check, then lint\n## Same\n## Same", true);
    assert.ok(ids.has("6-self-check-then-lint") && ids.has("_6-self-check-then-lint"));
    assert.ok(ids.has("same") && ids.has("same-1"));
  });
});

describe("linkTargetFile", () => {
  const lesson = join(GRAMMAR_DIR, "claritish", "feelings.md");
  const meta = join(REPO_ROOT, "docs", "meta", "a.md");
  it("resolves grammar links the way the site does", () => {
    assert.equal(linkTargetFile(join(GRAMMAR_DIR, "say-amounts.md"), "/joins"), pageKeyFile("joins.md"));
    assert.equal(linkTargetFile(lesson, "other.md"), join(GRAMMAR_DIR, "claritish", "other.md"));
    assert.equal(linkTargetFile(meta, "../grammar/joins.md"), pageKeyFile("joins.md"));
  });
  it("resolves other pages by path and skips external or non-page targets", () => {
    assert.equal(linkTargetFile(meta, "b.md"), join(REPO_ROOT, "docs", "meta", "b.md"));
    assert.equal(linkTargetFile(meta, ""), meta);
    assert.equal(linkTargetFile(meta, "https://example.com/x.md"), undefined);
    assert.equal(linkTargetFile(meta, "../../src/x.ts"), undefined);
    assert.equal(linkTargetFile(join(GRAMMAR_DIR, "say-amounts.md"), "/flashcards/deck.apkg"), undefined);
  });
});

describe("deadAnchors", () => {
  it("reports ids the target page lacks, unless a hash-redirect row covers them", () => {
    const from = join(REPO_ROOT, "docs", "meta", "a.md");
    const joins = pageKeyFile("joins.md");
    const files: Record<string, string> = {
      [from]: "[ok](../grammar/joins.md#here) [gone](../grammar/joins.md#gone) [band](../grammar/joins.md#intermediate) [self](#top)\n# Top",
      [joins]: "## Here",
    };
    const dead = deadAnchors([from], (file) => files[file]);
    assert.deepEqual(
      dead.map((d) => [d.line, d.target, d.id]),
      [[1, joins, "gone"]],
    );
  });
});

describe("deadPageLinks", () => {
  const idea = join(REPO_ROOT, "docs", "backlog", "ideas", "x.md");
  const meta = join(REPO_ROOT, "docs", "meta", "a.md");
  const files: Record<string, string> = {
    [idea]: "[short](../meta/a.md) [live](../../meta/a.md#top) [gone](../../meta/gone.md#x) `[code](../meta/b.md)`",
    [meta]: "# Top\n[gone](gone.md) [live](../backlog/ideas/x.md) [joins](../grammar/joins.md) [web](https://x.org/a.md)",
    [pageKeyFile("joins.md")]: "## Here",
  };
  it("flags a relative .md link whose target page does not exist, from the backlog and from meta", () => {
    assert.deepEqual(
      deadPageLinks([idea, meta], (file) => files[file]).map((p) => [p.file, p.line, p.href]),
      [
        [idea, 1, "../meta/a.md"],
        [idea, 1, "../../meta/gone.md"],
        [meta, 2, "gone.md"],
      ],
    );
  });
  it("passes a grammar link the site resolves, by page key or by plain path", () => {
    const sheet = join(GRAMMAR_DIR, "cheat-sheets", "to-english.md");
    const hooks = join(GRAMMAR_DIR, "cheat-sheets", "joins-hooks.md");
    const pages: Record<string, string> = { [sheet]: "[a](joins-hooks.md) [b](../joins.md)", [hooks]: "", ...files };
    assert.deepEqual(deadPageLinks([sheet], (file) => pages[file]), []);
  });
  it("flags a site-absolute or extensionless grammar link to a missing page, and skips an asset path", () => {
    const say = join(GRAMMAR_DIR, "say-amounts.md");
    const pages: Record<string, string> = {
      [say]: "[a](/joins#here) [b](/no-such-page#x) [c](./no-such-sitting) [d](/flashcards/deck.apkg) [e](#top)",
      ...files,
    };
    assert.deepEqual(
      deadPageLinks([say], (file) => pages[file]).map((p) => p.href),
      ["/no-such-page", "./no-such-sitting"],
    );
  });
  it("reads the backlog as a link source, but not its done stories or the plans", () => {
    assert.ok(isLinkSourceDir("docs/backlog") && isLinkSourceDir("docs/backlog/ideas") && isLinkSourceDir("docs/meta"));
    assert.ok(!isLinkSourceDir("docs/backlog/done") && !isLinkSourceDir("docs/backlog/done/sub"));
    assert.ok(!isLinkSourceDir("docs/plans") && !isLinkSourceDir("docs/plans/ready"));
  });
});

describe("bandPathLinks", () => {
  it("fails a relative path into a band folder from outside it, naming the site path", () => {
    const from = join(GRAMMAR_DIR, "intermediate", "list-structure.md");
    const found = bandPathLinks(from, "see [x](../beginner/social-ties.md#genitive)");
    assert.deepEqual(
      found.map((b) => [b.line, b.href, b.sitePath]),
      [[1, "../beginner/social-ties.md#genitive", "/social-ties#genitive"]],
    );
  });
  it("passes same-folder names, site paths and relative paths outside the bands", () => {
    assert.deepEqual(bandPathLinks(join(GRAMMAR_DIR, "beginner", "social-ties.md"), "[a](clause.md#role-letters) [b](/clause)"), []);
    assert.deepEqual(bandPathLinks(join(GRAMMAR_DIR, "claritish", "learn.md"), "[c](../introduction.md#how-to-learn)"), []);
  });
});

describe("deadBacklogCites", () => {
  const at = (dir: string, name: string) => join(REPO_ROOT, dir, name);
  const epic = at(EPICS_DIR, "my-epic.md");
  const story = at(STORIES_DIR, "my-story.md");
  const done = at(DONE_STORIES_DIR, "my-old-story.md");
  const text = new Map([
    [epic, "# Mine\n\n## The plan\n\nSee `my-epic.md#no-plan`."],
    [story, "Cites `my-epic.md#the-plan`.\nAnd `my-epic.md#gone`.\nQuotes `` `my-epic.md#gone` ``, and `my-page.md#x` of another page."],
    [done, "Once `my-epic.md#gone`."],
  ]);
  it("names a cite in backticks of a section no backlog file of that name has, in an epic or a story not done", () => {
    const dead = deadBacklogCites([...text.keys()], [...text.keys()], (file) => text.get(file));
    assert.deepEqual(dead, [
      { file: epic, line: 5, target: epic, id: "no-plan" },
      { file: story, line: 2, target: epic, id: "gone" },
    ]);
  });
});
