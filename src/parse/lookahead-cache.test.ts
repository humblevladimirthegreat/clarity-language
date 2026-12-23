import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { pathToFileURL } from "node:url";
import { fillSelf } from "../learner-name.js";
import { GRAMMAR_DIR } from "../repo-paths.js";
import { loadDefaultTables } from "./default-tables.js";
import { enforceTones } from "./enforce-word.js";
import { grammarKey, readLookahead, saveLookahead, seedLookahead } from "./lookahead-cache.js";
import { docExamples, grammarPages, tableExamples } from "./llm-examples.js";
import { AgebenSentenceParser } from "./sentence-grammar.js";
import { lookaheadHost, parseSentenceTokens } from "./sentence-parser.js";
import { SentenceParseError } from "./sentence-shapes.js";
import { tokenizeUtterance } from "../forms/tokenize.js";

const dir = mkdtempSync(join(tmpdir(), "lookahead-cache-"));
after(() => rmSync(dir, { recursive: true, force: true }));

/**
 * Every doc example on the grammar pages, as written there (with the learner's name filled in), then every tenth with
 * its words reversed, which the parser mostly rejects.
 */
function docTexts(): string[] {
  const texts = new Set<string>();
  for (const { path } of grammarPages(GRAMMAR_DIR)) {
    const markdown = readFileSync(path, "utf8");
    for (const example of [...docExamples(markdown), ...tableExamples(markdown)]) texts.add(fillSelf(example.ageben));
  }
  const reversed = [...texts].filter((_, i) => i % 10 === 0).map((text) => `${text.replace(/[.?!]$/, "").split(" ").reverse().join(" ")}.`);
  return [...texts, ...reversed];
}

/** What a parser makes of each text that tokenizes: its parse, or the message it rejects the text with. */
function outcomes(parser: AgebenSentenceParser, texts: readonly string[]): unknown[] {
  const tables = loadDefaultTables();
  return texts.map((text) => {
    let tokens;
    try {
      tokens = enforceTones(tokenizeUtterance(text, tables)).tokens;
    } catch {
      return "no tokens"; // A word-level rejection, before the parser.
    }
    if (!tokens.length) return "no tokens";
    try {
      return parseSentenceTokens(tokens, tables, parser);
    } catch (error) {
      if (!(error instanceof SentenceParseError)) throw error;
      return `rejected: ${error.message}`;
    }
  });
}

// The parser each host was read from, for the hosts `freshHost` makes.
const parsers = new WeakMap<object, AgebenSentenceParser>();
function freshHost(): ReturnType<typeof lookaheadHost> {
  const parser = new AgebenSentenceParser();
  const host = lookaheadHost(parser);
  parsers.set(host.strategy, parser);
  return host;
}

const texts = docTexts();
/** The texts the saved file learns from: the first half, so a seeded parser also misses on the rest. */
const learned = Math.floor(texts.length / 2);
const saved = join(dir, "lookahead.json");
let coldOutcomes: unknown[] | undefined;
/** A cold parser's outcomes on the doc texts, its DFAs saved to `saved` after the first half; once. */
function coldRun(): unknown[] {
  if (coldOutcomes) return coldOutcomes;
  const cold = freshHost();
  const parser = parsers.get(cold.strategy)!;
  coldOutcomes = outcomes(parser, texts.slice(0, learned));
  saveLookahead(cold, saved);
  coldOutcomes.push(...outcomes(parser, texts.slice(learned)));
  return coldOutcomes;
}

test("a parser seeded from a saved file parses each doc example as a cold parser does", () => {
  const cold = coldRun();
  assert.ok(cold.some((o) => typeof o === "string" && o.startsWith("rejected:")), "the corpus has a text the parser rejects");
  const seeded = freshHost();
  assert.equal(seedLookahead(seeded, saved), true);
  const parser = parsers.get(seeded.strategy)!;
  assert.deepEqual(outcomes(parser, texts.slice(0, learned)), cold.slice(0, learned));
  assert.equal(seeded.strategy.learnedStates(), 0, "every prediction on the texts the file learned from came from the seed");
  // The rest miss from seeded states, which build their configs from the saved ATN states.
  assert.deepEqual(outcomes(parser, texts.slice(learned)), cold.slice(learned));
  assert.ok(seeded.strategy.learnedStates() > 0, "the seeded parser missed and learned on the rest");
});

test("a file under another key, cut off, or not a saved cache is ignored, and the parser starts cold", () => {
  coldRun();
  const host = freshHost();
  const key = grammarKey(host);
  const text = readFileSync(saved, "utf8");
  const { version } = JSON.parse(text) as { version: number };
  const write =(name: string, content: string): string => {
    const file = join(dir, name);
    writeFileSync(file, content);
    return file;
  };
  const otherKey = write("other-key.json", text.replace(key, "0".repeat(key.length)));
  assert.notEqual(readFileSync(otherKey, "utf8"), text);
  const ignored = [
    join(dir, "missing.json"),
    otherKey,
    write("cut-off.json", text.slice(0, text.length / 2)),
    write("empty.json", ""),
    write("array.json", "[]"),
    write("other-version.json", JSON.stringify({ ...JSON.parse(text), version: 0 })),
    write("bad-state.json", JSON.stringify({ version, key, dfas: [{ decision: 0, predicates: "", start: 0, states: [[-1, [0, 1e9, 0], []]] }] })),
    write("bad-edge.json", JSON.stringify({ version, key, dfas: [{ decision: 0, predicates: "", start: 0, states: [[-1, [], [3, 7]]] }] })),
  ];
  for (const file of ignored) assert.equal(seedLookahead(host, file), false, file);
  assert.equal(readLookahead(otherKey, key), undefined);
  assert.deepEqual(host.strategy.exportDFAs(), [], "nothing was seeded");
  assert.equal(seedLookahead(host, saved), true, "the same parser seeds from a good file");
});

test("a file the cache cannot read for another reason throws", () => {
  const folder = join(dir, "a-folder.json");
  mkdirSync(folder);
  assert.throws(() => readLookahead(folder, "key"), { code: "EISDIR" });
});

test("two processes saving at once leave a file that loads", async () => {
  const file = join(dir, "raced.json");
  const url = (name: string): string => JSON.stringify(pathToFileURL(join(import.meta.dirname, name)).href);
  // Each child parses a slice of the doc texts cold, then saves ten times over the same file.
  const child = (from: number) => `
    const { AgebenSentenceParser } = await import(${url("sentence-grammar.ts")});
    const { lookaheadHost, parseSentenceTokens } = await import(${url("sentence-parser.ts")});
    const { saveLookahead } = await import(${url("lookahead-cache.ts")});
    const { loadDefaultTables } = await import(${url("default-tables.ts")});
    const { tokenizeUtterance } = await import(${url("../forms/tokenize.ts")});
    const { enforceTones } = await import(${url("enforce-word.ts")});
    const parser = new AgebenSentenceParser();
    const tables = loadDefaultTables();
    for (const text of ${JSON.stringify(texts.slice(from, from + 150))}) {
      try { parseSentenceTokens(enforceTones(tokenizeUtterance(text, tables)).tokens, tables, parser); } catch {}
    }
    for (let i = 0; i < 10; i++) saveLookahead(lookaheadHost(parser), ${JSON.stringify(file)});
  `;
  const run = (code: string) =>
    new Promise<number | null>((resolve) => {
      const proc = spawn(process.execPath, ["--import", "tsx", "--input-type=module", "-e", code], { stdio: ["ignore", "ignore", "inherit"] });
      proc.on("exit", resolve);
    });
  assert.deepEqual(await Promise.all([run(child(0)), run(child(1000))]), [0, 0]);
  assert.equal(seedLookahead(freshHost(), file), true);
});

test("a process started with the test shards' preload seeds its shared parser from the file, and saves when it learned", async () => {
  coldRun();
  const seededFile = join(dir, "preload-seeded.json");
  writeFileSync(seededFile, readFileSync(saved, "utf8"));
  const coldFile = join(dir, "preload-cold.json");
  const url = (name: string): string => JSON.stringify(pathToFileURL(join(import.meta.dirname, name)).href);
  const preload = join(import.meta.dirname, "..", "..", "scripts", "lib", "lookahead-preload.ts");
  // The child parses texts the saved file learned from with the shared parser, then prints what its parser holds.
  const code = `
    const { parseSentenceTokens, whenSentenceParserBuilt } = await import(${url("sentence-parser.ts")});
    const { loadDefaultTables } = await import(${url("default-tables.ts")});
    const { tokenizeUtterance } = await import(${url("../forms/tokenize.ts")});
    const { enforceTones } = await import(${url("enforce-word.ts")});
    const tables = loadDefaultTables();
    for (const text of ${JSON.stringify(texts.slice(0, 40))}) {
      try { parseSentenceTokens(enforceTones(tokenizeUtterance(text, tables)).tokens, tables); } catch {}
    }
    whenSentenceParserBuilt((host) => console.log(JSON.stringify({ dfas: host.strategy.exportDFAs().length, learned: host.strategy.learnedStates() })));
  `;
  const run = (file: string) =>
    new Promise<{ code: number | null; out: string }>((resolve) => {
      const proc = spawn(process.execPath, ["--import", "tsx", `--import=${preload}`, "--input-type=module", "-e", code], {
        env: { ...process.env, LOOKAHEAD_CACHE_FILE: file },
        stdio: ["ignore", "pipe", "inherit"],
      });
      let out = "";
      proc.stdout.on("data", (d) => (out += d));
      proc.on("exit", (exitCode) => resolve({ code: exitCode, out }));
    });
  const seeded = await run(seededFile);
  assert.equal(seeded.code, 0);
  const seededState = JSON.parse(seeded.out) as { dfas: number; learned: number };
  assert.ok(seededState.dfas > 0, "the shared parser holds DFAs");
  assert.equal(seededState.learned, 0, "every prediction came from the seed");
  assert.equal(readFileSync(seededFile, "utf8"), readFileSync(saved, "utf8"), "a process that learned nothing leaves the file");
  const cold = await run(coldFile);
  assert.equal(cold.code, 0);
  assert.ok((JSON.parse(cold.out) as { learned: number }).learned > 0, "with no file the parser starts cold");
  assert.equal(seedLookahead(freshHost(), coldFile), true, "the cold process saved at exit");
});
