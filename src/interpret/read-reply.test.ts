/** Reader tests for short replies and replies of `/w/` words alone (fill-ask-jobs.md#short-replies), split from read.test.ts. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parse } from "../parse/index.js";
import { loadDefaultTables } from "../parse/default-tables.js";
import { verblessClaim } from "../parse/verbless.js";
import { memberJob, memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, SERIES } from "../grammar/jobs.generated.js";
import type { Ending } from "../parse/types.js";
import { coverage } from "./coverage.js";
import { buildLog } from "./log.js";
import { readParse } from "./read.js";
import { sameReadings } from "./equal.js";
import { replyPredicates, type ReplyPredicate } from "./read-reply.js";
import { carriedOf } from "./reply-record.js";
import type { Detail, Frame, Reading, Term } from "./types.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { ab } from "../ageben-marks.js";

const tables = loadDefaultTables();
/** The words of the expected texts that are spelled like English, by their ending, so that a trade of the endings moves them too. */
const [hal, gal, gul, vul, al, el] = ["ha", "ga", "gu", "vu", "a", "e"].map((stem) => onEnding(stem, ENDING.concrete));

describe("reader: a reply of /w/ words alone", () => {
  /** The reply's reading (the second sentence), with its parse covered: every word placed once. */
  function reply(text: string): Reading {
    const result = parse(text, tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled], [[], []]);
    return readings.at(-1)!;
  }

  /** Each detail of a reading's claim, through terms and details, as `kind word {sub-details} (frames)`. */
  function details(reading: Reading): string[] {
    const show = (d: Detail): string =>
      [`${d.kind} ${d.words[0]?.raw}`, ...(d.details ?? []).map((s) => `{${show(s)}}`), ...(d.frames ?? []).map((f) => `(${f.words[0]?.raw})`)].join(" ");
    const { claim } = reading;
    const terms = [claim.verb, ...Object.values(claim.roles), ...claim.predicate];
    return [...terms.flatMap((t) => (t && "details" in t ? (t.details ?? []) : [])), ...claim.details].map(show);
  }

  it(ab("fill-ask-jobs.md#short-replies: `wal.` fills a `war` blank where it stood, on the adjective it grades"), () => {
    const reading = reply(ab("yel war guzemel zazozon. wal."));
    assert.deepEqual(reading.frames, []);
    assert.deepEqual(details(reading), [ab("adjective guzemel (wal)", "guzemel", "wal")]);
    assert.equal(reading.links.find((l) => l.kind === "answer")?.to, "t:0.0");
  });

  it(ab("fill-ask-jobs.md#short-replies: `welazem.` after a verbless claim grades its predicate adjective"), () => {
    const reading = reply(ab("yel zodozel gelazem. welazem."));
    assert.deepEqual(details(reading), [ab("adjective gelazem {degree welazem}", "gelazem", "welazem")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: `welazem.` grades the one gradable word of the clause before"), () => {
    const reading = reply(ab("zazozon vowurol hadurom. welazem."));
    assert.deepEqual(details(reading), [ab("adverb hadurom {degree welazem}", "hadurom", "welazem")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: after a reply, `welazem.` grades the one gradable word of the clause it rebuilt"), () => {
    const reading = reply(ab("zazozon vowurol hadurom. zodozel. welazem."));
    assert.deepEqual(details(reading), [ab("adverb hadurom {degree welazem}", "hadurom", "welazem")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: a reply after a reply of `/w/` words alone builds on the sentence as that reply left it"), () => {
    const added = reply(ab("yel zazozon guzemel. wal. hanurul."));
    assert.deepEqual(details(added), [ab("adjective guzemel (wal)", "guzemel", "wal"), ab("adverb hanurul", "hanurul")]);
    const graded = reply(ab("yel zazozon guzemel. wal. wamezem."));
    assert.deepEqual(details(graded), [ab("adjective guzemel {degree wamezem} (wal)", "guzemel", "wamezem", "wal")]);
    const swapped = reply(ab("yel zazozon guzemel. welazem. wamezem."));
    assert.deepEqual(details(swapped), [ab("adjective guzemel {degree wamezem}", "guzemel", "wamezem")]);
    const other = reply(ab("zazozon vowurol hadurom. welazem. zalazun."));
    assert.deepEqual(details(other), [ab("adverb hadurom {degree welazem}", "hadurom", "welazem")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: after the `/w/` word that fills a `war` blank, a reply fills no blank and adds to the answered sentence"), () => {
    const added = reply(ab("yel war guzemel zazozon. wal. hanurul."));
    assert.deepEqual(details(added), [ab("adjective guzemel (wal)", "guzemel", "wal"), ab("adverb hanurul", "hanurul")]);
    assert.equal(added.links.find((l) => l.kind === "answer"), undefined);
  });

  it(ab("fill-ask-jobs.md#short-replies: after a clause join, `welazem.` grades the one gradable word in whichever member holds it"), () => {
    const first = reply(ab("zazozon vowurol hadurom xam zalazun veruvol. welazem."));
    assert.equal(first.claim.verb?.kind === "thing" ? first.claim.verb.head.raw : undefined, ab("vowurol"));
    assert.deepEqual(details(first), [ab("adverb hadurom {degree welazem}", "hadurom", "welazem")]);
    const second = reply(ab("zazozon vowurol xam zalazun veruvol hadurom. welazem."));
    assert.equal(second.claim.verb?.kind === "thing" ? second.claim.verb.head.raw : undefined, ab("veruvol"));
    assert.deepEqual(details(second), [ab("adverb hadurom {degree welazem}", "hadurom", "welazem")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: `welazem.` after a clause join with a gradable word in two members has no host"), () => {
    assert.throws(() => parse(ab("zazozon vowurol hadurom xam zalazun veruvol hadurom. welazem."), tables), ab(/hadurom, hadurom before/, "hadurom, hadurom"));
  });

  it(ab("fill-ask-jobs.md#short-replies: a reply's `/ɡ/` replaces the claim's predicate, which a later `welazem.` grades"), () => {
    const reading = reply(ab("zodozel gelazem. guzemel. welazem."));
    assert.deepEqual(details(reading), [ab("adjective guzemel {degree welazem}", "guzemel", "welazem")]);
  });

  it("very-and-slightly.md: a degree reply replaces the degree word its host has", () => {
    const reading = reply(ab("zodozer welazem gelazem. wamezem."));
    assert.deepEqual(details(reading), [ab("adjective gelazem {degree wamezem}", "gelazem", "wamezem")]);
  });

  it("fill-ask-jobs.md#short-replies: the earlier sentence's detail stays as it was said", () => {
    const readings = readParse(parse(ab("zazozon vowurol hadurom. welazem."), tables), { tables });
    assert.deepEqual(details(readings[0]!), [ab("adverb hadurom", "hadurom")]);
  });

  /** Each frame of a reading, as `key word {details}`. */
  function frames(reading: Reading): string[] {
    return reading.frames.map((f) => [`${f.key} ${f.words[0]?.raw}`, ...(f.details ?? []).map((d) => `{${d.kind} ${d.words[0]?.raw}}`)].join(" "));
  }

  it(ab("fill-ask-jobs.md#short-replies: the `/th/` word a lone `welazem.` grades comes into the reply, graded"), () => {
    const readings = readParse(parse(ab("zazozon vowurol thebam. welazem."), tables), { tables });
    assert.deepEqual(frames(readings[1]!), [ab("overlay:evidential:stance thebam {degree welazem}", "thebam", "welazem")]);
    assert.deepEqual(details(readings[1]!), []);
    assert.deepEqual(frames(readings[0]!), [ab("overlay:evidential:stance thebam", "thebam")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: a lone `welazem.` grades a MAY word, the one gradable word of a clause with no claim"), () => {
    const reading = reply(ab("zazozon vowurol thomam. welazem."));
    assert.deepEqual(frames(reading), [ab("overlay:may:stance thomam {degree welazem}", "thomam", "welazem")]);
  });

  it("fill-ask-jobs.md#short-replies: after a reply, the graded `/th/` word comes from the sentence that said it", () => {
    const reading = reply(ab("zazozon vowurol thebam. zodozel. welazem."));
    assert.deepEqual(frames(reading), [ab("slot:newMember zodozel", "zodozel"), ab("overlay:evidential:stance thebam {degree welazem}", "thebam", "welazem")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: after a verbless claim, `welazem.` grades the predicate, and the MAY word does not carry"), () => {
    const reading = reply(ab("yel zodozel gelazem thomam. welazem."));
    assert.deepEqual(frames(reading), [ab("slot:newMember zodozel", "zodozel")]);
    assert.deepEqual(details(reading), [ab("adjective gelazem {degree welazem}", "gelazem", "welazem")]);
  });
});

describe("reader: a short reply rebuilds the clause of the sentence before", () => {
  /** The verb, roles, predicate, details and frames of a reading, as their words. */
  function shape(reading: Reading): string {
    const word = (term: Term | undefined): string => (!term ? "-" : term.kind === "thing" ? term.head.raw : "word" in term ? term.word.raw : term.kind);
    const { claim } = reading;
    const roles = CLAIM_ROLES.filter((r) => claim.roles[r]).map((r) => `${memberText("form.roleLetter", r)}:${word(claim.roles[r])}`);
    const pred = claim.predicate.map((t) => `g:${word(t)}`);
    const details = claim.details.map((d) => `h:${d.words[0]?.raw}`);
    const frames = reading.frames.map((f) => `[${f.words[0]?.raw}]`);
    return [...frames, `v:${word(claim.verb)}`, ...roles, ...pred, ...details].join(" ");
  }
  /** The last sentence's reading of a text, with its parse covered. */
  function last(text: string): Reading {
    const result = parse(text, tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled], [[], []]);
    return readings.at(-1)!;
  }

  const cases: [string, string, string][] = [
    ["a filler goes where the blank is", ab("yel har zahelan vowurol. hanurul."), ab("v:vowurol z:zahelan h:hanurul", "vowurol", "zahelan", "hanurul")],
    ["a restrictor fills a restrictor blank", ab("yel har zahelan vowurol. hal."), ab(`[${hal}] v:vowurol z:zahelan`, "vowurol", "zahelan")],
    ["after a yes/no question, the reply states", ab("yel zahelan vowurol. har."), ab("[har] v:vowurol z:zahelan", "har", "vowurol", "zahelan")],
    ["a stance word covers the clause; the act word does not carry", ab("yel zodozel gelazem. thomam."), ab("[thomam] [zodozel] v:- z:zodozel g:gelazem", "thomam", "zodozel", "gelazem")],
    ["an /h/ word is added", ab("zazozon vowurol. hadurom."), ab("v:vowurol z:zazozon h:hadurom", "vowurol", "zazozon", "hadurom")],
    ["a *should* a question asks about carries", ab("yel zazozon vowurol thobathel. hanurul."), ab("[thobathel] v:vowurol z:zazozon h:hanurul", "thobathel", "vowurol", "zazozon", "hanurul")],
    ["a *should* that is stated does not carry", ab("zazozon vowurol thobathel. hanurul."), ab("v:vowurol z:zazozon h:hanurul", "vowurol", "zazozon", "hanurul")],
    ["the reply's own *should* takes the place of the asked one", ab("yel zazozon vowurol thobathel. hanurul thawethel."), ab("[thawethel] v:vowurol z:zazozon h:hanurul", "thawethel", "vowurol", "zazozon", "hanurul")],
    ["a *should* in a list with MAY does not carry without it", ab("yel zazozon vowurol thobathel thomam thel. hanurul."), ab("v:vowurol z:zazozon h:hanurul", "vowurol", "zazozon", "hanurul")],
    ["a *should* carries where the reply denies a predicate", ab("yel zazozon gelazem thobathel. vul."), ab("[thobathel] v:- z:zazozon g:list", "thobathel", "zazozon")],
    ["a polar word has no clause and is skipped", ab("yel zahelan vowurol. yuol. hur."), ab("[hur] v:vowurol z:zahelan", "hur", "vowurol", "zahelan")],
    ["a restrictor replaces the restrictor", ab("zahelan vowurol hal. har."), ab("[har] v:vowurol z:zahelan", "har", "vowurol", "zahelan")],
    ["a chain builds on the clause the reply before rebuilt", ab("zazozon vowurol. hadurom. hanurul."), ab("v:vowurol z:zazozon h:hanurul h:hadurom", "vowurol", "zazozon", "hanurul", "hadurom")],
    ["a noun in a filled role replaces it, with its binder", ab("zazozon dodozel vayebel. dogozel."), ab("[dogozel] v:vayebel z:zazozon d:dogozel", "dogozel", "vayebel", "zazozon")],
    ["a noun in an empty role is added", ab("zazozon varuyol. balazun."), ab("v:varuyol z:zazozon b:balazun", "varuyol", "zazozon", "balazun")],
    ["a /ɡ/ predicate replaces the predicate", ab("zodozer gelazem. gamezem."), ab("v:- z:zodozer g:gamezem", "zodozer", "gamezem")],
    ["the reply's own act word applies", ab("zahelan vowurol. yel hanurul."), ab("[yel] v:vowurol z:zahelan h:hanurul", "yel", "vowurol", "zahelan", "hanurul")],
    [ab("a lone verb fills a var blank", "var"), ab("yel var zazozon. vowurol."), ab("v:vowurol z:zazozon", "vowurol", "zazozon")],
    ["a command reply reuses the command before", ab("yol zazozon vowurol. yol hadurom."), ab("[yol] v:vowurol z:zazozon h:hadurom", "yol", "vowurol", "zazozon", "hadurom")],
    ["a command after a statement is an unsaid act", ab("zazozon vowurol. yol hadurom."), ab("[yol] v:- h:hadurom", "yol", "hadurom")],
    ["a lone clause join is kept", ab("zazozon vowurol. xal."), "v:-"],
    ["a lone topic word is kept", ab("zazozon vowurol. xanar."), "v:-"],
    ["a lone sake word is kept", ab("zazozon vowurol. thomam thobathumum."), ab("[thomam] [thobathumum] v:-", "thomam", "thobathumum")],
    ["a subject and an intention adverb with nothing before is a bare *can't*", ab("zazozon hodaxol."), ab("[hodaxol] v:- z:zazozon", "hodaxol", "zazozon")],
    ["a hook's blank goes with its hook (fill-ask-jobs.md#where)", ab("yel el blar zazozon vowurol. el blohahal."), ab(`[blohahal] v:vowurol z:zazozon h:${el}`, "blohahal", "vowurol", "zazozon")],
    ["a blank a describing word hosts goes with that word (fill-ask-jobs.md#how)", ab("yel hewem blar zazozon vowurol. hewem blalazun."), ab("v:vowurol z:zazozon h:hewem", "vowurol", "zazozon", "hewem")],
  ];
  it("fill-ask-jobs.md#short-replies: each short reply rebuilds the clause before", () => {
    assert.deepEqual(
      cases.map(([name, text]) => [name, shape(last(text))]),
      cases.map(([name, , want]) => [name, want]),
    );
  });

  it(ab("fill-ask-jobs.md#short-replies: a reply of `om` + `bl-` alone takes the place of the one `om` + `bl-` before it"), () => {
    /** The users a reading names, each as its noun, hook and user, with the binder frames beside them. */
    const users = (reading: Reading): string[] => {
      const out: string[] = reading.frames.map((f) => `[${f.words[0]?.raw}]`);
      for (const term of Object.values(reading.claim.roles)) {
        const details = term.kind === "thing" ? term.details : term.kind === "list" && term.join ? (term.sharedDetails ?? []) : [];
        const said = term.kind === "thing" ? term.head : term.kind === "list" ? term.join : undefined;
        for (const d of details) if (said && d.kind === "relation") out.push(`${said.raw} ${d.key} ${d.words[0]?.raw} ${d.hosted && "word" in d.hosted ? d.hosted.word.raw : d.hosted?.kind === "thing" ? d.hosted.head.raw : "-"}`);
      }
      return [...out, ...reading.claim.details.map((d) => `claim ${d.key}`)];
    };
    const rows: [string, string, string[]][] = [
      ["it fills the blank of *whose?*", ab("yel zodozel om blar vowurol. om blazozon."), [ab("[zodozel]"), ab("zodozel hookJob:genitive om blazozon", "zodozel", "om blazozon")]],
      ["it corrects the user", ab("zodozel om blalazun veruvol. om blazozon."), [ab("[zodozel]"), ab("zodozel hookJob:genitive om blazozon", "zodozel", "om blazozon")]],
      ["the user it replaces takes its binder with it", ab("zodozel om blogozel veruvol. om blohahal."), [ab("[zodozel]"), ab("[blohahal]"), ab("zodozel hookJob:genitive om blohahal", "zodozel", "om blohahal")]],
      ["a second reply replaces the first", ab("yel zodozel om blar vowurol. om blazozon. om blalazun."), [ab("[zodozel]"), ab("zodozel hookJob:genitive om blalazun", "zodozel", "om blalazun")]],
      ["it answers for each item of a list after a scale", ab("yel zodozel zogozel zol hagamum om blar vowurol. om blazozon."), [ab("zol hookJob:genitive om blazozon", "zol", "om blazozon")]],
      ["it answers for a noun that joined verbs share", ab("yel zazozon vowurol vayebel val dodozel om blar. om blahelan."), [ab("[dodozel]"), ab("dodozel hookJob:genitive om blahelan", "dodozel", "om blahelan")]],
      ["a noun put in a list's place takes the list's user", ab("zodozel zogozel zal om blazozon veruvol. zebezel."), [ab("[zebezel]"), ab("zebezel hookJob:genitive om blazozon", "zebezel", "om blazozon")]],
      ["a later reply keeps the user", ab("yel zodozel om blar vowurol. om blazozon. hadurom."), [ab("[zodozel]"), ab("zodozel hookJob:genitive om blazozon", "zodozel", "om blazozon"), "claim unit:adverb"]],
    ];
    assert.deepEqual(
      rows.map(([name, text]) => [name, users(last(text))]),
      rows.map(([name, , want]) => [name, want]),
    );
    // The noun's binder frame hosts the term the role holds, so a later reply that replaces the noun drops both.
    const reading = last(ab("zodozel om blalazun veruvol. om blazozon."));
    assert.equal(reading.frames[0]!.hosted, reading.claim.roles.subject);
    // The sentence before stays as it was said.
    const [first] = readParse(parse(ab("zodozel om blalazun veruvol. om blazozon."), tables), { tables });
    assert.deepEqual(users(first!), [ab("[zodozel]"), ab("zodozel hookJob:genitive om blalazun", "zodozel", "om blalazun")]);
  });

  const citations: [string, string, string][] = [
    [ab("a citation after `zar` fills it and carries the verb"), ab("yel zar vowurol. azozon."), ab("v:vowurol z:azozon", "vowurol", "azozon")],
    [ab("a citation after `zar` with a statement word"), ab("yel zar vowurol. yal azozon."), ab("[yal] v:vowurol z:azozon", "yal", "vowurol", "azozon")],
    [ab("a citation after `dar` fills `d`, not `z`"), ab("yel zazozon dar vayebel. ogozel."), ab("[ogozel] v:vayebel z:zazozon d:ogozel", "ogozel", "vayebel", "zazozon")],
    ["a citation after a range blank fills the ends' role (ranges.md#ranges)", ab("yel zazozon aor zahelan varuyol. yal alazun."), ab("[yal] v:varuyol z:alazun", "yal", "varuyol", "alazun")],
    [ab("a citation after `bar` fills `b`"), ab("yel bar zazozon vezuyol. alazun."), ab("v:vezuyol z:zazozon b:alazun", "vezuyol", "zazozon", "alazun")],
    [ab("a counted noun after `grar` takes the place of the noun asked about, in its role"), ab("yel dodozelx grar zazozon vayebel. yal ogozelx gragel."), ab("[yal] [ogozelx] v:vayebel z:zazozon d:ogozelx", "yal", "ogozelx", "vayebel", "zazozon")],
    ["a citation after an adjective blank fills nothing and stays a greeting", ab("yel gar zodozel. azozon."), ab("[azozon] v:- z:azozon", "azozon")],
    ["a citation after a hooked `bl-` blank fills nothing (fill-ask-jobs.md#where)", ab("yel zodozel om blar vowurol. alazun."), ab("[alazun] v:- z:alazun", "alazun")],
    [ab("a join `-r` in the reply fills the blank as *someone*", "-r"), ab("yel zar vowurol. zar."), ab("[zar] v:vowurol z:list", "zar", "vowurol")],
  ];
  it("questions.md#fill-ask: a citation reply fills the blank it answers", () => {
    assert.deepEqual(
      citations.map(([name, text]) => [name, shape(last(text))]),
      citations.map(([name, , want]) => [name, want]),
    );
  });

  it("fill-ask-jobs.md#short-replies: a person pointer keeps the people of the sentence that said it", () => {
    const readings = readParse(parse(ab("zuwen vowurol. hal."), tables), { tables });
    const z = readings[1]!.claim.roles.subject;
    assert.deepEqual([z?.kind, z && readings[1]!.people?.get(z)], ["speaker", readings[0]!.id]);
  });

  it("speech-moves.md#vocative: a *you* a reply carries is whoever it was in the sentence that said it", () => {
    const you = (...turns: [string, string][]) => buildLog(turns.map(([speaker, text], at) => ({ speaker, at, text })), tables).readings.at(-1)!.links.filter((l) => l.kind === "listener").map((l) => l.speakers ?? l.frame?.words[0]?.raw ?? "no one");
    assert.deepEqual(you([ab("azozon"), ab("yel zawan vowurol.")], [ab("alazun"), ab("vul.")]), ["no one"]);
    assert.deepEqual(you([ab("azozon"), ab("yahelan yel zawan vowurol.")], [ab("alazun"), ab("vul.")]), [ab("yahelan")]);
    assert.deepEqual(you([ab("alazun"), ab("vozuyel.")], [ab("azozon"), ab("yel zawan vowurol.")], [ab("alazun"), ab("vul.")]), [[ab("alazun")]]);
  });

  it("fill-ask-jobs.md#short-replies: a filler stands where its blank stood, with its hook and inside a clause join", () => {
    // A hook's blank goes with its hook: the reply holds one place, its own.
    const place = last(ab("yel el blar zahelan vowurol. el blagayul."));
    assert.deepEqual(place.claim.details.map((d) => [d.key, d.hosted?.kind]), [["hookJob:extraNoun", "thing"]]);
    // A blank in a clause-join member: the join stays, the filler is in that member, and no member holds the question's act.
    const members = (text: string): Reading[] => {
      const clauses = last(text).claim.clauses;
      return clauses?.kind === "list" ? clauses.members.flatMap((m) => (m.kind === "clause" ? [m.reading] : [])) : [];
    };
    for (const text of [ab("yel zar vowurol xal zogozel vehohel. zazozon."), ab("zodozel om blalazun vowurol xal zogozel vehohel. om blazozon.")]) {
      assert.deepEqual([members(text).length, members(text).flatMap((m) => m.frames.filter((f) => f.key === "edge:force")).length], [2, 0], text);
    }
    const z = members(ab("yel zar vowurol xal zogozel vehohel. zazozon."))[0]!.claim.roles.subject;
    assert.equal(z?.kind === "thing" ? z.head.raw : z?.kind, ab("zazozon"));
  });

  it("fill-ask-jobs.md#short-replies: an added frame covers the carried ones, as a word said first in the clause does", () => {
    const reading = last(ab("yel zodozel gelazem. thomam."));
    assert.deepEqual(
      reading.order.map((o) => [o.over.words[0]?.raw, o.under.words[0]?.raw, o.anchors[0]]),
      [[ab("thomam"), ab("zodozel"), "clause.md#which-covers-which"]],
    );
  });

  it("fill-ask-jobs.md#short-replies: a list of *should*s carries with the join that closes it", () => {
    for (const text of [ab("yel zazozon vowurol thobathel thawethel thal. hanurul."), ab("yel zazozon gelazem thobathel thawethel thal. vul.")]) {
      const { frames, stanceLists } = last(text);
      const shoulds = frames.filter((f) => f.wordMember === "prescription");
      assert.deepEqual([shoulds.map((f) => f.words[0]?.raw), stanceLists?.map((list) => list.members.map((member) => shoulds.indexOf(member as Frame)))], [[ab("thobathel"), ab("thawethel")], [[0, 1]]], text);
    }
  });

  it("fill-ask-jobs.md#short-replies: a reply's own ability word takes the place of the carried one", () => {
    const reading = readParse(parse(ab("zazozon hodaxol. zazozon hodaxol."), tables), { tables })[1]!;
    assert.deepEqual(
      reading.frames.filter((f) => f.key === "overlay:ability:adverb").map((f) => f.words[0]?.raw),
      [ab("hodaxol")],
    );
    assert.deepEqual(reading.order, []);
    assert.deepEqual(reading.links.filter((l) => l.kind === "carriedFrame"), []);
  });

  it("fill-ask-jobs.md#short-replies: a verb denial carries, inside the reply's words", () => {
    const readings = readParse(parse(ab("yel zahelan vowurol vul. har."), tables), { tables });
    const reading = readings[1]!;
    const verb = reading.claim.verb;
    assert.equal(verb?.kind === "list" ? verb.join?.raw : undefined, ab("vul"));
    // `har` is the reply's one frame, so it covers the whole claim, the denied verb with it: *sometimes (she doesn't)*.
    assert.deepEqual(reading.frames.map((f) => f.words[0]?.raw), [ab("har")]);
  });

  it(ab("fill-ask-jobs.md#short-replies: a lone `vul` rebuilds the sentence before and denies its verb"), () => {
    /** The last reading's verb as `join(members)`, its subject, and its frames. */
    const denied = (text: string): string => {
      const reading = last(text);
      const verb = reading.claim.verb;
      const word = (term: Term | undefined): string => (term?.kind === "thing" ? term.head.raw : (term?.kind ?? "-"));
      const shown = verb?.kind === "list" ? `${verb.join?.raw}(${verb.members.map(word).join(",")})` : word(verb);
      return [shown, `z:${word(reading.claim.roles.subject)}`, ...reading.frames.map((f) => `[${f.words[0]?.raw}]`)].join(" ");
    };
    assert.equal(denied(ab("zazozon vowurol. vul.")), ab("vul(vowurol) z:zazozon", "vul", "vowurol", "zazozon"));
    // After a question it answers it, a statement: the act word does not carry.
    assert.equal(denied(ab("yel zazozon vowurol. vul.")), ab("vul(vowurol) z:zazozon", "vul", "vowurol", "zazozon"));
    // A statement act word leaves it a reply, written on its turn or on the turn's first sentence
    // (word-reach.md#past-the-period: "A reply that opens with any statement word still fills the blank").
    assert.equal(denied(ab("zazozon vowurol. yal vul.")), ab("vul(vowurol) z:zazozon [yal]", "vul", "vowurol", "zazozon", "yal"));
    assert.equal(denied(ab("yal zazozon vowurol. vul.")), ab("vul(vowurol) z:zazozon [yal]", "vul", "vowurol", "zazozon", "yal"));
    // The reply's `vul` replaces the carried one: agreement, never a double denial.
    assert.equal(denied(ab("zazozon vowurol vul. vul.")), ab("vul(vowurol) z:zazozon", "vul", "vowurol", "zazozon"));
    const twice = readParse(parse(ab("zazozon vowurol vul. vul."), tables), { tables });
    const [said, reply] = [twice[0]!.claim.verb, twice[1]!.claim.verb];
    assert.ok(said?.kind === "list" && reply?.kind === "list" && reply.join !== said.join && reply.members.length === 1 && said.members.length === 1);
    assert.deepEqual(reply.frames?.map((f) => f.words.map((w) => w.raw)), [[ab("vul")]]);
  });

  it(ab("fill-ask-jobs.md#short-replies: a lone `vul` after a verbless claim denies its predicate, a joined one whole"), () => {
    /** The last reading's predicate as `join(members)`, by its parts, and its subject. */
    const denied = (text: string): string => {
      const reading = last(text);
      const word = (term: Term | undefined): string => (term?.kind === "thing" ? term.head.raw : (term?.kind ?? "-"));
      const shown = (term: Term | undefined): string => {
        if (term?.kind !== "list") return word(term);
        let tree = "";
        for (const part of term.parts) tree = `${part.join?.raw}(${[...(tree ? [tree] : []), ...part.members.map(word)].join(",")})`;
        return tree;
      };
      return [reading.claim.predicate.map(shown).join(" "), `z:${word(reading.claim.roles.subject)}`, `verb:${word(reading.claim.verb)}`].join(" ");
    };
    assert.equal(denied(ab("zazozon gelazem. vul.")), ab("vul(gelazem) z:zazozon verb:-", "vul", "gelazem", "zazozon"));
    // A carried `gul` is the one the reply's `vul` replaces (agreement).
    assert.equal(denied(ab("zazozon gelazem gul. vul.")), ab("vul(gelazem) z:zazozon verb:-", "vul", "gelazem", "zazozon"));
    assert.equal(denied(ab("zazozon gelazem gamahum gal. vul.")), ab(`${vul}(${gal}(gelazem,gamahum)) z:zazozon verb:-`, "gelazem", "gamahum", "zazozon"));
    // A joined verb is denied whole, as `val vul` writes it.
    const verb = last(ab("zahelan vowurol veruvol val. vul.")).claim.verb;
    assert.ok(verb?.kind === "list" && verb.parts.length === 2 && verb.parts[1]!.join?.raw === ab("vul") && verb.parts[1]!.members.length === 0);
  });

  it(ab("fill-ask-jobs.md#short-replies: a claim with no verb has one predicate, which a lone `vul` denies as the one-sentence denial does"), () => {
    const word = (term: Term | undefined): string => (term?.kind === "thing" ? term.head.raw : (term?.kind ?? "-"));
    /** A term as `series+ending(members)` by its parts, so `vul`, `gul` and `blul` all show as `ul`. */
    const shown = (term: Term): string => {
      if (term.kind !== "list") return word(term);
      let tree = "";
      for (const part of term.parts) tree = `${memberText("parser.JOIN_SERIES", memberJob("parser.JOIN_SERIES", part.values!["series"]!))}${memberText("parser.WORD_ENDING_CONSTRUCTIONS", part.values!["ending"] as Ending)}(${[...(tree ? [tree] : []), ...part.members.map(word)].join(",")})`;
      return tree;
    };
    /** A reading's predicates and place landmarks, and the `/ɡ/` words its subject list's members share. */
    const said = (reading: Reading): string => {
      const { claim } = reading;
      const z = claim.roles.subject;
      const shared = z?.kind === "list" ? (z.sharedDetails ?? []).map((d) => `shared:${d.words[0]?.raw}`) : [];
      const places = claim.details.flatMap((d) => (d.kind === "place" && d.hosted ? [`${d.words[0]?.raw}:${shown(d.hosted)}`] : []));
      return [...claim.predicate.map((t) => `g:${shown(t)}`), ...places, ...shared].join(" ");
    };
    const cases: [string, string, ReplyPredicate["kind"], string][] = [
      ["a /ɡ/ word", ab("zazozon gelazem."), "predicate", ab("g:ul(gelazem)", "ul", "gelazem")],
      ["a /ɡ/ list", ab("zazozon gelazem gamahum gal."), "predicate", ab(`g:ul(${al}(gelazem,gamahum))`, "ul", "(gelazem,gamahum))")],
      ["an IDENTITY pair", ab("zalazun gorel blazozon."), "predicate", ab("g:ul(gorel)", "ul", "gorel")],
      ["an IDENTITY pair, a place on its bl- word", ab("zalazun gorel blazozon el blohahal."), "predicate", ab("g:ul(gorel)", "ul", "gorel")],
      ["a shared /ɡ/, moved off the members", ab("zoledel zagedal zal gerulol."), "shared", ab("g:ul(gerulol)", "ul", "gerulol")],
      ["a shared /ɡ/ before a place: the place", ab("zoledel zagedal zal gerulol el blohahal."), "place", ab(`${el}:ul(blohahal) shared:gerulol`, "ul", "blohahal", "gerulol")],
      ["a /ɡ/ word before the subject, whose place stays", ab("gegobom zazozon el blohahal."), "predicate", ab(`g:ul(gegobom) ${el}:blohahal`, "ul", "gegobom", ":blohahal")],
      [ab("a place claim, blul on its landmark", "blul"), ab("zazozon el blohahal."), "place", ab(`${el}:ul(blohahal)`)],
      ["a place claim with a nested landmark", ab("zazozon el blohahal al blezahol."), "place", ab(`${el}:ul(blohahal)`)],
      ["a landmark list, denied whole", ab("zazozon el blohahal blezahol bal."), "place", ab(`${el}:ul(${al}(${[ab("blohahal"), ab("blezahol")].join(",")}))`, "ul")],
    ];
    // The parser's kind of claim (`verblessClaim`) names the predicate the reader finds: a place, or a `/ɡ/` word.
    assert.deepEqual(
      cases.map(([name, claim]) => {
        const result = parse(ab(`${claim} vul.`), tables);
        const readings = readParse(result, { tables });
        const parsed = verblessClaim(result.utterances[0]!.bodies[0]!.clause, result.resolve?.shared ?? []);
        return [name, parsed, replyPredicates(readings[0]!.claim).map((p) => p.kind), said(last(ab(`${claim} vul.`)))];
      }),
      cases.map(([name, , kind, want]) => [name, kind === "place" ? "place" : "g", [kind], want]),
    );
    // The reply reads as the one-sentence denial: `blul` on the landmark, after a landmark list's join too.
    assert.equal(said(last(ab("zazozon el blohahal. vul."))), said(last(ab("zazozon el blohahal blul."))));
    assert.equal(said(last(ab("zazozon el blohahal blezahol bal. vul."))), said(last(ab("zazozon el blohahal blezahol blal blul."))));
    assert.equal(said(last(ab("zazozon gelazem gamahum gal. vul."))), said(last(ab("zazozon gelazem gamahum gal gul."))));
    assert.equal(said(last(ab("gegobom zazozon el blohahal. vul."))), said(last(ab("gegobom gul zazozon el blohahal."))));
    // A hook right after a `/b/` noun says where that noun is, so the words are a short reply, whose verb `vul` then denies.
    assert.throws(() => parse(ab("zazozon bozerom el blohahal. vul."), tables), /a short reply needs a sentence before it/);
    assert.equal(shape(last(ab("zalazun vowurol. zazozon bozerom el blohahal. vul."))), shape(last(ab("zazozon bozerom el blohahal vowurol vul."))));
    // A denial already on the landmark is the one the reply's replaces (agreement).
    assert.equal(said(last(ab("zazozon el blohahal blul. vul."))), ab(`${el}:ul(blohahal)`));
  });

  it("fill-ask-jobs.md#short-replies: a reply never reaches past a quote", () => {
    // Inside a quote, a short reply at its start has no sentence before it: the quote's words stay unread, and the reply
    // takes nothing from the sentence before the quote.
    const inside = readParse(parse(ab("zazozon vowurol. zalazun d[hal.] varuyol."), tables), { tables });
    const quote = inside[1]!.claim.roles.object;
    assert.deepEqual([quote?.kind, quote?.kind === "quote" && quote.readings, inside[1]!.unread.map((u) => u.reason)], ["quote", [], ["quoteParse"]]);
    // After a sentence that holds a quote, a reply adds to that sentence, not to the quoted words.
    assert.equal(shape(last(ab("zalazun d[zazozon vozuyel] varuyol. hal."))), ab(`[${hal}] [d[zazozon vozuyel]] v:varuyol z:zalazun d:d[zazozon vozuyel]`, "zazozon vozuyel", "varuyol", "zalazun"));
  });

  it(ab("fill-ask-jobs.md#short-replies: `vul` beside other words denies the sentence before with those words in it, in either order"), () => {
    /** The sentence before, the replies, and the full sentence each reply says. */
    const cases: [before: string, replies: string[], full: string][] = [
      // A time, a *should* in the asked one's place, a `/th/` word with its `bl-` word, a noun, a noun and a time.
      [ab("yel zazozon vowurol."), [ab("hanurul vul."), ab("vul hanurul.")], ab("hanurul zazozon vowurol vul.")],
      [ab("yel zazozon vowurol thobathel."), [ab("vul thobathel."), ab("thobathel vul.")], ab("zazozon vowurol vul thobathel.")],
      [ab("yel zazozon vowurol thobathel."), [ab("vul thawethel."), ab("thawethel vul.")], ab("zazozon vowurol vul thawethel.")],
      [ab("yel zazozon vowurol thobathel."), [ab("hanurul vul."), ab("vul hanurul.")], ab("hanurul zazozon vowurol vul thobathel.")],
      [ab("yel zazozon vowurol."), [ab("vul thawethem blazozon."), ab("thawethem blazozon vul.")], ab("zazozon vowurol vul thawethem blazozon.")],
      [ab("yel zazozon vowurol."), [ab("zalazun vul."), ab("vul zalazun.")], ab("zalazun vowurol vul.")],
      [ab("yel zazozon vowurol."), [ab("zalazun hanurul vul."), ab("vul hanurul zalazun."), ab("vul zalazun hanurul.")], ab("hanurul zalazun vowurol vul.")],
      [ab("yel zazozon vowurol."), [ab("el blohahal vul."), ab("vul el blohahal.")], ab("el blohahal zazozon vowurol vul.")],
      [ab("yel zazozon vowurol."), [ab("hewem blahelan vul."), ab("vul hewem blahelan.")], ab("hewem blahelan zazozon vowurol vul.")],
      // A restrictor is added, or replaces the one before.
      [ab("yel zazozon vowurol."), [ab("har vul."), ab("vul har.")], ab("har zazozon vowurol vul.")],
      [ab("yel zazozon vowurol hal."), [ab("har vul."), ab("vul har.")], ab("har zazozon vowurol vul.")],
      // A denial already said is the one replaced, and the speaker's own *no* adds none.
      [ab("yel zazozon vowurol vul."), [ab("hanurul vul."), ab("vul hanurul.")], ab("hanurul zazozon vowurol vul.")],
      [ab("yel zazozon vowurol."), [ab("yuol vul tholezem."), ab("yuol tholezem vul.")], ab("yuol zazozon vowurol vul tholezem.")],
      // A word that fills a blank takes its place, with its hook.
      [ab("yel har zazozon vowurol."), [ab("hanurul vul."), ab("vul hanurul.")], ab("hanurul zazozon vowurol vul.")],
      [ab("yel el blar zazozon vowurol."), [ab("el blohahal vul."), ab("vul el blohahal.")], ab("el blohahal zazozon vowurol vul.")],
      // A claim with no verb: its `/ɡ/` word, or its place.
      [ab("yel zodozel gelazem."), [ab("hanurul vul."), ab("vul hanurul.")], ab("hanurul zodozel gelazem gul.")],
      [ab("yel zazozon gelazem gul."), [ab("har vul."), ab("vul har.")], ab("har zazozon gelazem gul.")],
      [ab("zazozon el blohahal."), [ab("zalazun vul."), ab("vul zalazun.")], ab("zalazun el blohahal blul.")],
      // Later replies build on it.
      [ab("zazozon vowurol. hanurul vul."), [ab("hadurom vul."), ab("vul hadurom."), ab("hadurom.")], ab("hadurom hanurul zazozon vowurol vul.")],
      [ab("zazozon gelazem. hanurul vul."), [ab("hadurom vul."), ab("vul hadurom."), ab("hadurom.")], ab("hadurom hanurul zazozon gelazem gul.")],
      [ab("yel zazozon vowurol. yuol tholezem."), [ab("hanurul vul."), ab("vul hanurul.")], ab("hanurul zazozon vowurol vul.")],
    ];
    const read = cases.flatMap(([before, replies, full]) => replies.map((reply) => [before, reply, sameReadings(`${before} ${reply}`, `${before} ${full}`, tables).verdict, last(`${before} ${reply}`).unread.length]));
    assert.deepEqual(read, cases.flatMap(([before, replies]) => replies.map((reply) => [before, reply, "same", 0])));
    assert.equal(shape(last(ab("yel zazozon vowurol. vul hanurul."))), ab("v:list z:zazozon h:hanurul", "zazozon", "hanurul"));
    // A `/ɡ/` word the subject list's members share is denied of each, as `vul` alone denies it.
    const each = last(ab("zoledel zagedal zal gerulol. hanurul vul."));
    assert.deepEqual([shape(each), each.links], [ab("[zoledel] v:- z:list g:list h:hanurul", "zoledel", "hanurul"), []]);
    // A command right after a statement is one of its own.
    assert.equal(shape(last(ab("zazozon vowurol. yol hanurul vul."))), ab("[yol] v:list h:hanurul", "yol", "hanurul"));
  });

  it(ab("fill-ask-jobs.md#short-replies: a lone `vul` with no sentence before keeps its reading"), () => {
    const { verb, roles } = last(ab("vul.")).claim;
    assert.deepEqual([verb?.kind === "list" && verb.join?.raw, verb?.kind === "list" && verb.members, roles], [ab("vul"), [], {}]);
  });

  /** Each unit of a text's last reply, as the record has it: its words, how they went in, and what they went into. */
  const units = (text: string): string[] =>
    carriedOf(last(text))!.said.units.map(({ words, how, into }) => [words, into].map((side) => side.map((word) => word.raw).join(" ")).join(` ${how} `));

  it("fill-ask-jobs.md#short-replies: the record names where each unit of a reply went", () => {
    const records: [string, string[]][] = [
      // Filled: a blank's answer, an asked `/w/` restrictor, two blanks at once, a citation.
      [ab("yel bar zahelan vowurol. bazozon."), [ab("bazozon filled bar", "bazozon")]],
      [ab("yel war guzemel zazozon. wal."), [ab("wal filled war", "wal")]],
      [ab("yel zar dar vayebel. zazozon dodozel."), [ab("zazozon filled zar", "zazozon", "zar"), ab("dodozel filled dar", "dodozel", "dar")]],
      [ab("yel dar zahelan vayebel. azozon."), [ab("azozon filled dar", "azozon", "dar")]],
      [ab("yel zodozelx grar vowurol. yal ragel."), [ab("ragel filled grar", "ragel", "grar")]],
      [ab("yel zodozelx grar vowurol. yal ogozelx gragel."), [ab("ogozelx gragel filled grar", "ogozelx gragel", "grar")]],
      // Replaced: a predicate, an `om` + `bl-` pair, a degree word.
      [ab("zodozer gelazem. gamezem."), [ab("gamezem replaced gelazem", "gamezem", "gelazem")]],
      [ab("zodozel om blalazun veruvol. om blazozon."), [ab("om blazozon replaced om blalazun", "om blazozon", "om blalazun")]],
      [ab("zodozer welazem gelazem. wamezem."), [ab("wamezem replaced welazem", "wamezem", "welazem")]],
      // Added: first in the clause, on a carried word, on the verb.
      [ab("zazozon vowurol. hadurom."), [ab("hadurom added ", "hadurom")]],
      [ab("zodozel guzemel vowurol. welazem."), [ab("welazem added guzemel", "welazem", "guzemel")]],
      [ab("zazozon vowurol. vul."), [ab("vul added vowurol", "vul", "vowurol")]],
      // A lone `vul` the splice puts in: a predicate, a place's landmark, a denial already said.
      [ab("zodozer gelazem. vul."), [ab("vul added gelazem", "vul", "gelazem")]],
      [ab("zazozon el blohahal. vul."), [ab("vul added blohahal", "vul", "blohahal")]],
      [ab("zodozer gelazem gul. vul."), [ab(`vul replaced ${gul}`, "vul")]],
      // A `vul` beside other words, each with a place of its own.
      [ab("yel zazozon vowurol. zalazun hanurul vul."), [ab("zalazun replaced zazozon", "zalazun", "zazozon"), ab("hanurul added ", "hanurul"), ab("vul added vowurol", "vul", "vowurol")]],
      [ab("yel har zazozon vowurol. vul hanurul."), [ab("vul added vowurol", "vul", "vowurol"), ab("hanurul filled har", "hanurul", "har")]],
      [ab("zodozer gelazem. hanurul vul."), [ab("hanurul added ", "hanurul"), ab("vul added gelazem", "vul", "gelazem")]],
    ];
    assert.deepEqual(records.map(([text]) => [text, units(text)]), records);
  });

  it("fill-ask-jobs.md#short-replies: the record keeps the reply's reading as said, with nothing of the sentence before", () => {
    const said = (text: string): string => shape(carriedOf(last(text))!.said.reading);
    assert.equal(said(ab("zazozon el blohahal. vul.")), "v:list");
    assert.equal(said(ab("zodozel guzemel vowurol. welazem.")), ab("v:- h:welazem", "welazem"));
    assert.equal(said(ab("yel zar vowurol xal zogozel vehohel. zazozon.")), ab("v:- z:zazozon", "zazozon"));
    assert.equal(carriedOf(last(ab("zazozon vowurol. zalazun vowurol."))), undefined);
  });
});

describe("reader: a reply of /th/ words after its speaker's own *no* (fill-ask-jobs.md#short-replies)", () => {
  /** The last reading of a text: its frames, its claim's verb, predicate and place, and its order, each as text; a denial prints as `not(…)`. */
  const last = (text: string): { frames: string; claim: string; order: string; no: string } => {
    const result = parse(text, tables);
    const readings = readParse(result, { tables });
    const cover = coverage(result, readings);
    assert.deepEqual([cover.missing, cover.doubled], [[], []], text);
    const reading = readings.at(-1)!;
    const show = (term: Term | undefined): string => (term?.kind === "list" ? `${term.values["series"] === SERIES.not ? "not" : "list"}(${term.members.map(show).join(" ")})` : term?.kind === "thing" ? term.head.raw : (term?.kind ?? ""));
    const { claim } = reading;
    const name = (f: { words: { raw: string }[]; key: string }): string => f.words[0]?.raw ?? f.key;
    const no = carriedOf(reading)?.no;
    return {
      frames: reading.frames.map(name).join(" "),
      claim: [claim.verb, ...claim.predicate, ...claim.details.map((d) => d.hosted)].flatMap((t) => (t ? [show(t)] : [])).join(" "),
      order: reading.order.map((o) => `${name(o.over)} > ${name(o.under)}`).join(", "),
      no: !no ? "" : no.denial ? "denied" : "asserted",
    };
  };

  it("says the sentence before denied, on its verb or its one predicate, under the reply's words", () => {
    const cases: [text: string, frames: string, claim: string, order: string][] = [
      [ab("yel zazozon vowurol. yuol tholezem."), ab("tholezem"), ab("not(vowurol)", "vowurol"), ab("tholezem > joinSeries:not", "tholezem")],
      [ab("yel zazozon vowurol. yuol. tholezem."), ab("tholezem"), ab("not(vowurol)", "vowurol"), ab("tholezem > joinSeries:not", "tholezem")],
      [ab("yel zazozon vowurol. yuol thebam."), ab("thebam"), ab("not(vowurol)", "vowurol"), ab("thebam > joinSeries:not", "thebam")],
      [ab("yel zazozon gelazem. yuol tholezem."), ab("tholezem"), ab("not(gelazem)", "gelazem"), ab("tholezem > joinSeries:not", "tholezem")],
      [ab("yel zazozon el blohahal. yuol tholezem."), ab("tholezem"), ab("not(blohahal)", "blohahal"), ab("tholezem > joinSeries:not", "tholezem")],
      [ab("yel zazozon vowurol hal. yuol tholezem."), ab("tholezem hal"), ab("not(vowurol)", "vowurol"), ab("tholezem > hal, tholezem > joinSeries:not, joinSeries:not > hal", "tholezem", "hal, tholezem", "hal")],
      // The *no* denies the *should* that the question asks about: he needn't.
      [ab("yel zazozon vowurol thobathel. yuol tholezem."), ab("tholezem thobathel"), ab("not(vowurol)", "vowurol"), ab("tholezem > thobathel, tholezem > joinSeries:not, joinSeries:not > thobathel", "tholezem", "thobathel, tholezem", "thobathel")],
    ];
    for (const [text, frames, claim, order] of cases) assert.deepEqual(last(text), { frames, claim, order, no: "denied" }, text);
  });

  it("takes a denial back, and a later reply builds on what it left", () => {
    assert.deepEqual(last(ab("yel zazozon vowurol vul. yuol tholezem.")), { frames: ab("tholezem"), claim: ab("vowurol"), order: "", no: "asserted" });
    // A noun's denial goes too, and no second one lands on the verb; the noun is then read as one never denied is.
    for (const text of [ab("yel zazozon zul vowurol. yuol tholezem."), ab("zazozon zul vowurol. yuol tholezem."), ab("yel zazozon zul vowurol. yuol. tholezem.")]) {
      assert.deepEqual(last(text), { frames: ab("tholezem"), claim: ab("vowurol"), order: "", no: "asserted" }, text);
    }
    assert.deepEqual(last(ab("yel zazozon dodozel dul vayebel. yuol tholezem.")), { ...last(ab("yel zazozon dodozel vayebel. tholezem.")), no: "asserted" });
    assert.equal(last(ab("yel zazozon zul vowurol. yuol tholezem. vul.")).claim, ab("not(vowurol)", "vowurol"));
    assert.equal(last(ab("yel zazozon vowurol. yuol tholezem. hadurom.")).claim, ab("not(vowurol)", "vowurol"));
    assert.equal(last(ab("yel zazozon vowurol. yuol tholezem. vul.")).claim, ab("not(vowurol)", "vowurol"));
  });

  it("leaves a sentence that denies two nouns, a list of nouns, or a noun and a blank as it was: its *no* takes back no one denial", () => {
    for (const text of [ab("yel zazozon zul dodozel dul vayebel. yuol tholezem."), ab("yel zazozon zalazun zul vowurol. yuol tholezem."), ab("yel zar dodozel dul vayebel. yuol tholezem.")]) {
      assert.deepEqual([last(text).claim.startsWith("not("), last(text).no], [false, ""], text);
    }
  });

  it("leaves *not yet*, any reply with another word, one after a *yes*, and one after a blank as they are said", () => {
    for (const text of [ab("yel zazozon vowurol. yuol thelom."), ab("yel zazozon vowurol. yuol tholezem hanurul."), ab("yel zazozon vowurol. yaol tholezem."), ab("yel zazozon vowurol. tholezem."), ab("yel zar vowurol. yuol tholezem."), ab("yel zazozon vowurol. yuol hanurul.")]) {
      assert.deepEqual([last(text).claim.split(" ")[0], last(text).no], [ab("vowurol"), ""], text);
    }
  });

  it("takes a bare *no* of the same speaker only", () => {
    const verb = (...turns: [string, string][]): string | undefined => buildLog(turns.map(([speaker, text], at) => ({ speaker, at, text })), tables).readings.at(-1)!.claim.verb?.kind;
    assert.equal(verb(["a", ab("yel zazozon vowurol.")], ["b", ab("yuol.")], ["b", ab("tholezem.")]), "list");
    assert.equal(verb(["a", ab("yel zazozon vowurol.")], ["b", ab("yuol.")], ["a", ab("tholezem.")]), "thing");
  });

  it("no part of the denial counts as said by the sentence before", () => {
    const reading = readParse(parse(ab("yel zazozon vowurol. yuol tholezem."), tables), { tables }).at(-1)!;
    const { verb } = reading.claim;
    assert.ok(verb?.kind === "list" && !carriedOf(reading)!.parts.has(verb) && carriedOf(reading)!.parts.has(verb.members[0]!));
  });
});
