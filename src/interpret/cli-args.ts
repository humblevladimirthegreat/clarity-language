/**
 * The `reading` CLI's arguments (docs/meta/code-layout.md#script-arguments). scripts/lib/run-bundled.mjs loads this
 * file from the sources for `--help`, so it imports only the helper.
 */
import { defineCli } from "../define-cli.mjs";
import type { Parsed } from "../define-cli.mjs";

const wholeNumber = (value: string) => /^\d+$/.test(value) || "a whole number";
const predicateNames = (value: string) => value.split(",").some((name) => name.trim() !== "") || "predicate names, a,b";

const file = { name: "file", help: "the conversation, one turn per line (see above)" } as const;
const probeFile = { name: "file", help: "the probe file, one case or several (see above)" } as const;
const question = { name: "question", help: "the Ageben question" } as const;
const windowFlag = {
  type: "string",
  value: "N",
  check: wholeNumber,
  help: "parse each new turn with only the N turns before it (default: the whole transcript)",
} as const;
const possible = { type: "boolean", help: "ask whether it could be so (couldBe), not whether it follows" } as const;
const defaults = { type: "boolean", help: "everyday defaults for open universals" } as const;
const closed = { type: "boolean", help: "the unsaid is false" } as const;
const chooseCase = { type: "string", value: "N|LABEL", help: "run only the Nth case (1-based), or the case with that label" } as const;
const actionsHelp = "the action descriptions (actions-wizard.txt format) a view reads narrated\ntellings by";
const unreadable = "FILE cannot be read, or a witness line in it is malformed";

/** How a conversation FILE is read, shared by the commands that read one. */
const conversationText = `FILE is a conversation: one turn per line, an optional \`Name:\` sets the speaker, \`#\` lines and blanks
skipped. A line \`+ alazun heard, ahelan saw\` right after a turn gives that turn its witnesses (who overheard
it, who saw what it reports). A line that does not parse goes to stderr and is skipped.`;

/** How a probe FILE is read, shared by `probe` and `view`. */
const probeText = `FILE holds independent cases, each its own log: a line starting \`---\` starts one (the rest of the line
is its label); turn lines as \`log\` reads them; \`? text\` asks with follows, \`?~ text\` with couldBe. A solve
fixture (\`@ id\` tags the next turn, \`= English\` skipped) is one case; so is a file with no \`---\` line.`;

export const cli = defineCli({
  summary: `Prints the interpreter's readings of Ageben text, or through a command, of a conversation file.
With no command: each input, then one block per reading (nested readings indented): frames, scope order,
claim, links, unread. The commands read a conversation file: its log, the readings that answer a question,
a party's view, and the solver's verdicts, clashes and what stands.`,
  flags: {
    json: { type: "boolean", help: "print the readings as JSON, each LexWord reduced to its position and text\n(one input: an object; several: an array)" },
    file: { type: "string", value: "PATH", help: "also read one input per line from PATH" },
  },
  args: [{ name: "text", variadic: true, optional: true, help: "one Ageben input each; - (or none, with piped stdin) reads one input per line\nfrom stdin" }],
  exits: { 1: "an input does not read" },
  commands: {
    log: {
      summary: `Prints a conversation FILE's log: each turn with its gloss, addressees, witnesses and readings.
Each turn: its speaker, text, gloss, whom it is addressed to and by what (\`call\`, \`lastCall\`,
\`otherSpeaker\`), its witnesses, and its readings.
${conversationText}`,
      flags: {
        json: { type: "boolean", help: "print the log as JSON: its turns with their readings, and the rejected lines" },
        window: windowFlag,
      },
      args: [file],
      exits: { 1: unreadable },
    },
    ask: {
      summary: `Prints each reading in a conversation FILE's log that answers a question.
Each match: its speaker, bound blanks, frame path (outermost first), unsettled pairs, switches used, then
the glosses of the question and of the sentence. No match prints \`no match\`.
${conversationText}`,
      flags: {
        json: { type: "boolean", help: "print the matches as JSON" },
        widen: { type: "boolean", help: "switch on widening (each match names the switches it used)" },
        infer: { type: "boolean", help: "switch on inference (each match names the switches it used)" },
        grouped: {
          type: "boolean",
          help: "print the structural search's grouped view instead: each heading with its count, each\nmatch's sentence, answer, steps and labels, then Not read and the counts by owner,\nby hand and in force (docs/meta/structural-search.md; widen and infer on)",
        },
        window: windowFlag,
        as: {
          type: "string",
          value: "PARTY",
          help: "ask over that speaker key's view only, and add each match's access and the\nevidence the party would mark",
        },
        actions: { type: "string", value: "FILE", help: `with --as: ${actionsHelp}` },
      },
      args: [file, question],
      exits: { 1: [unreadable, "the question does not parse or holds no sentence", "the --actions FILE cannot be read"] },
    },
    view: {
      summary: `Prints each party's view of a probe FILE's cases, and the answers to its questions over that view.
Per case and party: each turn the party has, as \`[turn] access from speaker: text\`, then each \`?\` question
answered over that party's view: each match's turn, access, evidence and any unseen antecedent turns.
${probeText}`,
      flags: {
        json: { type: "boolean", help: "print one JSON object per line per case" },
        case: chooseCase,
        actions: { type: "string", value: "FILE", help: actionsHelp },
      },
      args: [probeFile, { name: "party", variadic: true, help: "a speaker key whose view to print" }],
      exits: { 1: ["FILE cannot be read", "--case names no case in FILE", "the --actions FILE cannot be read"] },
    },
    solve: {
      summary: `Asks the solver whether a question follows from a conversation FILE's log, or fills its blank.
Prints the verdict, the reply, why (each deciding reading with its turn), switches used, and readings left out
of the program. A fill question (zar, dar, zer, gar, thahum blar, ...) goes to the fill job (--possible: a
filler in some world): the verdict, the reply, each filler as \`term[, term] — why: [at] speaker: text\`,
switches, left.
${conversationText}`,
      flags: {
        json: { type: "boolean", help: "print the answer as JSON, with its reply (a fill question: the FillAnswer)" },
        possible,
        defaults,
        closed,
        as: { type: "string", value: "PARTY", help: "who asks: a speaker key; default the file's last speaker" },
        window: windowFlag,
      },
      args: [file, question],
      exits: { 1: [unreadable, "the question does not parse or holds no sentence", "the solver refuses the question"] },
    },
    clashes: {
      summary: `Prints each smallest clash in a conversation FILE's log, with its readings.
${conversationText}`,
      flags: {
        json: { type: "boolean", help: "print the clashes as JSON" },
        "give-up": { type: "boolean", help: "also print a smallest set of readings to give up" },
        window: windowFlag,
      },
      args: [file],
      exits: { 1: [unreadable, "the solver refuses the log"] },
    },
    stands: {
      summary: `Prints what stands in a conversation FILE's log: each reading in, out or undecided.
Then the attacks, and the extensions.
${conversationText}`,
      flags: {
        json: { type: "boolean", help: "print the result as JSON" },
        semantics: { type: "string", value: "NAME", choices: ["grounded", "stable", "preferred"], default: "grounded", help: "the argumentation semantics" },
        window: windowFlag,
      },
      args: [file],
      exits: { 1: [unreadable, "the solver refuses the log"] },
    },
    probe: {
      summary: `Runs the solver on each case of a probe FILE on its own, with the case's questions.
Per case: turns that did not parse, left, notes, each smallest clash or \`no clash\`, each question's verdict,
because, switches and left. A fill question goes to the fill job, \`?~\` brave. A failing case is reported
and the others still run.
${probeText}`,
      flags: {
        json: { type: "boolean", help: "print one JSON object per line per case" },
        program: {
          type: "string",
          value: "full",
          bare: "own",
          choices: ["full"],
          help: "add the case's own program lines, not the generic rules every program shares\n(--program=full keeps them); for debugging one case or confirming a new row's\nterms; batch probes run without it",
        },
        terms: { type: "string", value: "a,b", check: predicateNames, help: "keep only program lines naming one of those predicates (implies --program)" },
        case: chooseCase,
        possible: { type: "boolean", help: "ask `?` questions with couldBe too, and a fill question for a filler in\nsome world" },
        defaults,
        closed,
      },
      args: [probeFile],
      exits: { 1: ["FILE cannot be read", "--case names no case in FILE"] },
    },
  },
});

/** The command line of one command (`undefined`: the default reading of Ageben text). */
export type CommandLine<C extends string | undefined> = Extract<Parsed<typeof cli.spec>, { command: C }>;
