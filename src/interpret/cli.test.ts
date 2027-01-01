import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { before, describe, it, mock } from "node:test";
import { format } from "node:util";

import clingo from "clingo-wasm";

import { bareGlossIndex, glossToAgeben } from "../parse/gloss-inverse.js";
import { ask } from "./ask.js";
import { conversationLog, formatLog, formatMatch, formatReadings, main, readingsJson } from "./cli.js";
import { parseConversation } from "./conversation.js";
import { buildLog } from "./log.js";
import { parseProbe } from "./probe.js";
import { readText } from "./read.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { warmSolver } from "./solve-warm.js";
import { ab } from "../ageben-marks.js";

// The solver's start, once per shard: setup, not the first test's time (solve-warm.ts).
before(warmSolver);

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const tables = loadDefaultTables();
const index = bareGlossIndex(tables);
const read = (gloss: string) => readText(glossToAgeben(gloss, tables, index), tables);

class Exit extends Error {
  constructor(readonly code: number) {
    super(`exit ${code}`);
  }
}

/**
 * The CLI run on ARGS in this process: what it printed and its exit status, in spawnSync's shape.
 * A spawned `node scripts/reading.mjs` costs about two seconds a call; one smoke test below keeps that path covered.
 */
async function run(...args: string[]): Promise<{ status: number; stdout: string; stderr: string }> {
  const saved = { log: console.log, error: console.error, exit: process.exit, exitCode: process.exitCode };
  let stdout = "";
  let stderr = "";
  console.log = (...parts: unknown[]) => void (stdout += `${format(...parts)}\n`);
  console.error = (...parts: unknown[]) => void (stderr += `${format(...parts)}\n`);
  process.exit = ((code?: number) => {
    throw new Exit(code ?? 0);
  }) as typeof process.exit;
  process.exitCode = undefined;
  let status: number;
  try {
    await main(args, {
      env: {},
      argv1: "scripts/reading.mjs",
      err: (text) => void (stderr += text),
      exit: (code) => {
        throw new Exit(code);
      },
    });
    status = Number(process.exitCode ?? 0);
  } catch (error) {
    if (!(error instanceof Exit)) throw error;
    status = error.code;
  } finally {
    console.log = saved.log;
    console.error = saved.error;
    process.exit = saved.exit;
    process.exitCode = saved.exitCode;
  }
  return { status, stdout, stderr };
}

describe("reading CLI formatting", () => {
  const readings = read("h-episode-event-ALLOW-said | [z-everything | g-dog] | v-walk | th-not");

  it("prints id, frames, order, claim", () => {
    const text = formatReadings(readings).join("\n");
    assert.match(text, /^t:0\.0$/m);
    assert.match(text, /^ {2}frame \S+ \S+ "/m);
    assert.match(text, /^ {2}order \S+ > \S+ \(rule\)$/m);
    assert.match(text, /^ {2}claim verb /m);
  });

  it("JSON has no cycles and words are position and text", () => {
    assert.deepEqual(JSON.parse(readingsJson(readings))[0].frames[0].words[0], { at: 0, text: ab("hwuvam") });
  });

  it("plurality.md#associative: a -x pointer over a joined list prints the list as one group", () => {
    const text = formatReadings(readText(ab("zazozon zalazun zal vowurol. zazozonx veruvol."), tables)).join("\n");
    assert.match(text, ab(/pronoun zazozonx \(the list as one group\) -> list zal\(/, "zazozonx", "zal"));
  });
});

describe("reading CLI: log and ask", () => {
  const fixtures = join(rootDir, "src", "interpret", "fixtures");
  const file = join(fixtures, "paid.txt");
  const query = readFileSync(join(fixtures, "paid-query.txt"), "utf8").trim();

  it("parseConversation: Name: sets the speaker, which carries; comments and blanks are skipped", () => {
    const { turns } = parseConversation("# c\n\nA: x y\nz\nB: w\n");
    assert.deepEqual(
      turns.map((t) => `${t.speaker}/${t.line}/${t.text}`),
      ["A/3/x y", "A/4/z", "B/5/w"],
    );
    assert.equal(parseConversation("q").turns[0]!.speaker, "speaker");
  });

  it("parseConversation: a spec file's @ id and = English lines are skipped; each turn keeps its file line", () => {
    const { turns } = parseConversation("@ first\nA: x y\n= Ex why.\n\n@ second\nB: w\n= Double-u.\n");
    assert.deepEqual(
      turns.map((t) => `${t.speaker}/${t.line}/${t.text}`),
      ["A/2/x y", "B/6/w"],
    );
  });

  it("log prints each turn with its speaker, gloss, and readings", () => {
    const text = formatLog(conversationLog(file, tables), tables).join("\n");
    assert.match(text, /^\[0\] Sam: /m);
    assert.match(text, /^\[1\] Lee: /m);
    assert.match(text, /^\[2\] Lee: /m);
    assert.match(text, ab(/^ {2}gloss z-Alazun \| b-Azozon \| v-pay$/m, "Alazun", "Azozon"));
    assert.match(text, /^ {4}claim verb /m);
  });

  it("log marks a gloss that fails on its line alone: a point-back whose landmark an earlier turn set", () => {
    const log = buildLog([{ speaker: "A", at: 0, text: ab("zazozon el blohahal.") }, { speaker: "A", at: 1, text: ab("zerxual vezuvel.") }], tables);
    assert.equal(log.rejected.length, 0);
    assert.match(formatLog(log, tables).join("\n"), ab(/^\[1\] A: zerxual vezuvel\.\n {2}gloss \(this line alone\) no gloss: zerxual: a hooked join on hook -r needs a landmark in play/m, "zerxual vezuvel", "zerxual", "-r"));
  });

  it("ask prints matches with bound blanks, path, and both glosses; the reversed roles do not match", () => {
    const log = conversationLog(file, tables);
    const matches = ask(readText(query, tables, { text: "q" })[0]!, log, { lexicon: tables });
    const text = matches.flatMap((m) => formatMatch(m, query, tables)).join("\n");
    assert.equal(matches.length, 2);
    assert.match(text, /^match t:0\.0 \[0\] Sam$/m);
    assert.match(text, /^match t:0\.1 \[1\] Lee$/m);
    assert.match(text, /^ {2}bound z = /m);
    assert.match(text, /^ {2}path 1 /m);
    assert.match(text, ab(/^ {2}query gloss y-question \| z-wh \| b-Azozon \| v-pay$/m, "Azozon"));
    assert.match(text, ab(/^ {2}sentence gloss z-Alazun \| b-Azozon \| v-pay$/m, "Alazun", "Azozon"));
  });

  it("the commands run from the command line", async () => {
    const logOut = await run("log", file);
    assert.equal(logOut.status, 0, logOut.stderr);
    assert.match(logOut.stdout, /^\[0\] Sam: /m);
    const askOut = await run("ask", file, query);
    assert.equal(askOut.status, 0, askOut.stderr);
    assert.match(askOut.stdout, /^match t:0\.0 \[0\] Sam$/m);
    assert.equal(JSON.parse((await run("ask", "--json", file, query)).stdout).length, 2);
    const none = await run("ask", file, readFileSync(join(fixtures, "paid-query.txt"), "utf8").trim().replace(ab("bazozon"), ab("bahelan")));
    assert.equal(none.stdout.trim(), "no match");
  });

  it("ask --grouped prints the structural search's headings, answers, labels and counts", async () => {
    const out = await run("ask", "--grouped", file, query);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, ab(/^Asserted \(1\)\n {2}sentence 1, turn 0 \(Sam\): zalazun bazozon varal\.\n {4}answer z = alazun\n {4}steps none\n {4}labels evidence not stated; in force$/m, "zalazun bazozon varal", "alazun"));
    assert.match(out.stdout, ab(/^Denied, held by azozon \(1\)$/m, "azozon"));
    assert.match(out.stdout, ab(/^by owner: Sam 1, azozon 1$/m, "azozon"));
    assert.match(out.stdout, /^in force 2, former 0$/m);
    assert.equal(JSON.parse((await run("ask", "--grouped", "--json", file, query)).stdout).headings.length, 2);
    assert.equal((await run("ask", "--grouped", "--as", ab("ahelan"), file, query)).status, 2);
  });

  it("scripts/reading.mjs runs the same CLI from its bundle", async () => {
    const spawned = spawnSync("node", [join(rootDir, "scripts", "reading.mjs"), "log", file], { encoding: "utf8", cwd: rootDir });
    assert.equal(spawned.status, 0, spawned.stderr);
    assert.equal(spawned.stdout, (await run("log", file)).stdout);
  });
});

describe("reading CLI: solve, clashes and stands", () => {
  const fixtures = join(rootDir, "src", "interpret", "fixtures");
  const dir = mkdtempSync(join(tmpdir(), "reading-solve-"));
  /** A solver fixture as a conversation file: its Ageben lines, one turn each. */
  const conversation = (name: string): string => {
    const lines = readFileSync(join(fixtures, `solve-${name}.txt`), "utf8").split("\n").filter((l) => l.trim() && !/^[@=#]/.test(l));
    const file = join(dir, `${name}.txt`);
    writeFileSync(file, lines.join("\n"));
    return file;
  };
  const worked = conversation("worked");
  const clash = conversation("clash");

  it("solve: no with why, unknown without defaults, yes under them, and could-be", async () => {
    const no = await run("solve", worked, ab("yel zazozon vewobol."));
    assert.equal(no.status, 0, no.stderr);
    assert.match(no.stdout, /^verdict no$/m);
    assert.match(no.stdout, /^reply No\. \S+$/m);
    assert.match(no.stdout, /^why Because of t:0\.1, t:0\.2\.$/m);
    assert.match(no.stdout, ab(/^ {2}t:0\.2 \[2\] speaker: zazozon /m, "zazozon"));
    assert.match((await run("solve", worked, ab("yel zahelan vewobol."))).stdout, /^verdict unknown\nreply I can't say\. /m);
    const yes = (await run("solve", "--defaults", worked, ab("yel zahelan vewobol."))).stdout;
    assert.match(yes, /^verdict yes$/m);
    assert.match(yes, /^switches defaults$/m);
    const json = JSON.parse((await run("solve", "--possible", "--json", worked, ab("yel zahelan vewobol."))).stdout);
    assert.equal(json.verdict, "yes");
    assert.equal(json.reply.shape, "yes");
  });

  it("solve: the question's *I* is the file's last speaker, or --as", async () => {
    const two = join(dir, "two.txt");
    writeFileSync(two, [ab("Bo: zuwen vowurol.", "zuwen vowurol"), ab("Cy: zuwen vayebel.", "zuwen vayebel")].join("\n"));
    const verdict = async (...args: string[]) => /^verdict (\S+)$/m.exec((await run("solve", ...args)).stdout)?.[1];
    assert.equal(await verdict(two, ab("yel zuwen vayebel.")), "yes");
    assert.equal(await verdict(two, ab("yel zuwen vowurol.")), "unknown");
    assert.equal(await verdict("--as", "Bo", two, ab("yel zuwen vayebel.")), "unknown");
    assert.equal(await verdict("--as", "Bo", two, ab("yel zuwen vowurol.")), "yes");
  });

  it("solve: a fill question goes to the fill job; each filler with its why; --possible brave, --closed nobody, --json the FillAnswer", async () => {
    const fillLog = join(dir, "fill-log.txt");
    writeFileSync(fillLog, [ab("zazozon vowurol."), ab("zalazun vowurol."), ab("zahelan thomam vudurul.")].join("\n"));
    const out = await run("solve", fillLog, ab("yel zar vowurol."));
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^verdict filled\nreply \S.* \S+$/m);
    assert.match(out.stdout, ab(/^filler zazozon — why: \[0\] speaker: zazozon vowurol\.\nfiller zalazun — why: \[1\] speaker: zalazun vowurol\.$/m, "zazozon", "zazozon vowurol", "zalazun", "zalazun vowurol"));
    assert.match((await run("solve", fillLog, ab("yel zar vudurul."))).stdout, /^verdict unknown$/m);
    assert.match((await run("solve", "--possible", fillLog, ab("yel zar vudurul."))).stdout, ab(/^filler zahelan — why: \[2\] /m, "zahelan"));
    assert.match((await run("solve", "--closed", fillLog, ab("yel zar vezuvel."))).stdout, /^verdict nobody\nswitches closedWorld$/m);
    const json = JSON.parse((await run("solve", "--json", fillLog, ab("yel zer vowurol."))).stdout);
    assert.deepEqual([json.verdict, json.fillers, json.because, json.reply.shape], ["yes", [], ["t:0.0", "t:0.1"], "yes"]);
  });

  it("clashes: each smallest clash with its readings, and the set to give up", async () => {
    const out = await run("clashes", "--give-up", clash);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^clash These cannot all hold: t:0\.0, t:0\.1, t:0\.2\.$/m);
    assert.match(out.stdout, /^clash These cannot all hold: t:0\.0, t:0\.3, t:0\.4\.$/m);
    assert.match(out.stdout, /^give up Giving up t:0\.0 resolves every clash\.$/m);
    assert.equal((await run("clashes", worked)).stdout.trim(), "no clash");
    assert.deepEqual(JSON.parse((await run("clashes", "--json", "--give-up", clash)).stdout).giveUp.giveUp, ["t:0.0"]);
  });

  it("stands: each reading's label, the attacks, the extensions; --semantics", async () => {
    const out = await run("stands", clash);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, /^semantics grounded$/m);
    assert.match(out.stdout, ab(/^undec t:0\.0 \[0\] speaker: zual /m, "zual"));
    assert.match(out.stdout, /^in t:0\.2 \[2\] /m);
    assert.match(out.stdout, /^attack t:0\.1 -> t:0\.0$/m);
    const preferred = JSON.parse((await run("stands", "--json", "--semantics", "preferred", clash)).stdout);
    assert.equal(preferred.semantics, "preferred");
    assert.equal(preferred.extensions.length, 2);
  });

  describe("probe", () => {
    // Merged, the three turns clash ({every bird flies, Alazun is a bird, Alazun doesn't fly}); split, neither case does.
    const file = join(dir, "probe.txt");
    writeFileSync(
      file,
      [
        "# first case: no separator",
        ab("zual gebezel vewobol."),
        ab("zalazun gebezel."),
        ab("? yel zalazun vewobol."),
        ab("?~ yel zalazun vewobol."),
        "--- alone",
        ab("Bo: zalazun vewobol vul.", "zalazun vewobol vul"),
        "zqqq qq.",
        ab("? yel zalazun vewobol."),
        "--- merged",
        ab("zual gebezel vewobol."),
        ab("zalazun gebezel."),
        ab("zalazun vewobol vul."),
      ].join("\n"),
    );

    it("each case is its own log: no clash split, a clash merged; ? and ?~ questions; a bad turn stops nothing", async () => {
      const out = await run("probe", file);
      assert.equal(out.status, 0, out.stderr);
      const cases = out.stdout.split(/^(?====)/m);
      assert.equal(cases.length, 3);
      assert.match(cases[0]!, ab(/^=== case 1 \(line 2\)\nno clash\n\? yel zalazun vewobol\. -> yes because t:0\.0 t:0\.1\n\?~ yel zalazun vewobol\. -> yes because t:0\.0 t:0\.1\n$/, "yel zalazun vewobol"));
      assert.match(cases[1]!, /^=== alone \(line 6\)\nskipped line 8: zqqq qq\.: /);
      assert.match(cases[1]!, /^no clash$/m);
      assert.match(cases[1]!, ab(/^\? yel zalazun vewobol\. -> no because t:0\.0$/m, "yel zalazun vewobol"));
      assert.match(cases[2]!, /^clash t:0\.0 t:0\.1 t:0\.2 atom ewobo\(z\(alazu\)\)$/m);
      // --possible asks a plain `?` with couldBe.
      assert.match((await run("probe", "--possible", file)).stdout, ab(/^\?~ yel zalazun vewobol\. -> no because t:0\.0$/m, "yel zalazun vewobol"));
    });

    it("a question is asked by the speaker a Name: line set before it, so its I is that speaker's, in a dependent too", async () => {
      const askerFile = join(dir, "probe-asker.txt");
      const dependent = ab("zalazun vowurol thovam blarl zuwen vehohel.");
      const text = ["--- mine", ab("Bo: zuwen vowurol.", "zuwen vowurol"), ab("? yel zuwen vowurol."), "--- another's", ab("Bo: zuwen vowurol.", "zuwen vowurol"), ab("Cy: zazozon vowurol.", "zazozon vowurol"), ab("? yel zuwen vowurol."), "--- dependent", `Bo: ${dependent}`, ab(`? yel ${dependent}`)].join("\n");
      writeFileSync(askerFile, text);
      assert.deepEqual(parseProbe(text).map((c) => c.questions[0]!.asker), ["Bo", "Cy", "Bo"]);
      const [mine, another, nested] = (await run("probe", askerFile)).stdout.split(/^(?====)/m);
      assert.match(mine!, ab(/^\? yel zuwen vowurol\. -> yes because t:0\.0$/m, "yel zuwen vowurol"));
      assert.match(another!, ab(/^\? yel zuwen vowurol\. -> unknown$/m, "yel zuwen vowurol"));
      assert.match(nested!, ab(/^\? yel zalazun vowurol thovam blarl zuwen vehohel\. -> yes because t:0\.0$/m, "yel zalazun vowurol thovam blarl zuwen vehohel"));
    });

    it("a fill question goes to the fill job: its fillers bracketed, ?~ brave", async () => {
      const fillFile = join(dir, "probe-fill.txt");
      writeFileSync(fillFile, [ab("zazozon dodozel vayebel."), ab("zalazun dogozel vayebel."), ab("zahelan thomam vudurul."), ab("? yel zar dar vayebel."), ab("? yel zar vudurul."), ab("?~ yel zar vudurul.")].join("\n"));
      const out = (await run("probe", fillFile)).stdout;
      assert.match(out, ab(/^\? yel zar dar vayebel\. -> filled \[zazozon, dodozel\] \[zalazun, dogozel\] because t:0\.0 t:0\.1$/m, "yel zar dar vayebel", "zazozon, dodozel", "zalazun, dogozel"));
      assert.match(out, ab(/^\? yel zar vudurul\. -> unknown$/m, "yel zar vudurul"));
      assert.match(out, ab(/^\?~ yel zar vudurul\. -> filled \[zahelan\] because t:0\.2$/m, "yel zar vudurul", "zahelan"));
    });

    it("--program adds the case's own program lines; --program=full adds the generic rules too; --json prints one object per case", async () => {
      const own = (await run("probe", "--program", file)).stdout;
      assert.match(own, /^program:\n {2}% t:0\.0\n {2}on\("t:0\.0"\)\.$/m);
      assert.doesNotMatch(own, /Generic rules|^ {2}clash\(P\) :-/m);
      const full = (await run("probe", "--program=full", file)).stdout;
      assert.match(full, /^program:\n {2}% Generic rules/m);
      assert.ok(full.split("\n").length > own.split("\n").length + 100);
      const lines = (await run("probe", "--json", file)).stdout.trim().split("\n").map((l) => JSON.parse(l));
      assert.equal(lines.length, 3);
      assert.equal(lines[1].label, "alone");
      assert.equal(lines[1].rejected[0].line, 8);
      assert.equal(lines[0].questions[1].job, "couldBe");
      assert.deepEqual(lines[2].clashes.clashes[0].readings, ["t:0.0", "t:0.1", "t:0.2"]);
    });

    it("--case N or --case LABEL runs one case, keeping its number; an unknown case exits 1", async () => {
      const second = await run("probe", "--case", "2", file);
      assert.equal(second.status, 0, second.stderr);
      assert.equal(second.stdout.match(/^===/gm)?.length, 1);
      assert.match(second.stdout, /^=== alone \(line 6\)$/m);
      assert.equal((await run("probe", "--case=alone", file)).stdout, second.stdout);
      assert.match((await run("probe", "--case", "1", file)).stdout, /^=== case 1 /m);
      assert.equal((await run("probe", "--case", "4", file)).status, 1);
      assert.equal((await run("probe", "--case", "nope", file)).status, 1);
    });

    it("--terms a,b prints only program lines naming one of those predicates, and implies --program", async () => {
      const out = (await run("probe", "--terms", "on,clash", "--case", "3", file)).stdout;
      assert.match(out, /^program:\n(?: {2}.*\bon\(.*\n?)+$/m);
      const lines = out.split("\nprogram:\n")[1]!.split("\n").filter(Boolean);
      assert.ok(lines.length > 0 && lines.every((l) => /(?<!\w)(?:on|clash)\(/.test(l)));
      // generic lines are filtered out of the own program; --program=full lets a generic predicate through.
      assert.doesNotMatch((await run("probe", "--terms=clash", "--case", "3", file)).stdout, /clash\(P\)/);
      assert.match((await run("probe", "--terms=clash", "--program=full", "--case", "3", file)).stdout, /clash\(P\) :-/);
      assert.match((await run("probe", "--terms", ",", file)).stderr, /^reading probe: --terms wants predicate names, a,b, not "," \(see --help\)$/m);
    });

    it("a solve fixture is one case, its readings tagged with the fixture labels", async () => {
      const out = await run("probe", join(fixtures, "solve-clash.txt"));
      assert.equal(out.status, 0, out.stderr);
      assert.equal(out.stdout.match(/^===/gm)?.length, 1);
      assert.match(out.stdout, /^clash t:0\.0=s1 t:0\.1=s2 t:0\.2=s3 atom /m);
      assert.match(out.stdout, /^clash t:0\.0=s1 t:0\.3=s4 t:0\.4=s5 atom /m);
    });

    it("exits 1 on an unreadable file", async () => {
      assert.equal((await run("probe", join(dir, "missing.txt"))).status, 1);
    });

    it("prints every case and exits 1 when one crashed", async () => {
      // A solver result of a shape the code was not written for crashes each case; the first does not stop the second.
      const crashFile = join(dir, "probe-crash.txt");
      writeFileSync(crashFile, [ab("zahelan thomam vudurul vul."), "--- second", ab("zahelan vewobol vul.")].join("\n"));
      const solver = mock.method(clingo, "run", async () => ({ Result: "SATISFIABLE", Call: [{ Witnesses: [{ Value: 0 }] }] }));
      try {
        const out = await run("probe", crashFile);
        assert.equal(out.status, 1);
        assert.equal(out.stdout.match(/^===/gm)?.length, 2);
        assert.equal(out.stdout.match(/^error /gm)?.length, 2);
      } finally {
        solver.mock.restore();
      }
    });
  });
});

describe("reading CLI: party views", () => {
  const dir = mkdtempSync(join(tmpdir(), "reading-view-"));
  const actions = join(rootDir, "src", "interpret", "fixtures", "actions-wizard.txt");
  const question = ab("yel zanal el blar.");
  const turns = [ab("azozon: yalazun. zanal el blubogal."), ab("+ ahelan heard, ekozon saw", "ahelan"), ab("azozon: yahelan. zanal el bledohel.")];
  const reply = ab("alazun: zanal el bledohel.");
  const logFile = join(dir, "log.txt");
  writeFileSync(logFile, `${turns.join("\n")}\n`);
  const viewFile = join(dir, "view.txt");
  writeFileSync(viewFile, `${turns.join("\n")}\n? ${question}\n--- second\n${turns[0]}\n${reply}\n? ${question}\n`);

  it("a `+` line gives the turn before it its witnesses, in both readers; one before any turn throws", () => {
    const witnesses = [{ party: ab("ahelan"), how: "heard" }, { party: "ekozon", how: "saw" }];
    assert.deepEqual(parseConversation(turns.join("\n")).turns.map((t) => t.witnesses), [witnesses, undefined]);
    assert.deepEqual(parseProbe(turns.join("\n"))[0]!.turns.map((t) => t.witnesses), [witnesses, undefined]);
    assert.throws(() => parseConversation(ab("+ ahelan heard\nazozon: zanal.", "ahelan", "azozon", "zanal")), /line 1: a witness line needs a turn/);
    assert.throws(() => parseProbe(ab("azozon: zanal.\n+ ahelan smelt", "azozon", "zanal", "ahelan")), /line 2: a witness line is/);
  });

  it("log prints each turn's addressees and witnesses, text and JSON", async () => {
    const out = await run("log", logFile);
    assert.equal(out.status, 0, out.stderr);
    const [turn, gloss, ...facts] = out.stdout.split("\n");
    assert.equal(turn, `[0] ${turns[0]}`);
    assert.match(gloss!, /^ {2}gloss /);
    assert.deepEqual(facts.slice(0, 2), [ab("  addressed by call: alazun", "alazun"), ab("  witnesses ahelan heard, ekozon saw", "ahelan")]);
    assert.match(out.stdout, ab(/^ {2}addressed by call: ahelan$/m, "ahelan"));
    const json = JSON.parse((await run("log", "--json", logFile)).stdout);
    assert.deepEqual(json.turns[0].addressees, { by: "call", to: [{ kind: "call", party: ab("alazun"), turn: 0 }] });
    assert.deepEqual(json.turns[0].witnesses, [{ party: ab("ahelan"), how: "heard" }, { party: "ekozon", how: "saw" }]);
    assert.equal(json.turns[1].witnesses, undefined);
  });

  it("ask --as asks over the party's view, with each match's access and evidence; --actions reads action records", async () => {
    const out = await run("ask", "--as", ab("ahelan"), logFile, question);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, ab(/^match t:1\.0 \[0\] azozon$/m, "azozon"));
    assert.match(out.stdout, ab(/^match t:3\.0 \[1\] azozon$/m, "azozon"));
    assert.match(out.stdout, ab(/^ {2}access heard from azozon\n {2}evidence REPORTED from azozon$/m, "azozon"));
    const alazun = await run("ask", "--as", ab("alazun"), "--actions", actions, logFile, question);
    assert.equal(alazun.status, 0, alazun.stderr);
    assert.deepEqual(alazun.stdout.match(/^match .*$/gm), [ab("match t:1.0 [0] azozon", "azozon")]);
    const json = JSON.parse((await run("ask", "--json", "--as", "ekozon", logFile, question)).stdout);
    assert.deepEqual(json.map((m: { turn: number; access: string; evidence: unknown }) => [m.turn, m.access, m.evidence]), [[0, "saw", { kind: "added", channel: "MEMORY" }]]);
    assert.deepEqual(await run("ask", "--actions", actions, logFile, question), { status: 2, stdout: "", stderr: "reading ask: --actions needs --as (see --help)\n" });
  });

  it("view prints, per case and party, the turns the party has and the answers over its view", async () => {
    const out = await run("view", "--actions", actions, viewFile, ab("alazun"), "ekozon");
    assert.equal(out.status, 0, out.stderr);
    const [first, second] = out.stdout.split(/^(?==== )/m);
    const lines = first!.split("\n");
    assert.deepEqual(lines.slice(0, 6), [
      "=== case 1 (line 1)",
      ab("party alazun", "alazun"),
      `  [0] addressed from ${turns[0]}`,
      `  ? ${question}`,
      ab("    match t:1.0 [0] addressed from azozon, evidence REPORTED from azozon", "azozon"),
      "party ekozon",
    ]);
    assert.match(lines[6]!, ab(/^ {2}\[0\] saw from azozon: /, "azozon"));
    assert.match(first!, ab(/^ {4}match t:1\.0 \[0\] saw from azozon, evidence MEMORY$/m, "azozon"));
    assert.match(second!, /^=== second \(line 5\)$/m);
    assert.ok(second!.split("\n").includes(`  [1] said from ${reply}`), second);
    assert.match(second!, ab(/^ {4}match t:1\.1 \[1\] said from alazun, evidence own$/m, "alazun"));
    assert.ok(second!.includes(["\nparty ekozon", "  no turns", `  ? ${question}`, "    no match\n"].join("\n")), second);
    const json = (await run("view", "--json", "--case", "second", viewFile, ab("alazun"))).stdout.trim().split("\n").map((l) => JSON.parse(l));
    assert.equal(json.length, 1);
    assert.deepEqual(json[0].parties[0].entries, [{ turn: 0, access: "addressed", from: ab("azozon") }, { turn: 1, access: "said", from: ab("alazun") }]);
    assert.deepEqual(json[0].parties[0].questions[0].matches.map((m: { reading: string }) => m.reading), ["t:1.0", "t:1.1"]);
  });
});
describe("an exchange's file", () => {
  it("ask reads it: its target line is no turn, and its names stand from the first turn", async () => {
    const dir = mkdtempSync(join(tmpdir(), "exchange-"));
    const file = join(dir, "talk.txt");
    writeFileSync(file, ab("A:\nB:\nA: zayan vayebel dohol.\n> 1 2\nB: zohor vagowum.\n"));
    const asked = await run("ask", file, ab("yel zohor vagowum."));
    assert.equal(asked.stderr, "");
    assert.match(asked.stdout, /^match \S+ \[1\] B$/m);
    assert.match((await run("log", file)).stdout, /addressed by otherSpeaker: B/);
  });
});

