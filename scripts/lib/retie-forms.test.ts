import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FormsMap } from "../../src/forms/map.js";
import { onEnding } from "../../src/forms/word-endings.js";
import { ENDING } from "../../src/grammar/jobs.generated.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../../src/repo-paths.js";
import { FORMS_REGENERATE, formsLeftovers, headingIdMoves, pageQuotes, respellMorphNameLabels, runFormsSteps, stepCommand, type FormsStep } from "./retie-forms.ts";

describe("retie-forms", () => {
  it("runs the set files, the job tables and the word parser first, and the row blocks and the row check that may stop on a stamp after everything else", () => {
    assert.deepEqual(FORMS_REGENERATE.map(stepCommand), [
      "npm run grammar-sets -- --write",
      "npm run inventory-jobs -- --write",
      "npm run generate:word",
      "npm run grammar-exceptions -- --write",
      "npm run unassigned-rows -- --write",
      "npm run page-readers -- --write",
      "npm run cheat-sheet-blocks -- --write",
      "UPDATE_GOLDEN=1 npm test -- --test-name-pattern solve- src/interpret/translate.test.ts",
      "UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts",
      "npm run grammar-rows -- --render --write",
      "npm run grammar-rows -- --check",
    ]);
    assert.match(FORMS_REGENERATE.at(-1)!.first!, /`npm run grammar-rows -- --confirm-claims /);
  });

  it("goes on past a step that fails, stops at one the rest need, and names each command left as the last lines", () => {
    const steps: FormsStep[] = [{ args: ["run", "a"], needed: true }, { args: ["test", "--", "b"], env: { UPDATE_GOLDEN: "1" } }, { args: ["run", "c"], first: "read it" }];
    /** The steps run when those of `failing` fail, and the lines after the message's first. */
    const outcome = (...failing: string[]): { ran: string[]; left: string[] } => {
      const ran: string[] = [];
      const run = (step: FormsStep): void => {
        ran.push(step.args.at(-1)!);
        if (failing.includes(step.args.at(-1)!)) throw Object.assign(new Error("exit 1"), { status: 1 });
      };
      try {
        runFormsSteps(steps, () => {}, run);
      } catch (error) {
        const lines = (error as Error).message.split("\n");
        assert.match(lines.at(-1)!, /^Then .*npm run build/);
        return { ran, left: lines.slice(1, -1) };
      }
      return { ran, left: [] };
    };
    const [a, b, c] = ["  npm run a", "  UPDATE_GOLDEN=1 npm test -- b", "  npm run c  (first read it)"];
    assert.deepEqual(outcome(), { ran: ["a", "b", "c"], left: [] });
    assert.deepEqual(outcome("b"), { ran: ["a", "b", "c"], left: [b] });
    assert.deepEqual(outcome("b", "c"), { ran: ["a", "b", "c"], left: [b, c] });
    assert.deepEqual(outcome("a"), { ran: ["a"], left: [a, b, c] });
  });

  it("respells a morph line's name labels as a trade of concrete and named moves the named ending, and nothing else", () => {
    const [concrete, named] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];
    const map: FormsMap = {
      rev: "HEAD",
      commit: "0".repeat(40),
      sets: [{
        set: "parser.WORD_ENDING_CONSTRUCTIONS",
        madeOf: { kind: "slot", slot: "ending" },
        moved: [{ job: "concrete", from: concrete, to: named }, { job: "named", from: named, to: concrete }],
        added: [],
        removed: [],
      }],
    };
    /** The page as a trade leaves it for this step: its sentence respelled, its English not, its morph line's name on `ending`. */
    const pageWith = (ending: string): string => `# Page\n\nAzozon walks.\n\n> \`zazozo${concrete} vowuro${named}.\`\n>\n> z-Azozo${ending} | v-walk\n>\n> "Azozon walks."\n`;
    const page = pageWith(named);
    const { text, changes, missed } = respellMorphNameLabels(page, map);
    assert.equal(text, pageWith(concrete));
    assert.deepEqual([changes, missed], [1, []]);
    const cell = (ending: string): string => `| Ageben | Morph |\n|---|---|\n| \`zazozo${concrete} vowuro${named}.\` | z-Azozo${ending} \\| v-walk |\n`;
    assert.equal(respellMorphNameLabels(cell(named), map).text, cell(concrete));
    assert.equal(respellMorphNameLabels(page, { ...map, sets: [] }).text, page);
    // A name on a dictionary compound moves its join with the compound's stem.
    const compound = (stem: string, ending: string): string => `> \`th${stem}${ending} vowuro${concrete}.\`\n>\n> th-${stem.charAt(0).toUpperCase()}${stem.slice(1)}${ending} | v-walk\n>\n> "It walks."\n`;
    const [stem, moved] = [`ohe${concrete}ebora`, `ohe${named}ebora`];
    const own = respellMorphNameLabels(compound(stem, named), map, new Map([[stem, moved]])).text;
    assert.equal(own.split("\n")[2], compound(moved, concrete).split("\n")[2]);
  });

  it("moves a quote with the page its cite names, whichever other file shares that page's name, and a link in it with the heading", () => {
    const [concrete, named] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];
    /** The heading's word before the trade and after it. */
    const [old, next] = [onEnding("ha", ENDING.concrete), onEnding("ha", ENDING.named)];
    const page = (word: string, said: string) => `# Page\n\n### Always (\`${word}\`)\n\nClosed ${said}, as [always](#always-${word}) says.\n`;
    const pages = [
      { file: `${GRAMMAR_DIR}/beginner/joins.md`, before: page(old, `\`-${concrete}\``), after: page(next, `\`-${named}\``).replace(`(#always-${next})`, `(#always-${old})`) },
      { file: `${GRAMMAR_DIR}/cheat-sheets/joins.md`, before: `On a sheet, \`-${concrete}\`.`, after: `On a sheet, \`-${named}\`.` },
      { file: `${REPO_ROOT}/docs/backlog/ideas/joins.md`, before: `In an idea, \`-${concrete}\`.`, after: `In an idea, \`-${named}\`.` },
    ];
    const quotes = pageQuotes(pages, headingIdMoves(pages.slice(0, 1)));
    assert.equal(quotes("joins.md", `Closed \`-${concrete}\`, as [always](#always-${old}) says`), `Closed \`-${named}\`, as [always](#always-${next}) says`);
    assert.equal(quotes("cheat-sheets/joins.md", `a sheet, \`-${concrete}\``), `a sheet, \`-${named}\``);
    assert.equal(quotes("joins.md", `In an idea, \`-${concrete}\`.`), undefined);
  });

  it("lists a line where an old word or an old name label still stands, and none for a word with a review line, a swap, a comment or a name in code", () => {
    const changes = [{ from: "zuba", to: "zubo" }, { from: "zubo", to: "zuba" }, { from: "hal", to: "han" }];
    const page = { file: `${REPO_ROOT}/docs/a.md`, before: "`zuba` zubo\nzuba left\nzuba named\n<!-- zuba -->\n`zuba` and zuba\nhal", after: "`zubo` zuba\nzuba left\nzuba named\n<!-- zuba -->\n`zubo` and zuba\nhal", changes, named: new Set([3]) };
    const code = 'const zuba = 1; // zuba\nsay("\\nzuba", zuba);\n';
    const source = { file: `${REPO_ROOT}/src/a.ts`, before: code, after: code, changes: [], named: new Set<number>() };
    assert.deepEqual(formsLeftovers([page, source], new Set(["hal"])), {
      changed: ["docs/a.md:5  zuba  `zubo` and zuba"],
      whole: ["docs/a.md:2  zuba  zuba left", 'src/a.ts:2  zuba  say("\\nzuba", zuba);'],
      english: ["docs/a.md:6  hal  hal"],
      endings: [],
    });
    const label = "A resume is `z-←Onuren`.\n`z-←Onuren`\n`z-Ageben`, Onuren";
    const glosses = { file: `${REPO_ROOT}/docs/b.md`, before: label, after: label, changes: [], named: new Set([2]) };
    assert.deepEqual(formsLeftovers([glosses], new Set(["onuren"]), { from: "n", to: "l" }).whole, ["docs/b.md:1  onuren  A resume is `z-←Onuren`."]);
  });

  it("lists a name in English on the old named ending, and none that moved, has a review line, stands in a payload or is the language's", () => {
    const text = "Uzozen walks.\nTwo Uzozens, UZOZEN.\nz<Uzozen>\nAgeben\nOlazun walks.\nUzozen named\nOwen walks.\nSeven walks.";
    const page = { file: `${REPO_ROOT}/src/a.tsv`, before: text, after: text.replace("Olazun", "Olazul"), changes: [], named: new Set([6]) };
    const { changed, whole, english } = formsLeftovers([page], new Set(["owen"]), { from: "n", to: "l" }, new Map(), new Set(["uzoze", "agebe", "olazu", "owe"]));
    assert.deepEqual([changed, whole, english], [[], ["src/a.tsv:1  uzozen  Uzozen walks.", "src/a.tsv:2  uzozens uzozen  Two Uzozens, UZOZEN."], ["src/a.tsv:7  owen  Owen walks."]]);
  });

  it("lists an ending that stands alone, and none that moved, is tagged, is a command's option, or has a review line", () => {
    const [concrete, named] = [onEnding("", ENDING.concrete), onEnding("", ENDING.named)];
    const leftovers = (file: string, before: string, after = before, listed: number[] = []): string[] =>
      formsLeftovers([{ file: `${REPO_ROOT}/${file}`, before, after, changes: [], named: new Set(listed) }], new Set(), undefined, new Map([[concrete, named], [named, concrete], [`${concrete}${named}`, `${named}${concrete}`]])).endings.map((line) => line.split("  ").slice(0, 2).join("  "));
    const page = [`one on -${concrete}`, `a \`${concrete}\` alone`, `\`-${concrete}\`{data-form=none} [x](#a-${concrete}) pro-${concrete}`, `<!-- -${concrete} -->`, `count with wc -${concrete}`, `listed -${concrete}`].join("\n");
    assert.deepEqual(leftovers("docs/a.md", page, page, [6]), [`docs/a.md:1  ${concrete}`, `docs/a.md:2  ${concrete}`]);
    assert.deepEqual(leftovers("docs/a.md", `**-${concrete}** or **-${named}**`, `**-${named}** or **-${concrete}**`), []);
    assert.deepEqual(leftovers("docs/a.md", `-${concrete}${named} or -${named}`, `-${named}${concrete} or -${concrete}`), []);
    const code = [`tag("zwal", "${concrete}");`, `const word = \`z\${root}${concrete}\`;`, `say("a hook on -${concrete}"); // -${concrete}`, `const ${concrete} = 1; // "${concrete}"`].join("\n");
    assert.deepEqual(leftovers("src/a.test.ts", code), [1, 2, 3].map((line) => `src/a.test.ts:${line}  ${concrete}`));
  });

  it("moves the id of a heading that spells a moved form, never a pinned one, keyed by page", () => {
    const before = "# Page\n\n### Only when (`hal`)\n\n### Again (`hal`) {#again}\n";
    const after = "# Page\n\n### Only when (`han`)\n\n### Again (`han`) {#again}\n";
    const moves = headingIdMoves([
      { file: "/repo/docs/grammar/beginner/restrictors.md", before, after },
      { file: "/repo/docs/grammar/cheat-sheets/roles.md", before, after },
    ]);
    assert.deepEqual([...moves], [
      ["restrictors.md#only-when-hal", "restrictors.md#only-when-han"],
      ["cheat-sheets/roles.md#only-when-hal", "cheat-sheets/roles.md#only-when-han"],
    ]);
  });
});
