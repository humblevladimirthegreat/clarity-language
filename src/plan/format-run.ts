/** What a run does as the lines a person reads, while it goes on and at its end (docs/meta/plan-executor.md#command). Browser-safe: no Node APIs. */
import { assertNever } from "../assert.js";
import { count, list, quoted } from "./format-rehearsal.js";
import type { Put } from "./driver.js";
import type { StateId } from "./machine.js";
import type { LeftUndone, RecordLine, RunEnd } from "./record.js";

/** An application's own text on one line, with no character that could move the cursor over what the person is asked. */
const plain = (text: string): string => text.replace(/[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}\s]+/gu, " ").trim();

/**
 * The lines for a line of the record. A lookup's own call has none, nor has a question, which the person is asked, nor
 * what the end says. `words` gives the plan's words for a state.
 */
export function formatRunLine(line: RecordLine, words: (at: StateId) => string): string[] {
  switch (line.kind) {
    case "run":
      return [line.approval === undefined ? "Not approved: asks before each call that no rule allows." : `Approved by the code ${line.approval}.`];
    case "call": {
      if (line.query) return [];
      const { application, name, args, unreadRules = [] } = line.call;
      const given = Object.entries(args).map(([param, value]) => `${param}: ${value}`);
      return [`${application} ${name}${given.length ? ` (${plain(given.join(", "))})` : ""}`, ...unreadRules.map((r) => `  a rule could not be read, and may ban this: ${quoted(r.text)} (${r.why.join("; ")})`)];
    }
    case "result":
      return [`  ${line.found}: ${plain(line.result)}${line.why === undefined ? "" : ` (${plain(line.why)})`}`];
    case "went": {
      const { at, way, why, members, answers } = line;
      if (way === "done") return [];
      const said = members ? list(members) || "none" : answers ? list(Object.values(answers)) : `${way === "cannot-tell" ? "nobody can tell" : way}${why === undefined ? "" : `: ${why}`}`;
      return [`${quoted(words(at))}: ${plain(said)}`];
    }
    case "answer":
    case "question":
    case "reply":
    case "ended":
      return [];
    default:
      return assertNever(line, "record line");
  }
}

/** A question to the person, in English and in `ageben` when it has one, its choices by their numbers. `again`: the last reply answered nothing. */
export const formatPut = ({ english, choices }: Put, ageben: string | undefined, again: boolean): string[] => [
  ...(again ? ["That is no answer to this:"] : []),
  plain(english),
  ...(ageben === undefined ? [] : [`  ${quoted(plain(ageben))}`]),
  ...choices.map((c, i) => `  ${i + 1}  ${plain(c)}`),
  choices.length ? "A number, or a reply in Ageben:" : "A reply in Ageben:",
];

function whyUndone({ why, part, members, reason, after }: LeftUndone): string {
  const because = reason === undefined ? "" : `: ${plain(reason)}`;
  const which = [...(part === undefined ? [] : [quoted(part)]), ...(members ? [`for ${plain(list(members))}`] : [])].join(" ");
  const of = which && ` (${which})`;
  switch (why) {
    case "refused":
      return `refused${of}${because}`;
    case "cannot-tell":
      return `nobody can tell whether to do it${of}${because}`;
    case "deadline":
      return `its time was up${of}${because}`;
    case "stopped":
      return `not begun, since sentence ${after} was not done`;
    case "ended":
      return reason === undefined ? "not begun, since the run was ended" : `the run was ended here${of}${because}`;
    default:
      return assertNever(why, "reason a sentence was left undone");
  }
}

const ENDS = { done: "Done", "not-done": "Not done", ended: "Ended early" } as const;

/** How a run ended: each sentence left undone with why, and what its results came to. */
export const formatEnd = ({ end, undone, acts, notConfirmed, contradicted }: RunEnd): string[] => [
  `${ENDS[end]}, with ${count(acts, "call")} that act${acts === 1 ? "s" : ""}.`,
  ...undone.map((u) => `  sentence ${u.number} ${quoted(u.words)}: ${whyUndone(u)}`),
  `Results not confirmed: ${notConfirmed}.${contradicted ? ` Contradicted: ${contradicted}.` : ""}`,
];
