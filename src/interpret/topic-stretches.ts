/**
 * Topic stretches: the runs of sentences one topic governs (topic.md#topic), read from the readings' own links and
 * terms, never from the parse tree (docs/meta/interpreter.md#parse-or-reading). The mind map and the syntax
 * highlighting share it. Browser-safe: no Node APIs and no tables (docs/meta/code-layout.md#browser-entries).
 */
import type { FormInventory } from "../forms/inventory.js";
import { topicEffect } from "../parse/linkers.js";
import type { Detail, Frame, Link, Reading, StanceList, Term } from "./types.js";

/** The topic a stretch is said under: the link that set it, with its root and, on a return, its sense label. */
export type StretchTopic = { link: Link; root?: string; label?: string };

/**
 * One run of top-level readings under one topic, in text order. `topic` is null before the first topic and after a
 * clearing linker. `pronouns` holds the topic pronouns (`sort: "topic"`) said in the stretch, nested readings included,
 * quotes not (a quoted topic pronoun is the quoted speaker's topic, topic.md#topic-pronoun).
 */
export type TopicStretch = { topic: StretchTopic | null; readings: Reading[]; pronouns: Term[]; opened?: StretchOpening };

/**
 * What opened a stretch: an introducing word, a return, or a clearing linker, with the link of the word that did it.
 * Absent on a first stretch that opens with no topic word.
 */
export type StretchOpening = { kind: "introduce" | "return" | "clear"; link: Link };

/**
 * The topic a link sets, if it sets one: a topic word is a `unit:linker` link that carries its noun's `root` and
 * `ending`, and the mention marker before a topic span is a `topic` link with the marker's root and ending (the logic
 * of `topicOf` in src/spec/ir.ts).
 */
function topicRoot(link: Link): string | undefined {
  const root = link.values?.["root"];
  const ending = link.values?.["ending"];
  if (root === undefined || ending === undefined) return undefined;
  return link.kind === "topic" || link.key === "unit:linker" ? root : undefined;
}

type Effect = StretchOpening | undefined;

/**
 * What a top-level reading does to the topic. Its sentence linker decides by its own word (`topicEffect`); a `-r`
 * linker that resumes a published linker carries that linker's `gloss` and no root or label (`xodur` after `xodum`), so
 * it sets nothing. With no topic-setting linker, a `topic` link with a root introduces.
 */
function effectOf(reading: Reading, inventory: FormInventory): Effect {
  const linker = reading.links.find((link) => link.key === "unit:linker");
  const word = linker?.words[0];
  if (linker && word) {
    const effect = topicEffect(word, inventory);
    if (effect === "introduce") return { kind: "introduce", link: linker };
    if (effect === "clear") return { kind: "clear", link: linker };
    if (effect === "return" && (linker.values?.["root"] !== undefined || linker.values?.["label"] !== undefined)) return { kind: "return", link: linker };
  }
  const marker = reading.links.find((link) => link.kind === "topic" && topicRoot(link) !== undefined);
  return marker ? { kind: "introduce", link: marker } : undefined;
}

/** A link's topic: its root (as `topicOf` reads it) and its label, where it carries them. */
function topicFrom(link: Link): StretchTopic {
  const root = topicRoot(link);
  const label = link.values?.["label"];
  return { link, ...(root !== undefined ? { root } : {}), ...(label !== undefined ? { label } : {}) };
}

/** The latest earlier stretch whose topic a return names: by `root` first, then by `label`. */
function returnedTo(stretches: TopicStretch[], link: Link): StretchTopic | undefined {
  const root = link.values?.["root"];
  const label = link.values?.["label"];
  const topics = stretches.flatMap((stretch) => (stretch.topic ? [stretch.topic] : [])).reverse();
  if (root !== undefined) {
    const byRoot = topics.find((topic) => topic.root === root);
    if (byRoot) return byRoot;
  }
  return label !== undefined ? topics.find((topic) => topic.label === label) : undefined;
}

/** A nested reading inside a quote or a cite: its id carries a `/q` step. */
const quoted = (reading: Reading): boolean => /\/q\d/.test(reading.id);

/** Every topic pronoun term the readings hold, nested readings included and quotes not, each once, in walk order. */
function topicPronouns(readings: Reading[]): Term[] {
  const out: Term[] = [];
  const seen = new Set<object>();
  const once = (item: object): boolean => {
    if (seen.has(item)) return false;
    seen.add(item);
    return true;
  };
  const visitTerm = (term: Term | undefined): void => {
    if (!term || !once(term)) return;
    switch (term.kind) {
      case "pronoun":
        if (term.sort === "topic") out.push(term);
        break;
      case "clause":
        visitReading(term.reading);
        return;
      case "quote":
        term.details?.forEach(visitDetail);
        term.frames?.forEach(visitFrame);
        return;
      case "list":
        term.members.forEach(visitTerm);
        for (const part of term.parts) {
          part.members.forEach(visitTerm);
          part.shared?.forEach(visitDetail);
          part.details?.forEach(visitDetail);
        }
        if (term.bound) visitDetail(term.bound);
        term.sharedDetails?.forEach(visitDetail);
        term.frames?.forEach(visitFrame);
        return;
      case "literal":
        term.content?.forEach(visitReading);
        break;
    }
    if ("details" in term) term.details?.forEach(visitDetail);
    if ("frames" in term) term.frames?.forEach(visitFrame);
  };
  const visitDetail = (detail: Detail): void => {
    if (!once(detail)) return;
    detail.content?.forEach(visitReading);
    visitTerm(detail.hosted);
    detail.details?.forEach(visitDetail);
    detail.frames?.forEach(visitFrame);
  };
  const visitFrame = (frame: Frame): void => {
    if (!once(frame)) return;
    visitTerm(frame.party);
    frame.content?.forEach(visitReading);
    visitTerm(frame.hosted);
    frame.inner?.forEach(visitFrame);
    frame.details?.forEach(visitDetail);
    frame.occasions?.forEach(visitDetail);
  };
  const visitStanceList = (list: StanceList): void => {
    list.inner?.forEach(visitFrame);
    list.details?.forEach(visitDetail);
  };
  const visitReading = (reading: Reading): void => {
    if (quoted(reading) || !once(reading)) return;
    reading.frames.forEach(visitFrame);
    reading.stanceLists?.forEach(visitStanceList);
    const claim = reading.claim;
    [claim.verb, ...Object.values(claim.roles), ...claim.predicate, claim.clauses].forEach(visitTerm);
    claim.details.forEach(visitDetail);
  };
  readings.forEach(visitReading);
  return out;
}

/**
 * A passage's topic stretches, from its top-level readings in text order (topic.md#topic). An introducing `/x/` word
 * (or a topic span's mention marker) opens a stretch on its own topic; a `-r` return opens one on the latest earlier
 * topic with the same root or label, or on its own topic when none matches (a return to an earlier verb or adjective);
 * `xevewom`, `xavedam` and a sentence-initial `xan` / `xun` open one with no topic. Every other sentence stays in the
 * stretch before it. The first stretch has no topic until one is set; no readings give no stretches.
 */
export function topicStretches(readings: Reading[], inventory: FormInventory): TopicStretch[] {
  const stretches: TopicStretch[] = [];
  const open = (topic: StretchTopic | null, opened: StretchOpening): void => {
    const last = stretches.at(-1);
    // The first stretch takes the first sentence's topic rather than standing empty before it.
    if (last && last.readings.length === 0) Object.assign(last, { topic, opened });
    else stretches.push({ topic, readings: [], pronouns: [], opened });
  };
  for (const reading of readings) {
    const effect = effectOf(reading, inventory);
    if (stretches.length === 0) stretches.push({ topic: null, readings: [], pronouns: [] });
    if (effect?.kind === "introduce") open(topicFrom(effect.link), effect);
    else if (effect?.kind === "return") open(returnedTo(stretches, effect.link) ?? topicFrom(effect.link), effect);
    else if (effect?.kind === "clear") open(null, effect);
    stretches.at(-1)!.readings.push(reading);
  }
  for (const stretch of stretches) stretch.pronouns = topicPronouns(stretch.readings);
  return stretches;
}
