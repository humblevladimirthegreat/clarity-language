/**
 * Checks on a sentence's frames (ageben-spec.md#checks): each reads only the `family`, `key` and `values` of the
 * frames in the sentence's meaning view (`project`), never the parse tree. Each gives at most one finding per sentence.
 *
 * - `openList`: an open list (ending `-m`) on an occasion restrictor (`ham`, `hom`, `huam` …, more-occasions.md) or a
 *   binder (`zuam` …): the cases listed may not be all of them.
 * - `revisable`: a decision for now (`thoger`, want-and-decide.md#decision-revisability): isolate it behind an
 *   interface.
 * - `sketch`: a sketch plan (`thagor`, intention.md#plan): the implementer designs the details and reports them.
 * - `assumedConsent`: consent an affected person is assumed to give, nobody said it (`hwudar`, permission-consent.md#consent).
 */
import type { MeaningFrame } from "../realize/meaning.js";
import type { Check, CheckName, Finding, SpecRecord } from "./types.js";
import { ENDING } from "../parse/ending-jobs.js";
import { ROLE } from "../parse/role-jobs.js";

/** Every frame of the record's readings, those inside a frame's `inner` frames or `content` readings included. */
function* framesOf(record: SpecRecord): Generator<MeaningFrame> {
  function* walk(frames: readonly MeaningFrame[]): Generator<MeaningFrame> {
    for (const frame of frames) {
      yield frame;
      if (frame.inner) yield* walk(frame.inner);
      for (const reading of frame.content ?? []) yield* walk(reading.frames);
    }
  }
  for (const reading of record.meaning) yield* walk(reading.frames);
}

/** A check that gives one finding for each sentence with a frame `hit` accepts. */
const frameCheck =
  (check: CheckName, level: Finding["level"], hit: (frame: MeaningFrame) => boolean, message: (record: SpecRecord) => string): Check =>
  (_spec, records) =>
    records.filter((record) => [...framesOf(record)].some(hit)).map((record) => ({ check, level, ids: [record.id], message: message(record) }));

/**
 * An open list: an occasion restrictor or a binder that carries a join `series`, with the ending `-m`. Closed (`-l`)
 * and some-member (`-r`) lists are not, nor a binder with no series: a new member (`slot:newMember`, `dageram`) is
 * not a list.
 */
export const isOpenList = (frame: MeaningFrame): boolean =>
  (frame.family === "occasion" || frame.family === "binder") && frame.values["series"] !== undefined && frame.values["ending"] === ENDING.abstract;

/** A decision for now: `thoger`. */
export const isRevisable = (frame: MeaningFrame): boolean =>
  frame.family === "intention" && frame.key === "overlay:decision:stance" && frame.values["ending"] === ENDING.resume;

/** A sketch plan: `thagor`. */
export const isSketch = (frame: MeaningFrame): boolean =>
  frame.family === "intention" && frame.key === "overlay:plan:stance" && frame.values["ending"] === ENDING.resume;

/**
 * Consent: the say of someone the act affects (permission-consent.md#consent): the one it is done to (`d`) or the
 * recipient (`b`), or, with pair reach `e`, the owner or the person a work is about (`hwevam blalazun`). The doer's
 * own say (`z`: `hwuzer`, `hwozem`) is their choice, not an affected person's consent.
 */
const isConsent = (frame: MeaningFrame): boolean =>
  frame.family === "say" && (frame.values["part"] === ROLE.object || frame.values["part"] === ROLE.extraNoun || frame.values["reach"] === "e");

/** Assumed consent: a consent say word with the ending `-r`, a yes nobody said (`hwudar`, `hwudor`, `hwubar`, `hwevar`). */
export const isAssumedConsent = (frame: MeaningFrame): boolean => isConsent(frame) && frame.values["ending"] === ENDING.resume;

export const openList: Check = frameCheck(
  "openList",
  "note",
  isOpenList,
  (r) => `${r.id}: an open list (-m): the cases listed may not be all; say what holds in the rest, or close the list (-l)`,
);

export const revisable: Check = frameCheck(
  "revisable",
  "note",
  isRevisable,
  (r) => `${r.id}: a decision for now (thoger): isolate it behind an interface so it can change`,
);

export const sketch: Check = frameCheck(
  "sketch",
  "note",
  isSketch,
  (r) => `${r.id}: a sketch plan (thagor): the implementer designs the details and reports them`,
);

export const assumedConsent: Check = frameCheck(
  "assumedConsent",
  "warn",
  isAssumedConsent,
  (r) => `${r.id}: consent is assumed (-r), not asked: confirm the affected person may be assumed to agree`,
);

/** The four frame checks, by name. */
export const frameChecks = { openList, revisable, sketch, assumedConsent } satisfies Partial<Record<CheckName, Check>>;
